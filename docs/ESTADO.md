# Estado del código

## Ya funciona
- Listado y alta de rifa: `app/index.tsx`, `app/nuevo.tsx`.
- Detalle con números vendidos y "recaudado": `app/detalle/[id].tsx`.
- Validación de formularios con pruebas: `src/lib/modelo.ts`.
- Formularios y consultas de esta app: `src/config.ts`.

Falta probarlo en un teléfono o emulador. Todavía no se puede editar ni borrar.

## Siguiente (ver [PLAN.md](PLAN.md))
- [ ] Editar y borrar registros
- [ ] Números o raciones por vendedor
- [ ] Reservas con vencimiento
- [ ] Registro de pagos
- [ ] Entrega de pollada
- [ ] Liquidación por vendedor
- [ ] Sorteo registrado

## Cómo empezar
```bash
npm install
npx expo start
```
