# Imágenes para generar con Codex — RifaFácil

> Objetivo: que RifaFácil tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera
> de login con escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de
> inicio con curva, ilustraciones propias de rifas y polladas, estados vacíos uniformes y un catálogo de
> categorías (club, parroquia, colegio, barrio, solidaria, familia).
>
> Modelo seguido: `CuentaClara/docs/IMAGENES-CODEX.md` y `PasanakuYa/docs/IMAGENES-CODEX.md`.

> **Estado (25/12/2026): definitivas, dibujadas.** Codex no tuvo disponible su herramienta de imágenes, así que las
> 35 imágenes de `assets/images/` se dibujaron como ilustraciones vectoriales SVG planas con volumen (degradados,
> sombras y brillos) en la paleta frambuesa y dorada, sin texto ni marcas, con transparencia real donde corresponde,
> y se convirtieron a PNG en la misma ruta y medida. El favicon sale del ícono. Ninguna es de Codex; si más adelante
> se quiere la versión 3D semirrealista, genera cada prompt de abajo y reemplaza el archivo con el mismo nombre
> (commit «Imagen: <nombre>»). El código no cambia.

## Cómo usar este archivo

1. Copia cada prompt (bloque de código) tal cual en Codex.
2. Genera con el **tamaño de generación** indicado y recorta o redimensiona al **tamaño final**.
3. Guarda con el nombre exacto en `assets/images/<tipo>/<nombre>.png` (una subcarpeta por tipo:
   `marca/`, `cabeceras/`, `decor/`, `ilustraciones/`, `vacios/`, `categorias/`). Nunca fuera del proyecto.
4. Optimiza para que pese menos de 500 KB.
5. Revisa la lista de control del final antes del commit (un commit por imagen: «Imagen: <nombre>»).

## La fórmula CrucePass, adaptada

| Pieza en CrucePass | Medida | Equivalente en RifaFácil |
|---|---|---|
| `logo.png` (bus 3D en cuadrado redondeado, arco verde) | 512×512 | `marca/icon.png`: boleto de rifa 3D con una estrella y una pierna de pollo dorada, arco dorado |
| `cabecera_login.png` (escena a la derecha, marca a la izquierda) | 841×535 | `cabeceras/cabecera-login.png`: kermés de barrio con banderines y mesa de premios |
| `pie_login.png` (ola oscura con skyline tenue) | 841×255 | `cabeceras/pie-login.png`: ola frambuesa profunda con banderines y casitas tenues |
| `cabecera_estudiante.png` (escena a la derecha, curva inferior) | 841×375 | `cabeceras/cabecera-inicio.png`: patio de kermés al atardecer con ánfora y premios |
| Curva verde de las tarjetas | — | `decor/card-curve.png`: ola rosa y dorada |
| Ilustraciones de vacío | — | `vacios/vacio-*.png` |
| — | — | Ilustraciones propias: talonario, sorteo, pollada, premio, comprobante, liquidación, respaldo, bienvenida, onboarding |
| — | — | Catálogo de categorías: club, parroquia, colegio, barrio, solidaria, familia |

**Diferencia con CrucePass:** las imágenes **no llevan texto**: `NOMBRE` y `ESLOGAN` de `src/theme.ts` los pone el código.

## Paleta (de `src/theme.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `primario` | `#F43F5E` | Rosa frambuesa: boletos, banderines, inicio de los degradados |
| `secundario` | `#E11D48` | Frambuesa: color de marca, olas, fin de los degradados |
| `profundo` | `#9F1239` | Frambuesa profunda: sombras y olas oscuras del pie |
| `claro` | `#FECDD3` | Rosa pálido: cielo y brillos suaves |
| `crema` | `#FFF1F2` | Fondo rosado muy claro al que se funden las curvas |
| `dorado` | `#F59E0B` | Estrellas, premios, pollo dorado, luces cálidas (acento) |
| `oscuro` | `#4C0519` | Siluetas y líneas finas |

**Concepto visual:** la rifa y la pollada de barrio en Bolivia: un club, una parroquia o un curso del
colegio venden números de un talonario para juntar fondos; el día del sorteo se saca un papelito de un
ánfora transparente y se entrega un premio envuelto con lazo; en la pollada se venden platos de pollo
frito con papa y yuca que se entregan en un patio con mesas largas. Ambiente de kermés: banderines de
colores, mesas con mantel, cajas de regalo, boletos con borde dentado, luz de tarde cálida.

