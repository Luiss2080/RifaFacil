import { View } from 'react-native';

import type { LiquidacionRifa, Rendicion } from '../../db/vendedores';
import { fechaMedia } from '../../lib/fechas';
import { formatearMonto } from '../../lib/format';
import type { Liquidacion } from '../../lib/rifa';
import { colores } from '../../theme';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { Aparece, BotonDegradado, Contador, Hoja, IconoMarca, Separador, TituloSeccion } from '../ui';
import { DatoChip, Progreso } from './piezas';

/** Resumen grande: lo cobrado y lo que falta rendir en todas las rifas. */
export function TotalLiquidacion({ total, titulo }: { total: Liquidacion; titulo: string }) {
  return (
    <Hoja relleno={espacios.xl} curva className="gap-[8px]">
      <Text className="text-[14px] text-gris dark:text-noche-gris">{titulo}</Text>
      <Contador valor={total.porRendir} className="text-[38px] font-extra text-tinta dark:text-noche-tinta -tracking-[1px]" adjustsFontSizeToFit numberOfLines={1} />
      <View className="flex-row gap-[8px]">
        <DatoChip icono="cash" etiqueta="Cobrado" valor={formatearMonto(total.cobrado)} />
        <DatoChip icono="checkmark-done" etiqueta="Rendido" valor={formatearMonto(total.rendido)} tono="exito" />
      </View>
      <Text className="text-[12.5px] text-gris dark:text-noche-gris">
        Vendió {total.vendidos} de {total.asignados} números · le falta cobrar {formatearMonto(total.porCobrar)}
      </Text>
    </Hoja>
  );
}

type PropsRifa = { l: LiquidacionRifa; indice: number; onRendir?: () => void; onCompartir: () => void };

/** Una rifa dentro de la liquidación: asignados, vendidos, cobrado, rendido y por rendir. */
export function TarjetaLiquidacion({ l, indice, onRendir, onCompartir }: PropsRifa) {
  const fila = (k: string, v: string, color?: string) => (
    <View className="flex-row justify-between py-[4px]">
      <Text className="text-[13.5px] text-gris dark:text-noche-gris">{k}</Text>
      <Text className="text-[13.5px] font-extra text-tinta dark:text-noche-tinta" style={color ? { color } : undefined}>{v}</Text>
    </View>
  );
  return (
    <Aparece indice={indice}>
      <Hoja relleno={espacios.l} className="gap-[8px]">
        <View className="flex-row items-center gap-[12px]">
          <IconoMarca icono={l.tipo === 'pollada' ? 'restaurant' : 'ticket'} tamano={40} />
          <Text className="flex-1 text-[16px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{l.rifa}</Text>
        </View>
        <Progreso valor={l.asignados ? l.vendidos / l.asignados : 0} alto={7} />
        {fila('Números a cargo', `${l.vendidos} vendidos de ${l.asignados}`)}
        {fila('Vendido', formatearMonto(l.vendido))}
        {fila('Cobrado', formatearMonto(l.cobrado))}
        {fila('Rendido', formatearMonto(l.rendido), colores.exito)}
        {fila('Por rendir', formatearMonto(l.porRendir), l.porRendir > 0 ? colores.peligro : colores.exito)}
        <View className="flex-row gap-[8px] mt-[4px]">
          <View className="flex-1">
            <BotonDegradado texto="Compartir" icono="logo-whatsapp" variante="contorno" onPress={onCompartir} />
          </View>
          {onRendir ? (
            <View className="flex-1">
              <BotonDegradado texto="Rendir" icono="wallet" onPress={onRendir} deshabilitado={l.porRendir <= 0} />
            </View>
          ) : null}
        </View>
      </Hoja>
    </Aparece>
  );
}

/** Rendiciones ya registradas, con su comprobante. */
export function ListaRendiciones({ rendiciones }: { rendiciones: Rendicion[] }) {
  if (!rendiciones.length) return null;
  return (
    <Aparece indice={3} className="gap-[12px]">
      <TituloSeccion titulo="Rendiciones" subtitulo="Dinero entregado al organizador" />
      <Hoja relleno={espacios.m}>
        {rendiciones.map((r, i) => (
          <View key={r.id}>
            {i > 0 ? <Separador /> : null}
            <View className="flex-row items-center gap-[12px] py-[8px] min-h-[56px]" accessible accessibilityLabel={`Rendición ${r.comprobante} de ${formatearMonto(r.monto)}`}>
              <IconoMarca icono="wallet" tamano={40} variante="suave" />
              <View className="flex-1">
                <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta">{formatearMonto(r.monto)}</Text>
                <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={2}>
                  {r.comprobante} · {r.rifa} · {fechaMedia(r.fecha.slice(0, 10))}
                  {r.nota ? ` · ${r.nota}` : ''}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </Hoja>
    </Aparece>
  );
}
