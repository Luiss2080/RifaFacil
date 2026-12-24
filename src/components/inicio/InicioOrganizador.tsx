import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState, type ReactNode } from 'react';
import { Image, RefreshControl, View } from 'react-native';

import { alternarFavorito, listarFavoritos, pendientes } from '../../db/extras';
import { listarRifas } from '../../db/rifas';
import { resumenVendedores } from '../../db/vendedores';
import { formatearMonto } from '../../lib/format';
import { redondear } from '../../lib/rifa';
import { colores } from '../../theme';
import { imagenes } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import { DatoChip } from '../rifa/piezas';
import { TarjetaRifa } from '../rifa/TarjetaRifa';
import { Text } from '../Texto';
import { AccesoRapido, Aparece, Aviso, BotonDegradado, Cargando, Chips, Contador, Hoja, Pantalla, Rejilla, TituloSeccion, useDialogos } from '../ui';
import { useCarga } from '../useCarga';
import { Pasos } from './Pasos';
import { ProximosEventos } from './ProximosEventos';

export type PropsInicio = { usuarioId: number; encabezado: () => ReactNode };

/** Inicio del organizador: recaudado, por cobrar, por rendir, accesos, próximos sorteos y sus rifas. */
export function InicioOrganizador({ usuarioId, encabezado }: PropsInicio) {
  const db = useSQLiteContext();
  const { toast } = useDialogos();
  const [vista, setVista] = useState<'favoritas' | 'proximas'>('favoritas');
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => ({
    rifas: await listarRifas(db, usuarioId),
    pendientes: await pendientes(db, usuarioId, 'organizador'),
    vendedores: await resumenVendedores(db, usuarioId),
    favoritas: await listarFavoritos(db, usuarioId),
  }));

  const activas = datos?.rifas.filter((r) => !r.sorteada) ?? [];
  const recaudado = redondear(activas.reduce((s, r) => s + r.recaudado, 0));
  const porCobrar = redondear(datos?.pendientes.reduce((s, p) => s + p.saldo, 0) ?? 0);
  const porRendir = redondear(datos?.vendedores.reduce((s, v) => s + v.total.porRendir, 0) ?? 0);
  const polladaHoy = activas.find((r) => r.tipo === 'pollada');

  return (
    <Pantalla encabezado={encabezado()} solape={36} barra="inicio" refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Revisa el espacio del teléfono e intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : datos.rifas.length === 0 ? (
        <Aparece>
          <Hoja relleno={espacios.xl} className="gap-[12px]">
            <Image source={imagenes.ilustraciones.bienvenida} style={{ width: '100%', height: 190 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <Text className="text-[22px] font-extra text-tinta dark:text-noche-tinta text-center">¡Te damos la bienvenida!</Text>
            <Text className="text-[14.5px] text-gris dark:text-noche-gris text-center leading-[20px]">Organiza tu rifa o pollada sin cuaderno: qué tiene cada vendedor, quién pagó, quién debe y quién ganó.</Text>
            <Pasos />
            <BotonDegradado texto="Crear mi primera rifa" icono="add-circle-outline" onPress={() => router.push('/rifa-form')} />
          </Hoja>
        </Aparece>
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-[12px]">
              <View className="flex-row items-center gap-[12px]">
                <Image source={imagenes.logo} style={{ width: 56, height: 56, borderRadius: 16 }} accessibilityIgnoresInvertColors />
                <View className="flex-1">
                  <Text className="text-[17px] font-extra text-tinta dark:text-noche-tinta">Recaudado en tus rifas activas</Text>
                  <Text className="text-[13.5px] text-gris dark:text-noche-gris">
                    {activas.length} {activas.length === 1 ? 'rifa o pollada en venta' : 'rifas y polladas en venta'}
                  </Text>
                </View>
              </View>
              <Contador valor={recaudado} className="text-[40px] font-extra text-tinta dark:text-noche-tinta -tracking-[1px]" adjustsFontSizeToFit numberOfLines={1} />
              <View className="flex-row gap-[8px]">
                <DatoChip icono="time" etiqueta="Por cobrar" valor={formatearMonto(porCobrar)} tono={porCobrar > 0 ? 'peligro' : 'exito'} />
                <DatoChip icono="wallet" etiqueta="Por rendir" valor={formatearMonto(porRendir)} />
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={1} className="flex-row gap-[12px]">
            <AccesoRapido icono="add-circle" titulo="Nueva" detalle="rifa o pollada" onPress={() => router.push('/rifa-form')} />
            <AccesoRapido icono="cash" titulo="Cobrar" detalle={`${datos.pendientes.length} pendientes`} onPress={() => router.push('/cobros')} />
            <AccesoRapido icono="restaurant" titulo="Entregas" detalle={polladaHoy ? 'de la pollada' : 'sin pollada'} onPress={() => (polladaHoy ? router.push(`/entregas/${polladaHoy.id}`) : router.push('/rifas'))} />
          </Aparece>
          <Aparece indice={1} className="flex-row gap-[12px]">
            <AccesoRapido icono="stats-chart" titulo="Estadísticas" detalle="con gráficos" onPress={() => router.push('/estadisticas')} />
            <AccesoRapido icono="time" titulo="Historial" detalle="movimientos" onPress={() => router.push('/historial')} />
            <AccesoRapido icono="chatbubbles" titulo="Reclamos" detalle="y ayuda" onPress={() => router.push('/reclamos')} />
          </Aparece>

          <ProximosEventos rifas={activas} />

          <Aparece indice={3} className="gap-[12px]">
            <TituloSeccion titulo="Tus rifas" subtitulo="Toca la estrella para tenerla a mano" accion="Ver todas" onAccion={() => router.push('/rifas')} />
            <Chips<'favoritas' | 'proximas'>
              etiqueta="Mostrar"
              valor={vista}
              onCambiar={setVista}
              opciones={[
                { valor: 'favoritas', texto: 'Favoritas', icono: 'star', contador: datos.favoritas.length },
                { valor: 'proximas', texto: 'Próximas', icono: 'calendar-outline' },
              ]}
            />
            {(() => {
              const lista = vista === 'favoritas' ? datos.rifas.filter((r) => datos.favoritas.includes(r.id)) : activas.slice(0, 4);
              if (!lista.length)
                return <Aviso titulo="Sin favoritas todavía" mensaje="Marca con la estrella las rifas que más usas y aparecen aquí." imagen={imagenes.vacios.favoritos} accion="Ver próximas" onAccion={() => setVista('proximas')} />;
              return (
                <Rejilla>
                  {lista.map((r, i) => (
                    <Aparece key={r.id} indice={i}>
                      <TarjetaRifa
                        rifa={r}
                        onPress={() => router.push(`/rifa/${r.id}`)}
                        favorito={datos.favoritas.includes(r.id)}
                        onFavorito={async () => {
                          const ahora = await alternarFavorito(db, usuarioId, r.id);
                          toast({ texto: ahora ? 'Agregada a favoritas' : 'Quitada de favoritas', icono: ahora ? 'star' : 'star-outline' });
                          void recargar();
                        }}
                      />
                    </Aparece>
                  ))}
                </Rejilla>
              );
            })()}
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