**Evita en todas las imágenes:** texto, letras o números (los boletos y papelitos van lisos o con
puntos); billetes reales; logos o marcas reales (ni gaseosas ni electrodomésticos reconocibles); rostros
realistas identificables (personas de espaldas, de lejos o solo manos); letreros; marcas de agua; el
verde #1E9B47 de CrucePass como color dominante.

---

## Inventario

| Archivo | Dónde se usa |
|---|---|
| `marca/icon.png` | `app.json` (ícono), logo del login |
| `marca/adaptive-icon.png` | `app.json` → `android.adaptiveIcon` (fondo `#E11D48`) |
| `marca/splash.png` | `app.json` → plugin `expo-splash-screen` |
| `marca/favicon.png` | `app.json` → `web.favicon` (derivado del ícono, 48×48) |
| `cabeceras/cabecera-login.png` | `app/login.tsx`, `app/registro.tsx` |
| `cabeceras/pie-login.png` | `app/login.tsx` (pie) |
| `cabeceras/cabecera-inicio.png` | `EncabezadoApp` (todas las pantallas) |
| `decor/card-curve.png` | `Hoja curva` (resumen del inicio y de la rifa) |
| `ilustraciones/talonario.png` | Talonario sin vendedores, asignar rango |
| `ilustraciones/sorteo.png` | Pantalla del sorteo antes de sortear |
| `ilustraciones/pollada.png` | Entregas de la pollada |
| `ilustraciones/premio.png` | Resultado del sorteo (ganador) |
| `ilustraciones/comprobante.png` | Comprobante de pago |
| `ilustraciones/liquidacion.png` | Liquidación del vendedor |
| `ilustraciones/respaldo.png` | Respaldo |
| `ilustraciones/bienvenida.png` | Inicio de una cuenta sin rifas |
| `ilustraciones/onboarding-1.png`, `-2`, `-3` | Bienvenida guiada de 3 pasos (`app/bienvenida.tsx`) |
| `vacios/vacio-rifas.png` | Lista de rifas vacía |
| `vacios/vacio-vendedores.png` | Vendedores vacío |
| `vacios/vacio-cobros.png` | Cobrar: todo al día |
| `vacios/vacio-busqueda.png` | Búsqueda sin resultados |
| `vacios/vacio-entregas.png` | Entregas sin raciones vendidas |
| `vacios/vacio-historial.png` | Historial sin movimientos |
| `vacios/vacio-sorteo.png` | Sorteo sin números pagados |
| `vacios/vacio-notificaciones.png` | Avisos sin novedades |
| `vacios/vacio-favoritos.png` | Sin rifas favoritas |
| `vacios/vacio-ayuda.png` | Ayuda: sin reclamos enviados |
| `categorias/club.png`, `parroquia.png`, `colegio.png`, `barrio.png`, `solidaria.png`, `familia.png` | Catálogo de categorías (formulario, tarjetas, detalle) |

---

## 1. Logo e ícono de la app

- **Archivo:** `assets/images/marca/icon.png`
- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** opaco

```
Ícono de aplicación móvil para "RifaFácil", una app boliviana para organizar rifas y polladas de barrio (talonario de números, vendedores, cobros y sorteo). Estilo ilustración 3D semirrealista, brillante y limpio, como un ícono premium de iOS/Android.

Composición: cuadrado con esquinas muy redondeadas (radio ~22%) que ocupa todo el lienzo. En primer plano y centrado, un boleto de rifa grueso inclinado, de color blanco con bordes rosa frambuesa #F43F5E, borde dentado y un círculo perforado, con una estrella dorada #F59E0B brillante en el centro (sin números ni letras). Detrás del boleto asoma una caja de regalo pequeña con lazo dorado.

Fondo del cuadrado: degradado diagonal de frambuesa profunda #9F1239 (abajo a la izquierda) a rosa frambuesa #F43F5E (arriba a la derecha), con un brillo suave rosa pálido #FECDD3 arriba y unos banderines tenues colgando en la parte superior. Un arco grueso dorado #F59E0B con filo brillante recorre el borde inferior izquierdo y sube por la derecha, como el arco del logo de CrucePass.

Iluminación de estudio suave desde arriba a la izquierda. Se tiene que entender bien a 48 px: el boleto con la estrella es lo principal.

Sin texto, sin letras, sin números, sin marcas, sin personas. Alta definición.
```

## 2. Cabecera del login

- **Archivo:** `assets/images/cabeceras/cabecera-login.png`
- **Generación:** 1536×1024 · **Final:** recortar a 1536×977 · **Fondo:** opaco
- **Uso:** parte superior del login; el logo, «RifaFácil» y el eslogan van encima, a la izquierda, desde el código.

