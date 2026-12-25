/** Rifas y polladas: alta, edición, borrado, listado con su avance y talonario de números. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { avance, estadoEfectivo, redondear, type EstadoNumero, type Tipo } from '../lib/rifa';

export type Rifa = {
  id: number;
  organizador_id: number;
  tipo: Tipo;
  nombre: string;
  premio: string;
  descripcion: string | null;
  categoria: string;
  precio_numero: number;
  total_numeros: number;
  fecha_sorteo: string | null;
  lugar: string | null;
  horas_reserva: number;
  creado_en: string | null;
};

export type NumeroTalonario = {
  id: number;
  rifa_id: number;
  numero: number;
  comprador: string | null;
  telefono: string | null;
  vendedor_id: number | null;
  vendedor: string | null;
  estado: string;
  reservado_hasta: string | null;
  fecha_pago: string | null;
  pagado: number;
  entregada_en: string | null;
  /** Estado que se ve ahora (una reserva vencida sin abono figura libre). */
  efectivo: EstadoNumero;
};

export type ResumenRifa = Rifa & {
  libres: number;
  reservados: number;
  pagados: number;
  entregadas: number;
  recaudado: number;
  porCobrar: number;
  sorteada: boolean;
  porcentaje: number;
};

const ahora = () => new Date().toISOString();

/** Pagos vigentes (no anulados) de cada número. */
const PAGADO = '(SELECT COALESCE(SUM(p.monto), 0) FROM pagos p WHERE p.numero_id = n.id AND p.anulado_en IS NULL)';

export const SELECT_NUMEROS = `SELECT n.id, n.rifa_id, n.numero, n.comprador, n.telefono, n.vendedor_id, v.nombre AS vendedor, n.estado, n.reservado_hasta, n.fecha_pago,
  ${PAGADO} AS pagado, e.fecha AS entregada_en
  FROM numeros n LEFT JOIN vendedores v ON v.id = n.vendedor_id LEFT JOIN entregas e ON e.numero_id = n.id`;

export const conEfectivo = (filas: Omit<NumeroTalonario, 'efectivo'>[], momento = ahora()): NumeroTalonario[] => filas.map((n) => ({ ...n, efectivo: estadoEfectivo(n, momento) }));

export async function talonario(db: SQLiteDatabase, rifaId: number): Promise<NumeroTalonario[]> {
  return conEfectivo(await db.getAllAsync(`${SELECT_NUMEROS} WHERE n.rifa_id = ? ORDER BY n.numero`, rifaId));
}

export async function numeroPorId(db: SQLiteDatabase, numeroId: number): Promise<NumeroTalonario | null> {
  const fila = await db.getFirstAsync<Omit<NumeroTalonario, 'efectivo'>>(`${SELECT_NUMEROS} WHERE n.id = ?`, numeroId);
  return fila ? conEfectivo([fila])[0] : null;
}

export function obtenerRifa(db: SQLiteDatabase, id: number): Promise<Rifa | null> {
  return db.getFirstAsync<Rifa>('SELECT * FROM rifas WHERE id = ?', id);
}

/** Cuenta estados y montos de un talonario ya leído. */
export function resumir(r: Rifa, numeros: NumeroTalonario[], sorteada: boolean): ResumenRifa {
  const c = { libres: 0, reservados: 0, pagados: 0 };
  let recaudado = 0;
  let entregadas = 0;
  for (const n of numeros) {
    if (n.efectivo === 'libre') c.libres++;
    else if (n.efectivo === 'reservado') c.reservados++;
    else c.pagados++;
    recaudado += n.pagado;
    if (n.entregada_en) entregadas++;
  }
  const porCobrar = redondear(numeros.filter((n) => n.efectivo !== 'libre').reduce((s, n) => s + Math.max(0, r.precio_numero - n.pagado), 0));
  return { ...r, ...c, entregadas, recaudado: redondear(recaudado), porCobrar, sorteada, porcentaje: avance(r.total_numeros, c).porcentaje };
}

