/** Historial de movimientos: pagos, anulaciones, entregas, rendiciones y sorteos, con filtros y grupos por fecha. */
import { diasEntre, fechaDeISO } from './fechas';

export type TipoMovimiento = 'pago' | 'anulacion' | 'entrega' | 'rendicion' | 'sorteo';

export type Movimiento = {
  id: string;
  tipo: TipoMovimiento;
  /** Fecha y hora ISO. */
  fecha: string;
  monto: number;
  titulo: string;
  detalle: string;
  rifaId: number;
  rifa: string;
  /** Pantalla a la que lleva tocar el movimiento. */
  ruta: string;
};

export const TIPOS_MOVIMIENTO: Record<TipoMovimiento, { texto: string; icono: string; tono: 'exito' | 'peligro' | 'marca' | 'aviso' | 'dorado' }> = {
  pago: { texto: 'Pagos', icono: 'cash', tono: 'exito' },
  anulacion: { texto: 'Anulados', icono: 'arrow-undo', tono: 'peligro' },
  entrega: { texto: 'Entregas', icono: 'restaurant', tono: 'aviso' },
  rendicion: { texto: 'Rendiciones', icono: 'wallet', tono: 'marca' },
  sorteo: { texto: 'Sorteos', icono: 'trophy', tono: 'dorado' },
};

export type Orden = 'reciente' | 'antiguo' | 'monto';
export type FiltroMovimiento = 'todos' | TipoMovimiento;

export const sinTildes = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function filtrarMovimientos(lista: Movimiento[], f: { tipo: FiltroMovimiento; busqueda: string; rifaId?: number | null; orden?: Orden }): Movimiento[] {
  const q = sinTildes(f.busqueda.trim());
  const res = lista
    .filter((m) => f.tipo === 'todos' || m.tipo === f.tipo)
    .filter((m) => f.rifaId == null || m.rifaId === f.rifaId)
    .filter((m) => !q || sinTildes(`${m.titulo} ${m.detalle} ${m.rifa}`).includes(q));
  const orden = f.orden ?? 'reciente';
  return res.sort((a, b) => (orden === 'monto' ? b.monto - a.monto : orden === 'antiguo' ? a.fecha.localeCompare(b.fecha) || a.id.localeCompare(b.id) : b.fecha.localeCompare(a.fecha) || b.id.localeCompare(a.id)));
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Título del grupo de fecha: Hoy, Ayer, Esta semana, o «diciembre 2026». */
export function tituloFecha(iso: string, hoy: string): string {
  const d = diasEntre(iso.slice(0, 10), hoy);
  if (d === 0) return 'Hoy';
  if (d === 1) return 'Ayer';
  if (d > 1 && d < 7) return 'Esta semana';
  const f = fechaDeISO(iso);
  return `${MESES[f.getMonth()]} ${f.getFullYear()}`.replace(/^./, (c) => c.toUpperCase());
}

/** Agrupa una lista ya ordenada conservando el orden. */
export function agruparPorFecha<T extends { fecha: string }>(lista: T[], hoy: string): { titulo: string; items: T[] }[] {
  const grupos: { titulo: string; items: T[] }[] = [];
  for (const m of lista) {
    const titulo = tituloFecha(m.fecha, hoy);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.titulo === titulo) ultimo.items.push(m);
    else grupos.push({ titulo, items: [m] });
  }
  return grupos;
}

/** Totales de una lista: cobrado (pagos vigentes) y rendido. */
export function totales(lista: Movimiento[]) {
  const suma = (t: TipoMovimiento) => Math.round(lista.filter((m) => m.tipo === t).reduce((s, m) => s + m.monto, 0) * 100) / 100;
  return { cobrado: suma('pago'), rendido: suma('rendicion'), cantidad: lista.length };
}
