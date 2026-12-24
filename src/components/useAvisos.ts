import { useSQLiteContext } from 'expo-sqlite';

import { useSesion } from '../auth';
import { calcularAvisos, sincronizarAvisos } from '../db/extras';
import { liberarVencidas } from '../db/ventas';
import { sinLeer } from '../lib/avisos';
import { usePreferencias } from '../preferencias';
import { useCarga } from './useCarga';

/**
 * Libera las reservas vencidas, recalcula y guarda los avisos de la cuenta al entrar a la pantalla;
 * devuelve la lista y cuántos faltan leer. Con los avisos apagados en Preferencias no agrega nuevos.
 */
export function useAvisos() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { prefs } = usePreferencias();
  const carga = useCarga(async () => {
    if (!usuario) return [];
    await liberarVencidas(db);
    const nuevos = prefs.notificaciones ? await calcularAvisos(db, usuario.id, usuario.rol, prefs.diasAviso) : [];
    return sincronizarAvisos(db, usuario.id, nuevos);
  });
  return { ...carga, sinLeer: carga.datos ? sinLeer(carga.datos) : 0 };
}
