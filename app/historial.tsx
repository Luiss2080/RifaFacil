import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, Share, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, Contador, EncabezadoApp, Hoja, IconoMarca, Pantalla, Pulsa, Separador, useDialogos } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { useTramos, VerMas } from '../src/components/useTramos';
import { usePaleta } from '../src/components/vista';
import { movimientos } from '../src/db/historial';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { agruparPorFecha, filtrarMovimientos, TIPOS_MOVIMIENTO, totales, type FiltroMovimiento, type Movimiento, type Orden, type TipoMovimiento } from '../src/lib/historial';
import { usePreferencias } from '../src/preferencias';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

const ORDENES: { valor: Orden; texto: string; icono: keyof typeof Ionicons.glyphMap }[] = [
  { valor: 'reciente', texto: 'Más recientes primero', icono: 'arrow-down' },
  { valor: 'antiguo', texto: 'Más antiguos primero', icono: 'arrow-up' },
  { valor: 'monto', texto: 'Monto más alto primero', icono: 'cash' },
];
const hora = (iso: string) => new Date(iso).toLocaleString('es-BO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

/** Historial: pagos, anulaciones, entregas, rendiciones y sorteos, con filtros, búsqueda, orden y fechas. */
export default function Historial() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { prefs, cambiar } = usePreferencias();
  const { opciones } = useDialogos();
  const pal = usePaleta();
  const { datos, error, recargar, refrescar, refrescando } = useCarga(() => movimientos(db, usuario!.id, usuario!.rol));
  const [tipo, setTipo] = useState<FiltroMovimiento>('todos');
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState<Orden>('reciente');
  const [rifaId, setRifaId] = useState<number | null>(null);
  const hoy = hoyISO();

  const lista = filtrarMovimientos(datos ?? [], { tipo, busqueda, rifaId, orden });
  const t = totales(lista);
  const { visibles: filas, quedan, verMas } = useTramos(lista, `${tipo}|${busqueda}|${rifaId}|${orden}`);
  const rifas = [...new Map((datos ?? []).map((m) => [m.rifaId, m.rifa])).entries()];
  const rifaNombre = rifas.find(([id]) => id === rifaId)?.[1];
  const secciones = prefs.agruparHistorial && orden !== 'monto' ? agruparPorFecha(filas, hoy) : [{ titulo: '', items: filas }];
  const contar = (f: FiltroMovimiento) => filtrarMovimientos(datos ?? [], { tipo: f, busqueda: '', rifaId }).length;

  function compartirLista() {
    const lineas = lista.slice(0, 60).map((m) => `${hora(m.fecha)} · ${m.titulo} · ${m.rifa}${m.monto ? ` · ${formatearMonto(m.monto)}` : ''}`);
    void Share.share({ message: `Historial RifaFácil${rifaNombre ? ` · ${rifaNombre}` : ''}\n\n${lineas.join('\n')}\n\nCobrado: ${formatearMonto(t.cobrado)} · Rendido: ${formatearMonto(t.rendido)}` });
  }

  function menuRifas() {
    opciones('Filtrar por rifa', [{ icono: 'apps', texto: 'Todas', elegida: rifaId == null, onPress: () => setRifaId(null) }, ...rifas.map(([id, nombre]) => ({ icono: 'ticket-outline' as const, texto: nombre, elegida: rifaId === id, onPress: () => setRifaId(id) }))]);
  }

  function menuOpciones() {
    opciones('Opciones del historial', [
      ...ORDENES.map((o) => ({ icono: o.icono, texto: o.texto, elegida: orden === o.valor, onPress: () => setOrden(o.valor) })),
      { icono: 'ticket', texto: rifaNombre ? `Rifa: ${rifaNombre}` : 'Filtrar por rifa', detalle: 'Ver solo una', onPress: () => setTimeout(menuRifas, 350) },
      { icono: prefs.agruparHistorial ? 'list' : 'calendar', texto: prefs.agruparHistorial ? 'No agrupar por fecha' : 'Agrupar por fecha', onPress: () => void cambiar({ agruparHistorial: !prefs.agruparHistorial }) },
      { icono: 'share-social', texto: 'Compartir lo que se ve', detalle: `${lista.length} movimientos`, onPress: compartirLista },
    ]);
  }

  function menuFila(m: Movimiento) {
    opciones(m.titulo, [
      { icono: 'open-outline', texto: 'Abrir', onPress: () => router.push(m.ruta as never) },
      { icono: 'ticket', texto: `Solo ${m.rifa}`, onPress: () => setRifaId(m.rifaId) },
      { icono: 'share-social', texto: 'Compartir', onPress: () => void Share.share({ message: `${m.titulo} · ${m.rifa} · ${m.detalle} · ${hora(m.fecha)}${m.monto ? ` · ${formatearMonto(m.monto)}` : ''}` }) },
    ]);
  }

  return (
    <Pantalla
      alFinal={verMas}
      encabezado={<EncabezadoApp titulo="Historial" subtitulo="Todo lo que pasó en tus rifas" onAtras={volver(router)} acciones={<BotonRedondo icono="options" etiqueta="Ordenar y filtrar" onPress={menuOpciones} />} />}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
    >
      <Aparece>
        <Hoja className="gap-[12px]">
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar comprador, número o rifa" />
          <Chips<FiltroMovimiento>
            etiqueta="Filtrar por tipo"
            valor={tipo}
            onCambiar={setTipo}
            opciones={[{ valor: 'todos', texto: 'Todo', contador: datos ? contar('todos') : undefined }, ...(Object.keys(TIPOS_MOVIMIENTO) as TipoMovimiento[]).map((k) => ({ valor: k, texto: TIPOS_MOVIMIENTO[k].texto, icono: `${TIPOS_MOVIMIENTO[k].icono}-outline` as keyof typeof Ionicons.glyphMap }))]}
          />
          {rifaNombre ? (
            <Pulsa onPress={() => setRifaId(null)} accessibilityLabel={`Quitar filtro ${rifaNombre}`} className="flex-row items-center gap-[6px] self-start bg-crema dark:bg-noche-suave rounded-pildora px-[12px] py-[6px]">
              <Ionicons name="ticket" size={15} color={pal.marca} />
              <Text className="text-[13.5px] font-extra text-marca dark:text-noche-marca">{rifaNombre}</Text>
              <Ionicons name="close-circle" size={17} color={pal.marca} />
            </Pulsa>
          ) : null}
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={5} />
      ) : !datos.length ? (
        <Aviso titulo="Todavía no hay movimientos" mensaje="Los pagos, entregas, rendiciones y sorteos van a aparecer aquí." imagen={imagenes.vacios.historial} />
      ) : !lista.length ? (
        <Aviso titulo="Sin resultados" mensaje="No hay movimientos con ese filtro." imagen={imagenes.vacios.busqueda} accion="Quitar filtros" onAccion={() => { setTipo('todos'); setBusqueda(''); setRifaId(null); }} />
      ) : (
        <>
          <Aparece indice={1} className="flex-row gap-[12px]">
            <View className="flex-1 bg-white dark:bg-noche-superficie rounded-tarjeta p-[16px] gap-[2px]">
              <Text className="text-[12.5px] text-gris dark:text-noche-gris font-negrita">Cobrado</Text>
              <Contador valor={t.cobrado} className="text-[20px] font-extra text-marca dark:text-noche-marca" numberOfLines={1} adjustsFontSizeToFit />
            </View>
            <View className="flex-1 bg-white dark:bg-noche-superficie rounded-tarjeta p-[16px] gap-[2px]">
              <Text className="text-[12.5px] text-gris dark:text-noche-gris font-negrita">Rendido</Text>
              <Contador valor={t.rendido} className="text-[20px] font-extra text-exito dark:text-[#4ADE80]" numberOfLines={1} adjustsFontSizeToFit />
            </View>
          </Aparece>
          {secciones.map((s, si) => (
            <Aparece key={s.titulo || 'todo'} indice={si + 2} className="gap-[8px]">
              {s.titulo ? <Text className="text-[13px] font-extra text-gris dark:text-noche-gris uppercase tracking-[0.6px] ml-[4px]">{s.titulo}</Text> : null}
              <Hoja relleno={espacios.m}>
                {s.items.map((m, i) => {
                  const info = TIPOS_MOVIMIENTO[m.tipo];
                  return (
                    <View key={m.id}>
                      {i > 0 ? <Separador /> : null}
                      <Pulsa onPress={() => router.push(m.ruta as never)} onLongPress={() => menuFila(m)} accessibilityLabel={`${m.titulo}, ${m.rifa}, ${formatearMonto(m.monto)}, ${hora(m.fecha)}`} accessibilityHint="Mantén presionado para más opciones" className="flex-row items-center gap-[12px] py-[8px] min-h-[64px]">
                        <IconoMarca icono={info.icono as keyof typeof Ionicons.glyphMap} tamano={44} variante={m.tipo === 'anulacion' ? 'suave' : m.tipo === 'sorteo' ? 'oscuro' : 'marca'} />
                        <View className="flex-1 gap-[2px]">
                          <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{m.titulo}</Text>
                          <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={1}>{m.rifa} · {m.detalle}</Text>
                          <Text className="text-[12.5px] text-gris dark:text-noche-gris">{hora(m.fecha)}</Text>
                        </View>
                        {m.monto ? (
                          <Text className={`text-[14.5px] font-extra ${m.tipo === 'anulacion' ? 'line-through text-peligro dark:text-[#F87171]' : 'text-marca dark:text-noche-marca'}`}>{formatearMonto(m.monto)}</Text>
                        ) : null}
                      </Pulsa>
                    </View>
                  );
                })}
              </Hoja>
            </Aparece>
          ))}
          <VerMas quedan={quedan} onPress={verMas} />
        </>
      )}
    </Pantalla>
  );
}
