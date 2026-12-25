import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import type { ResumenRifa } from '../../db/rifas';
import { cuando, fechaMedia } from '../../lib/fechas';
import { formatearMonto, hoyISO } from '../../lib/format';
import { espacios } from '../../ui/tokens';
import { Progreso } from '../rifa/piezas';
import { Text } from '../Texto';
import { Aparece, Hoja, IconoMarca, Pulsa, Separador, TituloSeccion } from '../ui';
import { usePaleta } from '../vista';

/** Las próximas fechas de sorteo o pollada con el avance de ventas de cada una. */
export function ProximosEventos({ rifas, titulo = 'Próximas fechas', vendedor = false }: { rifas: ResumenRifa[]; titulo?: string; vendedor?: boolean }) {
  const pal = usePaleta();
  const hoy = hoyISO();
  const lista = rifas.filter((r) => r.fecha_sorteo).sort((a, b) => a.fecha_sorteo!.localeCompare(b.fecha_sorteo!)).slice(0, 3);
  if (!lista.length) return null;
  return (
    <Aparece indice={2} className="gap-[12px]">
      <TituloSeccion titulo={titulo} subtitulo="Sorteos y polladas que se vienen" />
      <Hoja relleno={espacios.m}>
        {lista.map((r, i) => {
          const vendidos = r.reservados + r.pagados;
          const total = vendidos + r.libres;
          const atrasada = r.fecha_sorteo! < hoy;
          return (
            <View key={r.id}>
              {i > 0 ? <Separador /> : null}
              <Pulsa onPress={() => router.push(r.tipo === 'pollada' ? `/entregas/${r.id}` : vendedor ? `/talonario/${r.id}` : `/rifa/${r.id}`)} accessibilityLabel={`${r.nombre}, ${fechaMedia(r.fecha_sorteo!)}, ${vendidos} de ${total} vendidos`} className="flex-row items-center gap-[12px] py-[8px] min-h-[64px]">
                <IconoMarca icono={r.tipo === 'pollada' ? 'restaurant' : 'trophy'} tamano={44} variante={atrasada ? 'oscuro' : 'marca'} />
                <View className="flex-1 gap-[4px]">
                  <Text className="text-[15.5px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>
                    {r.nombre}
                  </Text>
                  <View className="flex-row items-center gap-[4px]">
                    <Ionicons name="calendar-outline" size={13} color={atrasada ? '#DC2626' : pal.gris} />
                    <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={1}>
                      {fechaMedia(r.fecha_sorteo!)} ({cuando(r.fecha_sorteo!, hoy)}){atrasada && r.tipo === 'rifa' ? ' · falta sortear' : ''}
                    </Text>
                  </View>
                  <Progreso valor={total ? vendidos / total : 0} alto={7} />
                </View>
                <View className="items-end">
                  <Text className="text-[15px] font-extra text-marca dark:text-noche-marca">{formatearMonto(r.recaudado)}</Text>
                  <Text className="text-[12.5px] text-gris dark:text-noche-gris">
                    {vendidos}/{total}
                  </Text>
                </View>
              </Pulsa>
            </View>
          );
        })}
      </Hoja>
    </Aparece>
  );
}
