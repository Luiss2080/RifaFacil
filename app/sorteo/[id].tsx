import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Image, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { HojaMotivo } from '../../src/components/numero/HojaMotivo';
import { ResultadoSorteo } from '../../src/components/rifa/ResultadoSorteo';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Cargando, EncabezadoApp, Hoja, Insignia, Pantalla, RuletaSorteo, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { useCarga, volver } from '../../src/components/useCarga';
import { obtenerRifa, puedeVerRifa } from '../../src/db/rifas';
import { anularSorteo, comprobanteSorteo, participantesSorteo, sortear, sorteosDe, verificarSorteo, type Sorteo } from '../../src/db/sorteos';
import { abrirWhatsapp } from '../../src/lib/compartir';
import { fechaMedia } from '../../src/lib/fechas';
import { textoSorteo } from '../../src/lib/mensajes';
import { etiquetaNumero, MENSAJES } from '../../src/lib/rifa';
import { imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

/** Hasta 12 porciones en la ruleta: el ganador y otros participantes al azar (solo es la animación). */
function porciones(nombres: string[], ganador: string) {
  const otros = nombres.filter((n) => n !== ganador).sort(() => Math.random() - 0.5).slice(0, 11);
  const pos = Math.floor(Math.random() * (otros.length + 1));
  otros.splice(pos, 0, ganador);
  return { nombres: otros, pos };
}

/** Sorteo (HU-05): entre los números pagados, con registro inmutable del ganador y su huella. */
export default function SorteoRifa() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { confirmar, avisar, toast } = useDialogos();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const organizador = usuario?.rol === 'organizador';
  const [girando, setGirando] = useState<{ nombres: string[]; pos: number } | null>(null);
  const [anular, setAnular] = useState(false);
  const [sorteando, setSorteando] = useState(false);
  const { datos, error, recargar } = useCarga(async () => {
    if (!(await puedeVerRifa(db, usuario, id))) return null;
    const rifa = await obtenerRifa(db, id);
    if (!rifa) return null;
    const historial = await sorteosDe(db, id);
    const vigente = historial.find((s) => !s.anulado_en) ?? null;
    return { rifa, historial, vigente, participantes: await participantesSorteo(db, id), verificado: vigente ? await verificarSorteo(db, vigente) : null };
  });

  if (datos === null) return <Pantalla encabezado={<EncabezadoApp titulo="Sorteo" onAtras={volver(router)} />}><Aviso titulo="Esta rifa ya no existe" icono="alert-circle-outline" accion="Volver" onAccion={volver(router)} /></Pantalla>;
  const r = datos?.rifa;
  const etiqueta = (s: Sorteo) => etiquetaNumero(s.numero_ganador, r?.total_numeros ?? 0, r?.tipo);

  async function iniciar() {
    if (!usuario || !datos || !r) return;
    if (!(await confirmar({ titulo: 'Sortear ahora', mensaje: `Entran ${datos.participantes.length} números pagados. El resultado se guarda al instante y no se puede cambiar.`, textoAceptar: 'Sortear', icono: 'trophy-outline' }))) return;
    setSorteando(true);
    try {
      const s = await sortear(db, usuario.id, id);
      setGirando(porciones(datos.participantes.map((p) => `${p.numero}`), `${s.numero_ganador}`));
    } catch (e) {
      void avisar({ titulo: 'No se pudo sortear', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setSorteando(false);
    }
  }

  function compartir(s: Sorteo) {
    if (!r) return;
    void abrirWhatsapp(null, textoSorteo({ rifa: r.nombre, premio: r.premio, numero: etiqueta(s), ganador: s.ganador ?? '', fecha: s.fecha, participantes: s.participantes, huella: s.huella ?? '', comprobante: comprobanteSorteo(s) }));
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Sorteo" subtitulo={r?.nombre} onAtras={volver(router)} />}>
      {error ? (
        <Aviso titulo="No se pudo cargar" icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos || !r ? (
        <Cargando filas={3} />
      ) : girando ? (
        <Aparece>
          <Hoja relleno={espacios.xl} className="items-center gap-[16px]">
            <Text className="text-[18px] font-extra text-tinta dark:text-noche-tinta">Sorteando…</Text>
            <RuletaSorteo nombres={girando.nombres} ganador={girando.pos} tamano={260} onTerminar={() => { setGirando(null); void recargar(); }} />
          </Hoja>
        </Aparece>
      ) : r.tipo === 'pollada' ? (
        <Aviso titulo="Las polladas no se sortean" mensaje="En una pollada cada comprador recibe su ración. Lleva el control en Entregas." imagen={imagenes.ilustraciones.pollada} accion="Ir a entregas" onAccion={() => router.replace(`/entregas/${id}`)} />
      ) : datos.vigente ? (
        <>
          <Aparece>
            <ResultadoSorteo s={datos.vigente} etiqueta={etiqueta(datos.vigente)} premio={r.premio} verificado={datos.verificado} />
          </Aparece>
          <Aparece indice={1} className="gap-[12px]">
            <BotonDegradado texto="Compartir el resultado" icono="logo-whatsapp" onPress={() => compartir(datos.vigente!)} />
            {datos.vigente.telefono ? <BotonDegradado texto={`Avisarle a ${datos.vigente.ganador?.split(' ')[0]}`} icono="call-outline" variante="contorno" onPress={() => void abrirWhatsapp(datos.vigente!.telefono, `¡Hola ${datos.vigente!.ganador}! Tu ${etiqueta(datos.vigente!)} ganó «${r.premio}» en «${r.nombre}». Coordinemos la entrega.`)} /> : null}
            {organizador ? <BotonDegradado texto="Anular el sorteo" icono="arrow-undo" variante="contorno" onPress={() => setAnular(true)} /> : null}
          </Aparece>
        </>
      ) : (
        <Aparece>
          <Hoja relleno={espacios.xl} curva className="gap-[12px]">
            <Image source={imagenes.ilustraciones.sorteo} style={{ width: '100%', height: 170 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <Text className="text-[22px] font-extra text-tinta dark:text-noche-tinta text-center">{datos.participantes.length ? `${datos.participantes.length} números entran al sorteo` : 'Todavía no hay números pagados'}</Text>
            <Text className="text-[14px] text-gris dark:text-noche-gris text-center leading-[20px]">
              {datos.participantes.length ? `Solo participan los pagados. Los reservados sin pagar quedan fuera.${r.fecha_sorteo ? ` Fecha prevista: ${fechaMedia(r.fecha_sorteo)}.` : ''}` : MENSAJES.RP06}
            </Text>
            {organizador ? <BotonDegradado texto="Sortear ahora" icono="trophy" onPress={iniciar} cargando={sorteando} deshabilitado={!datos.participantes.length} /> : <Text className="text-[13px] text-gris dark:text-noche-gris text-center">El organizador hace el sorteo.</Text>}
          </Hoja>
        </Aparece>
      )}

      {datos && datos.historial.some((s) => s.anulado_en) ? (
        <Aparece indice={2} className="gap-[12px]">
          <TituloSeccion titulo="Sorteos anulados" subtitulo="Quedan a la vista con su motivo" />
          <Hoja relleno={espacios.m}>
            {datos.historial.filter((s) => s.anulado_en).map((s, i) => (
              <View key={s.id}>
                {i > 0 ? <Separador /> : null}
                <View className="py-[8px] gap-[4px]">
                  <View className="flex-row items-center justify-between gap-[8px]">
                    <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta line-through">{etiqueta(s)} · {s.ganador}</Text>
                    <Insignia texto="Anulado" tono="peligro" />
                  </View>
                  <Text className="text-[12.5px] text-gris dark:text-noche-gris">{comprobanteSorteo(s)} · {fechaMedia(s.fecha.slice(0, 10))}</Text>
                  <Text className="text-[12.5px] text-peligro dark:text-[#F87171]">Motivo: {s.motivo_anulacion}</Text>
                </View>
              </View>
            ))}
          </Hoja>
        </Aparece>
      ) : null}

      <HojaMotivo
        visible={anular}
        titulo="Anular el sorteo"
        explicacion="El resultado no se borra: queda registrado como anulado con tu motivo, y la rifa vuelve a poder sortearse."
        textoBoton="Anular sorteo"
        onCerrar={() => setAnular(false)}
        onConfirmar={async (motivo) => {
          await anularSorteo(db, usuario!.id, datos!.vigente!.id, motivo);
          toast({ texto: 'Sorteo anulado', icono: 'arrow-undo' });
          await recargar();
        }}
      />
    </Pantalla>
  );
}
