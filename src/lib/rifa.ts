/**
 * Reglas de negocio de RifaFácil (SPEC §3): talonario, reservas, pagos, entregas, liquidación y sorteo.
 * Todo es lógica pura, sin base de datos, para poder probarla.
 */
import { sha256 } from './hash';

export type Tipo = 'rifa' | 'pollada';
export type EstadoNumero = 'libre' | 'reservado' | 'pagado';

/** Mensajes de las reglas de la propuesta (SPEC §12). */
export const MENSAJES = {
  RP01: 'Un número no se asigna dos veces.',
  RP02: 'Un número pagado nunca se libera solo.',
  RP03: 'Anular un pago devuelve el número a reservado.',
  RP04: 'No se entrega una ración sin pagar sin confirmación.',
  RP05: 'No se rinde más de lo cobrado.',
  RP06: 'Un sorteo hecho no se puede repetir sin anularlo con motivo.',
} as const;

export const MEDIOS = [
  { valor: 'efectivo', texto: 'Efectivo', icono: 'cash-outline' },
  { valor: 'qr', texto: 'QR', icono: 'qr-code-outline' },
  { valor: 'transferencia', texto: 'Transferencia', icono: 'swap-horizontal-outline' },
] as const;
export type Medio = (typeof MEDIOS)[number]['valor'];
export const textoMedio = (v: string) => MEDIOS.find((m) => m.valor === v)?.texto ?? 'Efectivo';

export const redondear = (n: number) => Math.round(n * 100) / 100;

/** «número» o «ración» según el tipo, con mayúscula si se pide. */
export function unidad(tipo: Tipo | string, plural = false, mayuscula = false): string {
  const base = tipo === 'pollada' ? (plural ? 'raciones' : 'ración') : plural ? 'números' : 'número';
  return mayuscula ? base[0].toUpperCase() + base.slice(1) : base;
}

/** «N.º 007» o «Ración 7». El ancho del talonario sale del total (100 → 3 cifras). */
export function etiquetaNumero(numero: number, total: number, tipo: Tipo | string = 'rifa'): string {
  if (tipo === 'pollada') return `Ración ${numero}`;
  return `N.º ${String(numero).padStart(String(total).length, '0')}`;
}

// ---------- Talonario (HU-01) ----------

/** Lee «1-20, 35, 40-45» y devuelve los números ordenados, o el error a mostrar. */
export function leerRango(texto: string, total: number): { numeros: number[] } | { error: string } {
  const limpio = texto.replace(/\s+/g, '');
  if (!limpio) return { error: 'Escribe los números, por ejemplo 1-20 o 5, 8, 12' };
  const set = new Set<number>();
  for (const parte of limpio.split(',').filter(Boolean)) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(parte);
    if (!m) return { error: `No entiendo «${parte}». Usa guion para rangos y coma para separar` };
    const desde = Number(m[1]);
    const hasta = m[2] ? Number(m[2]) : desde;
    if (desde < 1 || hasta > total) return { error: `Los números van del 1 al ${total}` };
    if (hasta < desde) return { error: `El rango ${parte} está al revés` };
    for (let n = desde; n <= hasta; n++) set.add(n);
  }
  return { numeros: [...set].sort((a, b) => a - b) };
}

/** Comprime [1,2,3,7,9,10] en «1-3, 7, 9-10». */
export function textoRango(numeros: number[]): string {
  const orden = [...numeros].sort((a, b) => a - b);
  const partes: string[] = [];
  for (let i = 0; i < orden.length; i++) {
    let j = i;
    while (j + 1 < orden.length && orden[j + 1] === orden[j] + 1) j++;
    partes.push(i === j ? String(orden[i]) : `${orden[i]}-${orden[j]}`);
    i = j;
  }
  return partes.join(', ');
}

type NumeroAsignable = { numero: number; vendedor_id: number | null };

/** RP-01: los números que ya están a cargo de otro vendedor no se pueden asignar. */
export function conflictosAsignacion(pedidos: number[], talonario: NumeroAsignable[], vendedorId: number): number[] {
  const porNumero = new Map(talonario.map((n) => [n.numero, n.vendedor_id]));
  return pedidos.filter((n) => {
    const actual = porNumero.get(n);
    return actual != null && actual !== vendedorId;
  });
}

