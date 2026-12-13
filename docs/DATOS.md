# Modelo de datos — RifaFacil

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `rifas`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| premio | TEXT | Texto |
| precio_numero | REAL | Importe en Bs, mayor o igual a 0 |
| total_numeros | REAL | Importe en Bs, mayor o igual a 0 |
| fecha_sorteo | TEXT | Fecha en formato ISO 8601 |

### `vendedores`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| telefono | TEXT | Teléfono con código de país para WhatsApp |

### `numeros`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| rifa_id | INTEGER | Referencia a la tabla relacionada |
| numero | INTEGER | Número |
| comprador | TEXT | Texto |
| telefono | TEXT | Teléfono con código de país para WhatsApp |
| vendedor_id | INTEGER | Referencia a la tabla relacionada |
| estado | TEXT | Texto |
| fecha_pago | TEXT | Fecha en formato ISO 8601 |

### `sorteos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| rifa_id | INTEGER | Referencia a la tabla relacionada |
| numero_ganador | INTEGER | Número |
| fecha | TEXT | Fecha en formato ISO 8601 |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, comparalo con las tablas actuales: si un concepto ya existe con otro nombre, reutilizalo en lugar de duplicarlo, y definí las referencias y valores por defecto.

### HU-01 Números o raciones por vendedor

La tabla `numeros` ya tiene los campos necesarios (rifa_id, numero, vendedor_id, estado).

Regla a respetar: Un número no se asigna dos veces.

### HU-02 Reservas con vencimiento

Columnas nuevas en `numeros`:

```sql
ALTER TABLE numeros ADD COLUMN reservado_hasta TEXT;
```

- `reservado_hasta`: fecha en formato iso 8601.

Regla a respetar: Un número pagado nunca se libera solo.

### HU-03 Registro de pagos

Tabla nueva `pagos`:

```sql
CREATE TABLE pagos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_id INTEGER,
  monto REAL,
  fecha TEXT,
  medio TEXT
);
```

- `numero_id`: referencia a la tabla relacionada.
- `monto`: importe en bs, mayor o igual a 0.
- `fecha`: fecha en formato iso 8601.
- `medio`: texto.

Regla a respetar: Anular un pago devuelve el número a reservado.

### HU-04 Entrega de pollada

Tabla nueva `entregas`:

```sql
CREATE TABLE entregas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_id INTEGER,
  fecha TEXT
);
```

- `numero_id`: referencia a la tabla relacionada.
- `fecha`: fecha en formato iso 8601.

Regla a respetar: No se entrega una ración sin pagar sin confirmación.

### HU-05 Liquidación por vendedor

Tabla nueva `rendiciones`:

```sql
CREATE TABLE rendiciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vendedor_id INTEGER,
  monto REAL,
  fecha TEXT
);
```

- `vendedor_id`: referencia a la tabla relacionada.
- `monto`: importe en bs, mayor o igual a 0.
- `fecha`: fecha en formato iso 8601.

Regla a respetar: No se rinde más de lo cobrado.

### HU-06 Sorteo registrado

Columnas nuevas en `sorteos`:

```sql
ALTER TABLE sorteos ADD COLUMN numero_id INTEGER;
```

- `numero_id`: referencia a la tabla relacionada.

Regla a respetar: Un sorteo hecho no se puede repetir sin anularlo con motivo.

## 3. Integridad y validaciones
- RP-01: Un número no se asigna dos veces. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: Un número pagado nunca se libera solo. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: Anular un pago devuelve el número a reservado. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: No se entrega una ración sin pagar sin confirmación. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: No se rinde más de lo cobrado. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-06: Un sorteo hecho no se puede repetir sin anularlo con motivo. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
