/** Ventas del talonario: asignar a vendedores (HU-01), reservar (HU-02), cobrar y anular (HU-03) y entregar (HU-04). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { conflictosAsignacion, errorLiberar, estadoSegunPagos, MENSAJES, numeroComprobante, revisarEntrega, saldo, textoRango, venceReserva, type Medio } from '../lib/rifa';
import { numeroPorId, obtenerRifa } from './rifas';

const ahora = () => new Date().toISOString();

/** Quién actúa: el organizador de la rifa o el vendedor a cargo del número. */
export type Actor = { usuarioId: number; rol: 'organizador' | 'vendedor' };

async function puedeTocar(db: SQLiteDatabase, actor: Actor, numeroId: number): Promise<boolean> {
  const sql =
    actor.rol === 'organizador'
      ? 'SELECT 1 FROM numeros n JOIN rifas r ON r.id = n.rifa_id WHERE n.id = ? AND r.organizador_id = ?'
      : 'SELECT 1 FROM numeros n JOIN vendedores v ON v.id = n.vendedor_id WHERE n.id = ? AND v.usuario_id = ?';
  return !!(await db.getFirstAsync(sql, numeroId, actor.usuarioId));
}

async function exigir(db: SQLiteDatabase, actor: Actor, numeroId: number) {
  if (!(await puedeTocar(db, actor, numeroId))) throw new Error('Ese número no está a tu cargo');
  const n = await numeroPorId(db, numeroId);
  if (!n) throw new Error('El número ya no existe');
  const rifa = await obtenerRifa(db, n.rifa_id);
  if (!rifa) throw new Error('La rifa ya no existe');
  const sorteada = await db.getFirstAsync('SELECT 1 FROM sorteos WHERE rifa_id = ? AND anulado_en IS NULL', rifa.id);
  return { n, rifa, sorteada: !!sorteada };
}

// ---------- Asignación a vendedores (HU-01) ----------

/** Asigna los números al vendedor. RP-01: si alguno ya tiene otro vendedor, no asigna ninguno. */
export async function asignarNumeros(db: SQLiteDatabase, organizadorId: number, rifaId: number, vendedorId: number, numeros: number[]): Promise<number> {
  const rifa = await obtenerRifa(db, rifaId);
  if (!rifa || rifa.organizador_id !== organizadorId) throw new Error('Esa rifa no es tuya');
  const v = await db.getFirstAsync('SELECT 1 FROM vendedores WHERE id = ? AND organizador_id = ?', vendedorId, organizadorId);
  if (!v) throw new Error('Ese vendedor no es tuyo');
  const actuales = await db.getAllAsync<{ numero: number; vendedor_id: number | null }>('SELECT numero, vendedor_id FROM numeros WHERE rifa_id = ?', rifaId);
  const choques = conflictosAsignacion(numeros, actuales, vendedorId);
  if (choques.length) throw new Error(`${MENSAJES.RP01} Ya tienen vendedor: ${textoRango(choques)}`);
  let cambios = 0;
  await db.withTransactionAsync(async () => {
    for (const n of numeros) {
      const r = await db.runAsync('UPDATE numeros SET vendedor_id = ?, actualizado_en = ? WHERE rifa_id = ? AND numero = ? AND (vendedor_id IS NULL OR vendedor_id = ?)', vendedorId, ahora(), rifaId, n, vendedorId);
      cambios += r.changes;
    }
  });
  return cambios;
}

/** Devuelve al organizador los números libres del vendedor (los vendidos se quedan con él). */
export async function quitarAsignacion(db: SQLiteDatabase, organizadorId: number, rifaId: number, vendedorId: number): Promise<number> {
  const r = await db.runAsync(
    "UPDATE numeros SET vendedor_id = NULL, actualizado_en = ? WHERE rifa_id = ? AND vendedor_id = ? AND estado = 'libre' AND rifa_id IN (SELECT id FROM rifas WHERE organizador_id = ?)",
    ahora(),
    rifaId,
    vendedorId,
    organizadorId,
  );
  return r.changes;
}

// ---------- Reservas (HU-02) ----------

export async function reservar(db: SQLiteDatabase, actor: Actor, numeroId: number, d: { comprador: string; telefono: string; horas: number }): Promise<void> {
  const { n, sorteada } = await exigir(db, actor, numeroId);
  if (sorteada) throw new Error('La rifa ya se sorteó');
  if (n.efectivo !== 'libre') throw new Error(`${MENSAJES.RP01} Este ya está ${n.efectivo}`);
  await db.runAsync(
    "UPDATE numeros SET estado = 'reservado', comprador = ?, telefono = ?, reservado_hasta = ?, fecha_pago = NULL, actualizado_en = ? WHERE id = ?",
    d.comprador.trim(),
    d.telefono.trim() || null,
    venceReserva(new Date(), d.horas),
    ahora(),
    numeroId,
  );
}

