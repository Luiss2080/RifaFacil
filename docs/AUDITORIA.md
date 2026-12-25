# Auditoría — RifaFácil

Fecha: 24/12/2026. Revisión del código, pasada visual en web (teléfono 412×915 y tablet 820×1180, claro y oscuro) y verificación con `tsc`, `expo lint` y `npm test`.

## Hallazgos y correcciones

| Área | Hallazgo | Severidad | Corrección |
|---|---|---|---|
| Permisos | Un vendedor podía abrir por URL el detalle de un número ajeno y ver al comprador | Alta | `app/numero/[id].tsx` comprueba que el número sea suyo (o de una rifa del organizador) |
| Permisos | Un vendedor podía abrir el detalle completo de la rifa (vendedores, borrar) desde «Próximas fechas» | Alta | `app/rifa/[id].tsx` solo carga para el organizador; el vendedor va al talonario (`ProximosEventos`) |
| Accesibilidad web | Botón de opciones dentro de la fila del vendedor (botón dentro de botón) | Media | Botón separado al lado de la fila (`app/vendedores.tsx`) |
| Rendimiento | `setState` dentro de efectos al abrir hojas (renders en cascada) | Media | Reinicio del formulario durante el render al cambiar la entrada (`HojaMotivo`, `HojaRendicion`, `HojaVendedor`) |
| Datos | La grilla de 1.000 números dentro de un `ScrollView` | Media | Render progresivo (200 y luego tramos de 300) con celdas memorizadas (`Grilla.tsx`) |
| Integridad | El sorteo podía editarse por SQL | Alta | Triggers `sorteo_inmutable` y `sorteo_anulacion_unica` (migración v4) |
| Interfaz | Leyenda repetida bajo la dona del detalle | Baja | Se quitó (la dona ya trae su leyenda) |
| Interfaz | La curva decorativa tapaba la huella del sorteo | Baja | `ResultadoSorteo` sin curva |
| Imágenes | La grilla de la cabecera de inicio se veía turbia bajo el velo | Baja | Cuadros blancos y dorados translúcidos |
| Textos | Voseo en los mensajes estándar de SPEC y PANTALLAS | Baja | Cambiado a tú |
| Textos | Restos de PasanakuYa (pozo, participantes, rondas) en pantallas copiadas | Media | Revisadas con búsqueda: ajustes, ayuda, legal, login, registro, bienvenida, respaldo, preferencias, reclamos, borrar cuenta |

## Cumplimiento de documentos

