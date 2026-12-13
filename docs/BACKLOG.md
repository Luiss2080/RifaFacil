# Backlog de issues — RifaFacil

> Lista para pasar a GitHub Issues. Se crea de una vez con [crear-issues.sh](crear-issues.sh).

## 1. Milestones

| Milestone | Días | Tareas | Horas |
|---|---|---|---|
| Fase 1 — Completar la base | 4 | 7 | 24 |
| Fase 2 — Núcleo de la propuesta | 7 | 15 | 41.5 |
| Fase 3 — Diferenciador | 7 | 15 | 41.5 |
| Fase 4 — Piloto y lanzamiento | 12 | 8 | 72 |

Total: **45 tareas**, ~179 horas.

## 2. Etiquetas

| Etiqueta | Uso |
|---|---|
| ui | Pantallas y componentes |
| datos | Tablas, consultas y migraciones |
| lógica | Reglas y cálculos |
| pruebas | Pruebas automáticas y manuales |
| integración | Servidor, cámara, PDF, compartir |
| tarea | Otras tareas |
| bug | Errores |
| mejora | Ideas para 1.1 |

## 3. Issues

### Fase 1 — Completar la base

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F1-T1` | Instalar dependencias (npm install) y abrir la app en Expo Go | — | tarea | Alta | 1 |
| `F1-T2` | Probar alta, lista y detalle en modo avión y anotar fallas | — | pruebas | Alta | 2 |
| `F1-T3` | Revisar que la base se cree y migre sola en una instalación limpia | — | datos | Alta | 3 |
| `F1-T4` | Editar registros reutilizando el formulario, con validación | — | ui | Alta | 7 |
| `F1-T5` | Borrar registros con confirmación y borrado de sus datos relacionados | — | datos | Alta | 5 |
| `F1-T6` | Pruebas de las funciones de edición y borrado | — | pruebas | Media | 4 |
| `F1-T7` | Actualizar ESTADO.md y CHANGELOG | — | tarea | Baja | 2 |

### Fase 2 — Núcleo de la propuesta

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F2-T1` | Números o raciones por vendedor: datos (numeros(rifa_id, numero, vendedor_id, estado)) con migración y consultas | HU-01 | datos | Alta | 3.5 |
| `F2-T2` | Números o raciones por vendedor: reglas en src/lib/ con pruebas, incluido el caso «Un número no se asigna dos veces» | HU-01 | lógica | Alta | 4.5 |
| `F2-T3` | Números o raciones por vendedor: pantalla (Grilla por vendedor) | HU-01 | ui | Alta | 6.5 |
| `F2-T4` | Números o raciones por vendedor: estados vacíos, carga y errores con mensajes en español | HU-01 | ui | Media | 2 |
| `F2-T5` | Números o raciones por vendedor: verificación manual de HU-01 en un teléfono y CHANGELOG | HU-01 | pruebas | Media | 2 |
| `F2-T6` | Reservas con vencimiento: datos (numeros(reservado_hasta, comprador)) con migración y consultas | HU-02 | datos | Alta | 2.5 |
| `F2-T7` | Reservas con vencimiento: reglas en src/lib/ con pruebas, incluido el caso «Un número pagado nunca se libera solo» | HU-02 | lógica | Alta | 3 |
| `F2-T8` | Reservas con vencimiento: pantalla (Reserva desde la grilla) | HU-02 | ui | Alta | 4 |
| `F2-T9` | Reservas con vencimiento: estados vacíos, carga y errores con mensajes en español | HU-02 | ui | Media | 1 |
| `F2-T10` | Reservas con vencimiento: verificación manual de HU-02 en un teléfono y CHANGELOG | HU-02 | pruebas | Media | 1 |
| `F2-T11` | Registro de pagos: datos (pagos(numero_id, monto, fecha, medio)) con migración y consultas | HU-03 | datos | Alta | 2.5 |
| `F2-T12` | Registro de pagos: reglas en src/lib/ con pruebas, incluido el caso «Anular un pago devuelve el número a reservado» | HU-03 | lógica | Alta | 3 |
| `F2-T13` | Registro de pagos: pantalla (Detalle del número) | HU-03 | ui | Alta | 4 |
| `F2-T14` | Registro de pagos: estados vacíos, carga y errores con mensajes en español | HU-03 | ui | Media | 1 |
| `F2-T15` | Registro de pagos: verificación manual de HU-03 en un teléfono y CHANGELOG | HU-03 | pruebas | Media | 1 |

