# Diagnóstico — Prompt 19 (imágenes de la carta, Días especiales y horarios)

Etapa 1 · 30/11/2026. Solo lectura: código y base **local**. Producción no se consultó (falta tu OK). Las
capturas de referencia están en `docs/capturas-prompt-19/`.

---

## Causas raíz (una frase cada una)

1. **Banner de sección:** la web usa un **catálogo fijo de fotos por sección** (`REAL_CATEGORY_PHOTOS`,
   Prompt 15) que tiene **prioridad sobre la base**. Lo que el panel guarda se guarda bien, pero en esas
   9 secciones nunca se muestra.
2. **Foto de producto:** la consulta pública **sí** trae `image_path`, pero la tarjeta pública de
   producto **no tiene lugar para una foto**: solo dibuja el ícono del plato.

El guardado, el nombre de archivo, la caché y Storage funcionan bien (ver hipótesis).

---

## 1.1 El camino de una imagen, del panel a la web

| Paso | Banner de sección / foto de producto | Plato del día (control, funciona) |
|---|---|---|
| 1. Cliente | Sube el archivo directo a Storage con URL firmada (`requestImageUpload` → `uploadToSignedUrl`) y después llama a la Server Action con **el path** (`saveSection` / `saveProduct`) | Igual (`saveSpecial`) |
| 2. Storage | `site-media/categories/<uuid>.<ext>` o `products/<uuid>.<ext>`. **Nombre nuevo en cada subida**, sin `upsert` (`media/actions.ts:52`) | `specials/<uuid>.<ext>`, igual |
| 3. Base | `categories.image_path` / `products.image_path` en la **misma acción**, confirmado con `.select()`. Si falla, borra el archivo nuevo; si sale bien, borra el anterior (`menu/actions.ts:141-194`, `274-317`) | `daily_specials.image_path`, igual |
| 4. Caché | `updateTag("menu")` + aviso en vivo `scope: "menu"` (Prompt 17) | `updateTag("specials")` + `scope: "specials"` |
| 5. Lectura pública | `getMenu`: `categories_with_moments` con `image_path` y `products` con `image_path` (`features/menu/queries.ts`) | `getPublishedSpecials` con `image_path` |
| 6. Render | **Banner:** `realCategoryImage(slug) ?? getCategoryImage(categoría)`: **gana la foto fija** (`carta/page.tsx:178`, `carta/[categoria]/page.tsx:113`). **Producto:** `ProductCard` no dibuja imagen, solo `BrandIcon` (`features/menu/components/product-list.tsx:32-58`) | Dibuja `image_path` de la base |
| 7. HTML | `src` de la foto fija del catálogo (`/images/fotos/…`), sea lo que sea que se cargó | URL de Storage de la base |
| 8. Panel | Muestra lo **guardado** en la base (por eso en tu captura 1 se ve el banner nuevo) | Igual |

**Dónde se separan los caminos:** en el **paso 6**. Hasta el paso 5 todo es igual que el plato del día.

**Evidencia extra:** el test e2e "crear la sección «Tragos suizos» con banner y verla en la carta pública"
pasa porque esa sección **no está** en el catálogo fijo.

**Pendiente:** reproducir con Playwright los casos A–D, comparando el `src` del HTML. Lo hago como
verificación de la Etapa 2, con la causa ya corregida (hoy el resultado es el previsto por el código: la
web no cambia).

## 1.2 Hipótesis

