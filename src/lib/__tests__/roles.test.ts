import { puede, validarClave, validarUsuario } from '../roles';

describe('roles', () => {
  it('el organizador gestiona y sortea; el vendedor solo vende y entrega', () => {
    expect(puede('organizador', 'gestionar')).toBe(true);
    expect(puede('organizador', 'sortear')).toBe(true);
    expect(puede('vendedor', 'gestionar')).toBe(false);
    expect(puede('vendedor', 'sortear')).toBe(false);
    expect(puede('vendedor', 'vender')).toBe(true);
    expect(puede(null, 'vender')).toBe(false);
  });
  it('valida usuario y contraseña', () => {
    expect(validarUsuario('')).toBe('Completa este campo');
    expect(validarUsuario('ab')).toMatch(/3 caracteres/);
    expect(validarUsuario('josé')).toMatch(/sin espacios/);
    expect(validarUsuario('rosa.m')).toBeNull();
    expect(validarClave('123')).toMatch(/6 caracteres/);
    expect(validarClave('rifa2026')).toBeNull();
  });
});
