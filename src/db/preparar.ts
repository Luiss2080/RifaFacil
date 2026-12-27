import type { SQLiteDatabase } from 'expo-sqlite';

import { sembrarDemo } from './demo';
import { migrarBaseDeDatos } from './index';
import { liberarVencidas } from './ventas';
import { MODO_DEMO } from '../modoDemo';

/**
 * Prepara la base al abrir la app: migra, en desarrollo crea las cuentas y datos de demostración, y
 * libera las reservas que vencieron mientras la app estaba cerrada (HU-02).
 */
export async function prepararBase(db: SQLiteDatabase): Promise<void> {
  await migrarBaseDeDatos(db);
  if (MODO_DEMO) await sembrarDemo(db);
  await liberarVencidas(db);
}