| # | Hipótesis | Estado | Evidencia |
|---|---|---|---|
| 1 | La web lee el banner de un catálogo fijo y no de la base | **SE DA** | `REAL_CATEGORY_PHOTOS` en `src/features/menu/real-photos.ts`; usado con `??` antes de la base en `carta/page.tsx:178` y `carta/[categoria]/page.tsx:113` |
| 2 | La consulta pública no selecciona la imagen | No se da | `getMenu` selecciona `image_path` en las dos tablas |
| 3 | El panel no guarda el path en la fila | No se da | `menu/actions.ts`: `image_path` en el update/insert, confirmado con `.select()` |
| 4 | Se reutiliza el mismo nombre (caché vieja) | No se da | `randomUUID()` en cada subida, sin `upsert` |
| 5 | La acción de imagen no invalida la carta | No se da | Es la misma acción que el texto: `updateTag("menu")` + aviso |
| 6 | Otra política o bucket que el plato del día | No se da | Mismo bucket `site-media`, carpetas `categories/` y `products/` permitidas, lectura pública |
| 7 | `next.config` no cubre la imagen | No se da | Las miniaturas del panel cargan con `next/image` desde el mismo host |
| 8 | `/en` lee otra columna | No se da | Mismo código y misma consulta para los dos idiomas |
| 9 | Otra | **SE DA (producto)** | La tarjeta pública de producto no tiene lugar para foto (causa 2) |

## 1.3 Productos ocultos y sin stock

- **Oculto:** no aparece en la web. La consulta filtra `is_available` (Prompt 17, H4) y la RLS también.
  En producción, el 30/11, un visitante por la API pública vio **0 productos ocultos** (de 26).
  Solo las páginas de la carta listan productos.
- **Sin stock hoy:** la tarjeta compara la fecha **en el navegador** con la de Argentina (`StockCard`) y
  muestra "Sin stock hoy" atenuado. Al día siguiente vuelve sola, aunque la página esté guardada.
- **Resultado:** se cumple, no hay filtraciones.

## 1.4 Días especiales y franjas

**Dónde vive "Día especial"**

| Capa | Archivos |
|---|---|
| Panel | `src/features/admin/hours/components/special-days.tsx`, `admin/hours/actions.ts` (`saveException`, `deleteException`, `purgePastExceptions`), `admin/hours/schemas.ts`, `admin/hours/queries.ts`, `app/admin/(protected)/horarios/page.tsx` |
| Web pública | `features/hours/queries.ts` (`getOpeningExceptions`), `features/hours/format.ts`, `opening-hours.tsx` (Ubicación: "días especiales" + "hoy"), `today-hours.tsx` (footer), `home-location.tsx`, `(public)/layout.tsx`, `(public)/page.tsx`, `contacto/page.tsx` |
| Base | Tabla `opening_exceptions`, `private.today_ar()`, `public.purge_past_opening_exceptions()`, sus políticas (incluida la unificada del Prompt 17) — migraciones `20261119130000`, `20261119130200`, `20261130130000` |
| Tests | pgTAP `05_opening_hours.test.sql`; Playwright `admin-hours.spec.ts` (días especiales) y `zz-manual-capturas.spec.ts` |
| Caché | Tag `hours` en `src/lib/cache/tags.ts` (lo comparte con el horario semanal) |

**Datos**

| | Local | Producción |
|---|---|---|
| Días especiales en total | 0 | Pendiente de tu OK |
| De hoy en adelante | 0 | Pendiente de tu OK |
| Días con más de una franja | Ninguno | Pendiente de tu OK |

**Horario semanal:** `site_settings.opening_hours` (`jsonb`), un arreglo de 7 días con
`{ day, ranges: [{ open, close }] }`. El CHECK `private.is_valid_opening_hours` admite **hasta 2 franjas**
por día; Zod igual (`features/hours/schemas.ts`, `admin/hours/schemas.ts`). "Agregar otro horario" está
en `admin/hours/components/range-fields.tsx:141`.

## 1.5 Banners: qué muestra la web y qué tiene la base

