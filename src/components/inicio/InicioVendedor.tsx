import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Image, RefreshControl, View } from 'react-native';

import { pendientes } from '../../db/extras';
import { rifasDelVendedor } from '../../db/rifas';
import { fichasDeUsuario, liquidacionVendedor } from '../../db/vendedores';
import { formatearMonto } from '../../lib/format';
import { redondear } from '../../lib/rifa';
import { colores } from '../../theme';
import { imagenes } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import { DatoChip } from '../rifa/piezas';
import { TarjetaRifa } from '../rifa/TarjetaRifa';
import { Text } from '../Texto';
import { AccesoRapido, Aparece, Aviso, Cargando, Contador, Hoja, Pantalla, Rejilla, TituloSeccion } from '../ui';
import { useCarga } from '../useCarga';
import type { PropsInicio } from './InicioOrganizador';
import { ProximosEventos } from './ProximosEventos';

/** Inicio del vendedor: lo que cobró, lo que falta rendir, sus reservas y las rifas donde vende. */
export function InicioVendedor({ usuarioId, encabezado }: PropsInicio) {
  const db = useSQLiteContext();
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => {
    const fichas = await fichasDeUsuario(db, usuarioId);
    let cobrado = 0;
    let porRendir = 0;
    for (const f of fichas) {
      const l = await liquidacionVendedor(db, f.id);
      cobrado += l.total.cobrado;
      porRendir += l.total.porRendir;
    }
    return { rifas: await rifasDelVendedor(db, usuarioId), pendientes: await pendientes(db, usuarioId, 'vendedor'), cobrado: redondear(cobrado), porRendir: redondear(porRendir) };
  });
  const activas = datos?.rifas.filter((r) => !r.sorteada) ?? [];
  const porCobrar = redondear(datos?.pendientes.reduce((s, p) => s + p.saldo, 0) ?? 0);

  return (
    <Pantalla encabezado={encabezado()} solape={36} barra="inicio" refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Revisa el espacio del teléfono e intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-[12px]">
              <View className="flex-row items-center gap-[12px]">
                <Image source={imagenes.logo} style={{ width: 56, height: 56, borderRadius: 16 }} accessibilityIgnoresInvertColors />
                <View className="flex-1">
                  <Text className="text-[17px] font-extra text-tinta dark:text-noche-tinta">Lo que cobraste</Text>
                  <Text className="text-[13.5px] text-gris dark:text-noche-gris">En todas las rifas donde vendes</Text>
                </View>
              </View>
              <Contador valor={datos.cobrado} className="text-[40px] font-extra text-tinta dark:text-noche-tinta -tracking-[1px]" adjustsFontSizeToFit numberOfLines={1} />
              <View className="flex-row gap-[8px]">
                <DatoChip icono="wallet" etiqueta="Por rendir" valor={formatearMonto(datos.porRendir)} tono={datos.porRendir > 0 ? 'peligro' : 'exito'} />
                <DatoChip icono="time" etiqueta="Por cobrar" valor={formatearMonto(porCobrar)} />
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={1} className="flex-row gap-[12px]">
            <AccesoRapido icono="cash" titulo="Cobrar" detalle={`${datos.pendientes.length} pendientes`} onPress={() => router.push('/cobros')} />
            <AccesoRapido icono="wallet" titulo="Rendir" detalle="mi liquidación" onPress={() => router.push('/liquidacion')} />
            <AccesoRapido icono="time" titulo="Historial" detalle="mis ventas" onPress={() => router.push('/historial')} />
          </Aparece>

          <ProximosEventos rifas={activas} vendedor />

          <Aparece indice={3} className="gap-[12px]">
            <TituloSeccion titulo="Donde vendes" subtitulo="Lo recaudado cuenta solo tus números" />
            {datos.rifas.length ? (
              <Rejilla>
                {datos.rifas.map((r, i) => (
                  <Aparece key={r.id} indice={i}>
                    <TarjetaRifa rifa={r} etiquetaMonto="Cobraste" onPress={() => router.push(`/talonario/${r.id}`)} />
                  </Aparece>
                ))}
              </Rejilla>
            ) : (
              <Aviso titulo="Todavía no tienes números" mensaje="Cuando el organizador te asigne un rango del talonario, aparece aquí para que lo vendas." imagen={imagenes.vacios.rifas} />
            )}
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
