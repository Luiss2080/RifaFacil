# Estado del código

Actualizado: 24/12/2026.

## Ya funciona
- Cuentas locales (organizador y vendedor), login con accesos de prueba, registro, bienvenida, cambio de contraseña, cierre de sesión y borrado de cuenta.
- Rifas y polladas: crear, editar, duplicar y borrar (`app/rifa-form.tsx`, `app/rifa/[id].tsx`).
- Talonario en grilla con libres, reservados y pagados, filtros y asignación por rango (`app/talonario/[id].tsx`).
- Número: reservar con plazo, vender, abonos, anular pagos con motivo, liberar y extender (`app/numero/[id].tsx`).
- Comprobante de pago por WhatsApp y PDF (`app/comprobante/[id].tsx`).
- Cobros pendientes con recordatorio (`app/cobros.tsx`).
- Entregas de la pollada (`app/entregas/[id].tsx`).
- Sorteo con registro inmutable y huella (`app/sorteo/[id].tsx`).
- Vendedores, liquidación y rendiciones (`app/vendedores.tsx`, `app/vendedor/[id].tsx`, `app/liquidacion.tsx`).
- Avisos, historial, estadísticas, ayuda, reclamos, preferencias, respaldo y términos.

Las reglas RP-01 a RP-06 están en `src/lib/rifa.ts`, con pruebas en `src/lib/__tests__/rifa.test.ts`.

## Listo (ver [PLAN.md](PLAN.md))
- [x] Editar y borrar registros
- [x] Números o raciones por vendedor
- [x] Reservas con vencimiento
- [x] Registro de pagos
- [x] Entrega de pollada
- [x] Liquidación por vendedor
- [x] Sorteo registrado

## Falta
- Probar en un teléfono Android real y generar el APK.
- Reemplazar las imágenes provisionales por las de Codex (ver [IMAGENES-CODEX.md](IMAGENES-CODEX.md)).
- Piloto con clientes.

## Cómo empezar
```bash
npm install
npx expo start
```
