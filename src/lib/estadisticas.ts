/** Cálculos de la pantalla de estadísticas: recaudado por día, estado del talonario y ranking de vendedores. */
import { redondear } from './rifa';

export type Barra = { clave: string; etiqueta: string; valor: number; meta?: number; resaltada?: boolean };

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];

/** Cobrado por día en los últimos `dias` días (incluye los días sin cobros en cero). */
export function porDia(pagos: { fecha: string; monto: number }[], hoy: string, dias = 7): Barra[] {
  const suma = new Map<string, number>();
  for (const p of pagos) suma.set(p.fecha.slice(0, 10), (suma.get(p.fecha.slice(0, 10)) ?? 0) + p.monto);
  const [a, m, d] = hoy.split('-').map(Number);
  const res: Barra[] = [];
  for (let i = dias - 1; i >= 0; i--) {
    const f = new Date(a, m - 1, d - i, 12);
    const clave = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
    res.push({ clave, etiqueta: `${f.getDate()} ${MESES[f.getMonth()]}`, valor: redondear(suma.get(clave) ?? 0), resaltada: i === 0 });
  }
  return res;
}

/** Suma acumulada de una serie. */
export function acumulado(barras: Barra[]): Barra[] {
  let total = 0;
  return barras.map((b) => {
    total = redondear(total + b.valor);
    return { ...b, valor: total };
  });
}

export type Porcion = { clave: string; texto: string; valor: number; color: string };

/** Porciones de la dona del talonario (solo las que tienen valor). */
export function porcionesTalonario(c: { pagados: number; reservados: number; libres: number }): Porcion[] {
  return [
    { clave: 'pagado', texto: 'Pagados', valor: c.pagados, color: '#16a34a' },
    { clave: 'reservado', texto: 'Reservados', valor: c.reservados, color: '#f59e0b' },
    { clave: 'libre', texto: 'Libres', valor: c.libres, color: '#fecdd3' },
  ].filter((x) => x.valor > 0);
}

/** Ángulos de cada porción (0 a 1) para dibujar la dona. */
export function arcos(porciones: { valor: number }[]): { inicio: number; fin: number }[] {
  const total = porciones.reduce((s, p) => s + p.valor, 0);
  let inicio = 0;
  return porciones.map((p) => {
    const fin = total ? inicio + p.valor / total : inicio;
    const arco = { inicio, fin };
    inicio = fin;
    return arco;
  });
}

/** Vendedores ordenados por lo cobrado, con la meta de lo vendido. */
export function rankingVendedores(lista: { id: number; nombre: string; vendido: number; cobrado: number }[]): Barra[] {
  return [...lista]
    .sort((a, b) => b.cobrado - a.cobrado || b.vendido - a.vendido)
    .map((v, i) => ({ clave: String(v.id), etiqueta: v.nombre.split(' ')[0], valor: v.cobrado, meta: v.vendido, resaltada: i === 0 && v.cobrado > 0 }));
}

/** Valor máximo de una serie para escalar las barras (nunca cero). */
export const maximo = (barras: Barra[]) => Math.max(1, ...barras.map((b) => Math.max(b.valor, b.meta ?? 0)));
