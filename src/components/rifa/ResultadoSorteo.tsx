import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { Sorteo } from '../../db/sorteos';
import { comprobanteSorteo } from '../../db/sorteos';
import { huellaCorta } from '../../lib/rifa';
import { Text } from '../Texto';
import { FilaDato, Hoja, Insignia } from '../ui';
import { espacios } from '../../ui/tokens';

const fechaHora = (iso: string) => new Date(iso).toLocaleString('es-BO', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** Tarjeta del ganador con el registro del sorteo: número, fecha, participantes y huella. */
export function ResultadoSorteo({ s, etiqueta, premio, verificado }: { s: Sorteo; etiqueta: string; premio: string; verificado: boolean | null }) {
  return (
    <Hoja relleno={espacios.xl} curva className="gap-[8px]">
      <View className="items-center gap-[8px]">
        <View className="w-[96px] h-[96px] rounded-[28px] bg-dorado items-center justify-center shadow-hoja">
          <Ionicons name="trophy" size={30} color="#4C0519" />
          <Text className="text-[22px] font-extra text-oscuro">{s.numero_ganador}</Text>
        </View>
        <Text className="text-[14px] font-negrita text-gris dark:text-noche-gris">Ganó el {etiqueta}</Text>
        <Text className="text-[26px] font-extra text-tinta dark:text-noche-tinta text-center">{s.ganador}</Text>
        <Text className="text-[14px] text-gris dark:text-noche-gris text-center">Se lleva: {premio}</Text>
        {verificado != null ? <Insignia texto={verificado ? 'Registro verificado' : 'El registro no coincide'} tono={verificado ? 'exito' : 'peligro'} icono={verificado ? 'shield-checkmark' : 'warning'} /> : null}
      </View>
      <View className="border-b-[2px] border-dashed border-linea dark:border-noche-linea my-[8px]" />
      <FilaDato etiqueta="Registro" valor={comprobanteSorteo(s)} />
      <FilaDato etiqueta="Fecha y hora" valor={fechaHora(s.fecha)} />
      <FilaDato etiqueta="Participaron" valor={`${s.participantes} números pagados`} />
      <FilaDato etiqueta="Huella" valor={s.huella ? huellaCorta(s.huella) : '—'} separador={false} />
      <Text className="text-[12px] text-gris dark:text-noche-gris text-center mt-[4px]">El resultado queda guardado y no se puede editar. Solo se puede anular con un motivo, que queda a la vista.</Text>
    </Hoja>
  );
}