/** Corrige el nombre o el celular del comprador sin cambiar el estado. */
export async function editarComprador(db: SQLiteDatabase, actor: Actor, numeroId: number, d: { comprador: string; telefono: string }): Promise<void> {
  await exigir(db, actor, numeroId);
  await db.runAsync('UPDATE numeros SET comprador = ?, telefono = ?, actualizado_en = ? WHERE id = ?', d.comprador.trim(), d.telefono.trim() || null, ahora(), numeroId);
}

export async function extenderReserva(db: SQLiteDatabase, actor: Actor, numeroId: number, horas: number): Promise<void> {
  const { n } = await exigir(db, actor, numeroId);
  if (n.efectivo !== 'reservado') throw new Error('Solo se extiende una reserva vigente');
  await db.runAsync('UPDATE numeros SET reservado_hasta = ?, actualizado_en = ? WHERE id = ?', venceReserva(new Date(), horas), ahora(), numeroId);
}

/** Libera a mano una reserva sin pagos. RP-02: un número pagado nunca se libera. */
export async function liberar(db: SQLiteDatabase, actor: Actor, numeroId: number): Promise<void> {
  const { n } = await exigir(db, actor, numeroId);
  const error = errorLiberar(n.estado, n.pagado);
  if (error) throw new Error(error);
  await db.runAsync("UPDATE numeros SET estado = 'libre', comprador = NULL, telefono = NULL, reservado_hasta = NULL, actualizado_en = ? WHERE id = ? AND estado <> 'pagado'", ahora(), numeroId);
}

/**
 * Libera las reservas vencidas sin abono (HU-02) y avisa al organizador y al vendedor. RP-02: los
 * pagados y las reservas con abono no se tocan. Devuelve cuántos números se liberaron.
 */
export async function liberarVencidas(db: SQLiteDatabase, momento = ahora()): Promise<number> {
  const vencidas = await db.getAllAsync<{ id: number; rifa_id: number; organizador_id: number; nombre: string; usuario_id: number | null }>(
    `SELECT n.id, n.rifa_id, r.organizador_id, r.nombre, v.usuario_id FROM numeros n JOIN rifas r ON r.id = n.rifa_id LEFT JOIN vendedores v ON v.id = n.vendedor_id
     WHERE n.estado = 'reservado' AND n.reservado_hasta IS NOT NULL AND n.reservado_hasta <= ?
       AND NOT EXISTS (SELECT 1 FROM pagos p WHERE p.numero_id = n.id AND p.anulado_en IS NULL)`,
    momento,
  );
  if (!vencidas.length) return 0;
  await db.withTransactionAsync(async () => {
    for (const n of vencidas) {
      await db.runAsync("UPDATE numeros SET estado = 'libre', comprador = NULL, telefono = NULL, reservado_hasta = NULL, actualizado_en = ? WHERE id = ? AND estado = 'reservado'", momento, n.id);
    }
    const porRifa = new Map<number, { cantidad: number; nombre: string; usuarios: Set<number> }>();
    for (const n of vencidas) {
      const g = porRifa.get(n.rifa_id) ?? { cantidad: 0, nombre: n.nombre, usuarios: new Set([n.organizador_id]) };
      g.cantidad++;
      if (n.usuario_id) g.usuarios.add(n.usuario_id);
      porRifa.set(n.rifa_id, g);
    }
    for (const [rifaId, g] of porRifa) {
      for (const u of g.usuarios) {
        await db.runAsync(
          "INSERT OR IGNORE INTO avisos (usuario_id, clave, tipo, titulo, mensaje, ruta, creado_en) VALUES (?, ?, 'vencida', ?, ?, ?, ?)",
          u,
          `vencida:r${rifaId}:${momento}`,
          `Se liberaron reservas en «${g.nombre}»`,
          `${g.cantidad} ${g.cantidad === 1 ? 'reserva venció' : 'reservas vencieron'} sin pago y ${g.cantidad === 1 ? 'volvió' : 'volvieron'} a estar libre${g.cantidad === 1 ? '' : 's'}.`,
          `/talonario/${rifaId}`,
          momento,
        );
      }
    }
  });
  return vencidas.length;
}

// ---------- Pagos (HU-03) ----------

export type Pago = { id: number; numero_id: number; monto: number; fecha: string; medio: string; comprobante: string; anulado_en: string | null; motivo_anulacion: string | null; registrado: string | null };

export function pagosDe(db: SQLiteDatabase, numeroId: number): Promise<Pago[]> {
  return db.getAllAsync<Pago>('SELECT p.*, u.nombre AS registrado FROM pagos p LEFT JOIN usuarios u ON u.id = p.registrado_por WHERE p.numero_id = ? ORDER BY p.fecha DESC, p.id DESC', numeroId);
}

