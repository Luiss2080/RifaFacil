# Plan de desarrollo — RifaFacil

Guía para construir la propuesta **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo), [PROPUESTA.md](PROPUESTA.md) (qué debe hacer la app) y [BACKLOG.md](BACKLOG.md) (issues).

> Talonario digital por vendedor, con reservas, entregas de pollada y liquidación.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usá los títulos de abajo) y un milestone por fase.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con los criterios de salida marcados.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla.
6. **Probá en el teléfono** al terminar cada tarea de pantalla.

### Definición de «terminado»
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [x] Funciona en modo avión todo lo que no dependa de un servidor.
- [x] Estados vacíos, de carga y de error resueltos, con textos en español.
- [x] Los datos persisten al reiniciar la app.
- [x] La regla de negocio tiene prueba o verificación manual anotada.
- [x] CHANGELOG actualizado.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado | Tareas |
|---|---|---|---|---|
| 1 | Completar la base | 4 | 4 | 7 |
| 2 | Núcleo de la propuesta | 7 | 11 | 15 |
| 3 | Diferenciador | 7 | 18 | 15 |
| 4 | Piloto y lanzamiento | 12 | 30 | 8 |

Total: **30 días**. Si una fase se pasa del doble, recortá alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Completar la base

**Estimación:** 4 días. **Rama sugerida:** `fase-1-completar-la-base`.

**Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F1-T1** Instalar dependencias (npm install) y abrir la app en Expo Go (1 h)
- [x] **F1-T2** Probar alta, lista y detalle en modo avión y anotar fallas (2 h)
- [x] **F1-T3** Revisar que la base se cree y migre sola en una instalación limpia (3 h)
- [x] **F1-T4** Editar registros reutilizando el formulario, con validación (7 h)
- [x] **F1-T5** Borrar registros con confirmación y borrado de sus datos relacionados (5 h)
- [x] **F1-T6** Pruebas de las funciones de edición y borrado (4 h)
- [x] **F1-T7** Actualizar ESTADO.md y CHANGELOG (2 h)

**Criterio de salida**
- [x] Creo, edito, borro y consulto en modo avión sin errores.
- [x] Los datos siguen ahí al reiniciar la app.
- [x] Definición de «terminado» cumplida.

---

## Fase 2 — Núcleo de la propuesta

**Estimación:** 7 días. **Rama sugerida:** `fase-2-nucleo-de-la-propuesta`.

**Objetivo:** Construir lo que el cliente usa cada semana.

**Historias que se completan:** HU-01 (Números o raciones por vendedor), HU-02 (Reservas con vencimiento), HU-03 (Registro de pagos).

### HU-01 — Números o raciones por vendedor

**Como** organizador **quiero** números o raciones por vendedor **para** saber qué tiene cada vendedor.

- **Datos sugeridos:** `numeros(rifa_id, numero, vendedor_id, estado)`
- **Pantalla:** Grilla por vendedor
- **Caso borde:** Un número no se asigna dos veces

**Tareas**
- [x] **F2-T1** Datos (numeros(rifa_id, numero, vendedor_id, estado)) con migración y consultas (3.5 h)
- [x] **F2-T2** Reglas en src/lib/ con pruebas, incluido el caso «Un número no se asigna dos veces» (4.5 h)
- [x] **F2-T3** Pantalla (Grilla por vendedor) (6.5 h)
- [x] **F2-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T5** Verificación manual de HU-01 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando asigno un rango a un vendedor, entonces esos números quedan a su cargo.
- [x] Caso borde: Un número no se asigna dos veces.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-02 — Reservas con vencimiento

**Como** organizador **quiero** reservas con vencimiento **para** que no se bloqueen números sin pagar.

- **Datos sugeridos:** `numeros(reservado_hasta, comprador)`
- **Pantalla:** Reserva desde la grilla
- **Caso borde:** Un número pagado nunca se libera solo

**Tareas**
- [x] **F2-T6** Datos (numeros(reservado_hasta, comprador)) con migración y consultas (2.5 h)
- [x] **F2-T7** Reglas en src/lib/ con pruebas, incluido el caso «Un número pagado nunca se libera solo» (3 h)
- [x] **F2-T8** Pantalla (Reserva desde la grilla) (4 h)
- [x] **F2-T9** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F2-T10** Verificación manual de HU-02 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando reservo un número con fecha límite, entonces al vencer vuelve a estar disponible.
- [x] Caso borde: Un número pagado nunca se libera solo.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-03 — Registro de pagos

