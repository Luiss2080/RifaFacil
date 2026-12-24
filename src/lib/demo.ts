/** Cuentas y datos de demostración (ficticios, sin marcas reales). */
import type { Ionicons } from '@expo/vector-icons';

import type { Tipo } from './rifa';
import type { Rol } from './roles';

export type CuentaDemoDatos = {
  usuario: string;
  clave: string;
  nombre: string;
  rol: Rol;
  telefono: string | null;
  /** Texto corto del chip de acceso rápido. */
  etiqueta: string;
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
};

export const CLAVE_DEMO = 'rifa2026';

export const CUENTAS_DEMO: CuentaDemoDatos[] = [
  { usuario: 'rosa', clave: CLAVE_DEMO, nombre: 'Rosa Mamani', rol: 'organizador', telefono: '71520011', etiqueta: 'Rosa', detalle: 'Organizadora', icono: 'briefcase' },
  { usuario: 'diego', clave: CLAVE_DEMO, nombre: 'Diego Flores', rol: 'vendedor', telefono: '72230145', etiqueta: 'Diego', detalle: 'Vendedor', icono: 'ticket' },
  { usuario: 'lucia', clave: CLAVE_DEMO, nombre: 'Lucía Choque', rol: 'vendedor', telefono: '76612390', etiqueta: 'Lucía', detalle: 'Vendedora', icono: 'storefront' },
  { usuario: 'nuevo', clave: CLAVE_DEMO, nombre: 'Andrés Vargas', rol: 'organizador', telefono: null, etiqueta: 'Andrés', detalle: 'Sin datos', icono: 'sparkles' },
];

export const VENDEDORES_DEMO = [
  { nombre: 'Diego Flores', telefono: '72230145', cuenta: 'diego', nota: 'Vende en la cancha los domingos' },
  { nombre: 'Lucía Choque', telefono: '76612390', cuenta: 'lucia', nota: 'Mamá del 5to B' },
  { nombre: 'Marco Quispe', telefono: '69901234', cuenta: null, nota: null },
] as const;

export const COMPRADORES = [
  'Ana Gutiérrez', 'Bruno Calle', 'Carla Rojas', 'Daniel Poma', 'Elsa Condori', 'Fabián Torrez', 'Gabriela Ríos', 'Hugo Mendoza', 'Inés Copa', 'Javier Limachi',
  'Karen Salazar', 'Luis Aramayo', 'Mónica Chávez', 'Nelson Huanca', 'Olga Ticona', 'Pablo Villca', 'Raquel Soliz', 'Sergio Alanoca', 'Tania Mercado', 'Víctor Ortiz',
  'Wendy Paz', 'Ximena Aguilar', 'Yolanda Cruz', 'Zacarías Ruiz', 'Adela Mamani', 'Benjamín Quisbert', 'Celia Apaza', 'Diana Laura', 'Edgar Nina', 'Flora Cusi',
];

export type RifaDemo = {
  tipo: Tipo;
  nombre: string;
  premio: string;
  descripcion: string;
  categoria: string;
  precio: number;
  total: number;
  /** Días desde hoy hasta el sorteo o la pollada. */
  dias: number;
  lugar: string;
  horas: number;
  /** Rangos por vendedor (índice en VENDEDORES_DEMO). */
  asignar: [number, number, number][];
  /** Cuántos números pagados, reservados con abono, reservados por vencer y reservados normales. */
  ventas: { pagados: number; abonos: number; porVencer: number; reservados: number; vencidos: number };
  entregadas?: number;
  sorteada?: boolean;
  /** Rendiciones: [índice del vendedor, monto]. */
  rendiciones?: [number, number][];
};

export const RIFAS_DEMO: RifaDemo[] = [
  {
    tipo: 'rifa',
    nombre: 'Gran rifa pro uniformes',
    premio: 'Televisor de 50 pulgadas',
    descripcion: 'Para comprar los uniformes del equipo juvenil. El sorteo es en la cancha del club.',
    categoria: 'club',
    precio: 20,
    total: 100,
    dias: 10,
    lugar: 'Cancha del club, zona norte',
    horas: 48,
    asignar: [
      [0, 1, 40],
      [1, 41, 70],
      [2, 71, 85],
    ],
    ventas: { pagados: 46, abonos: 5, porVencer: 4, reservados: 7, vencidos: 3 },
    rendiciones: [
      [0, 300],
      [1, 160],
    ],
  },
  {
    tipo: 'pollada',
    nombre: 'Pollada solidaria',
    premio: 'Pollo frito con papa, yuca y ensalada',
    descripcion: 'Para el techo de la capilla. Se entrega en el patio de la parroquia desde las 11:00.',
    categoria: 'parroquia',
    precio: 25,
    total: 150,
    dias: 0,
    lugar: 'Patio de la parroquia',
    horas: 72,
    asignar: [
      [0, 1, 50],
      [1, 51, 90],
    ],
    ventas: { pagados: 78, abonos: 4, porVencer: 3, reservados: 9, vencidos: 0 },
    entregadas: 31,
    rendiciones: [[0, 400]],
  },
  {
    tipo: 'rifa',
    nombre: 'Rifa del curso 5to B',
    premio: 'Bicicleta montañera aro 26',
    descripcion: 'Para el viaje de promoción. Sorteo en la reunión de padres.',
    categoria: 'colegio',
    precio: 10,
    total: 50,
    dias: -4,
    lugar: 'Aula del 5to B',
    horas: 24,
    asignar: [[1, 1, 25]],
    ventas: { pagados: 41, abonos: 0, porVencer: 0, reservados: 0, vencidos: 0 },
    sorteada: true,
    rendiciones: [[1, 200]],
  },
  {
    tipo: 'rifa',
    nombre: 'Canasta navideña del barrio',
    premio: 'Canasta con panetón, chocolate y víveres',
    descripcion: 'Para la chocolatada de los niños del barrio.',
    categoria: 'barrio',
    precio: 5,
    total: 200,
    dias: 20,
    lugar: 'Sede vecinal',
    horas: 168,
    asignar: [[0, 101, 150]],
    ventas: { pagados: 12, abonos: 0, porVencer: 1, reservados: 6, vencidos: 0 },
  },
];

/** Generador pseudoaleatorio con semilla: los datos de demostración salen siempre iguales. */
export function aleatorio(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}
