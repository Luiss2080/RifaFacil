/** Preferencias, bienvenida, favoritos, reclamos y avisos de cada cuenta. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { avisosReclamos, avisosRendicion, avisosRifas, type AvisoNuevo, type RifaParaAvisos } from '../lib/avisos';
import { esEstadoReclamo, validarCambioEstado, validarReclamo, type EstadoReclamo } from '../lib/ayuda';
import { hoyISO } from '../lib/format';
import { aFilas, leerPreferencias, type Preferencias } from '../lib/preferencias';
import { etiquetaNumero, saldo } from '../lib/rifa';
import type { Rol } from '../lib/roles';
import { conEfectivo, SELECT_NUMEROS, type NumeroTalonario, type Rifa } from './rifas';
import { resumenVendedores, liquidacionVendedor, fichasDeUsuario } from './vendedores';

const ahora = () => new Date().toISOString();

// ---------- Preferencias ----------

export async function leerPrefs(db: SQLiteDatabase, usuarioId: number): Promise<Preferencias> {
  return leerPreferencias(await db.getAllAsync<{ clave: string; valor: string }>('SELECT clave, valor FROM preferencias WHERE usuario_id = ?', usuarioId));
}

export async function guardarPrefs(db: SQLiteDatabase, usuarioId: number, cambios: Partial<Preferencias>): Promise<void> {
  for (const f of aFilas(cambios)) {
    await db.runAsync('INSERT INTO preferencias (usuario_id, clave, valor) VALUES (?, ?, ?) ON CONFLICT(usuario_id, clave) DO UPDATE SET valor = excluded.valor', usuarioId, f.clave, f.valor);
  }
}

// ---------- Bienvenida guiada (una vez por teléfono) ----------

export async function bienvenidaVista(db: SQLiteDatabase): Promise<boolean> {
  return !!(await db.getFirstAsync("SELECT valor FROM sesion WHERE clave = 'bienvenida'"));
}

export async function marcarBienvenida(db: SQLiteDatabase): Promise<void> {
  await db.runAsync("INSERT INTO sesion (clave, valor) VALUES ('bienvenida', '1') ON CONFLICT(clave) DO UPDATE SET valor = '1'");
}

// ---------- Favoritos ----------

export async function listarFavoritos(db: SQLiteDatabase, usuarioId: number): Promise<number[]> {
  return (await db.getAllAsync<{ rifa_id: number }>('SELECT rifa_id FROM favoritos WHERE usuario_id = ? ORDER BY creado_en', usuarioId)).map((f) => f.rifa_id);
}

/** Marca o desmarca; devuelve true si quedó como favorita. */
export async function alternarFavorito(db: SQLiteDatabase, usuarioId: number, rifaId: number): Promise<boolean> {
  const r = await db.runAsync('DELETE FROM favoritos WHERE usuario_id = ? AND rifa_id = ?', usuarioId, rifaId);
  if (r.changes) return false;
  await db.runAsync('INSERT INTO favoritos (usuario_id, rifa_id, creado_en) VALUES (?, ?, ?)', usuarioId, rifaId, ahora());
  return true;
}

// ---------- Cobros pendientes (reservas y deudas) ----------

export type Pendiente = NumeroTalonario & { rifa: string; tipo: string; precio: number; total: number; saldo: number; etiqueta: string };

/** Números reservados (con o sin abono) del organizador o del vendedor, los que vencen antes primero. */
export async function pendientes(db: SQLiteDatabase, usuarioId: number, rol: Rol): Promise<Pendiente[]> {
  const filtro = rol === 'organizador' ? 'r.organizador_id = ?' : 'n.vendedor_id IN (SELECT id FROM vendedores WHERE usuario_id = ?)';
  const filas = await db.getAllAsync<Omit<NumeroTalonario, 'efectivo'> & { rifa: string; tipo: string; precio: number; total: number }>(
    `${SELECT_NUMEROS.replace('FROM numeros n', 'FROM numeros n JOIN rifas r ON r.id = n.rifa_id').replace('SELECT n.id', 'SELECT r.nombre AS rifa, r.tipo, r.precio_numero AS precio, r.total_numeros AS total, n.id')}
     WHERE ${filtro} AND n.estado = 'reservado' AND NOT EXISTS (SELECT 1 FROM sorteos s WHERE s.rifa_id = r.id AND s.anulado_en IS NULL)
     ORDER BY COALESCE(n.reservado_hasta, '9999'), n.rifa_id, n.numero`,
    usuarioId,
  );
  return conEfectivo(filas)
    .filter((n) => n.efectivo === 'reservado')
    .map((n) => {
      const f = n as Pendiente;
      return { ...f, saldo: saldo(f.precio, f.pagado), etiqueta: etiquetaNumero(f.numero, f.total, f.tipo) };
    });
}

