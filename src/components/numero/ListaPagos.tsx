import { router } from 'expo-router';
import { View } from 'react-native';

import type { Pago } from '../../db/ventas';
import { formatearMonto } from '../../lib/format';
import { textoMedio } from '../../lib/rifa';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { Aparece, Hoja, IconoMarca, Insignia, Pulsa, Separador, TituloSeccion } from '../ui';

const fechaHora = (iso: string) => new Date(iso).toLocaleString('es-BO', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** Pagos del número, del más reciente al más antiguo. Los anulados quedan a la vista con su motivo. */
export function ListaPagos({ pagos, puedeAnular, onAnular }: { pagos: Pago[]; puedeAnular: boolean; onAnular: (id: number) => void }) {
  if (!pagos.length) return null;
  return (
    <Aparece indice={2} className="gap-[12px]">
      <TituloSeccion titulo="Pagos" subtitulo="Toca uno para ver o compartir su comprobante" />
      <Hoja relleno={espacios.m}>
        {pagos.map((p, i) => (
          <View key={p.id}>
            {i > 0 ? <Separador /> : null}
            <View className="flex-row items-center gap-[12px] py-[8px]">
              <Pulsa onPress={() => router.push(`/comprobante/${p.id}`)} accessibilityLabel={`Pago ${p.comprobante} de ${formatearMonto(p.monto)}${p.anulado_en ? ', anulado' : ''}`} className="flex-1 flex-row items-center gap-[12px] min-h-[52px]">
                <IconoMarca icono={p.anulado_en ? 'arrow-undo' : 'receipt'} tamano={40} variante={p.anulado_en ? 'suave' : 'marca'} />
                <View className="flex-1">
                  <Text className={`text-[15px] font-extra text-tinta dark:text-noche-tinta ${p.anulado_en ? 'line-through opacity-[0.6]' : ''}`}>{formatearMonto(p.monto)} · {textoMedio(p.medio)}</Text>
                  <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={2}>
                    {p.comprobante} · {fechaHora(p.fecha)}
                    {p.registrado ? ` · ${p.registrado.split(' ')[0]}` : ''}
                  </Text>
                  {p.anulado_en ? <Text className="text-[12.5px] text-peligro dark:text-[#F87171]" numberOfLines={2}>Anulado: {p.motivo_anulacion}</Text> : null}
                </View>
              </Pulsa>
              {p.anulado_en ? (
                <Insignia texto="Anulado" tono="peligro" />
              ) : puedeAnular ? (
                <Pulsa onPress={() => onAnular(p.id)} accessibilityLabel={`Anular el pago ${p.comprobante}`} className="min-h-[44px] px-[12px] rounded-pildora border-[1.5px] border-linea dark:border-noche-linea items-center justify-center">
                  <Text className="text-[13px] font-extra text-peligro dark:text-[#F87171]">Anular</Text>
                </Pulsa>
              ) : null}
            </View>
          </View>
        ))}
      </Hoja>
    </Aparece>
  );
}
