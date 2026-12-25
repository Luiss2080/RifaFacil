import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../../src/auth';
import { COLORES_ESTADO } from '../../src/components/rifa/Grilla';
import { Progreso } from '../../src/components/rifa/piezas';
import { FormPago } from '../../src/components/numero/FormPago';
import { FormVenta } from '../../src/components/numero/FormVenta';
import { HojaMotivo } from '../../src/components/numero/HojaMotivo';
import { ListaPagos } from '../../src/components/numero/ListaPagos';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, FilaDato, Hoja, Insignia, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { useCarga, volver } from '../../src/components/useCarga';
import { usePaleta } from '../../src/components/vista';
import { numeroPorId, obtenerRifa } from '../../src/db/rifas';
import { anularPago, entregar, extenderReserva, liberar, pagosDe, registrarPago, reservar, type Actor } from '../../src/db/ventas';
import { abrirWhatsapp } from '../../src/lib/compartir';
import { formatearMonto } from '../../src/lib/format';
import { ocultarTelefono, textoRecordatorio } from '../../src/lib/mensajes';
import { errorLiberar, etiquetaNumero, MENSAJES, PLAZOS_RESERVA, saldo as calcularSaldo } from '../../src/lib/rifa';
import { espacios } from '../../src/ui/tokens';

