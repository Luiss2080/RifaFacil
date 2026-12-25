# Especificación — RifaFacil

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Talonario digital por vendedor, con reservas, entregas de pollada y liquidación.

**Cliente objetivo:** Clubes, parroquias y colegios. **Usuario principal:** organizador.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Saber qué tiene cada vendedor.
- Que no se bloqueen números sin pagar.
- Distinguir reservado de cobrado.
- No entregar dos veces la misma ración.
- Cuadrar lo cobrado.
- Que el resultado sea verificable.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Números o raciones por vendedor.
- Reservas con vencimiento.
- Registro de pagos.
- Entrega de pollada.
- Liquidación por vendedor.
- Sorteo registrado.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** Un número no se asigna dos veces.
- **RP-02** Un número pagado nunca se libera solo.
- **RP-03** Anular un pago devuelve el número a reservado.
- **RP-04** No se entrega una ración sin pagar sin confirmación.
- **RP-05** No se rinde más de lo cobrado.
- **RP-06** Un sorteo hecho no se puede repetir sin anularlo con motivo.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Números o raciones por vendedor

**Como** organizador **quiero** números o raciones por vendedor **para** saber qué tiene cada vendedor.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando asigno un rango a un vendedor, entonces esos números quedan a su cargo.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «Un número no se asigna dos veces».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Reservas con vencimiento

**Como** organizador **quiero** reservas con vencimiento **para** que no se bloqueen números sin pagar.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando reservo un número con fecha límite, entonces al vencer vuelve a estar disponible.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «Un número pagado nunca se libera solo».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Registro de pagos

**Como** organizador **quiero** registro de pagos **para** distinguir reservado de cobrado.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando marco un número como pagado, entonces suma a lo recaudado.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «Anular un pago devuelve el número a reservado».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Entrega de pollada

**Como** organizador **quiero** entrega de pollada **para** no entregar dos veces la misma ración.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando marco la entrega, entonces queda con hora y no se repite.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «No se entrega una ración sin pagar sin confirmación».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Liquidación por vendedor

**Como** organizador **quiero** liquidación por vendedor **para** cuadrar lo cobrado.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando abro un vendedor, entonces veo vendido, cobrado, rendido y por rendir.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «No se rinde más de lo cobrado».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-06 — Sorteo registrado

**Como** organizador **quiero** sorteo registrado **para** que el resultado sea verificable.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando ejecuto el sorteo, entonces sale un número pagado y queda con fecha.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-06, entonces la app lo impide o lo avisa: «Un sorteo hecho no se puede repetir sin anularlo con motivo».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Grilla por vendedor.
- HU-02: Reserva desde la grilla.
- HU-03: Detalle del número.
- HU-04: Lista de entregas con búsqueda.
- HU-05: Liquidación y comprobante.
- HU-06: Sorteo y resultado para compartir.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `rifas`, `vendedores`, `numeros`, `sorteos`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- Un número no se asigna dos veces.
- Un número pagado nunca se libera solo.
- Anular un pago devuelve el número a reservado.
- No se entrega una ración sin pagar sin confirmación.
- No se rinde más de lo cobrado.
- Un sorteo hecho no se puede repetir sin anularlo con motivo.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-sharing | Compartir archivos |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |

## 10. Criterios para lanzar la 1.0.0
- [x] Todas las historias aceptadas.
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión.
- [ ] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.

## 11. Glosario
- **rifas**: tabla con nombre, premio, precio numero, total numeros, fecha sorteo.
- **vendedores**: tabla con nombre, telefono.
- **numeros**: tabla con rifa id, numero, comprador, telefono, vendedor id, estado, fecha pago.
- **sorteos**: tabla con rifa id, numero ganador, fecha.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intenta de nuevo. |
| Campo vacío | Completa este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que quieres borrarlo? Esta acción no se puede deshacer. |
| RP-01 | Un número no se asigna dos veces. |
| RP-02 | Un número pagado nunca se libera solo. |
| RP-03 | Anular un pago devuelve el número a reservado. |
| RP-04 | No se entrega una ración sin pagar sin confirmación. |
| RP-05 | No se rinde más de lo cobrado. |
| RP-06 | Un sorteo hecho no se puede repetir sin anularlo con motivo. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Grilla por vendedor | numeros(rifa_id, numero, vendedor_id, estado) |
| HU-02 | RP-02 | Reserva desde la grilla | numeros(reservado_hasta, comprador) |
| HU-03 | RP-03 | Detalle del número | pagos(numero_id, monto, fecha, medio) |
| HU-04 | RP-04 | Lista de entregas con búsqueda | entregas(numero_id, fecha) |
| HU-05 | RP-05 | Liquidación y comprobante | rendiciones(vendedor_id, monto, fecha) |
| HU-06 | RP-06 | Sorteo y resultado para compartir | sorteos(rifa_id, numero_id, fecha) |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
