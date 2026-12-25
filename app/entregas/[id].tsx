import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { Progreso } from '../../src/components/rifa/piezas';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, Buscador, Cargando, Chips, Contador, EncabezadoApp, Hoja, Insignia, Pantalla, Pulsa, Separador, useDialogos } from '../../src/components/ui';
import { useCarga, volver } from '../../src/components/useCarga';
import { puedeVerRifa, resumenRifa, type NumeroTalonario } from '../../src/db/rifas';
import { deshacerEntrega, entregar } from '../../src/db/ventas';
import { formatearMonto } from '../../src/lib/format';
import { sinTildes } from '../../src/lib/historial';
import { etiquetaNumero, MENSAJES, saldo } from '../../src/lib/rifa';
import { colores } from '../../src/theme';
import { imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

type Filtro = 'pendientes' | 'entregadas' | 'todas';
const hora = (iso: string) => new Date(iso).toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' });

/** Entregas de la pollada (HU-04): platos vendidos contra entregados, con aviso si se entrega sin pagar. */
export default function Entregas() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { confirmar, toast, avisar } = useDialogos();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [filtro, setFiltro] = useState<Filtro>('pendientes');
  const [busqueda, setBusqueda] = useState('');
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => ((await puedeVerRifa(db, usuario, id)) ? await resumenRifa(db, id) : null));
  const organizador = usuario?.rol === 'organizador';

  const vendidos = useMemo(() => (datos?.numeros ?? []).filter((n) => n.efectivo !== 'libre'), [datos]);
  const lista = useMemo(() => {
    const q = sinTildes(busqueda.trim());
    return vendidos.filter((n) => {
      if (filtro === 'pendientes' && n.entregada_en) return false;
      if (filtro === 'entregadas' && !n.entregada_en) return false;
      return !q || String(n.numero) === q || sinTildes(n.comprador ?? '').includes(q);
    });
  }, [vendidos, filtro, busqueda]);

  if (datos === null) return <Pantalla encabezado={<EncabezadoApp titulo="Entregas" onAtras={volver(router)} />}><Aviso titulo="Esta pollada ya no existe" icono="alert-circle-outline" accion="Volver" onAccion={volver(router)} /></Pantalla>;
  const r = datos?.rifa;
  const entregadas = vendidos.filter((n) => n.entregada_en).length;

  async function marcar(n: NumeroTalonario) {
    if (!usuario || !r) return;
    if (n.entregada_en) {
      if (!organizador) return toast({ texto: `Entregada a las ${hora(n.entregada_en)}`, icono: 'checkmark-circle' });
      if (!(await confirmar({ titulo: 'Deshacer entrega', mensaje: `La ración ${n.numero} de ${n.comprador} vuelve a pendientes.`, textoAceptar: 'Deshacer', icono: 'arrow-undo' }))) return;
      await deshacerEntrega(db, usuario.id, n.id);
      toast({ texto: 'Entrega deshecha', icono: 'arrow-undo' });
      return void recargar();
    }
    let confirmado = false;
    if (n.efectivo !== 'pagado') {
      confirmado = await confirmar({ titulo: 'Ración sin pagar', mensaje: `${MENSAJES.RP04} ${n.comprador} debe ${formatearMonto(saldo(r.precio_numero, n.pagado))}. ¿La entregas igual?`, textoAceptar: 'Entregar igual', icono: 'alert-circle-outline', peligro: true });
      if (!confirmado) return;
    }
    try {
      await entregar(db, { usuarioId: usuario.id, rol: usuario.rol }, n.id, confirmado);
      toast({ texto: `Ración ${n.numero} entregada`, icono: 'restaurant' });
      void recargar();
    } catch (e) {
      void avisar({ titulo: 'No se pudo entregar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Entregas" subtitulo={r?.nombre} onAtras={volver(router)} />} refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}>
      {error ? (
        <Aviso titulo="No se pudo cargar" icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos || !r ? (
        <Cargando filas={4} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-[8px]">
              <Text className="text-[14px] text-gris dark:text-noche-gris">Raciones entregadas</Text>
              <View className="flex-row items-end gap-[8px]">
                <Contador valor={entregadas} formato={(v) => String(Math.round(v))} className="text-[40px] font-extra text-tinta dark:text-noche-tinta" />
                <Text className="text-[18px] font-negrita text-gris dark:text-noche-gris mb-[8px]">de {vendidos.length} vendidas</Text>
              </View>
              <Progreso valor={vendidos.length ? entregadas / vendidos.length : 0} />
              <Text className="text-[13px] text-gris dark:text-noche-gris">Toca una ración para entregarla. Si no está pagada, te pedimos confirmar.</Text>
            </Hoja>
          </Aparece>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar número o nombre" />
          <Chips<Filtro>
            etiqueta="Filtrar entregas"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'pendientes', texto: 'Pendientes', icono: 'time', contador: vendidos.length - entregadas },
              { valor: 'entregadas', texto: 'Entregadas', icono: 'checkmark-done', contador: entregadas },
              { valor: 'todas', texto: 'Todas', contador: vendidos.length },
            ]}
          />
          {!vendidos.length ? (
            <Aviso titulo="Todavía no hay raciones vendidas" mensaje="Cuando vendas platos, aparecen aquí para entregarlos el día de la pollada." imagen={imagenes.vacios.entregas} accion="Ir al talonario" onAccion={() => router.push(`/talonario/${id}`)} />
          ) : !lista.length ? (
            <Aviso titulo={filtro === 'pendientes' ? '¡Todo entregado!' : 'Sin resultados'} mensaje={filtro === 'pendientes' ? 'No queda ninguna ración por entregar.' : 'Prueba con otra búsqueda.'} imagen={imagenes.vacios.entregas} />
          ) : (
            <Aparece indice={1}>
              <Hoja relleno={espacios.m}>
                {lista.map((n, i) => (
                  <View key={n.id}>
                    {i > 0 ? <Separador /> : null}
                    <Pulsa onPress={() => marcar(n)} accessibilityLabel={`Ración ${n.numero} de ${n.comprador}${n.entregada_en ? ', entregada' : ', pendiente'}`} className="flex-row items-center gap-[12px] py-[8px] min-h-[60px]">
                      <View className={`w-[48px] h-[48px] rounded-[14px] items-center justify-center ${n.entregada_en ? 'bg-[#DCFCE7]' : 'bg-crema dark:bg-noche-suave'}`}>
                        <Text className={`text-[16px] font-extra ${n.entregada_en ? 'text-[#15803D]' : 'text-marca dark:text-noche-marca'}`}>{n.numero}</Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{n.comprador}</Text>
                        <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={1}>
                          {etiquetaNumero(n.numero, r.total_numeros, r.tipo)}
                          {n.entregada_en ? ` · entregada ${hora(n.entregada_en)}` : n.vendedor ? ` · vendió ${n.vendedor.split(' ')[0]}` : ''}
                        </Text>
                      </View>
                      {n.entregada_en ? <Insignia texto="Entregada" tono="exito" icono="checkmark-circle" /> : n.efectivo === 'pagado' ? <Insignia texto="Pagada" tono="exito" /> : <Insignia texto={`Debe ${formatearMonto(saldo(r.precio_numero, n.pagado))}`} tono="peligro" />}
                    </Pulsa>
                  </View>
                ))}
              </Hoja>
            </Aparece>
          )}
        </>
      )}
    </Pantalla>
  );
}