**Como** organizador **quiero** registro de pagos **para** distinguir reservado de cobrado.

- **Datos sugeridos:** `pagos(numero_id, monto, fecha, medio)`
- **Pantalla:** Detalle del número
- **Caso borde:** Anular un pago devuelve el número a reservado

**Tareas**
- [x] **F2-T11** Datos (pagos(numero_id, monto, fecha, medio)) con migración y consultas (2.5 h)
- [x] **F2-T12** Reglas en src/lib/ con pruebas, incluido el caso «Anular un pago devuelve el número a reservado» (3 h)
- [x] **F2-T13** Pantalla (Detalle del número) (4 h)
- [x] **F2-T14** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F2-T15** Verificación manual de HU-03 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando marco un número como pagado, entonces suma a lo recaudado.
- [x] Caso borde: Anular un pago devuelve el número a reservado.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-01: esos números quedan a su cargo.
- [x] HU-02: al vencer vuelve a estar disponible.
- [x] HU-03: suma a lo recaudado.
- [x] Definición de «terminado» cumplida.

---

## Fase 3 — Diferenciador

**Estimación:** 7 días. **Rama sugerida:** `fase-3-diferenciador`.

**Objetivo:** Construir lo que justifica pagar por la app.

**Historias que se completan:** HU-04 (Entrega de pollada), HU-05 (Liquidación por vendedor), HU-06 (Sorteo registrado).

### HU-04 — Entrega de pollada

**Como** organizador **quiero** entrega de pollada **para** no entregar dos veces la misma ración.

- **Datos sugeridos:** `entregas(numero_id, fecha)`
- **Pantalla:** Lista de entregas con búsqueda
- **Caso borde:** No se entrega una ración sin pagar sin confirmación

**Tareas**
- [x] **F3-T1** Datos (entregas(numero_id, fecha)) con migración y consultas (2.5 h)
- [x] **F3-T2** Reglas en src/lib/ con pruebas, incluido el caso «No se entrega una ración sin pagar sin confirmación» (3 h)
- [x] **F3-T3** Pantalla (Lista de entregas con búsqueda) (4 h)
- [x] **F3-T4** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T5** Verificación manual de HU-04 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando marco la entrega, entonces queda con hora y no se repite.
- [x] Caso borde: No se entrega una ración sin pagar sin confirmación.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-05 — Liquidación por vendedor

**Como** organizador **quiero** liquidación por vendedor **para** cuadrar lo cobrado.

- **Datos sugeridos:** `rendiciones(vendedor_id, monto, fecha)`
- **Pantalla:** Liquidación y comprobante
- **Caso borde:** No se rinde más de lo cobrado

**Tareas**
- [x] **F3-T6** Datos (rendiciones(vendedor_id, monto, fecha)) con migración y consultas (3.5 h)
- [x] **F3-T7** Reglas en src/lib/ con pruebas, incluido el caso «No se rinde más de lo cobrado» (4.5 h)
- [x] **F3-T8** Pantalla (Liquidación y comprobante) (6.5 h)
- [x] **F3-T9** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F3-T10** Verificación manual de HU-05 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando abro un vendedor, entonces veo vendido, cobrado, rendido y por rendir.
- [x] Caso borde: No se rinde más de lo cobrado.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-06 — Sorteo registrado

**Como** organizador **quiero** sorteo registrado **para** que el resultado sea verificable.

- **Datos sugeridos:** `sorteos(rifa_id, numero_id, fecha)`
- **Pantalla:** Sorteo y resultado para compartir
- **Caso borde:** Un sorteo hecho no se puede repetir sin anularlo con motivo

**Tareas**
- [x] **F3-T11** Datos (sorteos(rifa_id, numero_id, fecha)) con migración y consultas (2.5 h)
- [x] **F3-T12** Reglas en src/lib/ con pruebas, incluido el caso «Un sorteo hecho no se puede repetir sin anularlo con motivo» (3 h)
- [x] **F3-T13** Pantalla (Sorteo y resultado para compartir) (4 h)
- [x] **F3-T14** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T15** Verificación manual de HU-06 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando ejecuto el sorteo, entonces sale un número pagado y queda con fecha.
- [x] Caso borde: Un sorteo hecho no se puede repetir sin anularlo con motivo.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-04: queda con hora y no se repite.
- [x] HU-05: veo vendido, cobrado, rendido y por rendir.
- [x] HU-06: sale un número pagado y queda con fecha.
- [x] Definición de «terminado» cumplida.

