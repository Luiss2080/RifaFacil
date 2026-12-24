import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BarraAvance, Cargando, Chips, Contador, EncabezadoApp, GraficoBarras, GraficoDona, Hoja, Pantalla, Pulsa, Rejilla, TituloSeccion } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { listarRifas, rifasDelVendedor } from '../src/db/rifas';
import { resumenVendedores } from '../src/db/vendedores';
import { acumulado, porcionesTalonario, porDia, rankingVendedores } from '../src/lib/estadisticas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { redondear } from '../src/lib/rifa';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

const corto = (n: number) => (n >= 1000 ? `${Math.round(n / 100) / 10}k` : String(Math.round(n)));

function Dato({ titulo, valor, color }: { titulo: string; valor: number; color?: string }) {
  return (
    <View className="flex-1 min-w-[140px] bg-white dark:bg-noche-superficie rounded-tarjeta p-[16px] gap-[2px] shadow-hoja">
      <Text className="text-[12.5px] text-gris dark:text-noche-gris font-negrita">{titulo}</Text>
      <Contador valor={valor} className="text-[20px] font-extra text-tinta dark:text-noche-tinta" style={color ? { color } : undefined} numberOfLines={1} adjustsFontSizeToFit />
    </View>
  );
}

/** Estadísticas: cobrado por día, acumulado, estado de los talonarios, ranking de vendedores y avance por rifa. */
export default function Estadisticas() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const organizador = usuario?.rol === 'organizador';
  const [dias, setDias] = useState(7);
  const [rifaId, setRifaId] = useState<number | null>(null);
  const hoy = hoyISO();
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => {
    const rifas = organizador ? await listarRifas(db, usuario!.id) : await rifasDelVendedor(db, usuario!.id);
    const filtro = organizador ? 'r.organizador_id = ?' : 'n.vendedor_id IN (SELECT id FROM vendedores WHERE usuario_id = ?)';
    const pagos = await db.getAllAsync<{ fecha: string; monto: number; rifa_id: number }>(`SELECT p.fecha, p.monto, n.rifa_id FROM pagos p JOIN numeros n ON n.id = p.numero_id JOIN rifas r ON r.id = n.rifa_id WHERE p.anulado_en IS NULL AND ${filtro}`, usuario!.id);
    return { rifas, pagos, vendedores: organizador ? await resumenVendedores(db, usuario!.id) : [] };
  });

  const rifas = (datos?.rifas ?? []).filter((r) => rifaId == null || r.id === rifaId);
  const pagos = (datos?.pagos ?? []).filter((p) => rifaId == null || p.rifa_id === rifaId);
  const barras = porDia(pagos, hoy, dias);
  const suma = (k: 'pagados' | 'reservados' | 'libres' | 'recaudado' | 'porCobrar') => redondear(rifas.reduce((s, r) => s + r[k], 0));
  const vendidos = suma('pagados') + suma('reservados');
  const total = vendidos + suma('libres');

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Estadísticas" subtitulo="Cómo van tus ventas" onAtras={volver(router)} />} refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}>
      {error ? (
        <Aviso titulo="No se pudo cargar" icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={4} />
      ) : !datos.rifas.length ? (
        <Aviso titulo="Todavía no hay datos" mensaje="Cuando vendas tus primeros números, aquí ves los gráficos." imagen={imagenes.vacios.historial} accion={organizador ? 'Crear rifa' : undefined} onAccion={() => router.push('/rifa-form')} />
      ) : (
        <>
          <Hoja className="gap-[12px]">
            <Chips<number> etiqueta="Período" valor={dias} onCambiar={setDias} opciones={[{ valor: 7, texto: '7 días', icono: 'calendar-outline' }, { valor: 14, texto: '14 días' }, { valor: 30, texto: '30 días' }]} />
            {datos.rifas.length > 1 ? <Chips<number> etiqueta="Rifa" valor={rifaId} onCambiar={(v) => setRifaId(v === rifaId ? null : v)} opciones={datos.rifas.map((r) => ({ valor: r.id, texto: r.nombre, icono: r.tipo === 'pollada' ? ('restaurant' as const) : ('ticket' as const) }))} /> : null}
          </Hoja>
          <Aparece className="flex-row flex-wrap gap-[12px]">
            <Dato titulo={organizador ? 'Recaudado' : 'Cobraste'} valor={suma('recaudado')} />
            <Dato titulo="Por cobrar" valor={suma('porCobrar')} color={colores.peligro} />
          </Aparece>
          <Rejilla gap={espacios.l}>
            <Aparece indice={1} className="gap-[12px]">
              <TituloSeccion titulo="Cobrado por día" subtitulo={`Últimos ${dias} días`} />
              <Hoja relleno={espacios.l}>
                <GraficoBarras barras={dias > 14 ? barras.filter((_, i) => i % 3 === 2 || i === barras.length - 1) : barras} formato={corto} etiqueta="Cobrado por día" />
              </Hoja>
            </Aparece>
            <Aparece indice={2} className="gap-[12px]">
              <TituloSeccion titulo="Acumulado" subtitulo="Cómo crece lo cobrado" />
              <Hoja relleno={espacios.l}>
                <GraficoBarras barras={acumulado(barras).filter((_, i) => dias <= 7 || i % Math.ceil(dias / 7) === 0 || i === barras.length - 1)} formato={corto} etiqueta="Cobrado acumulado" />
              </Hoja>
            </Aparece>
            <Aparece indice={3} className="gap-[12px]">
              <TituloSeccion titulo="Talonarios" subtitulo={`${vendidos} de ${total} vendidos`} />
              <Hoja relleno={espacios.l} className="items-center">
                <GraficoDona porciones={porcionesTalonario({ pagados: suma('pagados'), reservados: suma('reservados'), libres: suma('libres') })} centro={`${total ? Math.round((vendidos / total) * 100) : 0}%`} subCentro="vendido" />
              </Hoja>
            </Aparece>
            {organizador && datos.vendedores.length ? (
              <Aparece indice={4} className="gap-[12px]">
                <TituloSeccion titulo="Ranking de vendedores" subtitulo="Cobrado, con lo vendido de fondo" />
                <Hoja relleno={espacios.l}>
                  <GraficoBarras barras={rankingVendedores(datos.vendedores.map((v) => ({ id: v.id, nombre: v.nombre, vendido: v.total.vendido, cobrado: v.total.cobrado })))} formato={corto} etiqueta="Ranking de vendedores" />
                </Hoja>
              </Aparece>
            ) : null}
          </Rejilla>
          <Aparece indice={5} className="gap-[12px]">
            <TituloSeccion titulo="Avance por rifa" />
            <Hoja relleno={espacios.l} className="gap-[14px]">
              {rifas.map((r, i) => (
                <Pulsa key={r.id} onPress={() => router.push(organizador ? `/rifa/${r.id}` : `/talonario/${r.id}`)} accessibilityLabel={`${r.nombre}: ${r.porcentaje}% vendido`} className="gap-[6px]">
                  <View className="flex-row justify-between gap-[8px]">
                    <Text className="flex-1 text-[14px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{r.nombre}</Text>
                    <Text className="text-[13px] font-negrita text-gris dark:text-noche-gris">{r.porcentaje}% · {formatearMonto(r.recaudado)}</Text>
                  </View>
                  <BarraAvance valor={r.porcentaje / 100} demora={i * 80} />
                </Pulsa>
              ))}
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