```
Ilustración de cabecera horizontal para la pantalla de inicio de sesión de una app móvil boliviana de rifas y polladas, estilo render semirrealista muy pulido, como una ilustración publicitaria.

Mitad derecha: una kermés de barrio por la tarde: guirnaldas de banderines triangulares rosa frambuesa #F43F5E, rosa pálido y dorado cruzan arriba; una mesa larga con mantel blanco muestra los premios: una caja de regalo grande con lazo frambuesa, una bicicleta genérica y una canasta con víveres; sobre la mesa, un ánfora transparente redonda llena de papelitos doblados rosa y dorado y un talonario de boletos con borde dentado. De lejos y pequeñas, dos o tres personas de espaldas. Al fondo, casitas de ladrillo y cerros suaves con cielo despejado.

Mitad izquierda: casi vacía. Cielo claro en degradado de rosa pálido #FECDD3 a blanco, con la silueta muy tenue de banderines lejanos. Esta zona se reserva para el logo, el nombre y el eslogan: no debe haber objetos ahí.

Parte inferior (25% de la altura): una curva diagonal amplia de blanco #FFFFFF que sube de izquierda a derecha y tapa la base de la escena. Sobre el borde de esa curva, una franja fina frambuesa #E11D48 y otra dorada #F59E0B, con brillo, como la cinta de color de CrucePass.

Paleta dominante: frambuesa, rosa pálido, blanco y toques dorados, con siluetas en #4C0519. Nítida, alegre y confiable.

Sin texto, sin letras, sin números, sin letreros, sin logos ni marcas reales, sin rostros, sin marca de agua.
```

## 3. Pie del login

- **Archivo:** `assets/images/cabeceras/pie-login.png`
- **Generación:** 1536×1024 · **Final:** recortar a 1536×466 usando la franja inferior · **Fondo:** opaco

```
Banda decorativa horizontal para el pie de una pantalla móvil, estilo gráfico vectorial pulido con volumen suave.

Arriba de la banda: blanco puro #FFFFFF que se funde con gris muy claro #F1F4F7. Desde la izquierda nace una ola amplia y elegante que baja y llena la parte inferior con un degradado de frambuesa casi noche #4C0519 (abajo a la izquierda) a frambuesa profunda #9F1239 (derecha). Sobre el borde superior de la ola corren dos líneas curvas finas y brillantes: una rosa frambuesa #F43F5E y otra dorada #F59E0B.

Dentro de la ola, en la parte derecha, una silueta muy tenue y semitransparente de una guirnalda de banderines y casitas de barrio, en rosa pálido con un 20% de opacidad, como un paisaje lejano.

En el centro de la zona oscura dejar un espacio liso y despejado.

Sin texto, sin letras, sin logos, sin personas, sin marca de agua. Proporción final muy panorámica (aprox. 3,3:1): todo lo importante en la franja central horizontal.
```

## 4. Cabecera de Inicio y de las secciones

- **Archivo:** `assets/images/cabeceras/cabecera-inicio.png`
- **Generación:** 1536×1024 · **Final:** recortar a 1536×685 · **Fondo:** opaco
- **Uso:** `EncabezadoApp` en todas las pantallas, detrás del saludo y de los botones redondos; encima va un velo frambuesa y se monta la hoja blanca con 30 px de solape.

```
Banner horizontal para la cabecera de la pantalla principal de una app móvil boliviana de rifas y polladas, estilo render semirrealista muy pulido.

Lado derecho (40% del ancho): el patio de una kermés al atardecer: guirnaldas de banderines frambuesa #F43F5E y dorados con focos cálidos, una mesa con un ánfora transparente llena de papelitos doblados, cajas de regalo con lazos y una fuente con piezas de pollo frito doradas. Al fondo, casitas de ladrillo y cerros con el sol dorado. Personas pequeñas y lejanas, de espaldas, sin rostros.

Lado izquierdo y centro (60%): cielo amplio y limpio en degradado de frambuesa profunda #9F1239 (arriba a la izquierda) a rosa pálido #FECDD3 hacia la derecha, sin objetos, para que quepan el saludo, el nombre y dos botones redondos encima. Debe tener contraste suficiente con texto blanco.

Borde inferior: una curva suave y amplia en color #F1F4F7 que sube levemente hacia la derecha, para que una hoja blanca se monte encima. Sobre la curva, una línea fina dorada #F59E0B.

Sin texto, sin letras, sin números, sin letreros, sin logos, sin rostros, sin marca de agua.
```

