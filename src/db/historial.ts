/** Movimientos del historial: pagos, anulaciones, entregas, rendiciones y sorteos de la cuenta. */
import type { SQLiteDatabase } from 'expo-sqlite';

import type { Movimiento } from '../lib/historial';
import { etiquetaNumero, textoMedio } from '../lib/rifa';
import type { Rol } from '../lib/roles';

type FilaPago = { id: number; numero_id: number; monto: number; fecha: string; medio: string; comprobante: string; anulado_en: string | null; motivo_anulacion: string | null; numero: number; comprador: string | null; rifa_id: number; rifa: string; tipo: string; total: number };

/** Filtro de números según el rol: los de sus rifas (organizador) o los suyos (vendedor). */
const filtroNumeros = (rol: Rol) => (rol === 'organizador' ? 'r.organizador_id = ?' : 'n.vendedor_id IN (SELECT id FROM vendedores WHERE usuario_id = ?)');

export async function movimientos(db: SQLiteDatabase, usuarioId: number, rol: Rol): Promise<Movimiento[]> {
  const f = filtroNumeros(rol);
  const base = 'FROM numeros n JOIN rifas r ON r.id = n.rifa_id';
  const pagos = await db.getAllAsync<FilaPago>(`SELECT p.*, n.numero, n.comprador, r.id AS rifa_id, r.nombre AS rifa, r.tipo, r.total_numeros AS total FROM pagos p JOIN numeros n ON n.id = p.numero_id JOIN rifas r ON r.id = n.rifa_id WHERE ${f}`, usuarioId);
  const entregas = await db.getAllAsync<{ id: number; fecha: string; sin_pago: number; numero_id: number; numero: number; comprador: string | null; rifa_id: number; rifa: string; tipo: string; total: number }>(
    `SELECT e.id, e.fecha, e.sin_pago, n.id AS numero_id, n.numero, n.comprador, r.id AS rifa_id, r.nombre AS rifa, r.tipo, r.total_numeros AS total FROM entregas e JOIN numeros n ON n.id = e.numero_id JOIN rifas r ON r.id = n.rifa_id WHERE ${f}`,
    usuarioId,
  );
  const rendiciones = await db.getAllAsync<{ id: number; fecha: string; monto: number; comprobante: string; vendedor_id: number; vendedor: string; rifa_id: number; rifa: string }>(
    `SELECT d.id, d.fecha, d.monto, d.comprobante, d.vendedor_id, v.nombre AS vendedor, r.id AS rifa_id, r.nombre AS rifa FROM rendiciones d JOIN vendedores v ON v.id = d.vendedor_id JOIN rifas r ON r.id = d.rifa_id WHERE ${rol === 'organizador' ? 'r.organizador_id = ?' : 'v.usuario_id = ?'}`,
    usuarioId,
  );
  const sorteos = await db.getAllAsync<{ id: number; fecha: string; numero_ganador: number; ganador: string | null; anulado_en: string | null; rifa_id: number; rifa: string; tipo: string; total: number }>(
    `SELECT s.id, s.fecha, s.numero_ganador, s.ganador, s.anulado_en, r.id AS rifa_id, r.nombre AS rifa, r.tipo, r.total_numeros AS total FROM sorteos s JOIN rifas r ON r.id = s.rifa_id WHERE ${rol === 'organizador' ? 'r.organizador_id = ?' : `r.id IN (SELECT DISTINCT n.rifa_id ${base} WHERE ${f})`}`,
    usuarioId,
  );

  const lista: Movimiento[] = [];
  for (const p of pagos) {
    const num = etiquetaNumero(p.numero, p.total, p.tipo);
    lista.push({ id: `p${p.id}`, tipo: 'pago', fecha: p.fecha, monto: p.monto, titulo: `${num} · ${p.comprador ?? 'Sin nombre'}`, detalle: `${p.comprobante} · ${textoMedio(p.medio)}`, rifaId: p.rifa_id, rifa: p.rifa, ruta: `/comprobante/${p.id}` });
    if (p.anulado_en) lista.push({ id: `a${p.id}`, tipo: 'anulacion', fecha: p.anulado_en, monto: p.monto, titulo: `Pago anulado de ${num}`, detalle: p.motivo_anulacion ?? '', rifaId: p.rifa_id, rifa: p.rifa, ruta: `/numero/${p.numero_id}` });
  }
  for (const e of entregas) {
    lista.push({ id: `e${e.id}`, tipo: 'entrega', fecha: e.fecha, monto: 0, titulo: `${etiquetaNumero(e.numero, e.total, e.tipo)} entregada`, detalle: `${e.comprador ?? 'Sin nombre'}${e.sin_pago ? ' · sin pagar' : ''}`, rifaId: e.rifa_id, rifa: e.rifa, ruta: `/numero/${e.numero_id}` });
  }
  for (const d of rendiciones) {
    lista.push({ id: `r${d.id}`, tipo: 'rendicion', fecha: d.fecha, monto: d.monto, titulo: `Rendición de ${d.vendedor}`, detalle: d.comprobante, rifaId: d.rifa_id, rifa: d.rifa, ruta: rol === 'organizador' ? `/vendedor/${d.vendedor_id}` : '/liquidacion' });
  }
  for (const s of sorteos) {
    lista.push({ id: `s${s.id}`, tipo: 'sorteo', fecha: s.fecha, monto: 0, titulo: `Ganó el ${etiquetaNumero(s.numero_ganador, s.total, s.tipo)}${s.anulado_en ? ' (anulado)' : ''}`, detalle: s.ganador ?? 'Sin nombre', rifaId: s.rifa_id, rifa: s.rifa, ruta: `/sorteo/${s.rifa_id}` });
  }
  return lista;
}