// ---------- Reclamos ----------

export type Reclamo = { id: number; vendedor_id: number; usuario_id: number; tema: string; detalle: string; estado: EstadoReclamo; respuesta: string | null; creado_en: string; actualizado_en: string; autor: string; telefono: string | null };

const SELECT_RECLAMO = 'SELECT rc.*, v.nombre AS autor, v.telefono FROM reclamos rc JOIN vendedores v ON v.id = rc.vendedor_id';

export function reclamosDeVendedor(db: SQLiteDatabase, usuarioId: number): Promise<Reclamo[]> {
  return db.getAllAsync<Reclamo>(`${SELECT_RECLAMO} WHERE rc.usuario_id = ? ORDER BY rc.actualizado_en DESC, rc.id DESC`, usuarioId);
}

export function reclamosDeOrganizador(db: SQLiteDatabase, organizadorId: number): Promise<Reclamo[]> {
  return db.getAllAsync<Reclamo>(`${SELECT_RECLAMO} WHERE v.organizador_id = ? ORDER BY CASE rc.estado WHEN 'abierto' THEN 0 WHEN 'en_revision' THEN 1 ELSE 2 END, rc.actualizado_en DESC`, organizadorId);
}

/** El vendedor reclama a su organizador (desde su primera ficha de vendedor). */
export async function crearReclamo(db: SQLiteDatabase, usuarioId: number, d: { tema: string; detalle: string }): Promise<number> {
  const primero = Object.values(validarReclamo(d))[0];
  if (primero) throw new Error(primero);
  const ficha = (await fichasDeUsuario(db, usuarioId))[0];
  if (!ficha) throw new Error('Tu cuenta no está ligada a un organizador');
  const f = ahora();
  const r = await db.runAsync('INSERT INTO reclamos (vendedor_id, usuario_id, tema, detalle, creado_en, actualizado_en) VALUES (?, ?, ?, ?, ?, ?)', ficha.id, usuarioId, d.tema, d.detalle.trim(), f, f);
  return r.lastInsertRowId;
}

export async function cambiarEstadoReclamo(db: SQLiteDatabase, organizadorId: number, reclamoId: number, nuevo: EstadoReclamo, respuesta: string): Promise<void> {
  const r = await db.getFirstAsync<{ estado: string }>('SELECT rc.estado FROM reclamos rc JOIN vendedores v ON v.id = rc.vendedor_id WHERE rc.id = ? AND v.organizador_id = ?', reclamoId, organizadorId);
  if (!r || !esEstadoReclamo(r.estado)) throw new Error('El reclamo ya no existe');
  const error = validarCambioEstado(r.estado, nuevo, respuesta);
  if (error) throw new Error(error);
  await db.runAsync('UPDATE reclamos SET estado = ?, respuesta = COALESCE(?, respuesta), actualizado_en = ? WHERE id = ?', nuevo, respuesta.trim() || null, ahora(), reclamoId);
}

export async function borrarReclamo(db: SQLiteDatabase, usuarioId: number, reclamoId: number): Promise<void> {
  await db.runAsync("DELETE FROM reclamos WHERE id = ? AND usuario_id = ? AND estado = 'abierto'", reclamoId, usuarioId);
}

// ---------- Avisos ----------

export type FilaAviso = { id: number; clave: string; tipo: string; titulo: string; mensaje: string; ruta: string | null; creado_en: string; leido_en: string | null };

async function entradaRifas(db: SQLiteDatabase, rifas: Rifa[], numeros: NumeroTalonario[], porRendir: Map<number, number>): Promise<RifaParaAvisos[]> {
  const limite = new Date(Date.now() + 24 * 3600_000).toISOString();
  const res: RifaParaAvisos[] = [];
  for (const r of rifas) {
    const mios = numeros.filter((n) => n.rifa_id === r.id);
    const s = await db.getFirstAsync<{ id: number; numero_ganador: number; ganador: string | null }>('SELECT id, numero_ganador, ganador FROM sorteos WHERE rifa_id = ? AND anulado_en IS NULL', r.id);
    const deudas = mios.filter((n) => n.efectivo === 'reservado' && n.pagado > 0);
    res.push({
      rifaId: r.id,
      nombre: r.nombre,
      tipo: r.tipo,
      fecha: r.fecha_sorteo,
      ganador: s ? { sorteoId: s.id, numero: etiquetaNumero(s.numero_ganador, r.total_numeros, r.tipo), nombre: s.ganador ?? 'Sin nombre' } : null,
      porVencer: s ? 0 : mios.filter((n) => n.efectivo === 'reservado' && !n.pagado && n.reservado_hasta && n.reservado_hasta <= limite).length,
      vencidas: 0,
      deudas: s ? { cantidad: 0, monto: 0 } : { cantidad: deudas.length, monto: deudas.reduce((t, n) => t + saldo(r.precio_numero, n.pagado), 0) },
      porRendir: porRendir.get(r.id) ?? 0,
    });
  }
  return res;
}