## 5. Primer plano del ícono adaptable (Android)

- **Archivo:** `assets/images/marca/adaptive-icon.png`
- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** **transparente** (PNG con alfa)

```
El mismo símbolo del ícono de RifaFácil: un boleto de rifa grueso inclinado, blanco con bordes rosa frambuesa #F43F5E, borde dentado y una estrella dorada #F59E0B brillante en el centro, con una caja de regalo pequeña con lazo dorado detrás, estilo 3D semirrealista brillante.

Fondo completamente transparente (PNG con canal alfa): sin cuadrado, sin degradado, sin sombra de fondo. El símbolo centrado ocupa como máximo el 60% central del lienzo (zona segura de Android), con margen amplio y parejo.

Sin texto, sin letras, sin números, sin marcas.
```

## 6. Pantalla de carga (splash)

- **Archivo:** `assets/images/marca/splash.png`
- **Generación:** 1024×1536 · **Final:** 1284×2778 (agrandar el fondo; el logo queda centrado) · **Fondo:** opaco

```
Pantalla de carga vertical para la app móvil "RifaFácil". Fondo en degradado vertical de frambuesa #E11D48 (abajo) a rosa frambuesa #F43F5E (arriba), con ondas curvas muy sutiles y un brillo rosa pálido en el centro.

En el centro exacto, el ícono de la app: un cuadrado redondeado con un boleto de rifa blanco de borde dentado y una estrella dorada, estilo 3D brillante, con un halo de luz rosa pálido #FECDD3 detrás. Debajo del ícono dejar espacio libre.

En el tercio inferior, una guirnalda muy tenue de banderines y siluetas de casitas, en un frambuesa más oscuro que el fondo, y una línea curva fina dorada #F59E0B que cruza de lado a lado.

Minimalista y elegante. Sin texto, sin letras, sin números, sin logos reales.
```

## 7. Favicon (web)

- **Archivo:** `assets/images/marca/favicon.png` · se deriva del ícono (48×48), no se genera.

## 8. Curva decorativa de las tarjetas

- **Archivo:** `assets/images/decor/card-curve.png`
- **Generación:** 1536×1024 · **Final:** 1000×400 · **Fondo:** **transparente**

```
Elemento decorativo para la esquina inferior derecha de una tarjeta blanca de app móvil. Fondo totalmente transparente (PNG con alfa).

Desde el borde inferior izquierdo nace una ola amplia y suave que sube hacia la esquina inferior derecha y ocupa el tercio inferior del lienzo: relleno en degradado de rosado muy claro #FFF1F2 a rosa pálido #FECDD3, y sobre su borde superior dos líneas curvas finas: una frambuesa #F43F5E y otra dorada #F59E0B al 70% de opacidad. La parte superior del lienzo queda completamente transparente.

Estilo vectorial limpio, sin texturas. Sin texto, sin letras, sin figuras.
```

## 9. Ilustraciones (familia)

- **Archivos:** `assets/images/ilustraciones/<nombre>.png`
- **Generación:** 1536×1024 · **Final:** 800×500 · **Fondo:** **transparente**
- **Estilo común (va al principio de cada prompt):**

```
Ilustración plana con volumen suave, estilo vectorial moderno de app amable, sobre fondo totalmente transparente (PNG con alfa). Paleta: rosa frambuesa #F43F5E, frambuesa #E11D48, frambuesa profunda #9F1239, rosa pálido #FECDD3, rosado #FFF1F2, dorado #F59E0B para estrellas, premios y detalles, siluetas en #4C0519. Una sombra elíptica rosa suave debajo del conjunto. Composición centrada con margen amplio. Sin texto, sin letras, sin números, sin logos, sin rostros (si hay personas, solo manos o figuras de espaldas).
```

