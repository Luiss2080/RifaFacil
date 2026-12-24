import { useState } from 'react';
import { View } from 'react-native';

import type { LiquidacionRifa } from '../../db/vendedores';
import { formatearMonto } from '../../lib/format';
import { MENSAJES } from '../../lib/rifa';
import { Text } from '../Texto';
import { BotonDegradado, Campo, HojaApp } from '../ui';

type Props = { l: LiquidacionRifa | null; vendedor: string; onCerrar: () => void; onGuardar: (monto: number, nota: string) => Promise<void> };

/** Hoja para registrar lo que el vendedor entrega (RP-05: no más de lo cobrado sin rendir). */
export function HojaRendicion({ l, vendedor, onCerrar, onGuardar }: Props) {
  const [monto, setMonto] = useState('');
  const [nota, setNota] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [previo, setPrevio] = useState<LiquidacionRifa | null>(null);
  if (l !== previo) {
    setPrevio(l);
    if (l) {
      setMonto(String(l.porRendir).replace('.', ','));
      setNota('');
      setError(null);
    }
  }

  async function guardar() {
    if (!l) return;
    const n = Number(monto.replace(',', '.'));
    if (!Number.isFinite(n) || n <= 0) return setError('Escribe un monto mayor a cero');
    if (n > l.porRendir + 0.001) return setError(MENSAJES.RP05);
    setGuardando(true);
    try {
      await onGuardar(n, nota);
      onCerrar();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar. Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <HojaApp visible={!!l} titulo="Registrar rendición" subtitulo={l ? `${vendedor} · ${l.rifa}` : undefined} onCerrar={onCerrar}>
      {l ? (
        <View className="gap-[16px] pt-[8px]">
          <Text className="text-[14px] text-gris dark:text-noche-gris">Cobró {formatearMonto(l.cobrado)} y ya rindió {formatearMonto(l.rendido)}. Le falta rendir {formatearMonto(l.porRendir)}.</Text>
          <Campo etiqueta="Monto que entrega" icono="cash" sufijo="Bs" value={monto} onChangeText={(t) => { setMonto(t); setError(null); }} error={error} keyboardType="decimal-pad" />
          <Campo etiqueta="Nota (opcional)" icono="create" placeholder="Por ejemplo: en efectivo, en la reunión" value={nota} onChangeText={setNota} maxLength={120} />
          <BotonDegradado texto="Registrar rendición" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />
        </View>
      ) : null}
    </HojaApp>
  );
}
