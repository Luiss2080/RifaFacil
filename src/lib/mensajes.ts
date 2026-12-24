/** Teléfonos, WhatsApp y textos que se comparten (comprobante, recordatorio, resultado del sorteo). */
import { fechaCorta } from './fechas';
import { formatearMonto } from './format';
import { huellaCorta, textoMedio, unidad, type Tipo } from './rifa';

// ---------- Teléfonos y WhatsApp ----------

/** Deja solo dígitos y agrega el 591 de Bolivia a los celulares de 8 dígitos. */
export function normalizarTelefono(telefono: string | null | undefined): string | null {
  const digitos = (telefono ?? '').replace(/\D/g, '');
  if (!digitos) return null;
  if (digitos.length === 8 && /^[67]/.test(digitos)) return `591${digitos}`;
  return digitos;
}

export function validarTelefono(telefono: string): string | null {
  const t = telefono.trim();
  if (!t) return null;
  const digitos = t.replace(/[\s()+-]/g, '');
  if (!/^\d+$/.test(digitos)) return 'Usa solo números, espacios o el signo +';
  if (/^[67]\d{7}$/.test(digitos) || /^591[67]\d{7}$/.test(digitos)) return null;
  return 'Escribe un celular de 8 dígitos (por ejemplo 71234567)';
}

export function enlaceWhatsapp(telefono: string | null | undefined, texto: string): string {
  const numero = normalizarTelefono(telefono);
  return `https://wa.me/${numero ?? ''}?text=${encodeURIComponent(texto)}`;
}

/** Oculta el teléfono: 71234567 -> 7123••67. */
export function ocultarTelefono(telefono: string | null | undefined): string {
  const t = (telefono ?? '').replace(/\D/g, '');
  if (t.length < 6) return '••••';
  return `${t.slice(0, 4)}••${t.slice(-2)}`;
}

const fechaHora = (iso: string) => `${fechaCorta(iso)} ${iso.length > 10 ? new Date(iso).toTimeString().slice(0, 5) : ''}`.trim();

// ---------- Comprobantes y mensajes ----------

export type DatosComprobante = {
  comprobante: string;
  rifa: string;
  tipo: Tipo | string;
  numero: string;
  comprador: string;
  monto: number;
  saldo: number;
  medio: string;
  fecha: string;
  vendedor: string | null;
  anulado: boolean;
};

export function textoComprobante(c: DatosComprobante): string {
  return [
    `Comprobante ${c.comprobante}${c.anulado ? ' (ANULADO)' : ''}`,
    `${c.tipo === 'pollada' ? 'Pollada' : 'Rifa'}: ${c.rifa}`,
    `${c.numero} · ${c.comprador}`,
    `Pago: ${formatearMonto(c.monto)} (${textoMedio(c.medio)})`,
    c.saldo > 0 ? `Saldo pendiente: ${formatearMonto(c.saldo)}` : `${unidad(c.tipo, false, true)} pagado por completo`,
    `Fecha: ${fechaHora(c.fecha)}`,
    c.vendedor ? `Vendedor: ${c.vendedor}` : '',
    '— Enviado con RifaFácil',
  ]
    .filter(Boolean)
    .join('\n');
}

export function textoRecordatorio(d: { comprador: string; rifa: string; numeros: string[]; saldo: number; vence: string | null }): string {
  const lista = d.numeros.length === 1 ? `el ${d.numeros[0]}` : `los ${d.numeros.join(', ')}`;
  const vence = d.vence ? ` La reserva vence el ${fechaHora(d.vence)}.` : '';
  return `Hola ${d.comprador.split(' ')[0]}, te escribo por la rifa «${d.rifa}»: tienes reservado ${lista} y falta pagar ${formatearMonto(d.saldo)}.${vence} ¡Gracias!`;
}

export function textoSorteo(d: { rifa: string; premio: string; numero: string; ganador: string; fecha: string; participantes: number; huella: string; comprobante: string }): string {
  return [
    `Resultado del sorteo «${d.rifa}»`,
    `Premio: ${d.premio}`,
    `Número ganador: ${d.numero}`,
    `Ganador: ${d.ganador}`,
    `Fecha: ${fechaHora(d.fecha)}`,
    `Participaron ${d.participantes} números pagados`,
    `Registro ${d.comprobante} · huella ${huellaCorta(d.huella)}`,
    '— Sorteo registrado con RifaFácil',
  ].join('\n');
}

export function textoLiquidacion(d: { vendedor: string; rifa: string; vendido: number; cobrado: number; rendido: number; porRendir: number; comprobante?: string; monto?: number; fecha?: string }): string {
  return [
    d.comprobante ? `Rendición ${d.comprobante}` : 'Liquidación del vendedor',
    `Vendedor: ${d.vendedor}`,
    `Rifa: ${d.rifa}`,
    d.monto != null ? `Entregó: ${formatearMonto(d.monto)}${d.fecha ? ` el ${fechaHora(d.fecha)}` : ''}` : '',
    `Vendido ${formatearMonto(d.vendido)} · Cobrado ${formatearMonto(d.cobrado)}`,
    `Rendido ${formatearMonto(d.rendido)} · Por rendir ${formatearMonto(d.porRendir)}`,
    '— Enviado con RifaFácil',
  ]
    .filter(Boolean)
    .join('\n');
}
