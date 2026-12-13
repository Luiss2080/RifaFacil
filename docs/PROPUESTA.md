# RifaFacil: propuesta comercial

**Propuesta de valor:** Talonario digital por vendedor, con reservas, entregas de pollada y liquidación.

**Cliente objetivo:** Clubes, parroquias y colegios.

Este documento define las funciones que se van a construir. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## Funciones y criterios de aceptación

### P-01 Números o raciones por vendedor
- [ ] Un número no puede asignarse dos veces.

### P-02 Reservas con vencimiento
- [ ] Una reserva vencida vuelve a estar disponible.

### P-03 Registro de pagos
- [ ] Distingo reservado, pagado y pendiente.

### P-04 Entrega de pollada
- [ ] Una ración pagada se marca entregada una sola vez.

### P-05 Liquidación por vendedor
- [ ] Veo vendido, cobrado y por rendir de cada vendedor.

### P-06 Sorteo registrado
- [ ] El ganador sale de números pagados y queda con fecha.

## Servidor
Ninguna función planificada requiere servidor.

## Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## Por validar
Que clubes, parroquias y colegios tengan este problema y paguen por resolverlo.
