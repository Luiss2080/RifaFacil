/**
 * Catálogo central de imágenes. Las pantallas piden las imágenes por nombre desde aquí, así un cambio de
 * archivo se hace en un solo lugar. Organización en assets/images/: marca/ (ícono, splash), cabeceras/,
 * decor/, ilustraciones/, vacios/ y categorias/ (catálogo de tipos de rifa).
 */
import type { ImageSourcePropType } from 'react-native';

export const imagenes = {
  logo: require('../../assets/images/marca/icon.png'),
  cabeceraLogin: require('../../assets/images/cabeceras/cabecera-login.png'),
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  cabeceraInicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  curva: require('../../assets/images/decor/card-curve.png'),
  vacios: {
    rifas: require('../../assets/images/vacios/vacio-rifas.png'),
    vendedores: require('../../assets/images/vacios/vacio-vendedores.png'),
    cobros: require('../../assets/images/vacios/vacio-cobros.png'),
    busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
    entregas: require('../../assets/images/vacios/vacio-entregas.png'),
    historial: require('../../assets/images/vacios/vacio-historial.png'),
    sorteo: require('../../assets/images/vacios/vacio-sorteo.png'),
    notificaciones: require('../../assets/images/vacios/vacio-notificaciones.png'),
    favoritos: require('../../assets/images/vacios/vacio-favoritos.png'),
    ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
  },
  ilustraciones: {
    talonario: require('../../assets/images/ilustraciones/talonario.png'),
    sorteo: require('../../assets/images/ilustraciones/sorteo.png'),
    pollada: require('../../assets/images/ilustraciones/pollada.png'),
    premio: require('../../assets/images/ilustraciones/premio.png'),
    comprobante: require('../../assets/images/ilustraciones/comprobante.png'),
    liquidacion: require('../../assets/images/ilustraciones/liquidacion.png'),
    respaldo: require('../../assets/images/ilustraciones/respaldo.png'),
    bienvenida: require('../../assets/images/ilustraciones/bienvenida.png'),
    onboarding: [
      require('../../assets/images/ilustraciones/onboarding-1.png'),
      require('../../assets/images/ilustraciones/onboarding-2.png'),
      require('../../assets/images/ilustraciones/onboarding-3.png'),
    ],
  },
} as const;

/** Catálogo de categorías de la rifa: una ilustración por tipo de organización. */
export const CATEGORIAS = [
  { valor: 'club', texto: 'Club', detalle: 'Deportivo', imagen: require('../../assets/images/categorias/club.png') },
  { valor: 'parroquia', texto: 'Parroquia', detalle: 'Comunidad', imagen: require('../../assets/images/categorias/parroquia.png') },
  { valor: 'colegio', texto: 'Colegio', detalle: 'Curso o promo', imagen: require('../../assets/images/categorias/colegio.png') },
  { valor: 'barrio', texto: 'Barrio', detalle: 'Junta vecinal', imagen: require('../../assets/images/categorias/barrio.png') },
  { valor: 'solidaria', texto: 'Solidaria', detalle: 'Salud o ayuda', imagen: require('../../assets/images/categorias/solidaria.png') },
  { valor: 'familia', texto: 'Familia', detalle: 'Y amigos', imagen: require('../../assets/images/categorias/familia.png') },
] as const satisfies readonly { valor: string; texto: string; detalle: string; imagen: ImageSourcePropType }[];

export const categoria = (valor: string) => CATEGORIAS.find((c) => c.valor === valor) ?? CATEGORIAS[0];

/** Proporciones (ancho ÷ alto) de las cabeceras. */
export const proporciones = { cabeceraLogin: 1536 / 977, cabeceraInicio: 1536 / 685, pieLogin: 1536 / 466, ilustracion: 800 / 500 } as const;
