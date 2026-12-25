import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { HojaAcceso, HojaVendedor, type FormVendedor } from '../src/components/rifa/HojaVendedor';
import { Avatar, Progreso } from '../src/components/rifa/piezas';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, EncabezadoApp, Hoja, Insignia, Pantalla, Pulsa, Separador, useDialogos } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { borrarVendedor, cambiarAcceso, crearAcceso, guardarVendedor, resumenVendedores, type Vendedor } from '../src/db/vendedores';
import { formatearMonto } from '../src/lib/format';
import { sinTildes } from '../src/lib/historial';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Vendedores del organizador (HU-01, HU-06): alta, edición, acceso propio y lo que debe rendir cada uno. */
export default function Vendedores() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { opciones, confirmar, toast, avisar } = useDialogos();
  const [form, setForm] = useState<FormVendedor | null>(null);
  const [acceso, setAcceso] = useState<Vendedor | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => {
    const lista = await resumenVendedores(db, usuario!.id);
    const activos = await db.getAllAsync<{ id: number; activo: number }>('SELECT v.id, u.activo FROM vendedores v JOIN usuarios u ON u.id = v.usuario_id WHERE v.organizador_id = ?', usuario!.id);
    return lista.map((v) => ({ ...v, activo: activos.find((a) => a.id === v.id)?.activo }));
  });
  const lista = useMemo(() => {
    const q = sinTildes(busqueda.trim());
    return (datos ?? []).filter((v) => !q || sinTildes(v.nombre).includes(q));
  }, [datos, busqueda]);

  function menu(v: NonNullable<typeof datos>[number]) {
    opciones(v.nombre, [
      { icono: 'wallet-outline', texto: 'Ver liquidación', detalle: `Por rendir ${formatearMonto(v.total.porRendir)}`, onPress: () => router.push(`/vendedor/${v.id}`) },
      { icono: 'create-outline', texto: 'Editar datos', onPress: () => setForm({ id: v.id, nombre: v.nombre, telefono: v.telefono ?? '', nota: v.nota ?? '' }) },
      v.usuario_id
        ? { icono: v.activo ? 'lock-closed-outline' : 'lock-open-outline', texto: v.activo ? 'Desactivar acceso' : 'Activar acceso', detalle: `Usuario @${v.usuario}`, onPress: async () => { await cambiarAcceso(db, usuario!.id, v.id, !v.activo); toast({ texto: v.activo ? 'Acceso desactivado' : 'Acceso activado', icono: 'key' }); void recargar(); } }
        : { icono: 'key-outline', texto: 'Dar acceso', detalle: 'Que entre con su propio usuario', onPress: () => setAcceso(v) },
      {
        icono: 'trash-outline',
        texto: 'Borrar vendedor',
        peligro: true,
        onPress: async () => {
          if (!(await confirmar({ titulo: `¿Borrar a ${v.nombre}?`, mensaje: '¿Seguro que quieres borrarlo? Sus números libres vuelven a quedar sin vendedor. Esta acción no se puede deshacer.', peligro: true, textoAceptar: 'Borrar', icono: 'trash-outline' }))) return;
          try {
            await borrarVendedor(db, usuario!.id, v.id);
            toast({ texto: 'Vendedor borrado', icono: 'trash' });
            void recargar();
          } catch (e) {
            void avisar({ titulo: 'No se puede borrar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'aviso' });
          }
        },
      },
    ]);
  }

  // El equipo de vendedores es del organizador: el vendedor que llega por URL ve un aviso.
  if (usuario?.rol !== 'organizador') return <Pantalla encabezado={<EncabezadoApp titulo="Vendedores" onAtras={volver(router)} />}><Aviso titulo="Solo el organizador maneja el equipo" mensaje="Tus números y lo que debes rendir están en Mi liquidación." icono="lock-closed-outline" accion="Ir a mi liquidación" onAccion={() => router.replace('/liquidacion')} /></Pantalla>;

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Vendedores" subtitulo={datos ? `${datos.length} en tu equipo` : undefined} acciones={<BotonRedondo icono="person-add" etiqueta="Nuevo vendedor" onPress={() => setForm({ nombre: '', telefono: '', nota: '' })} />} />}
      barra="vendedores"
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
    >
      {error ? (
        <Aviso titulo="No se pudo cargar" icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : !datos.length ? (
        <Aviso titulo="Todavía no tienes vendedores" mensaje="Suma a quienes te ayudan a vender: les asignas un rango del talonario y sabes cuánto debe rendir cada uno." imagen={imagenes.vacios.vendedores} accion="Agregar vendedor" iconoAccion="person-add" onAccion={() => setForm({ nombre: '', telefono: '', nota: '' })} />
      ) : (
        <>
          {datos.length > 5 ? <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar vendedor" /> : null}
          <Aparece>
            <Hoja relleno={espacios.m}>
              {lista.map((v, i) => (
                <View key={v.id}>
                  {i > 0 ? <Separador /> : null}
                  <View className="flex-row items-center gap-[4px]">
                  <Pulsa onPress={() => router.push(`/vendedor/${v.id}`)} onLongPress={() => menu(v)} accessibilityLabel={`${v.nombre}, vendió ${v.total.vendidos} de ${v.total.asignados}, por rendir ${formatearMonto(v.total.porRendir)}`} accessibilityHint="Mantén presionado para más opciones" className="flex-1 flex-row items-center gap-[12px] py-[8px] min-h-[64px]">
                    <Avatar nombre={v.nombre} />
                    <View className="flex-1 gap-[4px]">
                      <View className="flex-row items-center gap-[6px]">
                        <Text className="text-[15.5px] font-extra text-tinta dark:text-noche-tinta shrink" numberOfLines={1}>{v.nombre}</Text>
                        {v.usuario_id ? <Insignia texto={v.activo ? 'Con acceso' : 'Sin acceso'} tono={v.activo ? 'exito' : 'neutro'} /> : null}
                      </View>
                      <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={1}>Vendió {v.total.vendidos} de {v.total.asignados} · cobró {formatearMonto(v.total.cobrado)}</Text>
                      <Progreso valor={v.total.asignados ? v.total.vendidos / v.total.asignados : 0} alto={6} />
                    </View>
                    <Text className="text-[15px] font-extra" style={{ color: v.total.porRendir > 0 ? colores.peligro : colores.exito }}>{formatearMonto(v.total.porRendir)}</Text>
                  </Pulsa>
                  <Pulsa onPress={() => menu(v)} accessibilityLabel={`Opciones de ${v.nombre}`} className="w-[44px] h-[44px] rounded-pildora items-center justify-center">
                    <Ionicons name="ellipsis-vertical" size={20} color="#64748B" />
                  </Pulsa>
                  </View>
                </View>
              ))}
            </Hoja>
          </Aparece>
        </>
      )}
      <HojaVendedor
        form={form}
        usados={(datos ?? []).filter((v) => v.id !== form?.id).map((v) => v.nombre)}
        onCerrar={() => setForm(null)}
        onGuardar={async (f) => {
          await guardarVendedor(db, usuario!.id, f);
          toast({ texto: f.id ? 'Vendedor actualizado' : 'Vendedor agregado', icono: 'person-add' });
          void recargar();
        }}
      />
      <HojaAcceso
        vendedor={acceso}
        onCerrar={() => setAcceso(null)}
        onCrear={async (u, c) => {
          await crearAcceso(db, usuario!.id, acceso!.id, u, c);
          toast({ texto: `Acceso creado: @${u}`, icono: 'key' });
          void recargar();
        }}
      />
    </Pantalla>
  );
}
