/** Piezas de interfaz propias de la rifa: barra de avance, avatar, categoría, campo de fecha y dato. */
import { Ionicons } from '@expo/vector-icons';
import { Image, View } from 'react-native';

import { esFechaValida, fechaLarga, fechaMedia, sumarDias } from '../../lib/fechas';
import { hoyISO } from '../../lib/format';
import { colores } from '../../theme';
import { categoria } from '../../ui/imagenes';
import { degradados } from '../../ui/tokens';
import { Text } from '../Texto';
import { Campo, Chips, FondoDegradado, useProgreso } from '../ui';
import { usePaleta } from '../vista';

/** Barra de avance con degradado de marca. */
export function Progreso({ valor, alto = 10, claro }: { valor: number; alto?: number; claro?: boolean }) {
  const pct = Math.max(0, Math.min(1, valor));
  // La barra crece desde cero al aparecer.
  const crece = useProgreso({ duracion: 850, clave: pct });
  return (
    <View
      className="bg-fondo-claro dark:bg-noche-fondo overflow-hidden" style={[{ height: alto, borderRadius: alto / 2 }, claro && { backgroundColor: 'rgba(255,255,255,0.25)' }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}
    >
      {pct > 0 ? (
        <View className="overflow-hidden" style={{ width: `${Math.max(4, pct * 100) * crece}%`, height: alto, borderRadius: alto / 2 }}>
          <FondoDegradado colores={claro ? degradados.dorado : degradados.icono} direccion="horizontal" />
        </View>
      ) : null}
    </View>
  );
}

const TONOS_AVATAR = ['#E11D48', '#9F1239', '#DB2777', '#C2410C', '#7C3AED', '#0F766E'];

/** Círculo con iniciales y color estable por nombre. */
export function Avatar({ nombre, tamano = 44, resaltado }: { nombre: string; tamano?: number; resaltado?: boolean }) {
  const partes = nombre.trim().split(/\s+/);
  const iniciales = ((partes[0]?.[0] ?? '?') + (partes[1]?.[0] ?? '')).toUpperCase();
  const tono = TONOS_AVATAR[[...nombre].reduce((s, c) => s + c.charCodeAt(0), 0) % TONOS_AVATAR.length];
  return (
    <View
      className={`${resaltado ? 'border-[3px] border-dorado' : ''}`} style={{ width: tamano, height: tamano, borderRadius: tamano / 2, backgroundColor: tono, alignItems: 'center', justifyContent: 'center' }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Text className="text-white font-extra" style={{ fontSize: Math.round(tamano * 0.38) }}>{iniciales}</Text>
    </View>
  );
}

/** Imagen de la categoría en un cuadro rosado. */
export function ImagenCategoria({ valor, tamano = 52 }: { valor: string; tamano?: number }) {
  return (
    <View className="rounded-icono bg-crema dark:bg-noche-suave items-center justify-center overflow-hidden" style={{ width: tamano, height: tamano }}>
      <Image source={categoria(valor).imagen} style={{ width: tamano - 6, height: tamano - 6 }} accessibilityIgnoresInvertColors />
    </View>
  );
}

/** Campo de fecha AAAA-MM-DD con atajos (hoy, ayer…) y la fecha escrita en palabras. */
export function CampoFecha({ etiqueta, valor, onCambiar, error, atajos = 'pasado' }: { etiqueta: string; valor: string; onCambiar: (v: string) => void; error?: string; atajos?: 'pasado' | 'futuro' }) {
  const hoy = hoyISO();
  const opciones =
    atajos === 'pasado'
      ? [
          { valor: hoy, texto: 'Hoy' },
          { valor: sumarDias(hoy, -1), texto: 'Ayer' },
          { valor: sumarDias(hoy, -2), texto: 'Anteayer' },
        ]
      : [
          { valor: hoy, texto: 'Hoy' },
          { valor: sumarDias(hoy, 7), texto: 'En una semana' },
          { valor: sumarDias(hoy, 14), texto: 'En 2 semanas' },
          { valor: sumarDias(hoy, 30), texto: 'En un mes' },
        ];
  const valida = esFechaValida(valor);
  return (
    <View className="gap-[8px]">
      <Campo
        etiqueta={etiqueta}
        icono="calendar"
        placeholder="AAAA-MM-DD"
        value={valor}
        onChangeText={onCambiar}
        error={error}
        keyboardType="numbers-and-punctuation"
        maxLength={10}
        ayuda={valida ? `${fechaLarga(valor)} (${fechaMedia(valor)})` : 'Formato año-mes-día, por ejemplo 2026-12-31'}
      />
      <Chips opciones={opciones} valor={opciones.some((o) => o.valor === valor) ? valor : null} onCambiar={onCambiar} etiqueta={`Atajos de ${etiqueta}`} />
    </View>
  );
}

/** Dato grande con ícono para los resúmenes (como el saldo de CrucePass). */
export function DatoChip({ icono, etiqueta, valor, tono }: { icono: keyof typeof Ionicons.glyphMap; etiqueta: string; valor: string; tono?: 'peligro' | 'exito' }) {
  const pal = usePaleta();
  const color = tono === 'peligro' ? (pal.oscuro ? '#F87171' : colores.peligro) : tono === 'exito' ? (pal.oscuro ? '#4ADE80' : colores.exito) : pal.marca;
  return (
    <View className="flex-1 flex-row items-center gap-[8px] bg-fondo-claro dark:bg-noche-fondo rounded-pildora py-[10px] px-[14px]" accessible accessibilityLabel={`${etiqueta}: ${valor}`}>
      <Ionicons name={icono} size={20} color={color} />
      <View className="shrink">
        <Text className="text-[12px] text-gris dark:text-noche-gris" numberOfLines={1}>
          {etiqueta}
        </Text>
        <Text className="text-[14.5px] font-extra text-tinta dark:text-noche-tinta" style={tono ? { color } : null} numberOfLines={1} adjustsFontSizeToFit>
          {valor}
        </Text>
      </View>
    </View>
  );
}