async function sorteadas(db: SQLiteDatabase, ids: number[]): Promise<Set<number>> {
  if (!ids.length) return new Set();
  const filas = await db.getAllAsync<{ rifa_id: number }>(`SELECT DISTINCT rifa_id FROM sorteos WHERE anulado_en IS NULL AND rifa_id IN (${ids.map(() => '?').join(',')})`, ...ids);
  return new Set(filas.map((f) => f.rifa_id));
}

async function resumirVarias(db: SQLiteDatabase, rifas: Rifa[], filtroNumeros = '', args: number[] = []): Promise<ResumenRifa[]> {
  if (!rifas.length) return [];
  const ids = rifas.map((r) => r.id);
  const filas = conEfectivo(await db.getAllAsync(`${SELECT_NUMEROS} WHERE n.rifa_id IN (${ids.map(() => '?').join(',')})${filtroNumeros} ORDER BY n.numero`, ...ids, ...args));
  const porRifa = new Map<number, NumeroTalonario[]>(ids.map((id) => [id, []]));
  for (const n of filas) porRifa.get(n.rifa_id)!.push(n);
  const hechas = await sorteadas(db, ids);
  return rifas.map((r) => resumir(r, porRifa.get(r.id)!, hechas.has(r.id)));
}

/** Rifas del organizador con su avance, las más próximas primero. */
export async function listarRifas(db: SQLiteDatabase, organizadorId: number): Promise<ResumenRifa[]> {
  const rifas = await db.getAllAsync<Rifa>('SELECT * FROM rifas WHERE organizador_id = ? ORDER BY COALESCE(fecha_sorteo, \'9999\') , id DESC', organizadorId);
  return resumirVarias(db, rifas);
}

/** Rifas en las que el vendedor tiene números; el avance cuenta solo sus números. */
export async function rifasDelVendedor(db: SQLiteDatabase, usuarioId: number): Promise<ResumenRifa[]> {
  const rifas = await db.getAllAsync<Rifa>(
    `SELECT DISTINCT r.* FROM rifas r JOIN numeros n ON n.rifa_id = r.id JOIN vendedores v ON v.id = n.vendedor_id WHERE v.usuario_id = ? ORDER BY COALESCE(r.fecha_sorteo, '9999'), r.id DESC`,
    usuarioId,
  );
  return resumirVarias(db, rifas, ' AND n.vendedor_id IN (SELECT id FROM vendedores WHERE usuario_id = ?)', [usuarioId]);
}

export async function resumenRifa(db: SQLiteDatabase, rifaId: number): Promise<{ rifa: ResumenRifa; numeros: NumeroTalonario[] } | null> {
  const r = await obtenerRifa(db, rifaId);
  if (!r) return null;
  const numeros = await talonario(db, rifaId);
  const hechas = await sorteadas(db, [rifaId]);
  return { rifa: resumir(r, numeros, hechas.has(rifaId)), numeros };
}

export type DatosGuardarRifa = { tipo: Tipo; nombre: string; premio: string; descripcion: string; categoria: string; precio: number; total: number; fecha: string; lugar: string; horasReserva: number };

/** Crea la rifa y su talonario completo (del 1 al total) en una sola transacción. */
export async function crearRifa(db: SQLiteDatabase, organizadorId: number, d: DatosGuardarRifa): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync(
      'INSERT INTO rifas (organizador_id, tipo, nombre, premio, descripcion, categoria, precio_numero, total_numeros, fecha_sorteo, lugar, horas_reserva, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      organizadorId,
      d.tipo,
      d.nombre.trim(),
      d.premio.trim(),
      d.descripcion.trim() || null,
      d.categoria,
      d.precio,
      d.total,
      d.fecha || null,
      d.lugar.trim() || null,
      d.horasReserva,
      ahora(),
    );
    id = r.lastInsertRowId;
    await completarTalonario(db, id, d.total);
  });
  return id;
}