// ---------- Reservas (HU-02) ----------

type NumeroConEstado = { estado: string; reservado_hasta: string | null; pagado?: number };

/** Fecha y hora en que vence una reserva hecha `desde` con `horas` de plazo. */
export function venceReserva(desde: Date, horas: number): string {
  return new Date(desde.getTime() + horas * 3600_000).toISOString();
}

/**
 * Estado que se ve: una reserva sin abonos cuyo plazo pasó vuelve a estar libre (HU-02).
 * Un número pagado nunca se libera solo (RP-02) y una reserva con abono queda como deuda, no vence.
 */
export function estadoEfectivo(n: NumeroConEstado, ahora: string): EstadoNumero {
  if (n.estado === 'pagado') return 'pagado';
  if (n.estado !== 'reservado') return 'libre';
  if ((n.pagado ?? 0) > 0) return 'reservado';
  return n.reservado_hasta && n.reservado_hasta <= ahora ? 'libre' : 'reservado';
}

export const reservaVencida = (n: NumeroConEstado, ahora: string) => n.estado === 'reservado' && estadoEfectivo(n, ahora) === 'libre';

/** RP-02: liberar a mano solo lo que no tiene pagos. */
export function errorLiberar(estado: string, pagado: number): string | null {
  if (estado === 'pagado') return MENSAJES.RP02;
  if (pagado > 0) return 'Tiene abonos: anula los pagos antes de liberarlo';
  return null;
}

export const PLAZOS_RESERVA = [
  { valor: 24, texto: '24 horas' },
  { valor: 48, texto: '2 días' },
  { valor: 72, texto: '3 días' },
  { valor: 168, texto: '1 semana' },
] as const;

export function validarComprador(d: { comprador: string; telefono: string }, validarTelefono: (t: string) => string | null): { comprador?: string; telefono?: string } {
  const e: { comprador?: string; telefono?: string } = {};
  const nombre = d.comprador.trim();
  if (!nombre) e.comprador = 'Completa este campo';
  else if (nombre.length > 60) e.comprador = 'Usa como máximo 60 caracteres';
  const tel = validarTelefono(d.telefono);
  if (tel) e.telefono = tel;
  return e;
}

// ---------- Pagos y deudas (HU-03) ----------

/** Lo que falta pagar de un número (nunca negativo). */
export const saldo = (precio: number, pagado: number) => Math.max(0, redondear(precio - pagado));

/** Estado del número según lo pagado: completo → pagado; si no, reservado (con deuda). */
export const estadoSegunPagos = (precio: number, pagado: number): EstadoNumero => (pagado >= precio - 0.001 ? 'pagado' : 'reservado');

/** Valida un monto escrito: mayor a cero y sin pasarse del saldo. */
export function validarPago(texto: string, saldoActual: number): { monto: number } | { error: string } {
  const monto = Number(texto.replace(',', '.').trim());
  if (!texto.trim()) return { error: 'Completa este campo' };
  if (!Number.isFinite(monto) || monto <= 0) return { error: 'Escribe un monto mayor a cero' };
  if (saldoActual <= 0) return { error: 'Este número ya está pagado' };
  if (redondear(monto) > saldoActual) return { error: `El saldo es de Bs ${saldoActual.toFixed(2).replace('.', ',')}; no cobres de más` };
  return { monto: redondear(monto) };
}

export function validarMotivo(motivo: string): string | null {
  const t = motivo.trim();
  if (!t) return 'Escribe el motivo';
  if (t.length < 8) return 'Explica el motivo con un poco más de detalle';
  if (t.length > 200) return 'Usa como máximo 200 caracteres';
  return null;
}

const rellenar = (n: number, largo: number) => String(n).padStart(largo, '0');

/** Número de comprobante legible: RF-003-00042 (pago), RD-… (rendición), SR-… (sorteo). */
export const numeroComprobante = (prefijo: 'RF' | 'RD' | 'SR', rifaId: number, id: number) => `${prefijo}-${rellenar(rifaId, 3)}-${rellenar(id, 5)}`;

// ---------- Entregas de pollada (HU-04) ----------

