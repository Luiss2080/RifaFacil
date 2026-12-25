/**
 * Avisos de la app (la campana del inicio). Se calculan a partir de los datos de las rifas y se guardan
 * con una clave estable: el mismo hecho no se repite y lo leído sigue leído al volver a calcular.
 */
import { diasEntre, fechaMedia } from './fechas';
import { formatearMonto } from './format';
import { unidad } from './rifa';

export type TipoAviso = 'por_vencer' | 'vencida' | 'deuda' | 'sorteo' | 'ganador' | 'rendir' | 'reclamo';

export type AvisoNuevo = { clave: string; tipo: TipoAviso; titulo: string; mensaje: string; ruta: string | null };

export const TIPOS_AVISO: Record<TipoAviso, { texto: string; icono: string; tono: 'peligro' | 'aviso' | 'exito' | 'marca' }> = {
  por_vencer: { texto: 'Por vencer', icono: 'time', tono: 'aviso' },
  vencida: { texto: 'Liberados', icono: 'lock-open', tono: 'marca' },
  deuda: { texto: 'Deudas', icono: 'alert-circle', tono: 'peligro' },
  sorteo: { texto: 'Sorteos', icono: 'calendar', tono: 'aviso' },
  ganador: { texto: 'Ganadores', icono: 'trophy', tono: 'exito' },
  rendir: { texto: 'Por rendir', icono: 'wallet', tono: 'marca' },
  reclamo: { texto: 'Reclamos', icono: 'chatbubbles', tono: 'marca' },
};

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

export type RifaParaAvisos = {
  rifaId: number;
  nombre: string;
  tipo: string;
  fecha: string | null;
  /** Número y nombre del ganador vigente, si ya se sorteó. */
  ganador: { numero: string; nombre: string; sorteoId: number } | null;
  /** Reservas sin abono que vencen en las próximas 24 horas. */
  porVencer: number;
  /** Reservas que vencieron y volvieron a estar libres. */
  vencidas: number;
  deudas: { cantidad: number; monto: number };
  porRendir: number;
};

/** Avisos de una lista de rifas. `rol` cambia el tono de los mensajes (vendedor: «tus números»). */
export function avisosRifas(rifas: RifaParaAvisos[], hoy: string, diasAntes: number, rol: 'organizador' | 'vendedor'): AvisoNuevo[] {
  const lista: AvisoNuevo[] = [];
  const tus = rol === 'vendedor' ? ' tuyas' : '';
  for (const r of rifas) {
    const u = (n: number) => plural(n, unidad(r.tipo), unidad(r.tipo, true));
    if (r.porVencer) {
      lista.push({ clave: `por_vencer:r${r.rifaId}:${hoy}:${r.porVencer}`, tipo: 'por_vencer', titulo: `Reservas${tus} por vencer en «${r.nombre}»`, mensaje: `${u(r.porVencer)} sin pagar vencen en menos de 24 horas. Recuérdale al comprador por WhatsApp.`, ruta: '/cobros' });
    }
    if (r.vencidas) {
      lista.push({ clave: `vencida:r${r.rifaId}:${hoy}:${r.vencidas}`, tipo: 'vencida', titulo: `Se liberaron reservas en «${r.nombre}»`, mensaje: `${u(r.vencidas)} vencieron sin pago y volvieron a estar libres para vender.`, ruta: `/talonario/${r.rifaId}` });
    }
    if (r.deudas.cantidad) {
      lista.push({ clave: `deuda:r${r.rifaId}:${r.deudas.cantidad}:${r.deudas.monto}`, tipo: 'deuda', titulo: `Saldos pendientes en «${r.nombre}»`, mensaje: `${u(r.deudas.cantidad)} con abono parcial: faltan ${formatearMonto(r.deudas.monto)}.`, ruta: '/cobros' });
    }
    if (r.porRendir > 0 && rol === 'vendedor') {
      lista.push({ clave: `rendir:r${r.rifaId}:${r.porRendir}`, tipo: 'rendir', titulo: `Tienes dinero por rendir`, mensaje: `De «${r.nombre}» cobraste ${formatearMonto(r.porRendir)} que todavía no entregaste al organizador.`, ruta: '/liquidacion' });
    }
    if (r.ganador) {
      lista.push({ clave: `ganador:s${r.ganador.sorteoId}`, tipo: 'ganador', titulo: `Ya hay ganador en «${r.nombre}»`, mensaje: `Salió el ${r.ganador.numero} de ${r.ganador.nombre}.`, ruta: `/sorteo/${r.rifaId}` });
    } else if (r.fecha) {
      const d = diasEntre(hoy, r.fecha);
      const evento = r.tipo === 'pollada' ? 'La pollada' : 'El sorteo';
      if (d >= 0 && d <= diasAntes) {
        lista.push({ clave: `sorteo:r${r.rifaId}:${r.fecha}`, tipo: 'sorteo', titulo: `${evento} «${r.nombre}» es ${d === 0 ? 'hoy' : d === 1 ? 'mañana' : `en ${d} días`}`, mensaje: `Fecha: ${fechaMedia(r.fecha)}. Revisa que los pagos estén al día.`, ruta: rol === 'vendedor' ? `/talonario/${r.rifaId}` : `/rifa/${r.rifaId}` });
      } else if (d < 0 && r.tipo !== 'pollada' && rol === 'organizador') {
        lista.push({ clave: `sorteo_pendiente:r${r.rifaId}:${r.fecha}`, tipo: 'sorteo', titulo: `Falta sortear «${r.nombre}»`, mensaje: `La fecha del sorteo era el ${fechaMedia(r.fecha)} y todavía no hay ganador registrado.`, ruta: `/sorteo/${r.rifaId}` });
      }
    }
  }
  return lista;
}

export function avisosRendicion(vendedores: { vendedorId: number; nombre: string; porRendir: number }[]): AvisoNuevo[] {
  return vendedores
    .filter((v) => v.porRendir > 0)
    .map((v) => ({ clave: `rendir:v${v.vendedorId}:${v.porRendir}`, tipo: 'rendir' as const, titulo: `${v.nombre.split(' ')[0]} tiene dinero por rendir`, mensaje: `Cobró ${formatearMonto(v.porRendir)} que todavía no te entregó.`, ruta: `/vendedor/${v.vendedorId}` }));
}

export function avisosReclamos(reclamos: { id: number; estado: string; tema: string; autor: string; actualizado_en: string }[], rol: 'organizador' | 'vendedor'): AvisoNuevo[] {
  if (rol === 'organizador') {
    return reclamos
      .filter((r) => r.estado === 'abierto')
      .map((r) => ({ clave: `reclamo:${r.id}`, tipo: 'reclamo' as const, titulo: `Reclamo nuevo de ${r.autor.split(' ')[0]}`, mensaje: 'Revísalo y respóndele desde Ayuda.', ruta: '/reclamos' }));
  }
  return reclamos
    .filter((r) => r.estado !== 'abierto')
    .map((r) => ({ clave: `reclamo:${r.id}:${r.estado}`, tipo: 'reclamo' as const, titulo: r.estado === 'resuelto' ? 'Tu reclamo se resolvió' : 'Tu reclamo está en revisión', mensaje: r.estado === 'resuelto' ? 'El organizador te respondió. Toca para leer la respuesta.' : 'El organizador ya lo está viendo.', ruta: '/reclamos' }));
}

export const sinLeer = (lista: { leido_en: string | null }[]) => lista.filter((a) => !a.leido_en).length;
