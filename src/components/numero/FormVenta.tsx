import { useState } from 'react';
import { View } from 'react-native';

import { formatearMonto } from '../../lib/format';
import { validarTelefono } from '../../lib/mensajes';
import { MEDIOS, PLAZOS_RESERVA, validarComprador, type Medio } from '../../lib/rifa';
import { Text } from '../Texto';
import { BotonDegradado, Campo, Chips, FilaCampos } from '../ui';

type Props = {
  precio: number;
  horasPorDefecto: number;
  guardando: boolean;
  /** Reserva sin cobrar (con plazo) o reserva y cobra el precio completo. */
  onReservar: (d: { comprador: string; telefono: string; horas: number }) => void;
  onVender: (d: { comprador: string; telefono: string; medio: Medio }) => void;
};

/** Formulario para un número libre: datos del comprador y reservar con plazo o vender pagado (HU-02, HU-03). */
export function FormVenta({ precio, horasPorDefecto, guardando, onReservar, onVender }: Props) {
  const [comprador, setComprador] = useState('');
  const [telefono, setTelefono] = useState('');
  const [horas, setHoras] = useState(horasPorDefecto);
  const [medio, setMedio] = useState<Medio>('efectivo');
  const [errores, setErrores] = useState<{ comprador?: string; telefono?: string }>({});

  function revisar() {
    const e = validarComprador({ comprador, telefono }, validarTelefono);
    setErrores(e);
    return Object.keys(e).length === 0;
  }

  return (
    <View className="gap-[16px]">
      <FilaCampos>
        <Campo etiqueta="Comprador" icono="person" placeholder="Nombre y apellido" value={comprador} onChangeText={(t) => { setComprador(t); setErrores((e) => ({ ...e, comprador: undefined })); }} error={errores.comprador} maxLength={60} autoCapitalize="words" />
        <Campo etiqueta="Celular (opcional)" icono="logo-whatsapp" placeholder="71234567" value={telefono} onChangeText={(t) => { setTelefono(t); setErrores((e) => ({ ...e, telefono: undefined })); }} error={errores.telefono} keyboardType="phone-pad" maxLength={15} ayuda="Para mandarle el comprobante y recordatorios" />
      </FilaCampos>
      <View className="gap-[8px]">
        <Text className="text-[13px] font-negrita text-tinta dark:text-noche-tinta ml-[4px]">Si solo lo reserva, se libera a las</Text>
        <Chips<number> etiqueta="Plazo de reserva" valor={horas} onCambiar={setHoras} opciones={PLAZOS_RESERVA.map((p) => ({ valor: p.valor, texto: p.texto }))} />
      </View>
      <BotonDegradado texto="Reservar sin cobrar" icono="time-outline" variante="contorno" onPress={() => revisar() && onReservar({ comprador, telefono, horas })} deshabilitado={guardando} />
      <View className="gap-[8px]">
        <Text className="text-[13px] font-negrita text-tinta dark:text-noche-tinta ml-[4px]">Si paga ahora, ¿cómo pagó?</Text>
        <Chips<Medio> etiqueta="Medio de pago" valor={medio} onCambiar={setMedio} opciones={MEDIOS.map((m) => ({ valor: m.valor, texto: m.texto, icono: m.icono }))} />
      </View>
      <BotonDegradado texto={`Vender y cobrar ${formatearMonto(precio)}`} icono="cash-outline" onPress={() => revisar() && onVender({ comprador, telefono, medio })} cargando={guardando} />
    </View>
  );
}
