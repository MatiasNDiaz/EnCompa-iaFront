# Prompt 15: reporte

Capturas de página completa en 390 y 1440 px:

- antes: `docs/capturas/antes-15/` (sitio publicado, commit af403fe);
- después: esta carpeta (local, con los datos de la base local).

## Secuencia de fondos

Leída de `inventario.json` en desktop. El primer "marrón" es el banner o el hero; el footer (verde) no figura.

| Página | Antes | Después |
| --- | --- | --- |
| Inicio | crema · verde · crema · foto fija · **marrón** ❌ · crema | crema · verde · crema · foto fija · crema (Hoy) · marrón (equipo) · crema |
| Inicio sin "Hoy" | (en producción: foto fija → marrón pegados) | crema · verde · crema · foto fija · crema (equipo) · foto (banda) · crema |
| Nosotros | crema · foto fija · **crema profundo** ❌ · crema · **terracota · verde** ❌ · crema · crema profundo ❌ (última) | crema · foto fija · crema · terracota · crema · verde · crema |
| Formación | crema · foto fija · **marrón** ❌ · crema | crema · foto fija · crema · marrón · crema |
| Recorré el espacio | crema · **verde · foto fija · marrón** ❌ · crema profundo ❌ (última) | crema · verde · crema · foto fija · crema |
| Ubicación | crema | crema |
| Carta | (cinta) · crema con la foto fija en el medio | (cinta) · crema (sin fondo fijo) |

## Checklist

### Etapa 1 · Reglas globales

- ✅ **1.1 Patrón blanco · color · blanco** en todas las páginas, menos Galería y Carta.
  - `<Section>` escribe `data-surface="cream|color"`; el banner, el hero y el fondo fijo cuentan como color.
  - `rhythm()` calcula el fondo de cada sección según las que se renderizan.
- ✅ **Secciones condicionales:** el inicio cumple el patrón con y sin "Hoy en En Compañía".
  - Capturas: `inicio-equipo-con-hoy.jpg`, `inicio-equipo-sin-hoy.jpg`, `inicio-banda-sin-hoy.jpg`, `inicio-sin-hoy-*.jpg`.
- ✅ **1.2 `<SectionTitle>`:** título centrado, dos íconos del manual y una línea fina debajo.
  - En títulos largos, el ancho se ajusta para que los íconos queden pegados al texto.

### Etapa 2 · Inicio

- ✅ Degradé largo entre el marrón y la fachada: 6 paradas, 34 % del ancho en desktop y 38 % del alto en mobile.
- ✅ Sin la bajada "Café · Tapeo · Cocktails" debajo del logo.
- ✅ Más aire: las secciones del inicio pasan a `py-16 / md:py-28 / lg:py-32`.
- ✅ Patrón según la tabla del prompt, con "Detrás de cada experiencia" en versión marrón o blanca.
  - Sin "Hoy" entra una banda de foto con la frase oficial "Entrá. Recorré. Descubrí.". Sin ella quedaban dos blancas seguidas: el prompt lo habilita.
- ✅ Pedido de Mati: los dos cursos van en mayúsculas.
- ✅ Pedido de Mati: fondo marrón con tazas y copas en marrón más oscuro.

### Etapa 3 · Nosotros

- ✅ Misión (terracota) y valores (verde) ya no van pegadas; la página termina en crema.
  - "Calidad en cada detalle" y "La diferencia está en los detalles" pasan a una sola sección crema, en filas foto/texto alternadas (referencia de Mati).
  - Pedido de Mati: las filas son compactas y cada una entra en una pantalla.
- ✅ Las 3 fotos de La experiencia tienen el mismo tamaño (4:5, alineadas arriba y abajo).
  - `sizes` pide la versión grande en pantallas 2x.
- ✅ La foto de los 2 chicos (dos-en-la-barra) pasa primera, en "Bienvenido".
- ✅ A gusto: moza-mesa, con el foco ajustado a la cara de la moza y la bandeja.
- ✅ Con ganas de volver: patio-gente.
  - Se descartó charla-patio: en 4:5 se cortan las dos personas.
  - Opciones vistas: `candidatas-experiencia.jpg`.

- ✅ Pedido de Mati: foto nueva de los dueños y su hijo (`familia-brindis`, INAUGURACION-37) en el capítulo II de la historia ("Somos una familia que llegó desde Suiza…").
  - De las 3 fotos nuevas, la 37 es la única con los tres de frente, sonriendo y con el cartel legible. En la 38 el hijo queda tapado por la copa y en la 39 hay dos personas más.
  - Los dueños con las flores siguen en el capítulo III.

