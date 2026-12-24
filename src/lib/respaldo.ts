import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Respaldo de las rifas de un organizador en un archivo JSON (F4-T2). Al restaurar se reemplazan sus
 * rifas y vendedores por los del archivo; los ids se renumeran para no chocar con otras cuentas del
 * mismo teléfono. Las cuentas de los vendedores no viajan (se vuelven a crear) y los avisos se recalculan.
 */
export const FORMATO = 'rifafacil-respaldo';
export const VERSION_RESPALDO = 1;

type FilaJson = Record<string, string | number | null>;

const TABLAS = ['rifas', 'vendedores', 'numeros', 'pagos', 'entregas', 'rendiciones', 'sorteos', 'reclamos', 'favoritos'] as const;
type Tabla = (typeof TABLAS)[number];

export type Respaldo = { formato: typeof FORMATO; version: number; creado: string; organizador: string; tablas: Record<Tabla, FilaJson[]> };

export const MENSAJE_ARCHIVO_INVALIDO = 'El archivo no es un respaldo de RifaFácil';

export async function crearRespaldo(db: SQLiteDatabase, organizadorId: number, nombre: string, ahora = new Date()): Promise<Respaldo> {
  const r = 'SELECT id FROM rifas WHERE organizador_id = ?';
  const n = `SELECT id FROM numeros WHERE rifa_id IN (${r})`;
  const q = (sql: string, ...p: number[]) => db.getAllAsync<FilaJson>(sql, ...p);
  const tablas: Respaldo['tablas'] = {
    rifas: await q('SELECT * FROM rifas WHERE organizador_id = ? ORDER BY id', organizadorId),
    vendedores: await q('SELECT * FROM vendedores WHERE organizador_id = ? ORDER BY id', organizadorId),
    numeros: await q(`SELECT * FROM numeros WHERE rifa_id IN (${r}) ORDER BY id`, organizadorId),
    pagos: await q(`SELECT * FROM pagos WHERE numero_id IN (${n}) ORDER BY id`, organizadorId),
    entregas: await q(`SELECT * FROM entregas WHERE numero_id IN (${n}) ORDER BY id`, organizadorId),
    rendiciones: await q(`SELECT * FROM rendiciones WHERE rifa_id IN (${r}) ORDER BY id`, organizadorId),
    sorteos: await q(`SELECT * FROM sorteos WHERE rifa_id IN (${r}) ORDER BY id`, organizadorId),
    reclamos: await q('SELECT * FROM reclamos WHERE vendedor_id IN (SELECT id FROM vendedores WHERE organizador_id = ?) ORDER BY id', organizadorId),
    favoritos: await q(`SELECT * FROM favoritos WHERE usuario_id = ? AND rifa_id IN (${r})`, organizadorId, organizadorId),
  };
  return { formato: FORMATO, version: VERSION_RESPALDO, creado: ahora.toISOString(), organizador: nombre, tablas };
}

const esFila = (f: unknown): f is FilaJson => !!f && typeof f === 'object' && !Array.isArray(f);

/** Lee y valida el texto de un respaldo; lanza un error con mensaje claro si no sirve. */
export function leerRespaldo(texto: string): Respaldo {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error(MENSAJE_ARCHIVO_INVALIDO);
  }
  const r = datos as Partial<Respaldo>;
  if (!r || typeof r !== 'object' || r.formato !== FORMATO || typeof r.tablas !== 'object' || !r.tablas) throw new Error(MENSAJE_ARCHIVO_INVALIDO);
  if (typeof r.version !== 'number' || r.version > VERSION_RESPALDO) throw new Error('El respaldo es de una versión más nueva de la app. Actualiza RifaFácil');
  for (const t of TABLAS) {
    const filas = (r.tablas as Record<string, unknown>)[t] ?? [];
    if (!Array.isArray(filas) || filas.some((f) => !esFila(f) || (t !== 'favoritos' && typeof f.id !== 'number'))) throw new Error(MENSAJE_ARCHIVO_INVALIDO);
  }
  return r as Respaldo;
}

export type ResumenRespaldo = { rifas: number; vendedores: number; vendidos: number; pagos: number; sorteos: number };

export function resumenRespaldo(r: Respaldo): ResumenRespaldo {
  const t = r.tablas;
  return { rifas: t.rifas.length, vendedores: t.vendedores.length, vendidos: t.numeros.filter((n) => n.estado !== 'libre').length, pagos: t.pagos.length, sorteos: t.sorteos.length };
}

const NOMBRE_COLUMNA = /^[a-z_][a-z0-9_]*$/;

/** Columnas que apuntan a otra tabla del respaldo: se traducen al id nuevo. */
const REFERENCIAS: Partial<Record<Tabla, Record<string, Tabla>>> = {
  numeros: { rifa_id: 'rifas', vendedor_id: 'vendedores' },
  pagos: { numero_id: 'numeros' },
  entregas: { numero_id: 'numeros' },
  rendiciones: { vendedor_id: 'vendedores', rifa_id: 'rifas' },
  sorteos: { rifa_id: 'rifas', numero_id: 'numeros' },
  reclamos: { vendedor_id: 'vendedores' },
  favoritos: { rifa_id: 'rifas' },
};

function valoresDe(fila: FilaJson, columnas: Set<string>) {
  const valores: Record<string, string | number | null> = {};
  for (const [c, v] of Object.entries(fila)) {
    if (c === 'id' || !NOMBRE_COLUMNA.test(c) || !columnas.has(c)) continue;
    valores[c] = v === undefined || (typeof v === 'object' && v !== null) ? null : v;
  }
  return valores;
}

/** Reemplaza las rifas y vendedores del organizador por los del respaldo, en una sola transacción. */
export async function restaurarRespaldo(db: SQLiteDatabase, organizadorId: number, r: Respaldo): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM rifas WHERE organizador_id = ?', organizadorId);
    await db.runAsync('DELETE FROM vendedores WHERE organizador_id = ?', organizadorId);
    const nuevos = {} as Record<Tabla, Map<number, number>>;
    for (const t of TABLAS) {
      nuevos[t] = new Map();
      const columnas = new Set((await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${t})`)).map((c) => c.name));
      for (const fila of r.tablas[t] ?? []) {
        const valores = valoresDe(fila, columnas);
        for (const [col, destino] of Object.entries(REFERENCIAS[t] ?? {})) {
          if (valores[col] == null) continue;
          const nuevo = nuevos[destino].get(Number(valores[col]));
          if (nuevo == null) throw new Error(MENSAJE_ARCHIVO_INVALIDO);
          valores[col] = nuevo;
        }
        if (t === 'rifas' || t === 'vendedores') valores.organizador_id = organizadorId;
        if (t === 'vendedores') valores.usuario_id = null;
        if (t === 'reclamos' || t === 'favoritos') valores.usuario_id = organizadorId;
        const claves = Object.keys(valores);
        const res = await db.runAsync(`INSERT OR IGNORE INTO ${t} (${claves.join(', ')}) VALUES (${claves.map(() => '?').join(', ')})`, ...claves.map((c) => valores[c]));
        if (t !== 'favoritos') nuevos[t].set(Number(fila.id), res.lastInsertRowId);
      }
    }
  });
}
