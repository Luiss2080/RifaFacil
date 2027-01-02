<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de RifaFacil" />
  <h1>RifaFacil</h1>
  <p><b>Talonario digital por vendedor, con reservas, entregas de pollada y liquidación.</b></p>
  <img src="https://img.shields.io/badge/estado-funcional%20en%20web%2C%20sin%20probar%20en%20tel%C3%A9fono-orange?style=for-the-badge" alt="Estado: funcional en web, sin probar en teléfono" />
  <img src="https://img.shields.io/badge/Expo%2058-000020?style=for-the-badge&logo=expo" alt="Expo 58" />
  <img src="https://img.shields.io/badge/React%20Native%200.88-20232A?style=for-the-badge&logo=react" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite" />
  <img src="https://img.shields.io/badge/tests-48%20Jest%20pasan-339933?style=for-the-badge&logo=jest&logoColor=white" alt="48 pruebas con Jest, todas en verde" />
  <img src="https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" alt="CI con GitHub Actions" />
  <img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/RifaFacil" alt="Último commit" />
  <img src="https://img.shields.io/badge/PRs-bienvenidos-brightgreen.svg" alt="PRs bienvenidos" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**RifaFacil** es una app móvil (Expo / React Native, para Android e iOS) para organizar rifas y polladas de clubes, parroquias y colegios sin cuaderno: el organizador crea la rifa, asigna rangos de números a sus vendedores, registra reservas, pagos y abonos, entrega las raciones de la pollada, recibe la rendición de cada vendedor y hace un sorteo registrado entre los números pagados. **Funciona sin conexión**: los datos viven en una base SQLite dentro del teléfono.

Hoy está **programada y ejecutada en su versión web** (las capturas salen de ahí); **no se ha probado en un teléfono real** ni se ha publicado. Las cuentas y datos de la demo son ficticios y solo existen en desarrollo (ver [docs/CREDENCIALES.md](docs/CREDENCIALES.md)).

## 🎬 Vista rápida

<p align="center">
  <img src="docs/screenshots/inicio-vista.png" width="85%" alt="Inicio de RifaFácil para la organizadora (parte superior): total recaudado de Bs 3.030,00, por cobrar, por rendir y accesos a nueva rifa, cobrar, entregas, estadísticas, historial y reclamos" />
</p>

<sub>Capturas reales de la app ejecutada en su versión web con `npx expo start --web` (Chromium headless, 390×844 a doble densidad) y los datos de la demo. En Android o iOS pueden verse con pequeñas diferencias.</sub>

**Pantallas principales**

<table>
  <tr>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/rifas.png"><img src="docs/screenshots/rifas.png" width="260" alt="Lista de rifas y polladas con filtros por estado, recaudado y avance de cada una" /></a><br /><sub><b>Rifas y polladas</b></sub></td>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/detalle.png"><img src="docs/screenshots/detalle.png" width="260" alt="Detalle de la Gran rifa pro uniformes con premio, recaudado, números vendidos, por cobrar y gráfico de estado del talonario" /></a><br /><sub><b>Detalle de una rifa</b></sub></td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/talonario.png"><img src="docs/screenshots/talonario.png" width="260" alt="Talonario con filtros y grilla de números libres, reservados y pagados, y botón para vender un número" /></a><br /><sub><b>Talonario en grilla</b></sub></td>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/cobros.png"><img src="docs/screenshots/cobros.png" width="260" alt="Pantalla de cobros con el total pendiente, filtros por vencimiento y lista de reservas con botón de WhatsApp" /></a><br /><sub><b>Por cobrar</b></sub></td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/entregas.png"><img src="docs/screenshots/entregas.png" width="260" alt="Entregas de la Pollada solidaria con avance de raciones entregadas y lista de pendientes con estado de pago" /></a><br /><sub><b>Entregas de la pollada</b></sub></td>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/estadisticas.png"><img src="docs/screenshots/estadisticas.png" width="260" alt="Estadísticas con recaudado, por cobrar y gráfico de barras de lo cobrado por día" /></a><br /><sub><b>Estadísticas</b></sub></td>
  </tr>
</table>

**Otras pantallas**

<table>
  <tr>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/movil-liquidacion.png"><img src="docs/screenshots/movil-liquidacion.png" width="260" alt="Liquidación de Diego Flores con lo cobrado, rendido, por rendir y detalle por rifa con botones Compartir y Rendir" /></a><br /><sub><b>Liquidación del vendedor</b></sub></td>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/movil-comprobante.png"><img src="docs/screenshots/movil-comprobante.png" width="260" alt="Comprobante del número 001 por Bs 20,00 con rifa, comprador, fecha, medio y botón para enviar por WhatsApp" /></a><br /><sub><b>Comprobante de pago</b></sub></td>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/movil-historial.png"><img src="docs/screenshots/movil-historial.png" width="260" alt="Historial de movimientos con buscador, filtros por tipo, cobrado, rendido y pagos del día" /></a><br /><sub><b>Historial</b></sub></td>
  </tr>
</table>

Flujo principal:

```text
Bienvenida → Iniciar sesión (organizador o vendedor) → Inicio
   → Nueva rifa o pollada → Talonario (asignar rangos a vendedores)
   → Número: reservar con plazo · vender · abonar → Comprobante (WhatsApp / PDF)
   → Cobros pendientes · Entregas de la pollada → Liquidación y rendición del vendedor
   → Sorteo entre los pagados (registro con huella)
```