### Etapa 4 · Formación

- ✅ Sección blanca entre la foto fija y Coctelería (decisión recomendada): título centrado con dos copas, bajada oficial y la tira de fotos de la capacitación.
- ✅ Coctelería ya no muestra "A preparar y servir" con sus chips; los de Café se quedan.
- ✅ Títulos centrados, y la última sección antes del footer es blanca.

### Etapa 5 · Carta

Se hizo después, cuando Mati pidió seguir con lo pendiente. Su "la carta quedará igual" se refería a no aplicarle las referencias de diseño.

- ✅ Cinta más lenta: 100 s por vuelta (antes 45 s).
  - Mismo padding en mobile y desktop, así que la velocidad en px/s es la misma.
  - Se sigue pausando con hover y foco, y queda quieta con `prefers-reduced-motion`.
- ✅ Sin la foto quieta (`botellero` + "El momento de brindar…") arriba de Cocktails.
- ✅ Banner de la carta: `botellero`. Revisado en 390, 768 y 1440.
- ✅ Fotos reales por categoría (`src/features/menu/real-photos.ts`, `carta-fotos-por-categoria.jpg`):

| Categoría | Foto | Tipo |
| --- | --- | --- |
| Cafetería | latte-taza (sesión 78) | real |
| Sandwiches | grilled cheese CC0 de rawpixel (ya en `docs/CREDITOS-IMAGENES.md`) | ilustrativa, con rótulo |
| Desayunos & Brunch | french-toast-frutas (sesión 127) | real |
| Pastelería | croissant (sesión 69, nueva en el catálogo) | real |
| Almuerzos | plato-mediodia (sesión 168) | real |
| Tapeo & para compartir | croquetas (sesión 204) | real |
| Postres | macarons (inauguración 234) | real |
| Cocktails | brindis-foto (inauguración 43): la mano con el trago naranja en el patio | real |

- En la sesión profesional no hay ninguna foto de sandwiches. Para Sandwiches queda la CC0 que ya estaba, con su crédito y el rótulo "Imagen ilustrativa".
- Las fotos reales se eligen en el código, sin tocar la base remota. Si una sección vuelve a necesitar la foto que se carga desde el panel, se saca de `REAL_CATEGORY_PHOTOS`.

### Etapa 6 · Ubicación

- ✅ Banner con `fachada-frente`: el cartel se lee entero en 390, 768, 1280 y 1440 (`ubicacion-banner-390-768-1280-1440.jpg`).
  - Con `cartel-toldos` no había recorte que funcionara: en 390 el cartel quedaba cortado y en 1280/1440 el título lo pisaba.
- ✅ Mapa siempre visible: iframe directo con `loading="lazy"` y `title`, sin portada ni clic.

### Etapa 7 · Navbar, footer y botón "subir"

- ✅ Sin el ícono del panel en el header; el menú mobile no lo tenía.
  - `/admin` y el login siguen funcionando, con `noindex`, fuera del sitemap y con `Disallow` en robots.
- ✅ Footer: "Página realizada por Matias Diaz", con link al portfolio (`target="_blank"`, `rel="noopener noreferrer"`).
  - La franja deja aire para que los botones flotantes no la tapen.
- ✅ Botón "Volver arriba":
  - bordó vermut, borde caramelo y sombra cálida;
  - con hover o foco sube 3 px, la sombra crece, pasa a espresso y la flecha salta (220 ms);
  - sin desplazamiento con `prefers-reduced-motion` (`volver-arriba-hover.jpg`).

## Verificación

- ✅ `tests/e2e/layout-rules.spec.ts` verifica:
  - patrón crema/color, primera y última sección en crema;
  - el caso con y sin "Hoy";
  - `SectionTitle` centrado con dos íconos;
  - sin fondo fijo en Ubicación ni Novedades;
  - mapa sin clic, header sin `/admin` con `/admin` respondiendo, y crédito del footer.
- ✅ Resultados: `typecheck` y `lint` sin errores; `next build` OK.
- ✅ Tests: layout-rules + public-site, 80 pasan y 4 se saltean (son de solo mobile o solo desktop).
- ⚠️ No se corrieron los tests del panel (admin-*): escriben en la base local. Este prompt no tocó el panel.
