import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { ResumenRifa } from '../../db/rifas';
import { cuando, fechaMedia } from '../../lib/fechas';
import { formatearMonto, hoyISO } from '../../lib/format';
import { unidad } from '../../lib/rifa';
import { colores } from '../../theme';
import { Text } from '../Texto';
import { Insignia, Pulsa } from '../ui';
import { usePaleta } from '../vista';
import { ImagenCategoria, Progreso } from './piezas';

/** Estado visible de una rifa o pollada según su fecha y su sorteo. */
export function estadoRifa(r: Pick<ResumenRifa, 'tipo' | 'sorteada' | 'fecha_sorteo'>, hoy = hoyISO()): { texto: string; tono: 'exito' | 'aviso' | 'marca' | 'neutro' | 'peligro' } {
  if (r.sorteada) return { texto: 'Sorteada', tono: 'exito' };
  if (!r.fecha_sorteo) return { texto: 'En venta', tono: 'marca' };
  if (r.fecha_sorteo === hoy) return { texto: r.tipo === 'pollada' ? 'Es hoy' : 'Sorteo hoy', tono: 'aviso' };
  if (r.fecha_sorteo < hoy) return r.tipo === 'pollada' ? { texto: 'Terminada', tono: 'neutro' } : { texto: 'Falta sortear', tono: 'peligro' };
  return { texto: 'En venta', tono: 'marca' };
}

type Props = {
  rifa: ResumenRifa;
  onPress: () => void;
  favorito?: boolean;
  onFavorito?: () => void;
  /** Texto de la cabecera de montos («Recaudado» o «Cobraste»). */
  etiquetaMonto?: string;
};

/** Tarjeta de una rifa o pollada: categoría, estado, recaudado, avance del talonario y fecha. */
export function TarjetaRifa({ rifa: r, onPress, favorito, onFavorito, etiquetaMonto = 'Recaudado' }: Props) {
  const pal = usePaleta();
  const hoy = hoyISO();
  const estado = estadoRifa(r, hoy);
  const vendidos = r.reservados + r.pagados;
  const total = r.libres + vendidos;
  const fecha = r.fecha_sorteo ? `${r.tipo === 'pollada' ? 'Pollada' : 'Sorteo'} ${fechaMedia(r.fecha_sorteo)} (${cuando(r.fecha_sorteo, hoy)})` : 'Sin fecha';
  const tarjeta = (
    <Pulsa onPress={onPress} accessibilityLabel={`${r.nombre}, ${estado.texto}, ${vendidos} de ${total} vendidos`} className="bg-white dark:bg-noche-superficie rounded-tarjeta p-[16px] gap-[12px] shadow-hoja">
      <View className="flex-row items-center gap-[12px]">
        <ImagenCategoria valor={r.categoria} />
        <View className="flex-1 gap-[2px]">
          <View className="flex-row items-center gap-[6px]">
            <Ionicons name={r.tipo === 'pollada' ? 'restaurant' : 'ticket'} size={14} color={pal.marca} />
            <Text className="text-[12px] font-extra text-marca dark:text-noche-marca uppercase tracking-[0.5px]">{r.tipo === 'pollada' ? 'Pollada' : 'Rifa'}</Text>
          </View>
          <Text className="text-[17px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>
            {r.nombre}
          </Text>
          <Text className="text-[13px] text-gris dark:text-noche-gris" numberOfLines={1}>
            {r.premio}
          </Text>
        </View>
        {onFavorito ? <View className="w-[26px]" /> : null}
      </View>
      <View className="flex-row items-end gap-[8px]">
        <View className="flex-1">
          <Text className="text-[12px] text-gris dark:text-noche-gris">{etiquetaMonto}</Text>
          <Text className="text-[22px] font-extra text-marca dark:text-noche-marca">{formatearMonto(r.recaudado)}</Text>
        </View>
        <Insignia texto={estado.texto} tono={estado.tono} />
      </View>
      <Progreso valor={total ? vendidos / total : 0} />
      <View className="flex-row items-center justify-between gap-[8px] flex-wrap">
        <View className="flex-row items-center gap-[6px] shrink">
          <Ionicons name="calendar-outline" size={14} color={pal.gris} />
          <Text className="text-[13px] text-gris dark:text-noche-gris shrink" numberOfLines={1}>
            {fecha}
          </Text>
        </View>
        <Text className="text-[13px] font-negrita text-tinta dark:text-noche-tinta">
          {vendidos}/{total} {unidad(r.tipo, true)}
        </Text>
      </View>
    </Pulsa>
  );
  if (!onFavorito) return tarjeta;
  // La estrella va encima de la tarjeta, no dentro: un botón no puede contener otro.
  return (
    <View>
      {tarjeta}
      <Pulsa onPress={onFavorito} hitSlop={10} accessibilityLabel={favorito ? `Quitar ${r.nombre} de favoritas` : `Marcar ${r.nombre} como favorita`} accessibilityState={{ selected: !!favorito }} className="absolute top-[30px] right-[16px]">
        <Ionicons name={favorito ? 'star' : 'star-outline'} size={22} color={favorito ? colores.dorado : pal.gris} />
      </Pulsa>
    </View>
  );
}
