# Plan de desarrollo de RifaFacil

Ya programado: lista y alta, pantalla de detalle y formularios (rifas con números vendidos y recaudado). Falta probarlo en un teléfono. Ver [ESTADO.md](ESTADO.md).

## Forma de trabajo
1. Una rama por fase y commits chicos (`feat:`, `fix:`, `test:`, `docs:`).
2. Primero la lógica y su prueba, después la pantalla.
3. Probar en el teléfono al terminar cada tarea.

**Terminado significa:** `npx tsc --noEmit` y `npm test` sin errores, funciona en modo avión lo que no dependa de un servidor, los datos persisten y los textos están en español.

Duración estimada: **30 días** de trabajo (el piloto incluye dos semanas de uso).

## Fase 1: Completar la base

**Objetivo:** Dejar lo programado usable a diario. **Estimación:** 4 días. **Rama:** `fase-1`.

### F1-T1 Probar la base en un teléfono (1 d)
- [ ] Creo y consulto registros en modo avión sin errores

### F1-T2 Editar y borrar registros (3 d)
- [ ] Corrijo o elimino un registro, con confirmación antes de borrar

## Fase 2: Núcleo de la propuesta

**Objetivo:** Construir lo que el cliente usa cada semana. **Estimación:** 7 días. **Rama:** `fase-2`.

### F2-T1 Números o raciones por vendedor (3 d)
- [ ] Datos: tablas, migración y consultas necesarias (solo agregar al arreglo de migraciones)
- [ ] Lógica: regla en `src/lib/` con su prueba
- [ ] Pantalla: flujo completo con estados vacíos y errores en español
- [ ] Verificar en un teléfono en modo avión

**Se acepta cuando:** Un número no puede asignarse dos veces.

### F2-T2 Reservas con vencimiento (2 d)
- [ ] Datos: tablas, migración y consultas necesarias (solo agregar al arreglo de migraciones)
- [ ] Lógica: regla en `src/lib/` con su prueba
- [ ] Pantalla: flujo completo con estados vacíos y errores en español
- [ ] Verificar en un teléfono en modo avión

**Se acepta cuando:** Una reserva vencida vuelve a estar disponible.

### F2-T3 Registro de pagos (2 d)
- [ ] Datos: tablas, migración y consultas necesarias (solo agregar al arreglo de migraciones)
- [ ] Lógica: regla en `src/lib/` con su prueba
- [ ] Pantalla: flujo completo con estados vacíos y errores en español
- [ ] Verificar en un teléfono en modo avión

**Se acepta cuando:** Distingo reservado, pagado y pendiente.

## Fase 3: Diferenciador

**Objetivo:** Construir lo que justifica pagar por la app. **Estimación:** 7 días. **Rama:** `fase-3`.

### F3-T1 Entrega de pollada (2 d)
- [ ] Datos: tablas, migración y consultas necesarias (solo agregar al arreglo de migraciones)
- [ ] Lógica: regla en `src/lib/` con su prueba
- [ ] Pantalla: flujo completo con estados vacíos y errores en español
- [ ] Verificar en un teléfono en modo avión

**Se acepta cuando:** Una ración pagada se marca entregada una sola vez.

### F3-T2 Liquidación por vendedor (3 d)
- [ ] Datos: tablas, migración y consultas necesarias (solo agregar al arreglo de migraciones)
- [ ] Lógica: regla en `src/lib/` con su prueba
- [ ] Pantalla: flujo completo con estados vacíos y errores en español
- [ ] Verificar en un teléfono en modo avión

**Se acepta cuando:** Veo vendido, cobrado y por rendir de cada vendedor.

### F3-T3 Sorteo registrado (2 d)
- [ ] Datos: tablas, migración y consultas necesarias (solo agregar al arreglo de migraciones)
- [ ] Lógica: regla en `src/lib/` con su prueba
- [ ] Pantalla: flujo completo con estados vacíos y errores en español
- [ ] Verificar en un teléfono en modo avión

**Se acepta cuando:** El ganador sale de números pagados y queda con fecha.

## Fase 4: Piloto y lanzamiento

**Objetivo:** Validar con clientes reales y publicar. **Estimación:** 12 días. **Rama:** `fase-4`.

### F4-T1 Piloto con 1 a 3 clientes (10 d)
- [ ] Usan la app dos semanas y anoto qué falta

### F4-T2 APK y release v1.0.0 (2 d)
- [ ] El APK instala y funciona en un teléfono limpio

## Si te trabás
Más de dos horas sin avanzar: reducí la tarea al caso mínimo y anotá lo que quedó fuera en el backlog.
