/** Vendedores del organizador, su acceso a la app, su liquidación por rifa y sus rendiciones (HU-05). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { liquidar, MENSAJES, numeroComprobante, redondear, type Liquidacion } from '../lib/rifa';
import { crearUsuario } from './cuentas';
import { conEfectivo, SELECT_NUMEROS, type NumeroTalonario } from './rifas';

const ahora = () => new Date().toISOString();

export type Vendedor = { id: number; organizador_id: number; nombre: string; telefono: string | null; nota: string | null; usuario_id: number | null; usuario: string | null };

const SELECT_VENDEDOR = 'SELECT v.id, v.organizador_id, v.nombre, v.telefono, v.nota, v.usuario_id, u.usuario FROM vendedores v LEFT JOIN usuarios u ON u.id = v.usuario_id';

export function listarVendedores(db: SQLiteDatabase, organizadorId: number): Promise<Vendedor[]> {
  return db.getAllAsync<Vendedor>(`${SELECT_VENDEDOR} WHERE v.organizador_id = ? ORDER BY v.nombre COLLATE NOCASE`, organizadorId);
}

export function obtenerVendedor(db: SQLiteDatabase, id: number): Promise<Vendedor | null> {
  return db.getFirstAsync<Vendedor>(`${SELECT_VENDEDOR} WHERE v.id = ?`, id);
}

/** Fichas de vendedor ligadas a una cuenta (una persona puede vender para varios organizadores). */
export function fichasDeUsuario(db: SQLiteDatabase, usuarioId: number): Promise<Vendedor[]> {
  return db.getAllAsync<Vendedor>(`${SELECT_VENDEDOR} WHERE v.usuario_id = ? ORDER BY v.id`, usuarioId);
}

export async function guardarVendedor(db: SQLiteDatabase, organizadorId: number, d: { id?: number; nombre: string; telefono: string; nota: string }): Promise<number> {
  if (d.id) {
    const r = await db.runAsync('UPDATE vendedores SET nombre = ?, telefono = ?, nota = ? WHERE id = ? AND organizador_id = ?', d.nombre.trim(), d.telefono.trim() || null, d.nota.trim() || null, d.id, organizadorId);
    if (!r.changes) throw new Error('Ese vendedor no es tuyo');
    return d.id;
  }
  const r = await db.runAsync('INSERT INTO vendedores (organizador_id, nombre, telefono, nota) VALUES (?, ?, ?, ?)', organizadorId, d.nombre.trim(), d.telefono.trim() || null, d.nota.trim() || null);
  return r.lastInsertRowId;
}

/** Borra al vendedor: sus números vendidos quedan sin vendedor y sus libres vuelven al organizador. */
export async function borrarVendedor(db: SQLiteDatabase, organizadorId: number, id: number): Promise<void> {
  const v = await obtenerVendedor(db, id);
  if (!v || v.organizador_id !== organizadorId) throw new Error('Ese vendedor no es tuyo');
  const rendido = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM rendiciones WHERE vendedor_id = ?', id);
  if (rendido?.n) throw new Error('Tiene rendiciones registradas: no se puede borrar sin perder la liquidación');
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM vendedores WHERE id = ?', id);
    if (v.usuario_id) {
      const otras = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM vendedores WHERE usuario_id = ?', v.usuario_id);
      if (!otras?.n) await db.runAsync("DELETE FROM usuarios WHERE id = ? AND rol = 'vendedor'", v.usuario_id);
    }
  });
}

/** Crea la cuenta del vendedor para que entre con su propio usuario y vea solo sus números. */
export async function crearAcceso(db: SQLiteDatabase, organizadorId: number, vendedorId: number, usuario: string, clave: string): Promise<void> {
  const v = await obtenerVendedor(db, vendedorId);
  if (!v || v.organizador_id !== organizadorId) throw new Error('Ese vendedor no es tuyo');
  if (v.usuario_id) throw new Error('Ya tiene acceso');
  await db.withTransactionAsync(async () => {
    const id = await crearUsuario(db, { usuario, nombre: v.nombre, rol: 'vendedor', clave, telefono: v.telefono });
    await db.runAsync('UPDATE vendedores SET usuario_id = ? WHERE id = ?', id, vendedorId);
  });
}

/** Activa o desactiva el acceso del vendedor (sin borrar sus datos). */
export async function cambiarAcceso(db: SQLiteDatabase, organizadorId: number, vendedorId: number, activo: boolean): Promise<void> {
  await db.runAsync('UPDATE usuarios SET activo = ? WHERE id = (SELECT usuario_id FROM vendedores WHERE id = ? AND organizador_id = ?)', activo ? 1 : 0, vendedorId, organizadorId);
}

