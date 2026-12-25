# Plan CrucePass para RifaFácil

Cómo se aplicó la fórmula visual y de producto de CrucePass a RifaFácil (rifas y polladas, offline).

## Fórmula visual
| Pieza | Cómo quedó en RifaFácil | Código |
|---|---|---|
| Cabecera con imagen y degradado | Cabecera de inicio con velo frambuesa; login con escena clara a la derecha | `src/components/ui/EncabezadoApp.tsx`, `app/login.tsx` |
| Hoja blanca que se monta sobre la cabecera | Primer bloque de cada pantalla (`solape`) | `src/components/ui/Pantalla.tsx`, `Hoja.tsx` |
| Radios 24/18/999 y sombras suaves | Tokens de Tailwind `rounded-tarjeta`, `rounded-campo`, `rounded-pildora`, `shadow-hoja` | `tailwind.config.js` |
| Títulos con barra de color | `TituloSeccion` | `src/components/ui/TituloSeccion.tsx` |
| Campos en píldora con ícono | `Campo`, `Buscador` | `src/components/ui/Campo.tsx` |
| Botones con degradado | `BotonDegradado` | `src/components/ui/BotonDegradado.tsx` |
| Diálogos propios (nunca `Alert`) | `useDialogos`: avisar, confirmar, opciones, toast con deshacer | `src/components/ui/Dialogos.tsx` |
| Estados vacíos ilustrados | `Aviso` con imagen de `vacios/` | `src/components/ui/Aviso.tsx` |
| Animaciones que respetan «reducir movimiento» | `Aparece`, `Pulsa`, `Contador`, gráficos, ruleta | `src/components/ui/movimiento.ts` |
| Barra inferior con botón central | Inicio · Rifas · **Cobrar** · Vendedores/Rendir · Ajustes | `src/components/ui/BarraInferior.tsx` |

## Variaciones propias de RifaFácil
- **Talonario en grilla**: celdas por estado (libre, reservado, pagado) con punto de saldo, filtros por vendedor y render progresivo para hasta 1.000 números.
- **Dos roles**: organizador (gestiona todo) y vendedor (solo sus números, cobra y ve lo que debe rendir).
- **Pollada**: raciones en lugar de números; pantalla de entregas con confirmación si no está pagada.
- **Sorteo inmutable**: triggers en SQLite impiden editar el resultado; huella SHA-256 verificable; anulación con motivo.
- **Comprobantes**: RF (pago), RD (rendición), SR (sorteo), por WhatsApp y PDF.

## Paleta
Frambuesa: marca `#E11D48`, primario `#F43F5E`, profundo `#9F1239`, claro `#FECDD3`, crema `#FFF1F2`, dorado `#F59E0B`. Tema oscuro propio (`src/ui/paletas.js`).

## Imágenes
Catálogo central en `src/ui/imagenes.ts`. Hoy son provisionales (ver [IMAGENES-CODEX.md](IMAGENES-CODEX.md)).