/** RP-04: si la ración no está pagada hay que confirmar; si ya se entregó, no se repite. */
export function revisarEntrega(n: { estado: EstadoNumero; entregadaEn: string | null }): { error: string } | { confirmar: boolean } {
  if (n.entregadaEn) return { error: 'Esa ración ya se entregó' };
  if (n.estado === 'libre') return { error: 'Esa ración no está vendida' };
  return { confirmar: n.estado !== 'pagado' };
}

// ---------- Liquidación por vendedor (HU-05) ----------

export type Liquidacion = { asignados: number; vendidos: number; pagados: number; vendido: number; cobrado: number; rendido: number; porRendir: number; porCobrar: number };

/**
 * Vendido = valor de los números reservados o pagados; cobrado = pagos vigentes; rendido = lo que el
 * vendedor ya entregó al organizador; por rendir = cobrado − rendido.
 */
export function liquidar(precio: number, numeros: { estado: EstadoNumero; pagado: number }[], rendido: number): Liquidacion {
  const vendidosLista = numeros.filter((n) => n.estado !== 'libre');
  const cobrado = redondear(numeros.reduce((s, n) => s + n.pagado, 0));
  const vendido = redondear(vendidosLista.length * precio);
  return {
    asignados: numeros.length,
    vendidos: vendidosLista.length,
    pagados: numeros.filter((n) => n.estado === 'pagado').length,
    vendido,
    cobrado,
    rendido: redondear(rendido),
    porRendir: Math.max(0, redondear(cobrado - rendido)),
    porCobrar: Math.max(0, redondear(vendido - cobrado)),
  };
}

/** RP-05: no se rinde más de lo cobrado. */
export function validarRendicion(texto: string, porRendir: number): { monto: number } | { error: string } {
  const monto = Number(texto.replace(',', '.').trim());
  if (!texto.trim()) return { error: 'Completa este campo' };
  if (!Number.isFinite(monto) || monto <= 0) return { error: 'Escribe un monto mayor a cero' };
  if (redondear(monto) > porRendir + 0.001) return { error: MENSAJES.RP05 };
  return { monto: redondear(monto) };
}

// ---------- Sorteo registrado (HU-06) ----------

/** Azar del teléfono si existe (crypto); si no, Math.random. Devuelve un número en [0, 1). */
export function azarSeguro(): number {
  const c = (globalThis as { crypto?: { getRandomValues?: (a: Uint32Array) => Uint32Array } }).crypto;
  if (c?.getRandomValues) return c.getRandomValues(new Uint32Array(1))[0] / 0x100000000;
  return Math.random();
}

/** RP-06 y HU-06: solo entre números pagados y si no hay un sorteo vigente. */
export function revisarSorteo(d: { pagados: number; sorteoVigente: boolean }): string | null {
  if (d.sorteoVigente) return MENSAJES.RP06;
  if (d.pagados === 0) return 'Todavía no hay números pagados para sortear';
  return null;
}

export function elegirGanador<T>(pagados: T[], azar: () => number = azarSeguro): T {
  if (!pagados.length) throw new Error('No hay números pagados');
  return pagados[Math.min(pagados.length - 1, Math.floor(azar() * pagados.length))];
}

/**
 * Huella del sorteo: SHA-256 de la rifa, la fecha, el ganador y la lista de números que participaron.
 * Quien tenga la misma lista puede recalcularla y comprobar que el resultado no se cambió.
 */
export function huellaSorteo(d: { rifaId: number; fecha: string; ganador: number; participantes: number[] }): string {
  return sha256(`${d.rifaId}|${d.fecha}|${d.ganador}|${[...d.participantes].sort((a, b) => a - b).join(',')}`);
}

/** Fragmento corto de la huella para mostrar: «a1b2 c3d4 e5f6». */
export const huellaCorta = (h: string) => (h.slice(0, 12).match(/.{4}/g) ?? []).join(' ');

// ---------- Avance ----------

export function avance(total: number, conteo: { libres: number; reservados: number; pagados: number }) {
  const vendidos = conteo.reservados + conteo.pagados;
  return { vendidos, porcentaje: total ? Math.round((vendidos / total) * 100) : 0, porcentajePagado: total ? Math.round((conteo.pagados / total) * 100) : 0 };
}