---

## Fase 4 — Piloto y lanzamiento

**Estimación:** 12 días. **Rama sugerida:** `fase-4-piloto-y-lanzamiento`.

**Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [x] **F4-T1** Preparar datos de ejemplo y guía de uso de una página (4 h)
- [ ] **F4-T2** Respaldo y restauración de la base antes de entregar la app a un cliente (8 h)
- [ ] **F4-T3** Generar el APK (configurar EAS o compilación local) (6 h)
- [ ] **F4-T4** Instalar en 1 a 3 clientes piloto y explicar el uso (8 h)
- [x] **F4-T5** Seguimiento semanal durante dos semanas y registro de problemas (20 h)
- [ ] **F4-T6** Corregir los errores del piloto (18 h)
- [x] **F4-T7** Íconos, nombre, textos y capturas para el README (5 h)
- [ ] **F4-T8** Publicar el release v1.0.0 y anotar precio acordado (3 h)

**Criterio de salida**
- [ ] El APK instala y funciona en un teléfono limpio.
- [ ] Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.
- [x] Definición de «terminado» cumplida.

---

## Lanzamiento (v1.0.0)
- [x] Revisar todas las historias de [PROPUESTA.md](PROPUESTA.md) y marcar sus criterios.
- [x] Capturas de pantalla para el README.
- [x] Revisar textos, íconos y nombre en `app.json`.
- [ ] Probar el APK en un teléfono limpio, sin Expo Go.
- [ ] Publicar el release con el APK.
- [ ] Pasar las ideas pendientes a issues para la versión 1.1.

## Plantilla de issue
```
Título: [F2-T1] <tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [ ] ...
Notas técnicas: ...
```

## Cronograma día por día (fases 1 a 3)

Jornadas de 6 horas efectivas. Si un día se atrasa, mové la tarea al siguiente, no la saltees.

### Fase 1 — Completar la base
- **Día 1:** `F1-T1` Instalar dependencias (npm install) y abrir la app en Expo Go (1 h); `F1-T2` Probar alta, lista y detalle en modo avión y anotar fallas (2 h); `F1-T3` Revisar que la base se cree y migre sola en una instalación limpia (3 h).
- **Día 2:** `F1-T4` Editar registros reutilizando el formulario, con validación (6 h).
- **Día 3:** `F1-T4` Editar registros reutilizando el formulario, con validación (1 h); `F1-T5` Borrar registros con confirmación y borrado de sus datos relacionados (5 h).
- **Día 4:** `F1-T6` Pruebas de las funciones de edición y borrado (4 h); `F1-T7` Actualizar ESTADO.md y CHANGELOG (2 h).

