/** Centro de ayuda: preguntas frecuentes de rifas y polladas, y reclamos del vendedor al organizador. */
import type { Rol } from './roles';

export type Pregunta = { id: string; icono: string; pregunta: string; respuesta: string; rol?: Rol };

export const PREGUNTAS: Pregunta[] = [
  {
    id: 'talonario',
    icono: 'grid',
    pregunta: '¿Cómo funciona el talonario?',
    respuesta: 'Cada rifa tiene sus números del 1 al total que elegiste. En la grilla ves en blanco los libres, en ámbar los reservados y en verde los pagados. Toca un número para reservarlo, cobrarlo o ver quién lo tiene.',
  },
  {
    id: 'asignar',
    icono: 'people',
    pregunta: '¿Cómo reparto números a mis vendedores?',
    respuesta: 'En el talonario toca «Asignar rango», elige al vendedor y escribe los números (por ejemplo 1-50, 75). Un número que ya tiene otro vendedor no se asigna dos veces: la app te dice cuáles chocan.',
    rol: 'organizador',
  },
  {
    id: 'reserva',
    icono: 'time',
    pregunta: '¿Qué pasa si una reserva vence?',
    respuesta: 'Una reserva sin pago vuelve a estar libre al cumplirse el plazo (24 horas, 2 días, 3 días o 1 semana). Si el comprador dejó un abono, el número no se libera: queda como deuda en Cobros. Un número pagado nunca se libera solo.',
  },
  {
    id: 'pago',
    icono: 'cash',
    pregunta: '¿Puedo cobrar en partes?',
    respuesta: 'Sí. Registra cada abono con su medio (efectivo, QR o transferencia). Cuando lo pagado llega al precio, el número pasa a pagado y suma a lo recaudado. Cada pago tiene un comprobante para mandar por WhatsApp.',
  },
  {
    id: 'anular',
    icono: 'arrow-undo',
    pregunta: '¿Cómo corrijo un pago mal cargado?',
    respuesta: 'Abre el número y anula el pago con un motivo. El pago no se borra: queda en el historial como anulado y el número vuelve a reservado.',
  },
  {
    id: 'pollada',
    icono: 'restaurant',
    pregunta: '¿Cómo entrego las raciones de una pollada?',
    respuesta: 'En «Entregas» busca por nombre o número y toca «Entregar». La entrega queda con hora y no se puede repetir. Si la ración no está pagada, la app te pide confirmar antes.',
  },
  {
    id: 'rendir',
    icono: 'wallet',
    pregunta: '¿Qué es rendir?',
    respuesta: 'Es entregar al organizador lo que cobraste. En la liquidación ves lo vendido, lo cobrado, lo rendido y lo que falta rendir. No se puede rendir más de lo cobrado.',
  },
  {
    id: 'sorteo',
    icono: 'trophy',
    pregunta: '¿El sorteo es confiable?',
    respuesta: 'El sorteo elige al azar solo entre números pagados y queda registrado con fecha, lista de participantes y una huella que no se puede cambiar. Para repetirlo hay que anularlo con un motivo, y la anulación queda a la vista.',
  },
  {
    id: 'datos',
    icono: 'shield-checkmark',
    pregunta: '¿Dónde se guardan mis datos?',
    respuesta: 'Solo en este teléfono, sin internet. El organizador puede guardar un respaldo en un archivo y restaurarlo. Los compradores solo dejan nombre y, si quieren, un celular.',
  },
  {
    id: 'reclamo',
    icono: 'chatbubbles',
    pregunta: '¿Y si algo no cuadra?',
    respuesta: 'Si eres vendedor, manda un reclamo desde esta pantalla: le llega al organizador, que lo revisa y te responde. Puedes seguir su estado aquí mismo.',
    rol: 'vendedor',
  },
];

/** Preguntas que ve cada rol. */
export const preguntasPara = (rol: Rol) => PREGUNTAS.filter((p) => !p.rol || p.rol === rol);

export const TEMAS_RECLAMO = [
  { valor: 'pago', texto: 'Un pago no figura', icono: 'receipt' },
  { valor: 'numeros', texto: 'Mis números', icono: 'grid' },
  { valor: 'rendicion', texto: 'Una rendición', icono: 'wallet' },
  { valor: 'otro', texto: 'Otro tema', icono: 'ellipsis-horizontal-circle' },
] as const;

export type TemaReclamo = (typeof TEMAS_RECLAMO)[number]['valor'];
export const textoTema = (v: string) => TEMAS_RECLAMO.find((t) => t.valor === v)?.texto ?? 'Otro tema';

export type EstadoReclamo = 'abierto' | 'en_revision' | 'resuelto';

export const ESTADOS_RECLAMO: Record<EstadoReclamo, { texto: string; tono: 'aviso' | 'marca' | 'exito'; icono: string; paso: number }> = {
  abierto: { texto: 'Enviado', tono: 'aviso', icono: 'paper-plane', paso: 0 },
  en_revision: { texto: 'En revisión', tono: 'marca', icono: 'eye', paso: 1 },
  resuelto: { texto: 'Resuelto', tono: 'exito', icono: 'checkmark-circle', paso: 2 },
};

export const esEstadoReclamo = (v: string): v is EstadoReclamo => v in ESTADOS_RECLAMO;

export const DETALLE_MIN = 10;
export const DETALLE_MAX = 500;

export function validarReclamo(d: { tema: string; detalle: string }): Partial<Record<'tema' | 'detalle', string>> {
  const e: Partial<Record<'tema' | 'detalle', string>> = {};
  if (!TEMAS_RECLAMO.some((t) => t.valor === d.tema)) e.tema = 'Elige un tema';
  const largo = d.detalle.trim().length;
  if (largo < DETALLE_MIN) e.detalle = `Cuenta qué pasó (al menos ${DETALLE_MIN} caracteres)`;
  else if (largo > DETALLE_MAX) e.detalle = `Máximo ${DETALLE_MAX} caracteres`;
  return e;
}

/** El organizador solo avanza el estado: abierto → en revisión → resuelto. Resolver pide una respuesta. */
export function validarCambioEstado(actual: EstadoReclamo, nuevo: EstadoReclamo, respuesta: string): string | null {
  if (ESTADOS_RECLAMO[nuevo].paso <= ESTADOS_RECLAMO[actual].paso) return 'El reclamo ya está en ese estado';
  if (nuevo === 'resuelto' && respuesta.trim().length < 3) return 'Escribe la respuesta para el vendedor';
  return null;
}
