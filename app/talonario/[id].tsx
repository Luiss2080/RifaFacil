import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { Grilla, Leyenda } from '../../src/components/rifa/Grilla';
import { HojaAsignar } from '../../src/components/rifa/HojaAsignar';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, useDialogos } from '../../src/components/ui';
import { useCarga, volver } from '../../src/components/useCarga';
import { puedeVerRifa, resumenRifa, type NumeroTalonario } from '../../src/db/rifas';
import { fichasDeUsuario, listarVendedores } from '../../src/db/vendedores';
import { liberarVencidas } from '../../src/db/ventas';
import { sinTildes } from '../../src/lib/historial';
import { etiquetaNumero, type EstadoNumero } from '../../src/lib/rifa';
import { colores } from '../../src/theme';
import { imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

type Filtro = 'todos' | EstadoNumero | 'mios' | 'saldo';

/**
 * Talonario (HU-01 y HU-02): la grilla con libres, reservados y pagados. El organizador reparte rangos a
 * sus vendedores; el vendedor solo toca los números a su cargo. Tocar un número abre su detalle.
 */
export default function Talonario() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { toast } = useDialogos();
  const params = useLocalSearchParams<{ id: string; asignar?: string }>();
  const id = Number(params.id);
  const organizador = usuario?.rol === 'organizador';
  const [filtro, setFiltro] = useState<Filtro>(organizador ? 'todos' : 'mios');
  const [vendedor, setVendedor] = useState<number | 'sin' | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [asignar, setAsignar] = useState(params.asignar === '1');
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => {
    await liberarVencidas(db);
    if (!(await puedeVerRifa(db, usuario, id))) return null;
    const r = await resumenRifa(db, id);
    if (!r || !usuario) return null;
    const mias = organizador ? [] : (await fichasDeUsuario(db, usuario.id)).map((f) => f.id);
    return { ...r, vendedores: organizador ? await listarVendedores(db, usuario.id) : [], mias };
  });

  const esMio = (n: NumeroTalonario) => organizador || (n.vendedor_id != null && !!datos?.mias.includes(n.vendedor_id));
  const q = sinTildes(busqueda.trim());
  const resaltar = useMemo(() => {
    if (!datos) return undefined;
    return (n: NumeroTalonario) => {
      if (vendedor === 'sin' && n.vendedor_id) return false;
      if (typeof vendedor === 'number' && n.vendedor_id !== vendedor) return false;
      if (filtro === 'mios' && !esMio(n)) return false;
      if (filtro === 'saldo' && !(n.efectivo === 'reservado' && n.pagado > 0)) return false;
      if ((filtro === 'libre' || filtro === 'reservado' || filtro === 'pagado') && n.efectivo !== filtro) return false;
      if (q && !(String(n.numero) === q || sinTildes(n.comprador ?? '').includes(q))) return false;
      return true;
    };
    // esMio depende de datos y organizador, que ya están en la lista.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datos, vendedor, filtro, q]);

  if (datos === null) return <Pantalla encabezado={<EncabezadoApp titulo="Talonario" onAtras={volver(router)} />}><Aviso titulo="Esta rifa ya no existe" icono="alert-circle-outline" accion="Volver" onAccion={volver(router)} /></Pantalla>;
  const r = datos?.rifa;

  function elegir(n: NumeroTalonario) {
    if (!esMio(n)) {
      toast({ texto: n.vendedor ? `El ${n.numero} está a cargo de ${n.vendedor.split(' ')[0]}` : `El ${n.numero} no está a tu cargo`, icono: 'lock-closed' });
      return;
    }
    router.push(`/numero/${n.id}`);
  }

  const conteo = datos ? { libre: datos.numeros.filter((n) => n.efectivo === 'libre').length, reservado: datos.numeros.filter((n) => n.efectivo === 'reservado').length, pagado: datos.numeros.filter((n) => n.efectivo === 'pagado').length } : { libre: 0, reservado: 0, pagado: 0 };
  const visibles = datos && resaltar ? datos.numeros.filter(resaltar).length : 0;
  const primerLibre = datos?.numeros.find((n) => n.efectivo === 'libre' && esMio(n));

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Talonario" subtitulo={r?.nombre} onAtras={volver(router)} acciones={organizador ? <BotonRedondo icono="people" etiqueta="Asignar a vendedores" onPress={() => setAsignar(true)} /> : undefined} />}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
      pie={primerLibre && !r?.sorteada ? <BotonDegradado texto={`Vender el ${etiquetaNumero(primerLibre.numero, r!.total_numeros, r!.tipo)}`} icono="flash" onPress={() => router.push(`/numero/${primerLibre.id}`)} /> : undefined}
    >
      {error ? (
        <Aviso titulo="No se pudo cargar" icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos || !r ? (
        <Cargando filas={5} />
      ) : (
        <>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar número o comprador" />
          <Chips<Filtro>
            etiqueta="Filtrar números"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todos', texto: 'Todos' },
              ...(!organizador ? [{ valor: 'mios' as const, texto: 'Mis números', icono: 'person' as const }] : []),
              { valor: 'libre', texto: 'Libres', contador: conteo.libre },
              { valor: 'reservado', texto: 'Reservados', contador: conteo.reservado },
              { valor: 'pagado', texto: 'Pagados', contador: conteo.pagado },
              { valor: 'saldo', texto: 'Con saldo', icono: 'alert-circle' },
            ]}
          />
          {organizador && datos.vendedores.length ? (
            <Chips<number | 'sin'>
              etiqueta="Ver por vendedor"
              valor={vendedor}
              onCambiar={(v) => setVendedor(v === vendedor ? null : v)}
              opciones={[...datos.vendedores.map((v) => ({ valor: v.id, texto: v.nombre.split(' ')[0], icono: 'person-circle' as const, contador: datos.numeros.filter((n) => n.vendedor_id === v.id).length })), { valor: 'sin' as const, texto: 'Sin vendedor', contador: datos.numeros.filter((n) => !n.vendedor_id).length }]}
            />
          ) : null}
          <Aparece>
            <Hoja relleno={espacios.m} className="gap-[12px]">
              <View className="flex-row items-center justify-between gap-[8px] flex-wrap px-[4px]">
                <Leyenda conteo={conteo} />
                <Text className="text-[12.5px] text-gris dark:text-noche-gris">Se ven {visibles}</Text>
              </View>
              {visibles === 0 ? <Aviso titulo="Ningún número coincide" mensaje="Cambia el filtro o la búsqueda." imagen={imagenes.vacios.busqueda} /> : null}
              <Grilla numeros={datos.numeros} total={r.total_numeros} onElegir={elegir} resaltar={resaltar} />
            </Hoja>
          </Aparece>
          {r.sorteada ? <Aviso titulo="Esta rifa ya se sorteó" mensaje="El talonario queda cerrado: ya no se reserva ni se cobra." icono="trophy-outline" accion="Ver resultado" onAccion={() => router.push(`/sorteo/${id}`)} /> : null}
          {organizador && usuario ? <HojaAsignar visible={asignar} onCerrar={() => setAsignar(false)} organizadorId={usuario.id} rifaId={id} total={r.total_numeros} numeros={datos.numeros} vendedores={datos.vendedores} onHecho={recargar} /> : null}
        </>
      )}
    </Pantalla>
  );
}
