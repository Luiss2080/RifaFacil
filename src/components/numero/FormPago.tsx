import { useState } from 'react';
import { View } from 'react-native';

import { formatearMonto } from '../../lib/format';
import { MEDIOS, redondear, validarPago, type Medio } from '../../lib/rifa';
import { Text } from '../Texto';
import { BotonDegradado, Campo, Chips } from '../ui';

type Props = { saldo: number; guardando: boolean; onPagar: (d: { monto: number; medio: Medio }) => void };

/** Registrar un pago o abono de un número reservado (HU-03): el monto no puede pasar el saldo. */
export function FormPago({ saldo, guardando, onPagar }: Props) {
  const [monto, setMonto] = useState(String(saldo).replace('.', ','));
  const [medio, setMedio] = useState<Medio>('efectivo');
  const [error, setError] = useState<string | null>(null);
  const mitad = redondear(saldo / 2);

  function pagar() {
    const v = validarPago(monto, saldo);
    if ('error' in v) return setError(v.error);
    onPagar({ monto: v.monto, medio });
  }

  return (
    <View className="gap-[16px]">
      <Campo etiqueta="Monto que paga" icono="cash" placeholder={String(saldo)} sufijo="Bs" value={monto} onChangeText={(t) => { setMonto(t); setError(null); }} error={error} keyboardType="decimal-pad" ayuda={`Saldo: ${formatearMonto(saldo)}. Puede pagar en partes.`} />
      <Chips<string>
        etiqueta="Montos rápidos"
        valor={monto}
        onCambiar={(v) => { setMonto(v); setError(null); }}
        opciones={[
          { valor: String(saldo).replace('.', ','), texto: `Todo ${formatearMonto(saldo)}` },
          ...(mitad > 0 && mitad < saldo ? [{ valor: String(mitad).replace('.', ','), texto: `La mitad ${formatearMonto(mitad)}` }] : []),
        ]}
      />
      <View className="gap-[8px]">
        <Text className="text-[13px] font-negrita text-tinta dark:text-noche-tinta ml-[4px]">Medio de pago</Text>
        <Chips<Medio> etiqueta="Medio de pago" valor={medio} onCambiar={setMedio} opciones={MEDIOS.map((m) => ({ valor: m.valor, texto: m.texto, icono: m.icono }))} />
      </View>
      <BotonDegradado texto="Registrar pago" icono="checkmark-circle-outline" onPress={pagar} cargando={guardando} />
    </View>
  );
}
