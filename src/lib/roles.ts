/** Roles y permisos. El organizador administra sus rifas y polladas; el vendedor trabaja con los números a su cargo. */
export type Rol = 'organizador' | 'vendedor';

export type Accion = 'gestionar' | 'sortear' | 'rendir' | 'respaldo' | 'vender' | 'entregar';

const PERMISOS: Record<Rol, readonly Accion[]> = {
  organizador: ['gestionar', 'sortear', 'rendir', 'respaldo', 'vender', 'entregar'],
  vendedor: ['vender', 'entregar'],
};

export function puede(rol: Rol | null | undefined, accion: Accion): boolean {
  return !!rol && PERMISOS[rol].includes(accion);
}

export const NOMBRE_ROL: Record<Rol, string> = { organizador: 'Organizador', vendedor: 'Vendedor' };

export const esRol = (valor: string): valor is Rol => valor === 'organizador' || valor === 'vendedor';

/** Usuario: letras, números, punto, guion o guion bajo; de 3 a 30 caracteres. */
export function validarUsuario(usuario: string): string | null {
  const limpio = usuario.trim();
  if (!limpio) return 'Completa este campo';
  if (limpio.length < 3) return 'Usa al menos 3 caracteres';
  if (limpio.length > 30) return 'Usa como máximo 30 caracteres';
  if (!/^[a-z0-9._-]+$/i.test(limpio)) return 'Solo letras, números, punto, guion o guion bajo (sin espacios ni tildes)';
  return null;
}

export const CLAVE_MIN = 6;

export function validarClave(clave: string): string | null {
  if (!clave) return 'Completa este campo';
  if (clave.length < CLAVE_MIN) return `Usa al menos ${CLAVE_MIN} caracteres`;
  return null;
}
