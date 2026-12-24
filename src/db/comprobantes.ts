/** Datos del comprobante de un pago (HU-03): lo que se comparte por WhatsApp o en PDF. */
import type { SQLiteDatabase } from 'expo-sqlite';

import type { DatosComprobante } from '../lib/mensajes';
import { etiquetaNumero, saldo } from '../lib/rifa';
import type { Actor } from './ventas';

export type Comprobante = DatosComprobante & { id: number; numeroId: number; rifaId: number; telefono: string | null; organizador: string; motivo: string | null };

type Fila = {
  id: number;
  numero_id: number;
  monto: number;
  fecha: string;
  medio: string;
  comprobante: string;
  anulado_en: string | null;
  motivo_anulacion: string | null;
  numero: number;
  comprador: string | null;
  telefono: string | null;
  rifa_id: number;
  rifa: string;
  tipo: string;
  precio: number;
  total: number;
  vendedor: string | null;
  organizador: string;
  previo: number;
};

/** Lee el comprobante si el actor puede verlo: el organizador de la rifa o el vendedor del número. */
export async function obtenerComprobante(db: SQLiteDatabase, actor: Actor, pagoId: number): Promise<Comprobante | null> {
  const permiso = actor.rol === 'organizador' ? 'r.organizador_id = ?' : 'v.usuario_id = ?';
  const f = await db.getFirstAsync<Fila>(
    `SELECT p.id, p.numero_id, p.monto, p.fecha, p.medio, p.comprobante, p.anulado_en, p.motivo_anulacion,
       n.numero, n.comprador, n.telefono, r.id AS rifa_id, r.nombre AS rifa, r.tipo, r.precio_numero AS precio, r.total_numeros AS total,
       v.nombre AS vendedor, u.nombre AS organizador,
       (SELECT COALESCE(SUM(q.monto), 0) FROM pagos q WHERE q.numero_id = p.numero_id AND q.anulado_en IS NULL AND q.id < p.id) AS previo
     FROM pagos p JOIN numeros n ON n.id = p.numero_id JOIN rifas r ON r.id = n.rifa_id
     LEFT JOIN vendedores v ON v.id = n.vendedor_id JOIN usuarios u ON u.id = r.organizador_id
     WHERE p.id = ? AND ${permiso}`,
    pagoId,
    actor.usuarioId,
  );
  if (!f) return null;
  return {
    id: f.id,
    numeroId: f.numero_id,
    rifaId: f.rifa_id,
    comprobante: f.comprobante,
    rifa: f.rifa,
    tipo: f.tipo,
    numero: etiquetaNumero(f.numero, f.total, f.tipo),
    comprador: f.comprador ?? 'Comprador',
    telefono: f.telefono,
    monto: f.monto,
    saldo: saldo(f.precio, f.previo + (f.anulado_en ? 0 : f.monto)),
    medio: f.medio,
    fecha: f.fecha,
    vendedor: f.vendedor,
    organizador: f.organizador,
    anulado: !!f.anulado_en,
    motivo: f.motivo_anulacion,
  };
}