### Fase 3 — Diferenciador

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F3-T1` | Entrega de pollada: datos (entregas(numero_id, fecha)) con migración y consultas | HU-04 | datos | Alta | 2.5 |
| `F3-T2` | Entrega de pollada: reglas en src/lib/ con pruebas, incluido el caso «No se entrega una ración sin pagar sin confirmación» | HU-04 | lógica | Alta | 3 |
| `F3-T3` | Entrega de pollada: pantalla (Lista de entregas con búsqueda) | HU-04 | ui | Alta | 4 |
| `F3-T4` | Entrega de pollada: estados vacíos, carga y errores con mensajes en español | HU-04 | ui | Media | 1 |
| `F3-T5` | Entrega de pollada: verificación manual de HU-04 en un teléfono y CHANGELOG | HU-04 | pruebas | Media | 1 |
| `F3-T6` | Liquidación por vendedor: datos (rendiciones(vendedor_id, monto, fecha)) con migración y consultas | HU-05 | datos | Alta | 3.5 |
| `F3-T7` | Liquidación por vendedor: reglas en src/lib/ con pruebas, incluido el caso «No se rinde más de lo cobrado» | HU-05 | lógica | Alta | 4.5 |
| `F3-T8` | Liquidación por vendedor: pantalla (Liquidación y comprobante) | HU-05 | ui | Alta | 6.5 |
| `F3-T9` | Liquidación por vendedor: estados vacíos, carga y errores con mensajes en español | HU-05 | ui | Media | 2 |
| `F3-T10` | Liquidación por vendedor: verificación manual de HU-05 en un teléfono y CHANGELOG | HU-05 | pruebas | Media | 2 |
| `F3-T11` | Sorteo registrado: datos (sorteos(rifa_id, numero_id, fecha)) con migración y consultas | HU-06 | datos | Alta | 2.5 |
| `F3-T12` | Sorteo registrado: reglas en src/lib/ con pruebas, incluido el caso «Un sorteo hecho no se puede repetir sin anularlo con motivo» | HU-06 | lógica | Alta | 3 |
| `F3-T13` | Sorteo registrado: pantalla (Sorteo y resultado para compartir) | HU-06 | ui | Alta | 4 |
| `F3-T14` | Sorteo registrado: estados vacíos, carga y errores con mensajes en español | HU-06 | ui | Media | 1 |
| `F3-T15` | Sorteo registrado: verificación manual de HU-06 en un teléfono y CHANGELOG | HU-06 | pruebas | Media | 1 |

### Fase 4 — Piloto y lanzamiento

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F4-T1` | Preparar datos de ejemplo y guía de uso de una página | — | tarea | Media | 4 |
| `F4-T2` | Respaldo y restauración de la base antes de entregar la app a un cliente | — | datos | Alta | 8 |
| `F4-T3` | Generar el APK (configurar EAS o compilación local) | — | tarea | Alta | 6 |
| `F4-T4` | Instalar en 1 a 3 clientes piloto y explicar el uso | — | tarea | Alta | 8 |
| `F4-T5` | Seguimiento semanal durante dos semanas y registro de problemas | — | pruebas | Alta | 20 |
| `F4-T6` | Corregir los errores del piloto | — | tarea | Alta | 18 |
| `F4-T7` | Íconos, nombre, textos y capturas para el README | — | ui | Media | 5 |
| `F4-T8` | Publicar el release v1.0.0 y anotar precio acordado | — | tarea | Alta | 3 |

## 4. Trazabilidad

| Historia | Función | Tareas |
|---|---|---|
| HU-01 | Números o raciones por vendedor | F2-T1, F2-T2, F2-T3, F2-T4, F2-T5 |
| HU-02 | Reservas con vencimiento | F2-T6, F2-T7, F2-T8, F2-T9, F2-T10 |
| HU-03 | Registro de pagos | F2-T11, F2-T12, F2-T13, F2-T14, F2-T15 |
| HU-04 | Entrega de pollada | F3-T1, F3-T2, F3-T3, F3-T4, F3-T5 |
| HU-05 | Liquidación por vendedor | F3-T6, F3-T7, F3-T8, F3-T9, F3-T10 |
| HU-06 | Sorteo registrado | F3-T11, F3-T12, F3-T13, F3-T14, F3-T15 |
