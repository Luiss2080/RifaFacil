import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { asignarNumeros, quitarAsignacion } from '../../db/ventas';
import type { Vendedor } from '../../db/vendedores';
import type { NumeroTalonario } from '../../db/rifas';
import { leerRango, textoRango } from '../../lib/rifa';
import { Text } from '../Texto';
import { BotonDegradado, Campo, Chips, HojaApp, useDialogos } from '../ui';

type Props = {
  visible: boolean;
  onCerrar: () => void;
  organizadorId: number;
  rifaId: number;
  total: number;
  numeros: NumeroTalonario[];
  vendedores: Vendedor[];
  onHecho: () => void;
};

/** Hoja para asignar un rango del talonario a un vendedor (HU-01). Avisa cuáles chocan (RP-01). */
export function HojaAsignar({ visible, onCerrar, organizadorId, rifaId, total, numeros, vendedores, onHecho }: Props) {
  const db = useSQLiteContext();
  const { toast, confirmar } = useDialogos();
  const [vendedor, setVendedor] = useState<number | null>(null);
  const [rango, setRango] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [errorVendedor, setErrorVendedor] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const libres = numeros.filter((n) => !n.vendedor_id).map((n) => n.numero);
  const suyos = vendedor ? numeros.filter((n) => n.vendedor_id === vendedor).map((n) => n.numero) : [];
  const leido = rango.trim() ? leerRango(rango, total) : null;

  async function guardar() {
    setErrorVendedor(vendedor ? null : 'Elige a quién se los das');
    const r = leerRango(rango, total);
    if ('error' in r) setError(r.error);
    if (!vendedor || 'error' in r) return;
    setGuardando(true);
    try {
      const n = await asignarNumeros(db, organizadorId, rifaId, vendedor, r.numeros);
      toast({ texto: `${n} ${n === 1 ? 'número asignado' : 'números asignados'}`, icono: 'checkmark-circle' });
      setRango('');
      setError(null);
      onHecho();
      onCerrar();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar. Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  async function quitar() {
    if (!vendedor) return;
    const nombre = vendedores.find((v) => v.id === vendedor)?.nombre ?? 'el vendedor';
    if (!(await confirmar({ titulo: 'Devolver números libres', mensaje: `Los números de ${nombre} que todavía no vendió vuelven a quedar sin vendedor. Los vendidos se quedan con él.`, textoAceptar: 'Devolver', icono: 'return-down-back' }))) return;
    const n = await quitarAsignacion(db, organizadorId, rifaId, vendedor);
    toast({ texto: `${n} ${n === 1 ? 'número devuelto' : 'números devueltos'}`, icono: 'return-down-back' });
    onHecho();
  }

  return (
    <HojaApp visible={visible} titulo="Asignar números" subtitulo={`${libres.length} sin vendedor · un número no se asigna dos veces`} onCerrar={onCerrar}>
      {vendedores.length === 0 ? (
        <View className="gap-[12px] pt-[12px]">
          <Text className="text-[14px] text-gris dark:text-noche-gris">Todavía no tienes vendedores. Agrégalos primero y vuelve aquí.</Text>
          <BotonDegradado texto="Agregar vendedores" icono="person-add" onPress={() => { onCerrar(); router.push('/vendedores'); }} />
        </View>
      ) : (
        <View className="gap-[16px] pt-[12px]">
          <View className="gap-[8px]">
            <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">Vendedor</Text>
            <Chips etiqueta="Vendedor" valor={vendedor} onCambiar={(v) => { setVendedor(v); setErrorVendedor(null); }} opciones={vendedores.map((v) => ({ valor: v.id, texto: v.nombre.split(' ')[0], icono: 'person' as const, contador: numeros.filter((n) => n.vendedor_id === v.id).length }))} />
            {errorVendedor ? <Text className="text-[13px] text-peligro dark:text-[#F87171]">{errorVendedor}</Text> : null}
            {suyos.length ? <Text className="text-[13px] text-gris dark:text-noche-gris">Ya tiene: {textoRango(suyos)}</Text> : null}
          </View>
          <Campo
            etiqueta="Números"
            icono="grid"
            placeholder="Por ejemplo 1-25, 40, 51-60"
            value={rango}
            onChangeText={(t) => { setRango(t); setError(null); }}
            error={error}
            keyboardType="numbers-and-punctuation"
            ayuda={leido && 'numeros' in leido ? `${leido.numeros.length} números` : `Del 1 al ${total}. Sin vendedor: ${libres.length ? textoRango(libres).slice(0, 60) : 'ninguno'}`}
          />
          <BotonDegradado texto="Asignar" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />
          {suyos.length ? <BotonDegradado texto="Devolver sus números libres" icono="return-down-back" variante="contorno" onPress={quitar} /> : null}
        </View>
      )}
    </HojaApp>
  );
}