export async function accesoActivo(db: SQLiteDatabase, vendedorId: number): Promise<boolean | null> {
  const f = await db.getFirstAsync<{ activo: number }>('SELECT u.activo FROM usuarios u JOIN vendedores v ON v.usuario_id = u.id WHERE v.id = ?', vendedorId);
  return f ? !!f.activo : null;
}

// ---------- Liquidación (HU-05) ----------

export type Rendicion = { id: number; vendedor_id: number; rifa_id: number; monto: number; fecha: string; nota: string | null; comprobante: string; rifa: string };

export type LiquidacionRifa = Liquidacion & { rifaId: number; rifa: string; tipo: string; precio: number; numeros: NumeroTalonario[] };

/** Liquidación del vendedor en cada rifa donde tiene números o rendiciones. */
export async function liquidacionVendedor(db: SQLiteDatabase, vendedorId: number): Promise<{ rifas: LiquidacionRifa[]; total: Liquidacion; rendiciones: Rendicion[] }> {
  const numeros = conEfectivo(await db.getAllAsync(`${SELECT_NUMEROS} WHERE n.vendedor_id = ? ORDER BY n.rifa_id, n.numero`, vendedorId));
  const rendiciones = await db.getAllAsync<Rendicion>('SELECT d.*, r.nombre AS rifa FROM rendiciones d JOIN rifas r ON r.id = d.rifa_id WHERE d.vendedor_id = ? ORDER BY d.fecha DESC, d.id DESC', vendedorId);
  const ids = [...new Set([...numeros.map((n) => n.rifa_id), ...rendiciones.map((r) => r.rifa_id)])];
  const rifas: LiquidacionRifa[] = [];
  for (const id of ids) {
    const r = await db.getFirstAsync<{ nombre: string; tipo: string; precio_numero: number }>('SELECT nombre, tipo, precio_numero FROM rifas WHERE id = ?', id);
    if (!r) continue;
    const mios = numeros.filter((n) => n.rifa_id === id);
    const rendido = rendiciones.filter((x) => x.rifa_id === id).reduce((s, x) => s + x.monto, 0);
    rifas.push({ ...liquidar(r.precio_numero, mios.map((n) => ({ estado: n.efectivo, pagado: n.pagado })), rendido), rifaId: id, rifa: r.nombre, tipo: r.tipo, precio: r.precio_numero, numeros: mios });
  }
  const suma = (k: keyof Liquidacion) => redondear(rifas.reduce((s, x) => s + x[k], 0));
  const total: Liquidacion = { asignados: suma('asignados'), vendidos: suma('vendidos'), pagados: suma('pagados'), vendido: suma('vendido'), cobrado: suma('cobrado'), rendido: suma('rendido'), porRendir: suma('porRendir'), porCobrar: suma('porCobrar') };
  return { rifas, total, rendiciones };
}

/** Registra lo que el vendedor entrega al organizador. RP-05: nunca más de lo cobrado en esa rifa. */
export async function registrarRendicion(db: SQLiteDatabase, organizadorId: number, vendedorId: number, rifaId: number, monto: number, nota: string): Promise<number> {
  const v = await obtenerVendedor(db, vendedorId);
  if (!v || v.organizador_id !== organizadorId) throw new Error('Ese vendedor no es tuyo');
  const { rifas } = await liquidacionVendedor(db, vendedorId);
  const l = rifas.find((x) => x.rifaId === rifaId);
  if (!l || monto > l.porRendir + 0.001) throw new Error(MENSAJES.RP05);
  let id = 0;
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync("INSERT INTO rendiciones (vendedor_id, rifa_id, monto, fecha, nota, comprobante) VALUES (?, ?, ?, ?, ?, '')", vendedorId, rifaId, redondear(monto), ahora(), nota.trim() || null);
    id = r.lastInsertRowId;
    await db.runAsync('UPDATE rendiciones SET comprobante = ? WHERE id = ?', numeroComprobante('RD', rifaId, id), id);
  });
  return id;
}

/** Resumen de cada vendedor del organizador (para la lista y el ranking). */
export async function resumenVendedores(db: SQLiteDatabase, organizadorId: number): Promise<(Vendedor & { total: Liquidacion })[]> {
  const lista = await listarVendedores(db, organizadorId);
  const res: (Vendedor & { total: Liquidacion })[] = [];
  for (const v of lista) res.push({ ...v, total: (await liquidacionVendedor(db, v.id)).total });
  return res;
}
