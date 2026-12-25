# Pantallas — RifaFacil

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/numeros-o-raciones-vendedor.tsx  (HU-01, propuesta)
├── app/reservas-vencimiento.tsx  (HU-02, propuesta)
├── app/registro-pagos.tsx  (HU-03, propuesta)
├── app/entrega-pollada.tsx  (HU-04, propuesta)
├── app/liquidacion-vendedor.tsx  (HU-05, propuesta)
└── app/sorteo-registrado.tsx  (HU-06, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Números o raciones por vendedor — `app/numeros-o-raciones-vendedor.tsx`

**Qué muestra:** Grilla por vendedor.

**Objetivo:** saber qué tiene cada vendedor.

```
┌──────────────────────────────┐
│ ← Números o raciones por ven │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** asigno un rango a un vendedor → esos números quedan a su cargo.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Un número no se asigna dos veces.» |

### HU-02 Reservas con vencimiento — `app/reservas-vencimiento.tsx`

**Qué muestra:** Reserva desde la grilla.

**Objetivo:** que no se bloqueen números sin pagar.

```
┌──────────────────────────────┐
│ ← Reservas con vencimiento   │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** reservo un número con fecha límite → al vencer vuelve a estar disponible.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Un número pagado nunca se libera solo.» |

### HU-03 Registro de pagos — `app/registro-pagos.tsx`

**Qué muestra:** Detalle del número.

**Objetivo:** distinguir reservado de cobrado.

```
┌──────────────────────────────┐
│ ← Registro de pagos          │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** marco un número como pagado → suma a lo recaudado.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Anular un pago devuelve el número a reservado.» |

### HU-04 Entrega de pollada — `app/entrega-pollada.tsx`

**Qué muestra:** Lista de entregas con búsqueda.

**Objetivo:** no entregar dos veces la misma ración.

```
┌──────────────────────────────┐
│ ← Entrega de pollada         │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** marco la entrega → queda con hora y no se repite.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «No se entrega una ración sin pagar sin confirmación.» |

### HU-05 Liquidación por vendedor — `app/liquidacion-vendedor.tsx`

**Qué muestra:** Liquidación y comprobante.

**Objetivo:** cuadrar lo cobrado.

```
┌──────────────────────────────┐
│ ← Liquidación por vendedor   │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** abro un vendedor → veo vendido, cobrado, rendido y por rendir.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «No se rinde más de lo cobrado.» |

### HU-06 Sorteo registrado — `app/sorteo-registrado.tsx`

**Qué muestra:** Sorteo y resultado para compartir.

**Objetivo:** que el resultado sea verificable.

```
┌──────────────────────────────┐
│ ← Sorteo registrado          │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** ejecuto el sorteo → sale un número pagado y queda con fecha.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Un sorteo hecho no se puede repetir sin anularlo con motivo.» |

