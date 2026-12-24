/**
 * Paletas clara y oscura de RifaFácil. Las usa tailwind.config.js (colores `noche-*` para las
 * variantes `dark:`) y la app (usePaleta) para los colores que van por `style` o en íconos.
 */
const claro = {
  fondo: '#F1F4F7',
  superficie: '#FFFFFF',
  suave: '#FFF1F2',
  linea: '#E2E8F0',
  tinta: '#0F172A',
  gris: '#64748B',
  marca: '#E11D48',
  borde: '#FECDD3',
};

/** Vino casi negro: el texto claro sobre la superficie supera 12:1 de contraste y el gris 6:1. */
const oscuro = {
  fondo: '#170A0E',
  superficie: '#24121A',
  suave: '#331A24',
  linea: '#46262F',
  tinta: '#FBECEF',
  gris: '#C4A9B1',
  marca: '#FDA4AF',
  borde: '#6B2B3B',
};

module.exports = { claro, oscuro };
