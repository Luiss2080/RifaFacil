# Plan de pruebas — RifaFacil

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias actuales cubren la validación de formularios. Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Números o raciones por vendedor

**Pruebas unitarias sugeridas**
- Caso correcto: esos números quedan a su cargo.
- Caso borde: Un número no se asigna dos veces.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, asigno un rango a un vendedor | Esos números quedan a su cargo |
| CP-01b | Forzar el caso borde | Un número no se asigna dos veces |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Reservas con vencimiento

**Pruebas unitarias sugeridas**
- Caso correcto: al vencer vuelve a estar disponible.
- Caso borde: Un número pagado nunca se libera solo.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, reservo un número con fecha límite | Al vencer vuelve a estar disponible |
| CP-02b | Forzar el caso borde | Un número pagado nunca se libera solo |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Registro de pagos

**Pruebas unitarias sugeridas**
- Caso correcto: suma a lo recaudado.
- Caso borde: Anular un pago devuelve el número a reservado.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, marco un número como pagado | Suma a lo recaudado |
| CP-03b | Forzar el caso borde | Anular un pago devuelve el número a reservado |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir en modo avión | Funciona igual |

### HU-04 Entrega de pollada

**Pruebas unitarias sugeridas**
- Caso correcto: queda con hora y no se repite.
- Caso borde: No se entrega una ración sin pagar sin confirmación.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, marco la entrega | Queda con hora y no se repite |
| CP-04b | Forzar el caso borde | No se entrega una ración sin pagar sin confirmación |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir en modo avión | Funciona igual |

### HU-05 Liquidación por vendedor

**Pruebas unitarias sugeridas**
- Caso correcto: veo vendido, cobrado, rendido y por rendir.
- Caso borde: No se rinde más de lo cobrado.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, abro un vendedor | Veo vendido, cobrado, rendido y por rendir |
| CP-05b | Forzar el caso borde | No se rinde más de lo cobrado |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

### HU-06 Sorteo registrado

**Pruebas unitarias sugeridas**
- Caso correcto: sale un número pagado y queda con fecha.
- Caso borde: Un sorteo hecho no se puede repetir sin anularlo con motivo.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-06a | Con datos cargados, ejecuto el sorteo | Sale un número pagado y queda con fecha |
| CP-06b | Forzar el caso borde | Un sorteo hecho no se puede repetir sin anularlo con motivo |
| CP-06c | Cerrar y abrir la app después de CP-06a | El resultado se conserva |
| CP-06d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [ ] Denegar cada permiso y comprobar que hay alternativa o explicación.
- [ ] Llenar 1.000 registros y revisar que las listas sigan fluidas.
- [ ] Actualizar desde la versión anterior sin perder datos.

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real.
- [ ] Respaldo y restauración probados.
- [ ] Textos revisados.

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| | | | | |
