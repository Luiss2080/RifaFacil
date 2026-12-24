import { useState } from 'react';
import { View } from 'react-native';

import type { Vendedor } from '../../db/vendedores';
import { validarVendedor, type ErroresVendedor } from '../../lib/formularios';
import { validarClave, validarUsuario } from '../../lib/roles';
import { Text } from '../Texto';
import { BotonDegradado, Campo, HojaApp } from '../ui';

export type FormVendedor = { id?: number; nombre: string; telefono: string; nota: string };

type PropsDatos = { form: FormVendedor | null; usados: string[]; onCerrar: () => void; onGuardar: (f: FormVendedor) => Promise<void> };

/** Alta y edición de un vendedor: nombre, celular y nota. */
export function HojaVendedor({ form, usados, onCerrar, onGuardar }: PropsDatos) {
  const [f, setF] = useState<FormVendedor>({ nombre: '', telefono: '', nota: '' });
  const [errores, setErrores] = useState<ErroresVendedor>({});
  const [guardando, setGuardando] = useState(false);
  // Al abrir la hoja con otro vendedor se reinicia el formulario (sin efecto).
  const [previo, setPrevio] = useState<FormVendedor | null>(null);
  if (form !== previo) {
    setPrevio(form);
    if (form) {
      setF(form);
      setErrores({});
    }
  }

  async function guardar() {
    const e = validarVendedor({ nombre: f.nombre, telefono: f.telefono, nombresUsados: usados });
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      await onGuardar(f);
      onCerrar();
    } catch (err) {
      setErrores({ nombre: err instanceof Error ? err.message : 'No se pudo guardar. Intenta de nuevo.' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <HojaApp visible={!!form} titulo={form?.id ? 'Editar vendedor' : 'Nuevo vendedor'} subtitulo="Quien vende números por ti" onCerrar={onCerrar}>
      <View className="gap-[16px] pt-[8px]">
        <Campo etiqueta="Nombre" icono="person" placeholder="Nombre y apellido" value={f.nombre} onChangeText={(t) => setF({ ...f, nombre: t })} error={errores.nombre} maxLength={50} autoCapitalize="words" />
        <Campo etiqueta="Celular (opcional)" icono="logo-whatsapp" placeholder="71234567" value={f.telefono} onChangeText={(t) => setF({ ...f, telefono: t })} error={errores.telefono} keyboardType="phone-pad" maxLength={15} />
        <Campo etiqueta="Nota (opcional)" icono="create" placeholder="Por ejemplo: vende en el mercado" value={f.nota} onChangeText={(t) => setF({ ...f, nota: t })} maxLength={120} />
        <BotonDegradado texto="Guardar" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />
      </View>
    </HojaApp>
  );
}

type PropsAcceso = { vendedor: Vendedor | null; onCerrar: () => void; onCrear: (usuario: string, clave: string) => Promise<void> };

/** Crea la cuenta del vendedor: entra con su usuario y solo ve y cobra sus números. */
export function HojaAcceso({ vendedor, onCerrar, onCrear }: PropsAcceso) {
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [errores, setErrores] = useState<{ usuario?: string | null; clave?: string | null }>({});
  const [guardando, setGuardando] = useState(false);
  const [previoV, setPrevioV] = useState<Vendedor | null>(null);
  if (vendedor !== previoV) {
    setPrevioV(vendedor);
    if (vendedor) {
      setUsuario(vendedor.nombre.split(' ')[0].toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, ''));
      setClave('');
      setErrores({});
    }
  }

  async function crear() {
    const e = { usuario: validarUsuario(usuario), clave: validarClave(clave) };
    setErrores(e);
    if (e.usuario || e.clave) return;
    setGuardando(true);
    try {
      await onCrear(usuario.trim().toLowerCase(), clave);
      onCerrar();
    } catch (err) {
      setErrores({ usuario: err instanceof Error ? err.message : 'No se pudo crear el acceso' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <HojaApp visible={!!vendedor} titulo="Dar acceso" subtitulo={vendedor?.nombre} onCerrar={onCerrar}>
      <View className="gap-[16px] pt-[8px]">
        <Text className="text-[14px] text-gris dark:text-noche-gris leading-[20px]">Con su usuario, el vendedor entra en este teléfono o en el suyo, ve solo los números a su cargo, cobra y consulta lo que debe rendir.</Text>
        <Campo etiqueta="Usuario" icono="at" value={usuario} onChangeText={setUsuario} error={errores.usuario} autoCapitalize="none" maxLength={30} />
        <Campo etiqueta="Contraseña" icono="lock-closed" value={clave} onChangeText={setClave} error={errores.clave} secureTextEntry ayuda="Mínimo 6 caracteres. Pásasela en persona." />
        <BotonDegradado texto="Crear acceso" icono="key" onPress={crear} cargando={guardando} />
      </View>
    </HojaApp>
  );
}
