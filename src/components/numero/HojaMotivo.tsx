import { useState } from 'react';
import { View } from 'react-native';

import { validarMotivo } from '../../lib/rifa';
import { Text } from '../Texto';
import { BotonDegradado, Campo, HojaApp } from '../ui';

type Props = {
  visible: boolean;
  titulo: string;
  explicacion: string;
  textoBoton: string;
  onCerrar: () => void;
  /** Recibe el motivo ya validado; si lanza un error, se muestra en el campo. */
  onConfirmar: (motivo: string) => Promise<void>;
};

/** Hoja que pide el motivo de una anulación (pago o sorteo). Nada se borra: queda registrado. */
export function HojaMotivo({ visible, titulo, explicacion, textoBoton, onCerrar, onConfirmar }: Props) {
  const [motivo, setMotivo] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [previo, setPrevio] = useState(false);
  if (visible !== previo) {
    setPrevio(visible);
    if (visible) {
      setMotivo('');
      setError(null);
    }
  }

  async function confirmar() {
    const e = validarMotivo(motivo);
    if (e) return setError(e);
    setGuardando(true);
    try {
      await onConfirmar(motivo.trim());
      onCerrar();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar. Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <HojaApp visible={visible} titulo={titulo} onCerrar={onCerrar}>
      <View className="gap-[16px] pt-[8px]">
        <Text className="text-[14px] text-gris dark:text-noche-gris leading-[20px]">{explicacion}</Text>
        <Campo etiqueta="Motivo" icono="create" placeholder="Por ejemplo: se cargó en el número equivocado" value={motivo} onChangeText={(t) => { setMotivo(t); setError(null); }} error={error} multiline maxLength={200} ayuda={`${motivo.trim().length}/200`} />
        <BotonDegradado texto={textoBoton} icono="arrow-undo" variante="peligro" onPress={confirmar} cargando={guardando} />
      </View>
    </HojaApp>
  );
}
