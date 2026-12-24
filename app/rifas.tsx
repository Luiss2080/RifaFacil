import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { RefreshControl } from 'react-native';

import { useSesion } from '../src/auth';
import { estadoRifa, TarjetaRifa } from '../src/components/rifa/TarjetaRifa';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Pantalla, Rejilla, useDialogos } from '../src/components/ui';
import { useCarga } from '../src/components/useCarga';
import { alternarFavorito, listarFavoritos } from '../src/db/extras';
import { listarRifas, rifasDelVendedor, type ResumenRifa } from '../src/db/rifas';
import { hoyISO } from '../src/lib/format';
import { sinTildes } from '../src/lib/historial';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';

type Filtro = 'todas' | 'rifa' | 'pollada' | 'venta' | 'sorteadas' | 'favoritas';
type Orden = 'fecha' | 'recaudado' | 'avance' | 'nombre';

const ORDENES: { valor: Orden; texto: string; icono: 'calendar' | 'cash' | 'pie-chart' | 'text' }[] = [
  { valor: 'fecha', texto: 'Por fecha', icono: 'calendar' },
  { valor: 'recaudado', texto: 'Más recaudado', icono: 'cash' },
  { valor: 'avance', texto: 'Más vendidas', icono: 'pie-chart' },
  { valor: 'nombre', texto: 'Por nombre', icono: 'text' },
];

function ordenar(lista: ResumenRifa[], orden: Orden) {
  const copia = [...lista];
  if (orden === 'recaudado') return copia.sort((a, b) => b.recaudado - a.recaudado);
  if (orden === 'avance') return copia.sort((a, b) => b.porcentaje - a.porcentaje);
  if (orden === 'nombre') return copia.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  return copia.sort((a, b) => (a.fecha_sorteo ?? '9999').localeCompare(b.fecha_sorteo ?? '9999'));
}

/** Lista de rifas y polladas con filtros, búsqueda y orden. El vendedor ve solo donde tiene números. */
export default function Rifas() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { opciones, toast } = useDialogos();
  const organizador = usuario?.rol === 'organizador';
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState<Orden>('fecha');
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => {
    if (!usuario) return { rifas: [], favoritas: [] as number[] };
    return organizador ? { rifas: await listarRifas(db, usuario.id), favoritas: await listarFavoritos(db, usuario.id) } : { rifas: await rifasDelVendedor(db, usuario.id), favoritas: [] as number[] };
  });

  const hoy = hoyISO();
  const lista = useMemo(() => {
    if (!datos) return [];
    const q = sinTildes(busqueda.trim());
    const f = datos.rifas.filter((r) => {
      if (filtro === 'rifa' || filtro === 'pollada') return r.tipo === filtro;
      if (filtro === 'venta') return !r.sorteada && estadoRifa(r, hoy).texto !== 'Terminada';
      if (filtro === 'sorteadas') return r.sorteada;
      if (filtro === 'favoritas') return datos.favoritas.includes(r.id);
      return true;
    });
    return ordenar(q ? f.filter((r) => sinTildes(`${r.nombre} ${r.premio} ${r.lugar ?? ''}`).includes(q)) : f, orden);
  }, [datos, filtro, busqueda, orden, hoy]);

  const cuenta = (fn: (r: ResumenRifa) => boolean) => datos?.rifas.filter(fn).length;
  const elegirOrden = () =>
    opciones(
      'Ordenar',
      ORDENES.map((o) => ({ icono: o.icono, texto: o.texto, elegida: o.valor === orden, onPress: () => setOrden(o.valor) })),
    );

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo={organizador ? 'Rifas y polladas' : 'Donde vendes'}
          subtitulo={datos ? `${datos.rifas.length} en total` : undefined}
          acciones={
            <>
              <BotonRedondo icono="swap-vertical" etiqueta="Ordenar" onPress={elegirOrden} />
              {organizador ? <BotonRedondo icono="add" etiqueta="Nueva rifa" onPress={() => router.push('/rifa-form')} /> : null}
            </>
          }
        />
      }
      barra="rifas"
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
    >
      <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por nombre, premio o lugar" />
      <Chips<Filtro>
        etiqueta="Filtrar rifas"
        valor={filtro}
        onCambiar={setFiltro}
        opciones={[
          { valor: 'todas', texto: 'Todas', contador: datos?.rifas.length },
          { valor: 'venta', texto: 'En venta', icono: 'pricetag', contador: cuenta((r) => !r.sorteada) },
          { valor: 'rifa', texto: 'Rifas', icono: 'ticket', contador: cuenta((r) => r.tipo === 'rifa') },
          { valor: 'pollada', texto: 'Polladas', icono: 'restaurant', contador: cuenta((r) => r.tipo === 'pollada') },
          { valor: 'sorteadas', texto: 'Sorteadas', icono: 'trophy', contador: cuenta((r) => r.sorteada) },
          ...(organizador ? [{ valor: 'favoritas' as const, texto: 'Favoritas', icono: 'star' as const, contador: datos?.favoritas.length }] : []),
        ]}
      />
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : !datos.rifas.length ? (
        <Aviso
          titulo={organizador ? 'Todavía no hay rifas' : 'Todavía no tienes números'}
          mensaje={organizador ? 'Crea tu primera rifa o pollada con el premio, el precio y la cantidad de números.' : 'Cuando el organizador te asigne números, aparecen aquí.'}
          imagen={imagenes.vacios.rifas}
          accion={organizador ? 'Crear rifa' : undefined}
          iconoAccion="add-circle-outline"
          onAccion={() => router.push('/rifa-form')}
        />
      ) : !lista.length ? (
        <Aviso titulo="Sin resultados" mensaje="Prueba con otra búsqueda o quita el filtro." imagen={imagenes.vacios.busqueda} accion="Ver todas" onAccion={() => { setFiltro('todas'); setBusqueda(''); }} />
      ) : (
        <Rejilla>
          {lista.map((r, i) => (
            <Aparece key={r.id} indice={i}>
              <TarjetaRifa
                rifa={r}
                etiquetaMonto={organizador ? 'Recaudado' : 'Cobraste'}
                onPress={() => router.push(organizador ? `/rifa/${r.id}` : `/talonario/${r.id}`)}
                favorito={organizador ? datos.favoritas.includes(r.id) : undefined}
                onFavorito={
                  organizador && usuario
                    ? async () => {
                        const ahora = await alternarFavorito(db, usuario.id, r.id);
                        toast({ texto: ahora ? 'Agregada a favoritas' : 'Quitada de favoritas', icono: ahora ? 'star' : 'star-outline' });
                        void recargar();
                      }
                    : undefined
                }
              />
            </Aparece>
          ))}
        </Rejilla>
      )}
    </Pantalla>
  );
}