/**
 * Registra un pago (o abono). Si el número estaba libre, queda reservado a nombre del comprador. Cuando
 * lo pagado llega al precio pasa a pagado y suma a lo recaudado. Devuelve el id del pago.
 */
export async function registrarPago(db: SQLiteDatabase, actor: Actor, numeroId: number, d: { monto: number; medio: Medio; comprador?: string; telefono?: string }): Promise<number> {
  const { n, rifa, sorteada } = await exigir(db, actor, numeroId);
  if (sorteada) throw new Error('La rifa ya se sorteó');
  const pendiente = saldo(rifa.precio_numero, n.pagado);
  if (pendiente <= 0) throw new Error('Este número ya está pagado');
  if (d.monto <= 0 || d.monto > pendiente + 0.001) throw new Error('El monto no puede pasar el saldo');
  const comprador = (d.comprador ?? n.comprador ?? '').trim();
  if (!comprador) throw new Error('Falta el nombre del comprador');
  let id = 0;
  await db.withTransactionAsync(async () => {
    const f = ahora();
    const r = await db.runAsync("INSERT INTO pagos (numero_id, monto, fecha, medio, comprobante, registrado_por) VALUES (?, ?, ?, ?, '', ?)", numeroId, d.monto, f, d.medio, actor.usuarioId);
    id = r.lastInsertRowId;
    await db.runAsync('UPDATE pagos SET comprobante = ? WHERE id = ?', numeroComprobante('RF', rifa.id, id), id);
    const estado = estadoSegunPagos(rifa.precio_numero, n.pagado + d.monto);
    await db.runAsync(
      'UPDATE numeros SET estado = ?, comprador = ?, telefono = COALESCE(?, telefono), fecha_pago = ?, reservado_hasta = CASE WHEN ? = \'pagado\' THEN NULL ELSE COALESCE(reservado_hasta, ?) END, actualizado_en = ? WHERE id = ?',
      estado,
      comprador,
      d.telefono?.trim() || null,
      estado === 'pagado' ? f : null,
      estado,
      venceReserva(new Date(), rifa.horas_reserva),
      f,
      numeroId,
    );
  });
  return id;
}

/** RP-03: anular un pago (con motivo) devuelve el número a reservado; el pago queda en el historial. */
export async function anularPago(db: SQLiteDatabase, actor: Actor, pagoId: number, motivo: string): Promise<void> {
  const p = await db.getFirstAsync<{ numero_id: number; anulado_en: string | null }>('SELECT numero_id, anulado_en FROM pagos WHERE id = ?', pagoId);
  if (!p) throw new Error('El pago ya no existe');
  if (p.anulado_en) throw new Error('Ese pago ya estaba anulado');
  const { rifa, sorteada } = await exigir(db, actor, p.numero_id);
  if (sorteada) throw new Error('La rifa ya se sorteó: anula primero el sorteo');
  await db.withTransactionAsync(async () => {
    const f = ahora();
    await db.runAsync('UPDATE pagos SET anulado_en = ?, motivo_anulacion = ? WHERE id = ?', f, motivo.trim(), pagoId);
    await db.runAsync("UPDATE numeros SET estado = 'reservado', fecha_pago = NULL, reservado_hasta = ?, actualizado_en = ? WHERE id = ?", venceReserva(new Date(), rifa.horas_reserva), f, p.numero_id);
  });
}

// ---------- Entregas de pollada (HU-04) ----------

/** Marca la entrega con hora. RP-04: sin pagar hace falta `confirmado`; nunca se entrega dos veces. */
export async function entregar(db: SQLiteDatabase, actor: Actor, numeroId: number, confirmado: boolean): Promise<void> {
  const { n } = await exigir(db, actor, numeroId);
  const r = revisarEntrega({ estado: n.efectivo, entregadaEn: n.entregada_en });
  if ('error' in r) throw new Error(r.error);
  if (r.confirmar && !confirmado) throw new Error(MENSAJES.RP04);
  await db.runAsync('INSERT INTO entregas (numero_id, fecha, sin_pago, registrado_por) VALUES (?, ?, ?, ?)', numeroId, ahora(), r.confirmar ? 1 : 0, actor.usuarioId);
}

/** Deshace una entrega marcada por error (solo el organizador). */
export async function deshacerEntrega(db: SQLiteDatabase, organizadorId: number, numeroId: number): Promise<void> {
  await db.runAsync('DELETE FROM entregas WHERE numero_id = ? AND numero_id IN (SELECT n.id FROM numeros n JOIN rifas r ON r.id = n.rifa_id WHERE r.organizador_id = ?)', numeroId, organizadorId);
}