## ✨ Características

| Característica | Detalle |
|---|---|
| Rifas y polladas | Crear, editar, duplicar y borrar; favoritas; estados en venta, es hoy y sorteada. |
| Talonario en grilla | Números libres, reservados y pagados con filtros, búsqueda y asignación por rango sin repetir números. |
| Reservas, pagos y abonos | Reserva con plazo que se libera sola al vencer (salvo pagados o con abono); medios efectivo, QR o transferencia (se anotan a mano); anulación con motivo. |
| Comprobantes | Constancia por número, con envío por WhatsApp y PDF (`expo-print`, `expo-sharing`). |
| Vendedores | Con acceso propio, liquidación por rifa, rendiciones y reclamos con estados (abierto, en revisión, resuelto). |
| Pollada | Entrega de cada ración, con aviso si no está pagada. |
| Sorteo registrado | Solo participan los pagados; el resultado queda guardado con fecha y huella, y solo se anula con motivo. |
| Seguimiento | Cobros pendientes con recordatorio por WhatsApp, avisos, historial con filtros y estadísticas por 7, 14 o 30 días. |
| Cuenta y datos | Registro, cambio de contraseña, avatar, tema claro/oscuro/sistema, tamaño de letra, respaldo y restauración de archivo, ayuda y términos. |

### 📝 Cómo se usa

1. Inicia sesión (en desarrollo, la fila **Acceso rápido de prueba** rellena las cuentas de la demo) y toca **Nueva rifa o pollada**.
2. En el **Talonario** asigna rangos a tus vendedores y reserva o vende números.
3. Registra pagos y abonos en **Cobrar**; en una pollada marca cada ración en **Entregas**.
4. Cada vendedor **rinde** lo cobrado desde su liquidación, y al final haces el **Sorteo**.

### Reglas que aplica la app

Están en `src/lib/rifa.ts`, con pruebas en `src/lib/__tests__/rifa.test.ts` (especificación en [docs/SPEC.md](docs/SPEC.md)):

- **RP-01** Un número no se asigna dos veces.
- **RP-02** Un número pagado nunca se libera solo.
- **RP-03** Anular un pago devuelve el número a reservado.
- **RP-04** No se entrega una ración sin pagar sin confirmación.
- **RP-05** No se rinde más de lo cobrado.
- **RP-06** Un sorteo hecho no se puede repetir sin anularlo con motivo.
- Lo recaudado es el precio por número × los números pagados; los montos se muestran como `Bs 1.234,00`.

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

| Capa | Tecnología |
|---|---|
| App | React Native 0.88 + Expo 58 (TypeScript 6) |
| Navegación | Expo Router |
| Estilos | NativeWind (Tailwind 3) |
| Datos | SQLite local (`expo-sqlite`) con migraciones |
| Archivos y PDF | `expo-print`, `expo-sharing`, `expo-document-picker`, `expo-file-system` |
| Pruebas | Jest (`jest-expo`) |

<details>
<summary>Estructura de carpetas</summary>

```text
RifaFacil/
├── app/            # Pantallas y rutas (rifas, talonario, cobros, entregas, sorteo, vendedores...)
├── src/
│   ├── db/         # Esquema, migraciones y consultas SQLite
│   ├── lib/        # Reglas de negocio, formatos, CSV, PDF, WhatsApp
│   └── components/ # Interfaz reutilizable
├── android/        # Proyecto nativo para el APK
├── docs/           # Propuesta, planes, estado, pantallas y capturas
└── .github/        # CI y plantillas
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/RifaFacil.git
   cd RifaFacil
   npm install
   ```
2. Levanta la app.
   ```bash
   npx expo start
   ```
3. Escanea el código QR con Expo Go, abre un emulador, o usa la versión web con `npx expo start --web`.
4. APK local (necesita el entorno de EAS y Android): `npm run build:apk`.

## 🔑 Variables de entorno

La app no necesita claves ni servicios externos (ver `.env.example`). Solo se reconoce `EXPO_PUBLIC_DEMO=1`, que activa las cuentas y datos de demostración en una exportación que no es de desarrollo.

## 🧪 Pruebas

```bash
npm test            # Jest: 10 suites, 48 pruebas (pasan todas)
npm run typecheck   # tsc --noEmit: sin errores
npm run lint        # expo lint: 0 errores y 1 aviso (react-hooks/exhaustive-deps)
```

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo, en una base SQLite local. No hay servidor ni sincronización.
- Las cuentas locales guardan la contraseña con sal y hash; aun así, quien tenga el teléfono desbloqueado y la sesión abierta puede ver los registros.
- El respaldo es un archivo que guardas tú: si se borra la app o se pierde el teléfono sin respaldo, se pierden los datos.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- Prueba en un teléfono real y APK publicado: hasta ahora se ejecutó en la versión web.
- Sincronización entre teléfonos: cada teléfono tiene sus propios datos.
- Cobro en línea: los pagos (efectivo, QR, transferencia) se anotan a mano.
- Piloto con clientes reales.

### 🗺️ Roadmap

Ver [docs/ROADMAP.md](docs/ROADMAP.md).

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación](docs/SPEC.md) · [Pantallas](docs/PANTALLAS.md) · [Plan](docs/PLAN.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md) · [Cuentas de demo](docs/CREDENCIALES.md)

## 🤝 Contribuir

Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · Talonario digital por vendedor, con reservas, entregas de pollada y liquidación</sub>
</div>
