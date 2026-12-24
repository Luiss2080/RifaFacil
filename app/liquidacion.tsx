import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Image, RefreshControl } from 'react-native';

import { useSesion } from '../src/auth';
import { ListaRendiciones, TarjetaLiquidacion, TotalLiquidacion } from '../src/components/rifa/Liquidacion';
import { Aparece, Aviso, Cargando, EncabezadoApp, Pantalla, Rejilla, TituloSeccion } from '../src/components/ui';
import { useCarga } from '../src/components/useCarga';
import { fichasDeUsuario, liquidacionVendedor, type LiquidacionRifa } from '../src/db/vendedores';
import { abrirWhatsapp } from '../src/lib/compartir';
import { textoLiquidacion } from '../src/lib/mensajes';
import { redondear, type Liquidacion } from '../src/lib/rifa';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

const CERO: Liquidacion = { asignados: 0, vendidos: 0, pagados: 0, vendido: 0, cobrado: 0, rendido: 0, porRendir: 0, porCobrar: 0 };

/** Mi liquidación (vendedor, HU-06): lo que cobré y lo que debo rendir al organizador en cada rifa. */
export default function MiLiquidacion() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => {
    // Un vendedor puede vender para más de un organizador: se juntan todas sus fichas.
    const fichas = await fichasDeUsuario(db, usuario!.id);
    const partes = await Promise.all(fichas.map((f) => liquidacionVendedor(db, f.id)));
    const rifas = partes.flatMap((p) => p.rifas);
    const total = { ...CERO };
    for (const p of partes) for (const k of Object.keys(CERO) as (keyof Liquidacion)[]) total[k] = redondear(total[k] + p.total[k]);
    return { rifas, total, rendiciones: partes.flatMap((p) => p.rendiciones).sort((a, b) => b.fecha.localeCompare(a.fecha)) };
  });

  const compartir = (l: LiquidacionRifa) => void abrirWhatsapp(null, textoLiquidacion({ vendedor: usuario?.nombre ?? '', rifa: l.rifa, vendido: l.vendido, cobrado: l.cobrado, rendido: l.rendido, porRendir: l.porRendir }));

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Mi liquidación" subtitulo="Lo que cobraste y lo que rindes" />} barra="liquidacion" solape={28} refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}>
      {error ? (
        <Aviso titulo="No se pudo cargar" icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : !datos.rifas.length ? (
        <Aviso titulo="Todavía no tienes números" mensaje="Cuando el organizador te asigne números y cobres, aquí ves cuánto debes rendir." imagen={imagenes.vacios.cobros} />
      ) : (
        <>
          <Aparece>
            <TotalLiquidacion total={datos.total} titulo="Te falta rendir" />
          </Aparece>
          <Aparece indice={1}>
            <Image source={imagenes.ilustraciones.liquidacion} style={{ width: '100%', height: 120 }} resizeMode="contain" accessibilityIgnoresInvertColors />
          </Aparece>
          <TituloSeccion titulo="Por rifa" subtitulo="El organizador registra cada rendición" accion="Cobrar" onAccion={() => router.push('/cobros')} />
          <Rejilla gap={espacios.m}>
            {datos.rifas.map((l, i) => (
              <TarjetaLiquidacion key={`${l.rifaId}`} l={l} indice={i} onCompartir={() => compartir(l)} />
            ))}
          </Rejilla>
          <ListaRendiciones rendiciones={datos.rendiciones} />
        </>
      )}
    </Pantalla>
  );
}