| Documento · punto | Estado | Dónde está |
|---|---|---|
| SPEC HU-01 · RP-01 Números por vendedor, sin repetir | Hecho | `src/db/ventas.ts` `asignarNumeros`, `src/components/rifa/HojaAsignar.tsx`, `app/talonario/[id].tsx` |
| SPEC HU-02 · RP-02 Reserva con vencimiento; pagado no se libera | Hecho | `src/lib/rifa.ts` `estadoEfectivo`, `src/db/ventas.ts` `reservar`, `liberarVencidas`, `app/numero/[id].tsx` |
| SPEC HU-03 · RP-03 Pagos, abonos y anulación con motivo | Hecho | `src/db/ventas.ts` `registrarPago`, `anularPago`, `src/components/numero/*` |
| SPEC HU-04 · RP-04 Entrega de pollada con hora, sin repetir | Hecho | `src/db/ventas.ts` `entregar`, `app/entregas/[id].tsx` |
| SPEC HU-05 · RP-05 Liquidación y rendición ≤ cobrado | Hecho | `src/db/vendedores.ts`, `app/vendedor/[id].tsx`, `app/liquidacion.tsx` |
| SPEC HU-06 · RP-06 Sorteo registrado, no repetible sin anular | Hecho | `src/db/sorteos.ts`, `src/db/schema.ts` (v4), `app/sorteo/[id].tsx` |
| SPEC · Persistencia y validación en cada historia | Hecho | SQLite local; validaciones en `src/lib/formularios.ts`, `src/lib/rifa.ts` |
| SPEC §12 · Mensajes estándar | Hecho | `src/lib/rifa.ts` `MENSAJES`, diálogos de cada pantalla |
| PLANNING F1 · Editar y borrar con confirmación | Hecho | `app/rifa-form.tsx`, `app/rifa/[id].tsx`, `app/vendedores.tsx` |
| PLANNING F1-T3 · Base que se crea y migra sola | Hecho | `src/db/index.ts`, `src/db/schema.ts` (`user_version`) |
| PLANNING F4-T1 · Datos de ejemplo | Hecho | `src/db/demo.ts`, `docs/CREDENCIALES.md` |
| PLANNING F4-T2 · Respaldo y restauración | Hecho (sin probar en teléfono) | `src/lib/respaldo.ts`, `app/respaldo.tsx` |
| PLANNING F4-T7 · Íconos y nombre en `app.json` | Hecho (imágenes provisionales) | `app.json`, `assets/images/` |
| PLANNING F4-T3/T4/T5/T6/T8 · APK, piloto y release | Pendiente | Requiere teléfono y clientes |
| PANTALLAS · Grilla, reserva, detalle, entregas, liquidación, sorteo | Hecho | `app/talonario`, `app/numero`, `app/entregas`, `app/vendedor`, `app/sorteo` |
| PANTALLAS · Estados vacío, carga y error | Hecho | `Aviso`, `Cargando` en cada pantalla |
| DATOS · Tablas numeros, pagos, entregas, rendiciones, sorteos | Hecho | `src/db/schema.ts` v2 |
| PRUEBAS · Reglas con prueba unitaria | Hecho | `src/lib/__tests__/rifa.test.ts` y demás |
| PRUEBAS · Android real, 1.000 registros, permisos, actualización | Pendiente | Requiere teléfono |
| PROPUESTA · Criterios de las 6 historias | Hecho | Ver filas de SPEC |
| PROPUESTA · Piloto de dos semanas | Pendiente | Campo |
| PLAN · Entrevistas y piloto | Pendiente | Campo |
| ROADMAP / BACKLOG | Sin casillas abiertas | — |
| BRIEF4 · Avisos con leído/no leído e insignia | Hecho | `app/notificaciones.tsx`, `src/components/useAvisos.ts` |
| BRIEF4 · Estadísticas con gráficos SVG animados | Hecho | `app/estadisticas.tsx`, `src/components/ui/Graficos.tsx` |
| BRIEF4 · Historial con chips, búsqueda y fechas | Hecho | `app/historial.tsx` |
| BRIEF4 · Favoritos | Hecho | `src/db/extras.ts`, inicio y lista de rifas |
| BRIEF4 · Ayuda con acordeón y reclamos con seguimiento | Hecho | `app/ayuda.tsx`, `app/reclamos.tsx` |
| BRIEF4 · Perfil y preferencias (tema, letra) | Hecho | `app/ajustes.tsx`, `app/preferencias.tsx` |
| BRIEF4 · Términos, acerca de, bienvenida de 3 pasos | Hecho | `app/legal.tsx`, `app/bienvenida.tsx` |
| BRIEF · Login con accesos de prueba y redes | Hecho | `app/login.tsx`, `src/components/Redes.tsx` |
| BRIEF · Responsive teléfono y tablet | Hecho | `Rejilla`, `useWindowDimensions` en `responsive.tsx` |

## Revisión final BRIEF7

Revisión en pantalla contra CrucePass (celular 412×915 y tablet 820×1180, claro y oscuro) con Rosa (organizadora)
y Diego (vendedor). Se comprobaron en pantalla las últimas correcciones: la dona del talonario tiene una sola
leyenda, la tarjeta del ganador ya no lleva la curva decorativa sobre el registro, la cabecera de Inicio se ve con
la grilla suave y el botón de opciones de cada vendedor abre su menú sin anidar botones.

| Hallazgo | Nivel | Arreglo |
|---|---|---|
| El vendedor podía abrir por URL el talonario, el sorteo y las entregas de rifas donde no tiene números | Alto | `puedeVerRifa` en talonario, sorteo y entregas: muestra «Esta rifa ya no existe» |
| El formulario de rifa no comprobaba el dueño al editar por URL ni el rol al crear | Alto | Solo el organizador dueño edita; el vendedor ve un aviso |
| La lista de vendedores no comprobaba el rol | Medio | Aviso con acceso a «Mi liquidación» para el vendedor |
| El aviso «El sorteo es mañana» llevaba al vendedor al detalle de la rifa, que ya no puede abrir | Medio | Lo lleva a su talonario |
| En Vendedores el nombre se cortaba («Diego Fl…») por la insignia de acceso | Medio | La insignia pasa bajo el monto; el detalle usa dos líneas |
| Montos «por rendir» en rojo oscuro poco legibles en modo oscuro | Medio | Clases `dark:` con rojo y verde claros |
| «46 participan» se cortaba en el acceso al sorteo | Bajo | Texto corto «46 en juego» |
| Volver tras guardar o borrar una rifa fallaba si la pantalla se abrió directo | Medio | `volver(router)` con ruta de respaldo |

Acción real comprobada: venta y cobro del N.º 008 con comprobante generado. Sin errores de consola.
