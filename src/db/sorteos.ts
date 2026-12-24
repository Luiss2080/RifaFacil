/** Sorteo registrado (HU-06): elige entre los pagados, guarda una huella inmutable y solo se anula con motivo. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { elegirGanador, huellaSorteo, numeroComprobante, revisarSorteo, validarMotivo, azarSeguro } from '../lib/rifa';
import { obtenerRifa } from './rifas';

export type Sorteo = {
  id: number;
  rifa_id: number;
  numero_ganador: number;
  numero_id: number | null;
  ganador: string | null;
  fecha: string;
  participantes: number;
  huella: string | null;
  anulado_en: string | null;
  motivo_anulacion: string | null;
  telefono: string | null;
};

export function sorteosDe(db: SQLiteDatabase, rifaId: number): Promise<Sorteo[]> {
  return db.getAllAsync<Sorteo>('SELECT s.*, n.telefono FROM sorteos s LEFT JOIN numeros n ON n.id = s.numero_id WHERE s.rifa_id = ? ORDER BY s.fecha DESC, s.id DESC', rifaId);
}

export async function sorteoVigente(db: SQLiteDatabase, rifaId: number): Promise<Sorteo | null> {
  return (await sorteosDe(db, rifaId)).find((s) => !s.anulado_en) ?? null;
}

/** Números pagados que entran al sorteo. */
export function participantesSorteo(db: SQLiteDatabase, rifaId: number): Promise<{ id: number; numero: number; comprador: string | null }[]> {
  return db.getAllAsync("SELECT id, numero, comprador FROM numeros WHERE rifa_id = ? AND estado = 'pagado' ORDER BY numero", rifaId);
}

/** Ejecuta el sorteo. RP-06: si ya hay uno vigente, no se repite. */
export async function sortear(db: SQLiteDatabase, organizadorId: number, rifaId: number, azar: () => number = azarSeguro): Promise<Sorteo> {
  const rifa = await obtenerRifa(db, rifaId);
  if (!rifa || rifa.organizador_id !== organizadorId) throw new Error('Esa rifa no es tuya');
  const pagados = await participantesSorteo(db, rifaId);
  const error = revisarSorteo({ pagados: pagados.length, sorteoVigente: !!(await sorteoVigente(db, rifaId)) });
  if (error) throw new Error(error);
  const g = elegirGanador(pagados, azar);
  const fecha = new Date().toISOString();
  const huella = huellaSorteo({ rifaId, fecha, ganador: g.numero, participantes: pagados.map((p) => p.numero) });
  const r = await db.runAsync(
    'INSERT INTO sorteos (rifa_id, numero_ganador, numero_id, ganador, fecha, participantes, huella) VALUES (?, ?, ?, ?, ?, ?, ?)',
    rifaId,
    g.numero,
    g.id,
    g.comprador ?? 'Sin nombre',
    fecha,
    pagados.length,
    huella,
  );
  const s = await db.getFirstAsync<Sorteo>('SELECT s.*, NULL AS telefono FROM sorteos s WHERE s.id = ?', r.lastInsertRowId);
  return s!;
}

/** Anula el sorteo vigente con un motivo; el registro queda a la vista y ya se puede volver a sortear. */
export async function anularSorteo(db: SQLiteDatabase, organizadorId: number, sorteoId: number, motivo: string): Promise<void> {
  const error = validarMotivo(motivo);
  if (error) throw new Error(error);
  const s = await db.getFirstAsync<{ rifa_id: number; anulado_en: string | null }>('SELECT s.rifa_id, s.anulado_en FROM sorteos s JOIN rifas r ON r.id = s.rifa_id WHERE s.id = ? AND r.organizador_id = ?', sorteoId, organizadorId);
  if (!s) throw new Error('Ese sorteo no es tuyo');
  if (s.anulado_en) throw new Error('Ese sorteo ya estaba anulado');
  await db.runAsync('UPDATE sorteos SET anulado_en = ?, motivo_anulacion = ? WHERE id = ?', new Date().toISOString(), motivo.trim(), sorteoId);
}

/** Comprueba que la huella guardada coincide con los datos (sirve para verificar el resultado). */
export async function verificarSorteo(db: SQLiteDatabase, s: Sorteo): Promise<boolean> {
  if (!s.huella) return false;
  // Participaron los pagados de ese momento: se reconstruyen con los pagos vigentes anteriores a la fecha.
  const filas = await db.getAllAsync<{ numero: number }>(
    `SELECT n.numero FROM numeros n WHERE n.rifa_id = ? AND (SELECT COALESCE(SUM(p.monto), 0) FROM pagos p WHERE p.numero_id = n.id AND p.fecha <= ? AND (p.anulado_en IS NULL OR p.anulado_en > ?)) >= (SELECT precio_numero FROM rifas WHERE id = n.rifa_id) - 0.001`,
    s.rifa_id,
    s.fecha,
    s.fecha,
  );
  return huellaSorteo({ rifaId: s.rifa_id, fecha: s.fecha, ganador: s.numero_ganador, participantes: filas.map((f) => f.numero) }) === s.huella;
}

export const comprobanteSorteo = (s: Sorteo) => numeroComprobante('SR', s.rifa_id, s.id);