/** Agrega los números que falten hasta `total` (sin tocar los existentes). */
async function completarTalonario(db: SQLiteDatabase, rifaId: number, total: number) {
  await db.runAsync('WITH RECURSIVE s(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM s WHERE n < ?) INSERT OR IGNORE INTO numeros (rifa_id, numero) SELECT ?, n FROM s', total, rifaId);
}

/** Número más alto que ya tiene comprador, vendedor o pagos (el talonario no puede bajar de ahí). */
export async function numeroMasAltoUsado(db: SQLiteDatabase, rifaId: number): Promise<number> {
  const f = await db.getFirstAsync<{ m: number | null }>(
    "SELECT MAX(numero) AS m FROM numeros n WHERE rifa_id = ? AND (estado <> 'libre' OR vendedor_id IS NOT NULL OR EXISTS (SELECT 1 FROM pagos p WHERE p.numero_id = n.id))",
    rifaId,
  );
  return f?.m ?? 0;
}

export async function editarRifa(db: SQLiteDatabase, organizadorId: number, id: number, d: DatosGuardarRifa): Promise<void> {
  const tope = await numeroMasAltoUsado(db, id);
  if (d.total < tope) throw new Error(`Ya está vendido el ${tope}: no puedes bajar de ahí`);
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync(
      'UPDATE rifas SET tipo = ?, nombre = ?, premio = ?, descripcion = ?, categoria = ?, precio_numero = ?, total_numeros = ?, fecha_sorteo = ?, lugar = ?, horas_reserva = ? WHERE id = ? AND organizador_id = ?',
      d.tipo,
      d.nombre.trim(),
      d.premio.trim(),
      d.descripcion.trim() || null,
      d.categoria,
      d.precio,
      d.total,
      d.fecha || null,
      d.lugar.trim() || null,
      d.horasReserva,
      id,
      organizadorId,
    );
    if (!r.changes) throw new Error('Esa rifa no es tuya');
    await db.runAsync('DELETE FROM numeros WHERE rifa_id = ? AND numero > ?', id, d.total);
    await completarTalonario(db, id, d.total);
  });
}

/** Borra la rifa con todo lo suyo (números, pagos, entregas, rendiciones y sorteos). */
export async function borrarRifa(db: SQLiteDatabase, organizadorId: number, id: number): Promise<void> {
  await db.runAsync('DELETE FROM rifas WHERE id = ? AND organizador_id = ?', id, organizadorId);
}

/** Copia la rifa (mismos datos, talonario vacío) para repetirla. */
export async function duplicarRifa(db: SQLiteDatabase, organizadorId: number, id: number): Promise<number> {
  const r = await obtenerRifa(db, id);
  if (!r || r.organizador_id !== organizadorId) throw new Error('Esa rifa no es tuya');
  return crearRifa(db, organizadorId, {
    tipo: r.tipo,
    nombre: `${r.nombre} (copia)`.slice(0, 60),
    premio: r.premio,
    descripcion: r.descripcion ?? '',
    categoria: r.categoria,
    precio: r.precio_numero,
    total: r.total_numeros,
    fecha: '',
    lugar: r.lugar ?? '',
    horasReserva: r.horas_reserva,
  });
}

/**
 * ¿Puede este usuario abrir la rifa? El organizador, solo las suyas; el vendedor, solo aquellas en las que
 * tiene números a su cargo. Evita que se abra por URL lo que no es tuyo.
 */
export async function puedeVerRifa(db: SQLiteDatabase, usuario: { id: number; rol: string } | null | undefined, rifaId: number): Promise<boolean> {
  if (!usuario) return false;
  const fila = usuario.rol === 'organizador'
    ? await db.getFirstAsync('SELECT 1 FROM rifas WHERE id = ? AND organizador_id = ?', rifaId, usuario.id)
    : await db.getFirstAsync('SELECT 1 FROM numeros n JOIN vendedores v ON v.id = n.vendedor_id WHERE n.rifa_id = ? AND v.usuario_id = ? LIMIT 1', rifaId, usuario.id);
  return !!fila;
}
