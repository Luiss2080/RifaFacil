/** Validación de los formularios de rifa o pollada y de vendedor (RB-01, RB-02, RB-03). */
import { esFechaValida } from './fechas';
import { validarTelefono } from './mensajes';
import { redondear, type Tipo } from './rifa';

export const MAX_NUMEROS = 1000;

export type ErroresRifa = Partial<Record<'nombre' | 'premio' | 'precio' | 'total' | 'fecha' | 'lugar', string>>;

export type DatosRifa = { tipo: Tipo; nombre: string; premio: string; precio: string; total: string; fecha: string; lugar: string };

/**
 * Revisa todo el formulario de una vez. `vendidoMasAlto` es el número más alto ya vendido: al editar,
 * el talonario no se puede achicar por debajo de lo vendido.
 */
export function validarRifa(d: DatosRifa, hoy: string, vendidoMasAlto = 0, editando = false): { errores: ErroresRifa; precio: number; total: number } {
  const errores: ErroresRifa = {};
  const nombre = d.nombre.trim();
  if (!nombre) errores.nombre = 'Completa este campo';
  else if (nombre.length > 60) errores.nombre = 'Usa como máximo 60 caracteres';
  const premio = d.premio.trim();
  if (!premio) errores.premio = 'Completa este campo';
  else if (premio.length > 80) errores.premio = 'Usa como máximo 80 caracteres';
  const precio = Number(d.precio.replace(',', '.').trim());
  if (!d.precio.trim()) errores.precio = 'Completa este campo';
  else if (!Number.isFinite(precio) || precio <= 0) errores.precio = 'Escribe un monto mayor a cero';
  else if (precio > 10000) errores.precio = 'El precio parece demasiado alto';
  const total = Number(d.total.trim());
  if (!d.total.trim()) errores.total = 'Completa este campo';
  else if (!Number.isInteger(total) || total < 2) errores.total = 'Escribe un número entero desde 2';
  else if (total > MAX_NUMEROS) errores.total = `Como máximo ${MAX_NUMEROS} por talonario`;
  else if (total < vendidoMasAlto) errores.total = `Ya está vendido el ${vendidoMasAlto}: no puedes bajar de ahí`;
  const fecha = d.fecha.trim();
  if (fecha) {
    if (!esFechaValida(fecha)) errores.fecha = 'Usa una fecha como 2026-12-31';
    else if (fecha < hoy && !editando) errores.fecha = 'La fecha ya pasó';
  } else if (d.tipo === 'rifa') errores.fecha = 'Pon la fecha del sorteo';
  else errores.fecha = 'Pon la fecha de la pollada';
  if (d.lugar.trim().length > 80) errores.lugar = 'Usa como máximo 80 caracteres';
  return { errores, precio: redondear(precio), total };
}

export type ErroresVendedor = Partial<Record<'nombre' | 'telefono', string>>;

export function validarVendedor(d: { nombre: string; telefono: string; nombresUsados: string[] }): ErroresVendedor {
  const errores: ErroresVendedor = {};
  const nombre = d.nombre.trim();
  if (!nombre) errores.nombre = 'Completa este campo';
  else if (nombre.length > 50) errores.nombre = 'Usa como máximo 50 caracteres';
  else if (d.nombresUsados.some((n) => n.trim().toLowerCase() === nombre.toLowerCase())) errores.nombre = 'Ya tienes un vendedor con ese nombre: agrega el apellido';
  const tel = validarTelefono(d.telefono);
  if (tel) errores.telefono = tel;
  return errores;
}