/** Calcula los avisos de la cuenta a partir de sus datos. */
export async function calcularAvisos(db: SQLiteDatabase, usuarioId: number, rol: Rol, diasAntes: number, hoy = hoyISO()): Promise<AvisoNuevo[]> {
  if (rol === 'organizador') {
    const rifas = await db.getAllAsync<Rifa>('SELECT * FROM rifas WHERE organizador_id = ?', usuarioId);
    const numeros = conEfectivo(await db.getAllAsync(`${SELECT_NUMEROS} WHERE n.rifa_id IN (SELECT id FROM rifas WHERE organizador_id = ?) AND n.estado = 'reservado'`, usuarioId));
    const vendedores = (await resumenVendedores(db, usuarioId)).map((v) => ({ vendedorId: v.id, nombre: v.nombre, porRendir: v.total.porRendir }));
    const reclamos = await reclamosDeOrganizador(db, usuarioId);
    return [...avisosReclamos(reclamos, rol), ...avisosRifas(await entradaRifas(db, rifas, numeros, new Map()), hoy, diasAntes, rol), ...avisosRendicion(vendedores)];
  }
  const fichas = await fichasDeUsuario(db, usuarioId);
  const porRendir = new Map<number, number>();
  for (const f of fichas) for (const l of (await liquidacionVendedor(db, f.id)).rifas) porRendir.set(l.rifaId, (porRendir.get(l.rifaId) ?? 0) + l.porRendir);
  const rifas = await db.getAllAsync<Rifa>('SELECT DISTINCT r.* FROM rifas r JOIN numeros n ON n.rifa_id = r.id JOIN vendedores v ON v.id = n.vendedor_id WHERE v.usuario_id = ?', usuarioId);
  const numeros = conEfectivo(await db.getAllAsync(`${SELECT_NUMEROS} WHERE n.vendedor_id IN (SELECT id FROM vendedores WHERE usuario_id = ?) AND n.estado = 'reservado'`, usuarioId));
  const reclamos = await reclamosDeVendedor(db, usuarioId);
  return [...avisosReclamos(reclamos, rol), ...avisosRifas(await entradaRifas(db, rifas, numeros, porRendir), hoy, diasAntes, rol)];
}

/** Guarda los avisos nuevos (los ya conocidos se ignoran) y devuelve la lista sin archivar. */
export async function sincronizarAvisos(db: SQLiteDatabase, usuarioId: number, nuevos: AvisoNuevo[]): Promise<FilaAviso[]> {
  const f = ahora();
  for (const a of nuevos) {
    await db.runAsync('INSERT OR IGNORE INTO avisos (usuario_id, clave, tipo, titulo, mensaje, ruta, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?)', usuarioId, a.clave, a.tipo, a.titulo, a.mensaje, a.ruta, f);
  }
  return listarAvisos(db, usuarioId);
}

export function listarAvisos(db: SQLiteDatabase, usuarioId: number): Promise<FilaAviso[]> {
  return db.getAllAsync<FilaAviso>('SELECT id, clave, tipo, titulo, mensaje, ruta, creado_en, leido_en FROM avisos WHERE usuario_id = ? AND archivado = 0 ORDER BY creado_en DESC, id DESC', usuarioId);
}

export async function contarSinLeer(db: SQLiteDatabase, usuarioId: number): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM avisos WHERE usuario_id = ? AND archivado = 0 AND leido_en IS NULL', usuarioId))?.n ?? 0;
}

export async function marcarAviso(db: SQLiteDatabase, usuarioId: number, id: number, leido: boolean): Promise<void> {
  await db.runAsync('UPDATE avisos SET leido_en = ? WHERE id = ? AND usuario_id = ?', leido ? ahora() : null, id, usuarioId);
}

export async function marcarTodosLeidos(db: SQLiteDatabase, usuarioId: number): Promise<number> {
  return (await db.runAsync('UPDATE avisos SET leido_en = ? WHERE usuario_id = ? AND leido_en IS NULL AND archivado = 0', ahora(), usuarioId)).changes;
}

export async function archivarAviso(db: SQLiteDatabase, usuarioId: number, id: number, archivado: boolean): Promise<void> {
  await db.runAsync('UPDATE avisos SET archivado = ?, leido_en = COALESCE(leido_en, ?) WHERE id = ? AND usuario_id = ?', archivado ? 1 : 0, ahora(), id, usuarioId);
}
