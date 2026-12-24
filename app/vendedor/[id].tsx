import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl } from 'react-native';

import { useSesion } from '../../src/auth';
import { HojaRendicion } from '../../src/components/rifa/HojaRendicion';
import { ListaRendiciones, TarjetaLiquidacion, TotalLiquidacion } from '../../src/components/rifa/Liquidacion';
import { Aparece, Aviso, BotonRedondo, Cargando, EncabezadoApp, Pantalla, Rejilla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { useCarga, volver } from '../../src/components/useCarga';
import { liquidacionVendedor, obtenerVendedor, registrarRendicion, type LiquidacionRifa } from '../../src/db/vendedores';
import { abrirWhatsapp } from '../../src/lib/compartir';
import { textoLiquidacion } from '../../src/lib/mensajes';
import { colores } from '../../src/theme';
import { imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

/** Liquidación de un vendedor (HU-06): por rifa, lo vendido, cobrado, rendido y por rendir; registrar rendiciones. */
export default function DetalleVendedor() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { toast } = useDialogos();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [rindiendo, setRindiendo] = useState<LiquidacionRifa | null>(null);
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => {
    const v = await obtenerVendedor(db, id);
    if (!v || v.organizador_id !== usuario?.id) return null;
    return { v, ...(await liquidacionVendedor(db, id)) };
  });

  if (datos === null) return <Pantalla encabezado={<EncabezadoApp titulo="Vendedor" onAtras={volver(router)} />}><Aviso titulo="Este vendedor ya no existe" icono="alert-circle-outline" accion="Volver" onAccion={volver(router)} /></Pantalla>;

  function compartir(l: LiquidacionRifa, extra?: { comprobante: string; monto: number }) {
    if (!datos) return;
    void abrirWhatsapp(datos.v.telefono, textoLiquidacion({ vendedor: datos.v.nombre, rifa: l.rifa, vendido: l.vendido, cobrado: l.cobrado, rendido: l.rendido + (extra?.monto ?? 0), porRendir: l.porRendir - (extra?.monto ?? 0), ...extra, fecha: extra ? new Date().toISOString() : undefined }));
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={datos?.v.nombre ?? 'Vendedor'} subtitulo="Liquidación" onAtras={volver(router)} acciones={datos?.v.telefono ? <BotonRedondo icono="logo-whatsapp" etiqueta="Escribirle" onPress={() => void abrirWhatsapp(datos.v.telefono, `Hola ${datos.v.nombre.split(' ')[0]}`)} /> : undefined} />}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
    >
      {error ? (
        <Aviso titulo="No se pudo cargar" icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : (
        <>
          <Aparece>
            <TotalLiquidacion total={datos.total} titulo="Le falta rendirte" />
          </Aparece>
          <TituloSeccion titulo="Por rifa" subtitulo="Solo se rinde lo ya cobrado" />
          {datos.rifas.length ? (
            <Rejilla gap={espacios.m}>
              {datos.rifas.map((l, i) => (
                <TarjetaLiquidacion key={l.rifaId} l={l} indice={i} onRendir={() => setRindiendo(l)} onCompartir={() => compartir(l)} />
              ))}
            </Rejilla>
          ) : (
            <Aviso titulo="Sin números asignados" mensaje="Asígnale un rango desde el talonario de una rifa." imagen={imagenes.vacios.vendedores} accion="Ver rifas" onAccion={() => router.push('/rifas')} />
          )}
          <ListaRendiciones rendiciones={datos.rendiciones} />
          <HojaRendicion
            l={rindiendo}
            vendedor={datos.v.nombre}
            onCerrar={() => setRindiendo(null)}
            onGuardar={async (monto, nota) => {
              const l = rindiendo!;
              const rid = await registrarRendicion(db, usuario!.id, id, l.rifaId, monto, nota);
              const c = await db.getFirstAsync<{ comprobante: string }>('SELECT comprobante FROM rendiciones WHERE id = ?', rid);
              toast({ texto: 'Rendición registrada', icono: 'checkmark-circle', accion: datos.v.telefono ? 'Enviar' : undefined, onAccion: () => compartir(l, { comprobante: c?.comprobante ?? '', monto }) });
              await recargar();
            }}
          />
        </>
      )}
    </Pantalla>
  );
}