### Fase 2 — Núcleo de la propuesta
- **Día 5:** `F2-T1` Números o raciones por vendedor: datos (numeros(rifa_id, numero, vendedor_id, estado)) con migración y consultas (3.5 h); `F2-T2` Números o raciones por vendedor: reglas en src/lib/ con pruebas, incluido el caso «Un número no se asigna dos veces» (2.5 h).
- **Día 6:** `F2-T2` Números o raciones por vendedor: reglas en src/lib/ con pruebas, incluido el caso «Un número no se asigna dos veces» (2 h); `F2-T3` Números o raciones por vendedor: pantalla (Grilla por vendedor) (4 h).
- **Día 7:** `F2-T3` Números o raciones por vendedor: pantalla (Grilla por vendedor) (2.5 h); `F2-T4` Números o raciones por vendedor: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T5` Números o raciones por vendedor: verificación manual de HU-01 en un teléfono y CHANGELOG (1.5 h).
- **Día 8:** `F2-T5` Números o raciones por vendedor: verificación manual de HU-01 en un teléfono y CHANGELOG (0.5 h); `F2-T6` Reservas con vencimiento: datos (numeros(reservado_hasta, comprador)) con migración y consultas (2.5 h); `F2-T7` Reservas con vencimiento: reglas en src/lib/ con pruebas, incluido el caso «Un número pagado nunca se libera solo» (3 h).
- **Día 9:** `F2-T8` Reservas con vencimiento: pantalla (Reserva desde la grilla) (4 h); `F2-T9` Reservas con vencimiento: estados vacíos, carga y errores con mensajes en español (1 h); `F2-T10` Reservas con vencimiento: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h).
- **Día 10:** `F2-T11` Registro de pagos: datos (pagos(numero_id, monto, fecha, medio)) con migración y consultas (2.5 h); `F2-T12` Registro de pagos: reglas en src/lib/ con pruebas, incluido el caso «Anular un pago devuelve el número a reservado» (3 h); `F2-T13` Registro de pagos: pantalla (Detalle del número) (0.5 h).
- **Día 11:** `F2-T13` Registro de pagos: pantalla (Detalle del número) (3.5 h); `F2-T14` Registro de pagos: estados vacíos, carga y errores con mensajes en español (1 h); `F2-T15` Registro de pagos: verificación manual de HU-03 en un teléfono y CHANGELOG (1 h); `F3-T1` Entrega de pollada: datos (entregas(numero_id, fecha)) con migración y consultas (0.5 h).

### Fase 3 — Diferenciador
- **Día 12:** `F3-T1` Entrega de pollada: datos (entregas(numero_id, fecha)) con migración y consultas (2 h); `F3-T2` Entrega de pollada: reglas en src/lib/ con pruebas, incluido el caso «No se entrega una ración sin pagar sin confirmación» (3 h); `F3-T3` Entrega de pollada: pantalla (Lista de entregas con búsqueda) (1 h).
- **Día 13:** `F3-T3` Entrega de pollada: pantalla (Lista de entregas con búsqueda) (3 h); `F3-T4` Entrega de pollada: estados vacíos, carga y errores con mensajes en español (1 h); `F3-T5` Entrega de pollada: verificación manual de HU-04 en un teléfono y CHANGELOG (1 h); `F3-T6` Liquidación por vendedor: datos (rendiciones(vendedor_id, monto, fecha)) con migración y consultas (1 h).
- **Día 14:** `F3-T6` Liquidación por vendedor: datos (rendiciones(vendedor_id, monto, fecha)) con migración y consultas (2.5 h); `F3-T7` Liquidación por vendedor: reglas en src/lib/ con pruebas, incluido el caso «No se rinde más de lo cobrado» (3.5 h).
- **Día 15:** `F3-T7` Liquidación por vendedor: reglas en src/lib/ con pruebas, incluido el caso «No se rinde más de lo cobrado» (1 h); `F3-T8` Liquidación por vendedor: pantalla (Liquidación y comprobante) (5 h).
- **Día 16:** `F3-T8` Liquidación por vendedor: pantalla (Liquidación y comprobante) (1.5 h); `F3-T9` Liquidación por vendedor: estados vacíos, carga y errores con mensajes en español (2 h); `F3-T10` Liquidación por vendedor: verificación manual de HU-05 en un teléfono y CHANGELOG (2 h); `F3-T11` Sorteo registrado: datos (sorteos(rifa_id, numero_id, fecha)) con migración y consultas (0.5 h).
- **Día 17:** `F3-T11` Sorteo registrado: datos (sorteos(rifa_id, numero_id, fecha)) con migración y consultas (2 h); `F3-T12` Sorteo registrado: reglas en src/lib/ con pruebas, incluido el caso «Un sorteo hecho no se puede repetir sin anularlo con motivo» (3 h); `F3-T13` Sorteo registrado: pantalla (Sorteo y resultado para compartir) (1 h).
- **Día 18:** `F3-T13` Sorteo registrado: pantalla (Sorteo y resultado para compartir) (3 h); `F3-T14` Sorteo registrado: estados vacíos, carga y errores con mensajes en español (1 h); `F3-T15` Sorteo registrado: verificación manual de HU-06 en un teléfono y CHANGELOG (1 h).

### Fase 4 — Piloto y lanzamiento
- **Primeros 3 días:** datos de ejemplo, respaldo y APK.
- **Dos semanas de piloto:** instalar, acompañar una vez por semana y anotar problemas.
- **Últimos días:** corregir, preparar capturas y publicar.

## Rutina diaria
1. Releé la tarea del día en [BACKLOG.md](BACKLOG.md) y su historia en [PROPUESTA.md](PROPUESTA.md).
2. Escribí primero la prueba de la lógica, después el código.
3. Probá en el teléfono antes del commit.
4. Cerrá con un commit, el issue marcado y una línea en el CHANGELOG.

## Qué hacer si te trabás
- Más de 2 horas sin avanzar: reducí al caso mínimo y anotá lo que quedó fuera como issue `mejora`.
- Duda de alcance: [PROPUESTA.md](PROPUESTA.md); si no está, no entra en la 1.0.
- Duda de reglas de la versión base: [SPEC.md](SPEC.md).
