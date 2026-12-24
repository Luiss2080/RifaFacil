import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { Text } from '../Texto';
import { BotonDegradado, Campo, Chips, HojaApp } from '../ui';
import { DETALLE_MAX, TEMAS_RECLAMO, type validarReclamo } from '../../lib/ayuda';

export type FormReclamo = { tema: string; detalle: string };

type Props = {
  form: FormReclamo | null;
  setForm: (f: FormReclamo | null) => void;
  errores: ReturnType<typeof validarReclamo>;
  enviando: boolean;
  onEnviar: () => void;
};

/** Hoja para que el vendedor le mande un reclamo al organizador (tema y detalle). */
export function HojaNuevoReclamo({ form, setForm, errores, enviando, onEnviar }: Props) {
  return (
    <HojaApp
      visible={!!form}
      titulo="Nuevo reclamo"
      subtitulo="Le llega al organizador de tus rifas"
      onCerrar={() => setForm(null)}
    >
      {form ? (
        <View className="gap-[16px] pt-[12px]">
          <View className="gap-[8px]">
            <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">Tema</Text>
            <Chips
              etiqueta="Tema"
              valor={form.tema || null}
              onCambiar={(v) => setForm({ ...form, tema: v })}
              opciones={TEMAS_RECLAMO.map((t) => ({
                valor: t.valor,
                texto: t.texto,
                icono: t.icono as keyof typeof Ionicons.glyphMap,
              }))}
            />
            {errores.tema ? <Text className="text-[13px] text-peligro dark:text-[#F87171]">{errores.tema}</Text> : null}
          </View>
          <Campo
            etiqueta="¿Qué pasó?"
            icono="create"
            placeholder="Por ejemplo: me asignaron el 25 pero ya lo tenía otro vendedor"
            value={form.detalle}
            onChangeText={(t) => setForm({ ...form, detalle: t })}
            error={errores.detalle}
            multiline
            maxLength={DETALLE_MAX}
            ayuda={`${form.detalle.trim().length}/${DETALLE_MAX}`}
          />
          <BotonDegradado
            texto="Enviar reclamo"
            icono="paper-plane"
            onPress={onEnviar}
            cargando={enviando}
          />
        </View>
      ) : null}
    </HojaApp>
  );
}