| Nombre | Sujeto (se agrega al estilo común) |
|---|---|
| `talonario` | Un talonario de boletos de rifa abierto en abanico, con talones de borde dentado, algunos rosa y otros dorados, y una mano que separa un boleto; puntos de colores en lugar de números. |
| `sorteo` | Un ánfora transparente redonda con manivela, llena de papelitos doblados rosa y dorado; una mano saca un papelito; destellos alrededor. |
| `pollada` | Un plato hondo con piezas de pollo frito doradas, papas y yuca, junto a una bolsa para llevar con un lazo frambuesa y un boleto pequeño pegado. |
| `premio` | Una caja de regalo grande abierta con lazo frambuesa de la que salen confeti y estrellas doradas, con un trofeo pequeño dorado al lado. |
| `comprobante` | Un recibo de papel con borde dentado, líneas grises sin texto, un sello circular frambuesa con un check blanco y un boleto pequeño al lado; un teléfono detrás con un globo de mensaje. |
| `liquidacion` | Una billetera frambuesa abierta con monedas doradas genéricas y una balanza pequeña dorada en equilibrio, con una lista con checks al lado (cuadrar lo cobrado). |
| `respaldo` | Un teléfono frambuesa con una flecha que sube a una nube rosa pálido y vuelve, un candado dorado pequeño y una carpeta. |
| `bienvenida` | Una mesa de kermés con banderines arriba, un ánfora con papelitos, un talonario y una caja de regalo con lazo, en señal de que empieza una rifa nueva. |
| `onboarding-1` | Un talonario de boletos repartido en tres montoncitos sobre una mesa, cada uno con una cinta de distinto color (frambuesa, dorada, rosa), como números a cargo de distintos vendedores. |
| `onboarding-2` | Un teléfono frambuesa con una grilla de cuadritos rosa, dorados y blancos (vendidos, reservados y libres) y una moneda dorada que entra en la pantalla; un recibo dentado al lado. |
| `onboarding-3` | Un ánfora transparente con papelitos y una caja de regalo con lazo, con un candado dorado pequeño y un check, como un sorteo registrado y seguro. |

## 10. Estados vacíos (familia)

- **Archivos:** `assets/images/vacios/<nombre>.png`
- **Generación:** 1024×1024 · **Final:** 600×600 · **Fondo:** **transparente**
- **Estilo común:** el mismo de la sección 9, con **un solo objeto principal** grande y centrado, más simple.

| Nombre | Sujeto |
|---|---|
| `vacio-rifas` | Un talonario de boletos cerrado con una pequeña chispa dorada encima. |
| `vacio-vendedores` | Tres sillas plegables frambuesa en fila, vacías, con un talonario sobre una de ellas. |
| `vacio-cobros` | Un sello circular frambuesa con un check grande blanco sobre una pila ordenada de monedas doradas, con confeti suave (todo cobrado). |
| `vacio-busqueda` | Una lupa frambuesa grande sobre un boleto de rifa en blanco. |
| `vacio-entregas` | Un plato vacío con cubiertos cruzados y una servilleta rosa doblada. |
| `vacio-historial` | Un reloj de arena frambuesa con arena dorada y un recibo dentado en blanco al lado. |
| `vacio-sorteo` | Un ánfora transparente vacía con la tapa abierta y una chispa dorada. |
| `vacio-notificaciones` | Una campana frambuesa en reposo con una pequeña luna dorada al lado (sin avisos). |
| `vacio-favoritos` | Una estrella frambuesa grande con contorno punteado dorado, vacía por dentro. |
| `vacio-ayuda` | Un salvavidas frambuesa y blanco con un globo de diálogo rosa vacío encima. |

## 11. Catálogo de categorías

- **Archivos:** `assets/images/categorias/<nombre>.png`
- **Generación:** 1024×1024 · **Final:** 400×400 · **Fondo:** **transparente**
- **Estilo común:** el de la sección 9, ícono-ilustración compacto que se lea a 44 px, encerrado en un círculo rosado #FFF1F2 suave.

| Nombre | Sujeto |
|---|---|
| `club` | Una pelota de fútbol con una camiseta frambuesa sin números detrás (club deportivo). |
| `parroquia` | Una capilla pequeña de adobe con techo frambuesa y campanario, sin cruces grandes ni símbolos reconocibles. |
| `colegio` | Una mochila escolar frambuesa con un lápiz dorado (curso del colegio). |
| `barrio` | Una calle con tres casitas de ladrillo y un banderín frambuesa cruzando (vecinos del barrio). |
| `solidaria` | Dos manos que sostienen un corazón frambuesa con un brillo dorado (causa solidaria o salud). |
| `familia` | Una casita con techo frambuesa y un corazón dorado encima (familia y amigos). |

---

## Lista de control antes del commit

- [x] Tamaño final exacto y peso menor a 500 KB.
- [x] Sin texto, letras, números ni marcas (revisar boletos, premios y banderines).
- [x] Sin rostros identificables.
- [x] Transparencia real donde se pidió (sin cuadros de ajedrez pintados ni fondo blanco).
- [x] Sin esquinas negras redondeadas en las imágenes opacas (si aparecen, rellenarlas con el color del borde).
- [x] La paleta es frambuesa con acentos dorados; el verde no domina.
