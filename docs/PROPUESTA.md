# Especificación de la propuesta — RifaFacil

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** Talonario digital por vendedor, con reservas, entregas de pollada y liquidación.

**Cliente objetivo:** Clubes, parroquias y colegios. **Usuario principal:** organizador.

**Problema (por validar):** hoy no pueden saber qué tiene cada vendedor; ni que no se bloqueen números sin pagar; ni distinguir reservado de cobrado, o lo hacen a mano.

## 2. Alcance
### Incluido
- Números o raciones por vendedor
- Reservas con vencimiento
- Registro de pagos
- Entrega de pollada
- Liquidación por vendedor
- Sorteo registrado

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** Un número no se asigna dos veces.
- **RP-02** Un número pagado nunca se libera solo.
- **RP-03** Anular un pago devuelve el número a reservado.
- **RP-04** No se entrega una ración sin pagar sin confirmación.
- **RP-05** No se rinde más de lo cobrado.
- **RP-06** Un sorteo hecho no se puede repetir sin anularlo con motivo.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Números o raciones por vendedor
**Como** organizador **quiero** números o raciones por vendedor **para** saber qué tiene cada vendedor.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando asigno un rango a un vendedor, entonces esos números quedan a su cargo.
- [x] Caso borde: Un número no se asigna dos veces.

### HU-02 — Reservas con vencimiento
**Como** organizador **quiero** reservas con vencimiento **para** que no se bloqueen números sin pagar.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando reservo un número con fecha límite, entonces al vencer vuelve a estar disponible.
- [x] Caso borde: Un número pagado nunca se libera solo.

### HU-03 — Registro de pagos
**Como** organizador **quiero** registro de pagos **para** distinguir reservado de cobrado.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando marco un número como pagado, entonces suma a lo recaudado.
- [x] Caso borde: Anular un pago devuelve el número a reservado.

### HU-04 — Entrega de pollada
**Como** organizador **quiero** entrega de pollada **para** no entregar dos veces la misma ración.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando marco la entrega, entonces queda con hora y no se repite.
- [x] Caso borde: No se entrega una ración sin pagar sin confirmación.

### HU-05 — Liquidación por vendedor
**Como** organizador **quiero** liquidación por vendedor **para** cuadrar lo cobrado.

**Fase:** 3 — Diferenciador. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando abro un vendedor, entonces veo vendido, cobrado, rendido y por rendir.
- [x] Caso borde: No se rinde más de lo cobrado.

### HU-06 — Sorteo registrado
**Como** organizador **quiero** sorteo registrado **para** que el resultado sea verificable.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando ejecuto el sorteo, entonces sale un número pagado y queda con fecha.
- [x] Caso borde: Un sorteo hecho no se puede repetir sin anularlo con motivo.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Grilla por vendedor |
| HU-02 | Reserva desde la grilla |
| HU-03 | Detalle del número |
| HU-04 | Lista de entregas con búsqueda |
| HU-05 | Liquidación y comprobante |
| HU-06 | Sorteo y resultado para compartir |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisá las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `numeros(rifa_id, numero, vendedor_id, estado)` |
| HU-02 | `numeros(reservado_hasta, comprador)` |
| HU-03 | `pagos(numero_id, monto, fecha, medio)` |
| HU-04 | `entregas(numero_id, fecha)` |
| HU-05 | `rendiciones(vendedor_id, monto, fecha)` |
| HU-06 | `sorteos(rifa_id, numero_id, fecha)` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
Ninguna función planificada lo requiere.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| Un permiso denegado bloquea el uso | Toda función con cámara o ubicación tiene alternativa manual |

## 11. Criterios para lanzar
- [x] Todas las historias aceptadas.
- [ ] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.
