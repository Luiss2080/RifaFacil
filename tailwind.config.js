/**
 * Tokens de diseño de RifaFácil (fórmula CrucePass) para NativeWind.
 * Son los mismos valores de src/theme.ts y src/ui/tokens.ts: cambiar un color es tocar los dos archivos.
 */
const { oscuro } = require('./src/ui/paletas');

/** @type {import('tailwindcss').Config} */
module.exports = {
  // El tema lo elige la app (Preferencias), no el sistema: evita que NativeWind siga el modo oscuro del navegador.
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Marca: rojo frambuesa #E11D48 y su paleta.
        marca: '#E11D48',
        primario: '#F43F5E',
        profundo: '#9F1239',
        claro: '#FECDD3',
        crema: '#FFF1F2',
        dorado: '#F59E0B',
        // Superficies y texto
        fondo: '#F8FAFC',
        'fondo-claro': '#F1F4F7',
        suave: '#F1F5F9',
        oscuro: '#4C0519',
        tinta: '#0F172A',
        gris: '#64748B',
        linea: '#E2E8F0',
        // Estados
        exito: '#16A34A',
        aviso: '#D97706',
        peligro: '#B91C1C',
        // Paleta oscura (tema «Oscuro»): se usa con las variantes dark:, por ejemplo dark:bg-noche-superficie.
        noche: oscuro,
      },
      borderRadius: {
        tarjeta: '24px',
        boton: '18px',
        campo: '16px',
        icono: '14px',
        pildora: '999px',
      },
      boxShadow: {
        // Sombra de hojas y tarjetas de CrucePass: 0 4 16 al 7 %.
        hoja: '0 4px 16px rgba(76, 5, 25, 0.07)',
        boton: '0 6px 12px rgba(225, 29, 72, 0.28)',
        barra: '0 6px 16px rgba(76, 5, 25, 0.25)',
      },
      fontFamily: {
        nunito: ['Nunito_400Regular'],
        media: ['Nunito_600SemiBold'],
        negrita: ['Nunito_700Bold'],
        extra: ['Nunito_800ExtraBold'],
      },
      spacing: { xs: '4px', s: '8px', m: '12px', l: '16px', xl: '20px', xxl: '24px' },
      maxWidth: { contenido: '920px' },
    },
  },
  plugins: [],
};
