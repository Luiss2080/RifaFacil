<div align="center">

<img src="docs/assets/logo.svg" alt="RifaFacil" width="96" height="96"/>

# RifaFacil

**Talonario digital por vendedor, con reservas, entregas de pollada y liquidación.**

<p>
<img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo"/>
<img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native"/>
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript"/>
<img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite"/>
<img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT"/>
</p>

[💡 Propuesta](#-propuesta) · [📱 Capturas](#-capturas) · [🚀 Características](#-características) · [📝 Cómo se usa](#-cómo-se-usa) · [🧰 Stack](#-stack) · [📂 Estructura](#-estructura) · [🔧 Configuración](#-configuración) · [🧪 Pruebas](#-pruebas) · [🤝 Contribuir](#-contribuir) · [📄 Licencia](#-licencia)

</div>

---

## 💡 Propuesta

Talonario digital por vendedor, con reservas, entregas de pollada y liquidación.

**Para:** Clubes, parroquias y colegios · **Estado:** en desarrollo (base programada y ejecutada en versión web, sin probar en teléfono)

## 📱 Capturas

| Inicio | Formulario | Detalle |
|:---:|:---:|:---:|
| <img src="docs/screenshots/inicio.png" width="240" alt="Lista de registros de RifaFacil"/> | <img src="docs/screenshots/nuevo.png" width="240" alt="Formulario para registrar rifa"/> | <img src="docs/screenshots/detalle.png" width="240" alt="Detalle de un registro de RifaFacil"/> |

Capturas de la app ejecutada en su versión web, a tamaño de teléfono y con datos de ejemplo. En Android o iOS puede verse con pequeñas diferencias.

## 🚀 Características

### Ya programado
- Lista y alta, pantalla de detalle y formularios: rifas con números vendidos y recaudado.
- Registro de números pagados.
- Base de datos local SQLite y validaciones con pruebas.

### Planificado
- [ ] Editar y borrar registros
- [ ] Números o raciones por vendedor
- [ ] Reservas con vencimiento
- [ ] Entrega de pollada
- [ ] Liquidación por vendedor
- [ ] Sorteo registrado

## 📝 Cómo se usa

1. En **Inicio**, toca **Registrar rifa** y completa el formulario.
2. Toca un registro de la lista para volver a abrirlo; al guardar uno nuevo se abre solo.
3. En el detalle se ve **recaudado** y se agregan: números vendidos.

### Datos que registra

**Rifa**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Nombre de la rifa | Texto | Sí |
| Premio | Texto | Sí |
| Precio por número (Bs) | Número mayor que cero | Sí |
| Cantidad de números | Número mayor que cero | Sí |

**Números vendidos**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Número | Número mayor que cero | Sí |
| Comprador | Texto | Sí |
| Teléfono | Texto | No |

### Reglas que aplica la app

- Solo se aceptan números entre 1 y el total de la rifa.
- Cada número vendido se registra directamente como pagado.
- Lo recaudado es el precio por número × los números pagados.
- Los datos se guardan solo en el dispositivo: no hay cuentas, servidor ni copia de seguridad.

## 🧰 Stack

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Pruebas | Jest |

## 🗺️ Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (7 días)
3. Diferenciador (7 días)
4. Piloto y lanzamiento (12 días)

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## 📂 Estructura

```
RifaFacil/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

## 🔧 Configuración

Requisitos: Node.js 20+ y Expo Go o un emulador.

```bash
git clone https://github.com/Luiss2080/RifaFacil.git
cd RifaFacil
npm install
npx expo start
```

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
```

## 🤝 Contribuir

Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

---

<div align="center">

Hecho por [Luiss2080](https://github.com/Luiss2080)

</div>