| Sección | Web hoy (lo que querés, captura 3) | Base local (lo que ve el panel) | En la captura 3 |
|---|---|---|---|
| Cafetería | Foto fija `latte-taza` | `categories/cafeteria.webp` (ilustrativa) | ✓ |
| Sandwiches | **Base**: `categories/sandwiches.webp` (no tiene foto fija) | La misma | ✓ (ya coincide) |
| Desayunos & Brunch | Foto fija `french-toast-frutas` | `categories/desayunos-y-brunch.webp` | ✓ |
| Pastelería | Foto fija `croissant` | `categories/pasteleria.webp` (ilustrativa) | ✓ |
| Almuerzos | Foto fija `plato-mediodia` | `categories/almuerzos.webp` | **No está** (en local está oculta) |
| Tapeo & para compartir | Foto fija `croquetas` | `categories/tapas-y-para-compartir.webp` (ilustrativa) | ✓ |
| Postres | Foto fija `macarons` | `categories/postres.webp` (ilustrativa) | ✓ |
| Cocktails | Foto fija `brindis-foto` | `categories/cocteleria.webp` (ilustrativa) | ✓ |
| Bebidas | Foto fija `vasos-fila` | Local: sin banner. **Producción: el que subiste** (captura 1) | ✓ |
| Destilados | Foto fija `patio-botellas` | Sin banner | **No está** |

Las fotos de la columna "Web hoy" coinciden con la captura 3 en las 8 secciones que aparecen.
**Almuerzos** y **Destilados** no aparecen en la captura: quedan como están (decisión 3), y te las marco.

---

## Plan (sin código)

**Etapa 2 · Imágenes**
| Cambio | Archivos | Riesgo |
|---|---|---|
| La base manda: sacar `realCategoryImage(...) ??` de la carta. Sin banner en la base → el diseño actual sin foto (textura) | `carta/page.tsx`, `carta/[categoria]/page.tsx`; `real-photos.ts` queda sin uso en la carta (se borra el archivo si no lo usa nadie más) | Bajo. **Antes** hay que cargar en la base las fotos de la Etapa 3, o la web mostraría por un rato los banners viejos de la base. Por eso propongo **hacer la Etapa 3 antes de publicar la 2** |
| Foto de producto en la tarjeta (decisión 2.4: arriba, 4:3, `next/image` lazy; sin foto, igual que hoy) | `features/menu/components/product-list.tsx`, `MenuProduct` (ya trae `image_path`) | Bajo |
| Verificación A–D, reemplazo doble, quitar, eliminar, `/en`, en vivo y plato del día (regresión) | Playwright nuevo `admin-carta-images.spec.ts` | — |

El guardado (nombre único, compensación, `.select()`, `updateTag`, aviso) **ya cumple** 2.2 y 2.3: no
hace falta tocarlo.

**Etapa 3 · Banners en la base**
- Script idempotente `scripts/seed-category-banners.mjs`: sube la foto del catálogo de cada sección a
  `categories/<uuid>.webp` y actualiza `image_path` (e `image_is_illustrative = false`). Si ya está, no
  hace nada.
- **No borra** los banners anteriores: te los listo y se borran aparte, con tu OK.
- Almuerzos, Destilados y las subsecciones se listan y quedan como están.
- En producción lo corrés vos (o yo con tu OK). Usa la clave secreta de Supabase, así que corre en tu
  terminal, como los demás scripts de carga.

**Etapa 4 · Horarios**
- **Panel:** sale `special-days.tsx` y las acciones, el Zod y los textos de días especiales. "Agregar
  otro horario" sale de `range-fields.tsx`.
- **Web:** `getOpeningExceptions` y todo lo que lo usa salen de Ubicación, del footer, del inicio y del
  layout. "Hoy" queda solo con el horario semanal.
- **Validación:** Zod acepta una franja por día abierto. El CHECK de la base se ajusta con una migración
  nueva **después** de confirmar que en producción nadie tiene dos franjas.
- **Base:** `opening_exceptions` queda sin uso. Dejo **propuesta**, sin aplicar, una migración para
  borrarla junto con sus políticas, sus funciones y sus tests.
- **Tests:** los de días especiales se sacan, y se suma uno que confirma que con filas en la tabla no se
  ve nada.

## Lo que necesito para seguir
1. **OK para consultar producción en solo lectura:** días especiales, franjas, `image_path` de cada
   sección y productos con foto.
2. **Orden:** hacer la Etapa 3 (banners en la base) **antes** de publicar la Etapa 2, para que la web no
   cambie de foto en el medio.
