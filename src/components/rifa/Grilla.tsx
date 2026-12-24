import { Ionicons } from '@expo/vector-icons';
import { memo, useEffect, useState } from 'react';
import { View } from 'react-native';

import type { NumeroTalonario } from '../../db/rifas';
import type { EstadoNumero } from '../../lib/rifa';
import { colores } from '../../theme';
import { Text } from '../Texto';
import { Pulsa } from '../ui';
import { usePaleta } from '../vista';

/** Colores de cada estado del talonario (claro y oscuro). */
export const COLORES_ESTADO: Record<EstadoNumero, { fondo: string; borde: string; texto: string; fondoOscuro: string; textoOscuro: string; nombre: string }> = {
  libre: { fondo: '#FFFFFF', borde: '#E2E8F0', texto: '#0F172A', fondoOscuro: '#24121A', textoOscuro: '#FBECEF', nombre: 'Libre' },
  reservado: { fondo: '#FEF3C7', borde: '#F59E0B', texto: '#92400E', fondoOscuro: 'rgba(245,158,11,0.22)', textoOscuro: '#FCD34D', nombre: 'Reservado' },
  pagado: { fondo: '#DCFCE7', borde: '#16A34A', texto: '#166534', fondoOscuro: 'rgba(22,163,74,0.25)', textoOscuro: '#86EFAC', nombre: 'Pagado' },
};

type CeldaProps = { n: NumeroTalonario; ancho: number; marcado: boolean; tenue: boolean; oscuro: boolean; cifras: number; onPress: (n: NumeroTalonario) => void };

const Celda = memo(function Celda({ n, ancho, marcado, tenue, oscuro, cifras, onPress }: CeldaProps) {
  const c = COLORES_ESTADO[n.efectivo];
  const debe = n.efectivo === 'reservado' && n.pagado > 0;
  return (
    <Pulsa
      onPress={() => onPress(n)}
      accessibilityLabel={`Número ${n.numero}, ${c.nombre.toLowerCase()}${n.comprador && n.efectivo !== 'libre' ? `, ${n.comprador}` : ''}${n.vendedor ? `, a cargo de ${n.vendedor}` : ''}`}
      accessibilityState={{ selected: marcado }}
      className="items-center justify-center rounded-[14px] border-[1.5px]"
      style={{ width: ancho, height: ancho, margin: 3, backgroundColor: oscuro ? c.fondoOscuro : c.fondo, borderColor: marcado ? colores.secundario : oscuro && n.efectivo === 'libre' ? '#46262F' : c.borde, borderWidth: marcado ? 3 : 1.5, opacity: tenue ? 0.35 : 1 }}
    >
      <Text className="font-extra" style={{ fontSize: ancho > 54 ? 17 : 14.5, color: oscuro ? c.textoOscuro : c.texto }}>
        {String(n.numero).padStart(cifras, '0')}
      </Text>
      {n.entregada_en ? (
        <View className="absolute top-[3px] right-[3px]">
          <Ionicons name="checkmark-circle" size={13} color={colores.exito} />
        </View>
      ) : debe ? (
        <View className="absolute top-[4px] right-[4px] w-[8px] h-[8px] rounded-[4px] bg-peligro" />
      ) : null}
      {n.vendedor_id ? <View className="absolute bottom-[4px] w-[14px] h-[3px] rounded-[2px] bg-primario opacity-[0.7]" /> : null}
    </Pulsa>
  );
});

type Props = {
  numeros: NumeroTalonario[];
  total: number;
  onElegir: (n: NumeroTalonario) => void;
  /** Números marcados (selección múltiple). */
  marcados?: Set<number>;
  /** Si devuelve false, el número se ve atenuado (filtro por vendedor). */
  resaltar?: (n: NumeroTalonario) => boolean;
};

/**
 * Grilla del talonario: libres en blanco, reservados en ámbar y pagados en verde. El punto rojo marca
 * saldo pendiente, el check verde la ración entregada y la rayita un número a cargo de un vendedor.
 * Pinta los primeros 200 al instante y el resto en el cuadro siguiente: 1.000 números no congelan la pantalla.
 */
export function Grilla({ numeros, total, onElegir, marcados, resaltar }: Props) {
  const pal = usePaleta();
  const [ancho, setAncho] = useState(0);
  const columnas = Math.max(5, Math.floor(ancho / 62));
  const lado = ancho ? Math.floor(ancho / columnas) - 6 : 0;
  const cifras = String(total).length;
  const [visibles, setVisibles] = useState(200);
  useEffect(() => {
    if (visibles >= numeros.length) return;
    const t = setTimeout(() => setVisibles((v) => v + 300), 60);
    return () => clearTimeout(t);
  }, [visibles, numeros.length]);
  return (
    <View onLayout={(e) => setAncho(Math.floor(e.nativeEvent.layout.width))} className="min-h-[60px]">
      {lado > 0 ? (
        <View className="flex-row flex-wrap">
          {numeros.slice(0, visibles).map((n) => (
            <Celda key={n.id} n={n} ancho={lado} marcado={!!marcados?.has(n.numero)} tenue={resaltar ? !resaltar(n) : false} oscuro={pal.oscuro} cifras={cifras} onPress={onElegir} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** Leyenda de colores del talonario con los conteos. */
export function Leyenda({ conteo }: { conteo: Record<EstadoNumero, number> }) {
  const pal = usePaleta();
  return (
    <View className="flex-row flex-wrap gap-x-[14px] gap-y-[6px]" accessible accessibilityLabel={`${conteo.libre} libres, ${conteo.reservado} reservados, ${conteo.pagado} pagados`}>
      {(Object.keys(COLORES_ESTADO) as EstadoNumero[]).map((e) => (
        <View key={e} className="flex-row items-center gap-[6px]">
          <View className="w-[14px] h-[14px] rounded-[4px] border-[1.5px]" style={{ backgroundColor: pal.oscuro ? COLORES_ESTADO[e].fondoOscuro : COLORES_ESTADO[e].fondo, borderColor: COLORES_ESTADO[e].borde }} />
          <Text className="text-[13px] font-negrita text-tinta dark:text-noche-tinta">
            {COLORES_ESTADO[e].nombre} {conteo[e]}
          </Text>
        </View>
      ))}
      <View className="flex-row items-center gap-[6px]">
        <View className="w-[8px] h-[8px] rounded-[4px] bg-peligro" />
        <Text className="text-[13px] text-gris dark:text-noche-gris">Con saldo</Text>
      </View>
    </View>
  );
}