const fechaHora = (iso: string) => new Date(iso).toLocaleString('es-BO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

/** Detalle del número (HU-02, HU-03, HU-04): reservar, cobrar, anular, liberar, recordar y entregar. */
export default function DetalleNumero() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar, confirmar, toast, opciones } = useDialogos();
  const pal = usePaleta();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [guardando, setGuardando] = useState(false);
  const [anulando, setAnulando] = useState<number | null>(null);
  const { datos, error, recargar } = useCarga(async () => {
    const n = await numeroPorId(db, id);
    if (!n) return null;
    // El vendedor solo abre los números a su cargo (el organizador, los de sus rifas).
    const permiso = usuario?.rol === 'organizador' ? 'SELECT 1 FROM rifas WHERE id = ? AND organizador_id = ?' : 'SELECT 1 FROM vendedores WHERE id = ? AND usuario_id = ?';
    if (!(await db.getFirstAsync(permiso, usuario?.rol === 'organizador' ? n.rifa_id : n.vendedor_id ?? 0, usuario?.id ?? 0))) return null;
    const rifa = await obtenerRifa(db, n.rifa_id);
    const sorteada = !!(await db.getFirstAsync('SELECT 1 FROM sorteos WHERE rifa_id = ? AND anulado_en IS NULL', n.rifa_id));
    return { n, rifa: rifa!, pagos: await pagosDe(db, id), sorteada };
  });
  if (!usuario) return null;
  const actor: Actor = { usuarioId: usuario.id, rol: usuario.rol };

  async function hacer(accion: () => Promise<unknown>, exito: string, icono: 'checkmark-circle' | 'time' | 'lock-open' | 'restaurant' | 'arrow-undo' = 'checkmark-circle') {
    setGuardando(true);
    try {
      await accion();
      toast({ texto: exito, icono });
      await recargar();
    } catch (e) {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  if (datos === null) return <Pantalla encabezado={<EncabezadoApp titulo="Número" onAtras={volver(router)} />}><Aviso titulo="Este número ya no existe" icono="alert-circle-outline" accion="Volver" onAccion={volver(router)} /></Pantalla>;
  const n = datos?.n;
  const rifa = datos?.rifa;
  const etiqueta = n && rifa ? etiquetaNumero(n.numero, rifa.total_numeros, rifa.tipo) : 'Número';
  const pendiente = n && rifa ? calcularSaldo(rifa.precio_numero, n.pagado) : 0;
  const c = n ? COLORES_ESTADO[n.efectivo] : COLORES_ESTADO.libre;
  const pollada = rifa?.tipo === 'pollada';

  async function intentarEntrega() {
    if (!n) return;
    let confirmado = false;
    if (n.efectivo !== 'pagado') {
      confirmado = await confirmar({ titulo: 'Ración sin pagar', mensaje: `${MENSAJES.RP04} Falta cobrar ${formatearMonto(pendiente)}. ¿La entregas igual?`, textoAceptar: 'Entregar igual', icono: 'alert-circle-outline', peligro: true });
      if (!confirmado) return;
    }
    void hacer(() => entregar(db, actor, id, confirmado), 'Ración entregada', 'restaurant');
  }

  function masOpciones() {
    if (!n || !rifa) return;
    opciones(etiqueta, [
      ...(n.efectivo === 'reservado' && !n.pagado ? PLAZOS_RESERVA.map((p) => ({ icono: 'time-outline' as const, texto: `Extender ${p.texto}`, detalle: 'Desde ahora', onPress: () => void hacer(() => extenderReserva(db, actor, id, p.valor), 'Reserva extendida', 'time') })) : []),
      ...(n.efectivo === 'reservado'
        ? [
            {
              icono: 'lock-open-outline' as const,
              texto: 'Liberar número',
              detalle: errorLiberar(n.estado, n.pagado) ?? 'Vuelve a quedar libre para vender',
              peligro: true,
              onPress: async () => {
                const e = errorLiberar(n.estado, n.pagado);
                if (e) return void avisar({ titulo: 'No se puede liberar', mensaje: e, tipo: 'aviso' });
                if (await confirmar({ titulo: `¿Liberar el ${etiqueta}?`, mensaje: `Se borra la reserva de ${n.comprador}.`, textoAceptar: 'Liberar', peligro: true, icono: 'lock-open-outline' })) void hacer(() => liberar(db, actor, id), 'Número liberado', 'lock-open');
              },
            },
          ]
        : []),
    ]);
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={etiqueta} subtitulo={rifa?.nombre} onAtras={volver(router)} acciones={n?.efectivo === 'reservado' && !datos?.sorteada ? <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={masOpciones} /> : undefined} />}
    >
      {error ? (
        <Aviso titulo="No se pudo cargar" icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos || !n || !rifa ? (
        <Cargando filas={4} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} className="gap-[12px]">
              <View className="flex-row items-center gap-[16px]">
                <View className="w-[86px] h-[86px] rounded-[24px] border-[2px] items-center justify-center" style={{ backgroundColor: pal.oscuro ? c.fondoOscuro : c.fondo, borderColor: c.borde }}>
                  <Text className="text-[30px] font-extra" style={{ color: pal.oscuro ? c.textoOscuro : c.texto }}>{n.numero}</Text>
                </View>
                <View className="flex-1 gap-[6px]">
                  <Insignia texto={n.entregada_en ? 'Entregada' : c.nombre} tono={n.entregada_en ? 'exito' : n.efectivo === 'pagado' ? 'exito' : n.efectivo === 'reservado' ? 'aviso' : 'neutro'} icono={n.efectivo === 'pagado' ? 'checkmark-circle' : n.efectivo === 'reservado' ? 'time' : 'ellipse-outline'} />
                  <Text className="text-[18px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{n.efectivo === 'libre' ? 'Disponible' : n.comprador}</Text>
                  <Text className="text-[13px] text-gris dark:text-noche-gris">{formatearMonto(rifa.precio_numero)} · {n.vendedor ? `a cargo de ${n.vendedor}` : 'sin vendedor'}</Text>
                </View>
              </View>
              {n.efectivo !== 'libre' ? (
                <>
                  <Progreso valor={rifa.precio_numero ? n.pagado / rifa.precio_numero : 0} />
                  <FilaDato etiqueta="Pagado" valor={formatearMonto(n.pagado)} />
                  <FilaDato etiqueta="Saldo" valor={formatearMonto(pendiente)} color={pendiente > 0 ? '#DC2626' : undefined} />
                  {n.telefono ? <FilaDato etiqueta="Celular" valor={usuario.rol === 'organizador' ? n.telefono : ocultarTelefono(n.telefono)} /> : null}
                  {n.efectivo === 'reservado' ? <FilaDato etiqueta="Reserva" valor={n.pagado > 0 ? 'Con abono: no vence' : n.reservado_hasta ? `Vence ${fechaHora(n.reservado_hasta)}` : 'Sin vencimiento'} separador={false} /> : null}
                  {n.entregada_en ? <FilaDato etiqueta="Entregada" valor={fechaHora(n.entregada_en)} separador={false} /> : null}
                </>
              ) : null}
            </Hoja>
          </Aparece>

          {datos.sorteada ? (
            <Aviso titulo="La rifa ya se sorteó" mensaje="Este número ya no se puede reservar ni cobrar." icono="trophy-outline" />
          ) : n.efectivo === 'libre' ? (
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-[16px]">
                <TituloSeccion titulo="Vender este número" subtitulo="Un número no se asigna dos veces" />
                <FormVenta
                  precio={rifa.precio_numero}
                  horasPorDefecto={rifa.horas_reserva}
                  guardando={guardando}
                  onReservar={(d) => void hacer(() => reservar(db, actor, id, d), 'Número reservado', 'time')}
                  onVender={(d) => void hacer(async () => { const p = await registrarPago(db, actor, id, { monto: rifa.precio_numero, medio: d.medio, comprador: d.comprador, telefono: d.telefono }); router.push(`/comprobante/${p}`); }, 'Vendido y cobrado')}
                />
              </Hoja>
            </Aparece>
          ) : n.efectivo === 'reservado' ? (
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-[16px]">
                <TituloSeccion titulo="Registrar pago" subtitulo="Cuando completa el precio, pasa a pagado" />
                <FormPago key={pendiente} saldo={pendiente} guardando={guardando} onPagar={(d) => void hacer(async () => { const p = await registrarPago(db, actor, id, d); router.push(`/comprobante/${p}`); }, 'Pago registrado')} />
                {n.telefono ? <BotonDegradado texto="Recordarle por WhatsApp" icono="logo-whatsapp" variante="contorno" onPress={() => void abrirWhatsapp(n.telefono, textoRecordatorio({ comprador: n.comprador ?? '', rifa: rifa.nombre, numeros: [etiqueta], saldo: pendiente, vence: n.pagado ? null : n.reservado_hasta }))} /> : null}
              </Hoja>
            </Aparece>
          ) : null}

          {pollada && n.efectivo !== 'libre' && !n.entregada_en ? (
            <BotonDegradado texto="Entregar ración" icono="restaurant" onPress={intentarEntrega} cargando={guardando} />
          ) : null}

          <ListaPagos pagos={datos.pagos} puedeAnular={!datos.sorteada} onAnular={setAnulando} />
          {n.efectivo === 'pagado' ? (
            <View className="flex-row items-center gap-[8px] px-[4px]">
              <Ionicons name="shield-checkmark" size={16} color={pal.gris} />
              <Text className="text-[12.5px] text-gris dark:text-noche-gris flex-1">{MENSAJES.RP02} Para corregirlo, anula el pago con un motivo.</Text>
            </View>
          ) : null}

          <HojaMotivo
            visible={anulando != null}
            titulo="Anular pago"
            explicacion={`${MENSAJES.RP03} El pago no se borra: queda en el historial como anulado.`}
            textoBoton="Anular pago"
            onCerrar={() => setAnulando(null)}
            onConfirmar={async (motivo) => {
              await anularPago(db, actor, anulando!, motivo);
              toast({ texto: 'Pago anulado: el número volvió a reservado', icono: 'arrow-undo' });
              await recargar();
            }}
          />
        </>
      )}
    </Pantalla>
  );
}
