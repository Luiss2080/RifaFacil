import { formatearMonto } from './format';
import { fechaCorta } from './fechas';
import type { DatosComprobante } from './mensajes';
import { textoMedio } from './rifa';

const escapar = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** HTML del comprobante de pago para imprimirlo o guardarlo en PDF con expo-print. */
export function htmlComprobante(c: DatosComprobante & { organizador: string }): string {
  const fila = (k: string, v: string) => `<tr><td class="k">${escapar(k)}</td><td class="v">${escapar(v)}</td></tr>`;
  const estado = c.anulado ? 'Pago anulado' : c.saldo > 0 ? `Saldo pendiente ${formatearMonto(c.saldo)}` : 'Pagado por completo';
  const color = c.anulado ? '#b91c1c' : c.saldo > 0 ? '#b45309' : '#15803d';
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Comprobante ${escapar(c.comprobante)}</title>
<style>
body{font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;margin:0;padding:32px;background:#f1f4f7}
.tarjeta{max-width:420px;margin:auto;background:#fff;border-radius:24px;overflow:hidden;box-shadow:0 4px 16px rgba(76,5,25,.08)}
.cab{background:linear-gradient(135deg,#9f1239,#e11d48,#f43f5e);color:#fff;padding:24px}
.cab h1{margin:0;font-size:22px}.cab p{margin:4px 0 0;opacity:.9}
.num{font-size:40px;font-weight:800;color:#e11d48;text-align:center;margin:20px 0 0}
.monto{font-size:20px;font-weight:700;text-align:center;margin:4px 0}
.estado{text-align:center;font-weight:700;color:${color}}
table{width:100%;border-collapse:collapse;margin:16px 0}td{padding:10px 24px;border-bottom:1px solid #e2e8f0;font-size:14px}
.k{color:#64748b}.v{text-align:right;font-weight:700}
.pie{text-align:center;color:#64748b;font-size:12px;padding:16px 24px 24px}
</style></head><body><div class="tarjeta">
<div class="cab"><h1>Comprobante de pago</h1><p>${escapar(c.comprobante)} · RifaFácil</p></div>
<div class="num">${escapar(c.numero)}</div>
<div class="monto">${escapar(formatearMonto(c.monto))}</div>
<div class="estado">${escapar(estado)}</div>
<table>${fila(c.tipo === 'pollada' ? 'Pollada' : 'Rifa', c.rifa)}${fila('Comprador', c.comprador)}${fila('Fecha', fechaCorta(c.fecha))}${fila('Medio', textoMedio(c.medio))}${c.vendedor ? fila('Vendedor', c.vendedor) : ''}${fila('Organiza', c.organizador)}</table>
<div class="pie">Comprobante generado sin conexión. Guárdalo hasta el sorteo.</div>
</div></body></html>`;
}
