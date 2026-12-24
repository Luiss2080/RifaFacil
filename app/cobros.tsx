import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Avatar } from '../src/components/rifa/piezas';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, Buscador, Cargando, Chips, Contador, EncabezadoApp, Hoja, Insignia, Pantalla, Pulsa, Separador, TituloSeccion } from '../src/components/ui';
import { useCarga } from '../src/components/useCarga';
import { pendientes, type Pendiente } from '../src/db/extras';
import { abrirWhatsapp } from '../src/lib/compartir';
import { formatearMonto } from '../src/lib/format';
import { sinTildes } from '../src/lib/historial';
import { textoRecordatorio } from '../src/lib/mensajes';
import { redondear } from '../src/lib/rifa';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

type Filtro = 'todos' | 'vencen' | 'abono' | 'sin';

const horasPara = (iso: string | null) => (iso ? (new Date(iso).getTime() - Date.now()) / 3_600_000 : Infinity);

function textoVence(p: Pendiente) {
  if (p.pagado > 0) return `Abonó ${formatearMonto(p.pagado)} · no vence`;
  const h = horasPara(p.reservado_hasta);
  if (h === Infinity) return 'Reserva sin vencimiento';
  if (h < 1) return 'Vence en menos de una hora';
  if (h < 24) return `Vence en ${Math.round(h)} h`;
  return `Vence en ${Math.round(h / 24)} días`;
}

/** Cobros (HU-03): reservas sin pagar y deudas con abono. Se cobra al tocar y se recuerda por WhatsApp. */
export default function Cobros() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const params = useLocalSearchParams<{ rifa?: string }>();
  const [rifa, setRifa] = useState<number | null>(params.rifa ? Number(params.rifa) : null);
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [busqueda, setBusqueda] = useState('');
  const { datos, error, recargar, refrescar, refrescando } = useCarga(() => pendientes(db, usuario!.id, usuario!.rol));

  const rifas = useMemo(() => [...new Map((datos ?? []).map((p) => [p.rifa_id, p.rifa])).entries()], [datos]);
  const lista = useMemo(() => {
    const q = sinTildes(busqueda.trim());
    return (datos ?? []).filter((p) => {
      if (rifa && p.rifa_id !== rifa) return false;
      if (filtro === 'vencen' && !(p.pagado === 0 && horasPara(p.reservado_hasta) < 24)) return false;
      if (filtro === 'abono' && p.pagado === 0) return false;
      if (filtro === 'sin' && p.pagado > 0) return false;
      return !q || sinTildes(`${p.comprador ?? ''} ${p.numero}`).includes(q);
    });
  }, [datos, rifa, filtro, busqueda]);
  const total = redondear(lista.reduce((s, p) => s + p.saldo, 0));

  // Un mismo comprador con varios números recibe un solo recordatorio.
  function recordar(p: Pendiente) {
    const suyos = (datos ?? []).filter((x) => x.rifa_id === p.rifa_id && x.comprador === p.comprador);
    void abrirWhatsapp(p.telefono, textoRecordatorio({ comprador: p.comprador ?? '', rifa: p.rifa, numeros: suyos.map((x) => x.etiqueta), saldo: redondear(suyos.reduce((s, x) => s + x.saldo, 0)), vence: p.pagado ? null : p.reservado_hasta }));
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Por cobrar" subtitulo="Reservas y saldos pendientes" />}
      barra="centro"
      solape={28}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
    >
      {error ? (
        <Aviso titulo="No se pudo cargar" icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={4} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-[4px]">
              <Text className="text-[14px] text-gris dark:text-noche-gris">Te falta cobrar</Text>
              <Contador valor={total} className="text-[38px] font-extra text-tinta dark:text-noche-tinta -tracking-[1px]" />
              <Text className="text-[13px] text-gris dark:text-noche-gris">
                {lista.length} {lista.length === 1 ? 'número reservado' : 'números reservados'}. Una reserva sin abono se libera sola al vencer.
              </Text>
            </Hoja>
          </Aparece>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar comprador o número" />
          <Chips<Filtro>
            etiqueta="Filtrar cobros"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todos', texto: 'Todos', contador: datos.length },
              { valor: 'vencen', texto: 'Vencen hoy', icono: 'alarm' },
              { valor: 'abono', texto: 'Con abono', icono: 'wallet' },
              { valor: 'sin', texto: 'Sin pagar', icono: 'time' },
            ]}
          />
          {rifas.length > 1 ? <Chips<number> etiqueta="Rifa" valor={rifa} onCambiar={(v) => setRifa(v === rifa ? null : v)} opciones={rifas.map(([id, nombre]) => ({ valor: id, texto: nombre, icono: 'ticket' as const }))} /> : null}
          {!datos.length ? (
            <Aviso titulo="Nada por cobrar" mensaje="Todos tus números vendidos están pagados. Cuando reserves uno sin pago, aparece aquí." imagen={imagenes.vacios.cobros} />
          ) : !lista.length ? (
            <Aviso titulo="Sin resultados" mensaje="Prueba con otro filtro." imagen={imagenes.vacios.busqueda} accion="Ver todos" onAccion={() => { setFiltro('todos'); setRifa(null); setBusqueda(''); }} />
          ) : (
            <Aparece indice={1} className="gap-[12px]">
              <TituloSeccion titulo="Pendientes" subtitulo="Los que vencen antes van primero" />
              <Hoja relleno={espacios.m}>
                {lista.map((p, i) => (
                  <View key={p.id}>
                    {i > 0 ? <Separador /> : null}
                    <View className="flex-row items-center gap-[12px] py-[8px]">
                      <Pulsa onPress={() => router.push(`/numero/${p.id}`)} accessibilityLabel={`${p.etiqueta} de ${p.comprador}, debe ${formatearMonto(p.saldo)}`} className="flex-1 flex-row items-center gap-[12px] min-h-[60px]">
                        <Avatar nombre={p.comprador ?? '?'} />
                        <View className="flex-1 gap-[2px]">
                          <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{p.comprador}</Text>
                          <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={1}>{p.etiqueta} · {p.rifa}</Text>
                          <Text className="text-[12.5px]" style={{ color: p.pagado === 0 && horasPara(p.reservado_hasta) < 24 ? colores.peligro : "#64748B" }} numberOfLines={1}>{textoVence(p)}</Text>
                        </View>
                        <Insignia texto={formatearMonto(p.saldo)} tono={p.pagado > 0 ? 'aviso' : 'peligro'} />
                      </Pulsa>
                      {p.telefono ? (
                        <Pulsa onPress={() => recordar(p)} accessibilityLabel={`Recordarle a ${p.comprador} por WhatsApp`} className="w-[44px] h-[44px] rounded-pildora bg-crema dark:bg-noche-suave items-center justify-center">
                          <Ionicons name="logo-whatsapp" size={22} color="#16A34A" />
                        </Pulsa>
                      ) : null}
                    </View>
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

