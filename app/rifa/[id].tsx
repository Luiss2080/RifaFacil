import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { Avatar, DatoChip, ImagenCategoria, Progreso } from '../../src/components/rifa/piezas';
import { estadoRifa } from '../../src/components/rifa/TarjetaRifa';
import { Leyenda } from '../../src/components/rifa/Grilla';
import { Text } from '../../src/components/Texto';
import { AccesoRapido, Aparece, Aviso, BotonRedondo, Cargando, Contador, EncabezadoApp, FilaDato, GraficoDona, Hoja, Insignia, Pantalla, Pulsa, Rejilla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { useCarga, volver } from '../../src/components/useCarga';
import { borrarRifa, duplicarRifa, resumenRifa } from '../../src/db/rifas';
import { sorteoVigente } from '../../src/db/sorteos';
import { abrirWhatsapp } from '../../src/lib/compartir';
import { porcionesTalonario } from '../../src/lib/estadisticas';
import { fechaMedia } from '../../src/lib/fechas';
import { formatearMonto } from '../../src/lib/format';
import { etiquetaNumero, liquidar, PLAZOS_RESERVA, redondear, unidad } from '../../src/lib/rifa';
import { colores } from '../../src/theme';
import { espacios } from '../../src/ui/tokens';

/** Detalle de la rifa o pollada: recaudado, estado del talonario, accesos, vendedores y ganador. */
export default function DetalleRifa() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { opciones, confirmar, avisar, toast } = useDialogos();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => {
    const r = await resumenRifa(db, id);
    if (!r) return null;
    const rendiciones = await db.getAllAsync<{ vendedor_id: number; monto: number }>('SELECT vendedor_id, SUM(monto) AS monto FROM rendiciones WHERE rifa_id = ? GROUP BY vendedor_id', id);
    return { ...r, rendiciones, sorteo: await sorteoVigente(db, id) };
  });

  if (datos === null) return <Pantalla encabezado={<EncabezadoApp titulo="Rifa" onAtras={volver(router)} />}><Aviso titulo="Esta rifa ya no existe" icono="alert-circle-outline" accion="Volver" onAccion={volver(router)} /></Pantalla>;

  const r = datos?.rifa;
  const pollada = r?.tipo === 'pollada';
  const vendedores = (() => {
    if (!datos) return [];
    const mapa = new Map<number, { nombre: string; numeros: typeof datos.numeros }>();
    for (const n of datos.numeros) if (n.vendedor_id) mapa.set(n.vendedor_id, { nombre: n.vendedor ?? 'Vendedor', numeros: [...(mapa.get(n.vendedor_id)?.numeros ?? []), n] });
    return [...mapa.entries()].map(([vid, v]) => ({ id: vid, nombre: v.nombre, ...liquidar(r!.precio_numero, v.numeros.map((n) => ({ estado: n.efectivo, pagado: n.pagado })), datos.rendiciones.find((x) => x.vendedor_id === vid)?.monto ?? 0) }));
  })();

  function compartir() {
    if (!r) return;
    const texto = [`${pollada ? 'Pollada' : 'Rifa'} «${r.nombre}»`, `${pollada ? 'Plato' : 'Premio'}: ${r.premio}`, `${unidad(r.tipo, false, true)}: ${formatearMonto(r.precio_numero)}`, r.fecha_sorteo ? `Fecha: ${fechaMedia(r.fecha_sorteo)}${r.lugar ? ` · ${r.lugar}` : ''}` : '', `Quedan ${r.libres} ${unidad(r.tipo, r.libres !== 1)} libres. ¡Pide el tuyo!`].filter(Boolean).join('\n');
    void abrirWhatsapp(null, texto);
  }

  function masOpciones() {
    if (!r || !usuario) return;
    opciones(r.nombre, [
      { icono: 'create-outline', texto: 'Editar datos', detalle: 'Nombre, premio, precio, fecha', onPress: () => router.push(`/rifa-form?id=${id}`) },
      { icono: 'copy-outline', texto: 'Duplicar', detalle: 'Misma configuración, talonario vacío', onPress: async () => { const nuevo = await duplicarRifa(db, usuario.id, id); toast({ texto: 'Copia creada', icono: 'copy' }); router.push(`/rifa/${nuevo}`); } },
      { icono: 'logo-whatsapp', texto: 'Compartir por WhatsApp', detalle: 'Premio, precio y números libres', onPress: compartir },
      {
        icono: 'trash-outline',
        texto: 'Borrar',
        detalle: 'Con todos sus números, pagos y sorteos',
        peligro: true,
        onPress: async () => {
          if (!(await confirmar({ titulo: `¿Borrar «${r.nombre}»?`, mensaje: `¿Seguro que quieres borrarla? Se borran ${r.reservados + r.pagados} ${unidad(r.tipo, true)} vendidos y sus pagos. Esta acción no se puede deshacer.`, peligro: true, textoAceptar: 'Borrar', icono: 'trash-outline' }))) return;
          try {
            await borrarRifa(db, usuario.id, id);
            toast({ texto: 'Rifa borrada', icono: 'trash' });
            router.back();
          } catch (e) {
            void avisar({ titulo: 'No se pudo borrar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
          }
        },
      },
    ]);
  }

  const estado = r ? estadoRifa(r) : null;
  const vendidos = r ? r.reservados + r.pagados : 0;

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={r?.nombre ?? 'Rifa'} subtitulo={r ? `${pollada ? 'Pollada' : 'Rifa'} · ${r.fecha_sorteo ? fechaMedia(r.fecha_sorteo) : 'sin fecha'}` : undefined} onAtras={volver(router)} acciones={<><BotonRedondo icono="logo-whatsapp" etiqueta="Compartir" onPress={compartir} /><BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={masOpciones} /></>} />}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
    >
      {error ? (
        <Aviso titulo="No se pudo cargar" icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos || !r ? (
        <Cargando filas={4} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-[12px]">
              <View className="flex-row items-center gap-[12px]">
                <ImagenCategoria valor={r.categoria} tamano={56} />
                <View className="flex-1">
                  <Text className="text-[13px] text-gris dark:text-noche-gris">{pollada ? 'Plato' : 'Premio'}</Text>
                  <Text className="text-[17px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={2}>{r.premio}</Text>
                </View>
                {estado ? <Insignia texto={estado.texto} tono={estado.tono} /> : null}
              </View>
              <Text className="text-[13px] text-gris dark:text-noche-gris">Recaudado</Text>
              <Contador valor={r.recaudado} className="text-[38px] font-extra text-tinta dark:text-noche-tinta -tracking-[1px]" adjustsFontSizeToFit numberOfLines={1} />
              <Progreso valor={r.total_numeros ? vendidos / r.total_numeros : 0} />
              <View className="flex-row gap-[8px]">
                <DatoChip icono="ticket" etiqueta="Vendidos" valor={`${vendidos} de ${r.total_numeros}`} />
                <DatoChip icono="time" etiqueta="Por cobrar" valor={formatearMonto(r.porCobrar)} tono={r.porCobrar > 0 ? 'peligro' : 'exito'} />
              </View>
            </Hoja>
          </Aparece>

          {datos.sorteo ? (
            <Aparece indice={1}>
              <Pulsa onPress={() => router.push(`/sorteo/${id}`)} accessibilityLabel={`Ganador: ${datos.sorteo.ganador}`} className="bg-oscuro rounded-tarjeta p-[16px] flex-row items-center gap-[12px] shadow-hoja">
                <View className="w-[56px] h-[56px] rounded-[18px] bg-dorado items-center justify-center">
                  <Text className="text-[18px] font-extra text-oscuro">{datos.sorteo.numero_ganador}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-[13px] text-claro font-negrita">Ganó el {etiquetaNumero(datos.sorteo.numero_ganador, r.total_numeros, r.tipo)}</Text>
                  <Text className="text-[18px] font-extra text-white" numberOfLines={1}>{datos.sorteo.ganador}</Text>
                  <Text className="text-[12px] text-claro">Sorteo registrado el {fechaMedia(datos.sorteo.fecha)}</Text>
                </View>
              </Pulsa>
            </Aparece>
          ) : null}

          <Aparece indice={1} className="flex-row gap-[12px]">
            <AccesoRapido icono="grid" titulo="Talonario" detalle={`${r.libres} libres`} onPress={() => router.push(`/talonario/${id}`)} />
            <AccesoRapido icono="cash" titulo="Cobrar" detalle={`${r.reservados} reservados`} onPress={() => router.push(`/cobros?rifa=${id}`)} />
            {pollada ? <AccesoRapido icono="restaurant" titulo="Entregas" detalle={`${r.entregadas} de ${vendidos}`} onPress={() => router.push(`/entregas/${id}`)} /> : <AccesoRapido icono="trophy" titulo="Sorteo" detalle={r.sorteada ? 'ver resultado' : `${r.pagados} participan`} onPress={() => router.push(`/sorteo/${id}`)} />}
          </Aparece>

          <Rejilla gap={espacios.l}>
            <Aparece indice={2} className="gap-[12px]">
              <TituloSeccion titulo="Estado del talonario" />
              <Hoja relleno={espacios.l} className="gap-[12px]">
                <GraficoDona porciones={porcionesTalonario(r)} centro={`${r.porcentaje}%`} subCentro="vendido" />
                <Leyenda conteo={{ libre: r.libres, reservado: r.reservados, pagado: r.pagados }} />
              </Hoja>
            </Aparece>
            <Aparece indice={3} className="gap-[12px]">
              <TituloSeccion titulo="Datos" />
              <Hoja relleno={espacios.l}>
                <FilaDato etiqueta={`Precio por ${unidad(r.tipo)}`} valor={formatearMonto(r.precio_numero)} />
                <FilaDato etiqueta="Si se vende todo" valor={formatearMonto(redondear(r.precio_numero * r.total_numeros))} />
                <FilaDato etiqueta="Lugar" valor={r.lugar ?? 'Sin indicar'} />
                <FilaDato etiqueta="La reserva sin pago vence" valor={PLAZOS_RESERVA.find((p) => p.valor === r.horas_reserva)?.texto ?? `${r.horas_reserva} horas`} />
                {pollada ? <FilaDato etiqueta="Raciones entregadas" valor={`${r.entregadas} de ${vendidos}`} separador={false} /> : <FilaDato etiqueta="Entran al sorteo" valor={`${r.pagados} pagados`} separador={false} />}
              </Hoja>
            </Aparece>
          </Rejilla>

          <Aparece indice={4} className="gap-[12px]">
            <TituloSeccion titulo="Vendedores" subtitulo="Vendido, cobrado y por rendir en esta rifa" accion="Asignar" onAccion={() => router.push(`/talonario/${id}?asignar=1`)} />
            {vendedores.length ? (
              <Hoja relleno={espacios.m}>
                {vendedores.map((v, i) => (
                  <View key={v.id}>
                    {i > 0 ? <Separador /> : null}
                    <Pulsa onPress={() => router.push(`/vendedor/${v.id}`)} accessibilityLabel={`${v.nombre}: vendió ${v.vendidos} de ${v.asignados}, por rendir ${formatearMonto(v.porRendir)}`} className="flex-row items-center gap-[12px] py-[8px] min-h-[60px]">
                      <Avatar nombre={v.nombre} />
                      <View className="flex-1 gap-[4px]">
                        <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{v.nombre}</Text>
                        <Text className="text-[12.5px] text-gris dark:text-noche-gris">Vendió {v.vendidos} de {v.asignados} · cobró {formatearMonto(v.cobrado)}</Text>
                        <Progreso valor={v.asignados ? v.vendidos / v.asignados : 0} alto={6} />
                      </View>
                      <View className="items-end">
                        <Text className="text-[12px] text-gris dark:text-noche-gris">Por rendir</Text>
                        <Text className="text-[15px] font-extra" style={{ color: v.porRendir > 0 ? colores.peligro : colores.exito }}>{formatearMonto(v.porRendir)}</Text>
                      </View>
                    </Pulsa>
                  </View>
                ))}
              </Hoja>
            ) : (
              <Aviso titulo="Sin vendedores en esta rifa" mensaje="Reparte rangos del talonario para saber qué números tiene cada uno." icono="people-outline" accion="Asignar números" onAccion={() => router.push(`/talonario/${id}?asignar=1`)} />
            )}
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
