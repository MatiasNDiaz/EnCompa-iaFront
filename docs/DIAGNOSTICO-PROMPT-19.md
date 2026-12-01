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

---

## Producción (solo lectura, 01/12)

| | Resultado |
|---|---|
| Días especiales | **0** (ninguno de hoy en adelante) |
| Días con más de una franja | **Ninguno** |
| Banners en la base | Los 8 originales (19/11). **Bebidas y Destilados sin banner** |
| Productos con foto propia | **0 de 172** |
| Storage `site-media` | Solo los 8 banners originales del 19/11 |
| Filas `bebidas` y `britvic-ginger-ale` | Sin descripción y sin imagen; editadas el 30/11 entre las 22:51 y las 22:59 |

**Lectura:** la captura 1 muestra un banner en el panel, y el panel **solo** muestra lo que está en la
base (sin foto: textura). O sea, la subida funcionó. Después, al limpiar los datos de prueba ("lllll",
"xdxd", "Quitar imagen"), la acción borró la fila y el archivo, como corresponde. **No hay evidencia de
que una imagen se pierda al guardar**, y el test de punta a punta de la Etapa 2 lo confirma.

---

## Etapa 3 · Banners en la base (hecha primero, en local)

- **Script:** `scripts/seed-category-banners.mjs`. Idempotente (compara el md5 del contenido), nombre
  único `categories/<uuid>.webp`, no borra los anteriores.
- **Local:** actualizó 7 secciones (Cafetería, Desayunos & Brunch, Pastelería, Tapeo & para compartir,
  Postres, Cocktails y Bebidas). Al correrlo por segunda vez, 0 cambios.
- **Banners anteriores sin uso, no borrados** (se borran aparte, con tu OK): `categories/cafeteria.webp`,
  `desayunos-y-brunch.webp`, `pasteleria.webp`, `tapas-y-para-compartir.webp`, `postres.webp` y
  `cocteleria.webp`. En producción, el de Tapeo se llama `tapeo-y-para-compartir.webp`.
- **No se tocan:** Sandwiches (ya estaba en la base), Almuerzos y Destilados (tu decisión), y las
  subsecciones (no tienen banner).

**Producción (lo corrés vos, en PowerShell, desde `EnCompa-iaFront`):**
```
$env:SUPABASE_URL = "https://spvhjzmoxvsgxbushowo.supabase.co"
$env:SUPABASE_SECRET_KEY = "<tu clave secreta>"
node scripts/seed-category-banners.mjs
Remove-Item Env:SUPABASE_SECRET_KEY
```
Te pide escribir el host para confirmar. **Hay que correrlo ANTES del deploy de la Etapa 2.**

## Etapa 2 · La web lee la base (hecha en local)

| Cambio | Archivo |
|---|---|
| El banner sale de la base; sin banner, textura de marca. Se sacó el catálogo fijo | `carta/page.tsx`, `carta/[categoria]/page.tsx`; se borró `features/menu/real-photos.ts` (ya nadie lo usaba) |
| Foto del producto arriba de la tarjeta (4:3, `next/image` lazy) si tiene una; si no, la tarjeta queda igual | `features/menu/components/product-list.tsx` |
| El guardado no se tocó: ya cumplía 2.2 y 2.3 | — |

**Verificación**
- **E2E nuevo `admin-carta-images.spec.ts` (desktop y 390 px): 4 de 4.**
  - A: sección sin banner → subir. B: cambiar el banner con la web abierta: se ve en menos de 5 s sin
    recargar. Después, cambiarlo otra vez seguido y "Quitar".
  - C: producto sin foto → subir. D: reemplazar la foto.
  - En cada caso: visita nueva en `/carta/<sección>` y `/en/carta/<sección>`, comparando el `src`; un
    solo archivo en Storage (el anterior se borra).
- **Regresión:** web pública (carta, momentos, idiomas, reglas de diseño): 172 pasaron; panel de la
  carta: 14 pasaron.
- **Test actualizado:** "fotos reales por sección" ahora verifica que ningún banner sale del catálogo
  fijo y que las fotos salen de Storage.
- **Capturas:** los banners de `/carta` coinciden con `3_banners_deseados.png`.

**Aviso — Almuerzos y Destilados:** ahora que manda la base, **cambian en la web**, aunque en la base
quedan como están:
- **Destilados** no tiene banner en la base: pasa de la foto fija (botellas en el patio) a la textura con
  "Foto pendiente".
- **Almuerzos** pasa de la foto fija `plato-mediodia` a su banner de la base (`categories/almuerzos.webp`).

**Resuelto (pedido de Mati):** el script ahora también carga Almuerzos (`plato-mediodia`) y Destilados
(`patio-botellas`), así la web queda igual que antes. Probado en local; corrido dos veces, la segunda no
cambia nada.

## Etapa 4 · Sin «Día especial» y un horario por día (hecha en local)

| Cambio | Archivo |
|---|---|
| Se sacó la sección «Días especiales» del panel y sus acciones (guardar, borrar, limpiar los viejos) | `admin/(protected)/horarios/page.tsx`, `features/admin/hours/*`; se borró `special-days.tsx` |
| La web ya no lee días especiales (Ubicación, footer, inicio, contacto) | `features/hours/*`, `site-footer.tsx`, `home-location.tsx`, layouts; se borró `features/hours/queries.ts` |
| Un solo horario por día: sin «Agregar otro horario» ni el tachito. Se mantienen Abierto/Cerrado, «Cierra al día siguiente» y «Copiar a todos los días» | `range-fields.tsx`, `constants.ts` (`MAX_RANGES = 1`) |
| Textos: descripción de Horarios, manual (sección 8 → "Un día distinto": usar Novedades), traducciones | `MANUAL-PANEL.md`, `messages/*.json`, `TRADUCCIONES.md` |
| Base: regla `site_settings_one_range_per_day` (a lo sumo una franja por día) | Back: `migrations/20261201120000_una_franja_por_dia.sql` |

**Días especiales en la base:** con el OK de Mati (01/12) la propuesta pasó a migración:
`20261201130000_eliminar_dias_especiales.sql` borra `opening_exceptions` (0 filas en local y en
producción) y `purge_past_opening_exceptions()`. En producción va **después** de publicar la web.

**Verificación**
- E2E `admin-hours.spec.ts` (desktop y 390 px): sin «Día especial» ni «Agregar otro horario»; miércoles
  10:00–02:00 con «Cierra al día siguiente», copiar a todos, lunes cerrado → se ve en `/contacto`,
  `/en/contacto` y el footer; con una fila vieja de día especial para hoy, la web muestra el horario
  semanal igual.
- Suite completa: 204 + 2 (corregido el conteo de imágenes del manual) pasaron; proyectos que escriben: 38.
- pgTAP: 233 pasaron (`05_opening_hours` reescrito: una franja por día y permisos). `db lint` limpio.
- Capturas de Horarios en compu y celular: un horario por día, sin restos de días especiales.

## Producción (01/12)

| Paso | Quién | Estado |
|---|---|---|
| Banners en la base (`seed-category-banners.mjs`) | Mati | ✓ 9 secciones, incluidas Bebidas, Almuerzos y Destilados |
| Push de la web (Etapas 2–4) | Claude | ✓ deploy Ready, región `gru1`; `/carta` y `/carta/bebidas` sirven los banners desde Storage |
| `npx supabase db push` (un horario por día + borrar días especiales) | Mati | ✓ aplicó las 2 migraciones (después del deploy de la web) |
| Borrar los 7 banners viejos (`remove-unused-category-banners.mjs --borrar`) | Mati | ✓ listó los 7 esperados y los borró |
| Push de la Etapa 5 (front y back) | Claude | ✓ deploy Ready; las páginas responden 200 y `/carta` carga sus 10 fotos de sección (9 del script + Sandwiches) |

El script de borrado solo toca archivos de `categories/` con nombre fijo (no uuid) que ninguna sección ni
producto usa; Sandwiches conserva el suyo. En local encontró y borró exactamente 7.

## Etapa 5 · Cierre

**Accesibilidad (axe-core, WCAG 2.1 A y AA).** `tests/e2e/a11y-panel.spec.ts`, en compu y celular:
ingreso, las 7 pantallas del panel, una sección de la carta, el diálogo «Editar producto» y la
confirmación «Copiar a todos los días». Solo lee: no guarda nada.

- Encontró **un solo tipo de problema**, en todas las pantallas: el texto chico terracota
  (`#A66F4E`) sobre crema daba 3.3–4.0:1 (mínimo 4.5:1). Eran el rótulo arriba de cada título
  («HORARIOS», «PLATO DEL DÍA»…), los rótulos de mañana/mediodía/noche del plato del día, «Temas» en
  Ayuda y las etiquetas de momento de cada sección («Mañana», «Mediodía», «Tarde / Noche»).
- Corrección: token nuevo `terracotta-ink` (`#8A5739`, ≥ 4.7:1), solo para esos textos del panel.
  Los íconos y la web pública no cambian. Documentado en `docs/DESIGN.md` y en `CLAUDE.md` §8.1.
- Resultado: 20 de 20 sin problemas.
- No se probó un aviso emergente (toast): para que aparezca hay que guardar algo, y la prueba no
  escribe. Queda para una prueba que escriba (por ejemplo, dentro de `admin-hours.spec.ts`).

**Capturas «después»** (en `perf-results/`, no van al repo): `p19-panel-bebidas-*`,
`p19-carta-bebidas-*`, `p19-horarios-*` (compu y celular). El «antes» son las capturas que mandó
Mati (`3_banners_deseados.png` y las del panel con «Día especial»).

**Pruebas finales (01/12):** suite completa 264 pasaron, 0 fallaron (14 saltadas: capturas y medición, solo a pedido), incluidas las 20 de accesibilidad. pgTAP 233/233. `db lint` limpio. Seguridad de la API 55/56 (la que falla busca «Menú del día», que ya no existe en la base local; viene de antes).

## Para probar a mano (en el celular, ya publicado)

**Banners de la carta**
1. Entrá a la web, tocá «Nuestra carta»: cada sección tiene su foto, incluidas Bebidas, Almuerzos y
   Destilados.
2. En el panel: Carta → Bebidas → «Editar sección» → cambiá la foto y guardá. Abrí la carta en otra
   pestaña: en unos segundos aparece la foto nueva. Después volvé a poner la que estaba (o dejala).
3. Probá «Quitar» la foto de una sección: en la web queda la textura con «Foto pendiente». Volvé a
   subirla.

**Fotos de productos**
4. Carta → cualquier sección → los tres puntitos de un producto → Editar → subí una foto → Guardar.
   En la web, esa tarjeta ahora tiene la foto arriba. Las que no tienen foto se ven como siempre.
5. Cambiá esa foto por otra y después quitala: la tarjeta vuelve a verse sin foto.

**Horarios**
6. Horarios: cada día tiene un solo horario (Abre / Cierra). Ya no están «Día especial» ni
   «Agregar otro horario».
7. Si un día cierra después de medianoche, marcá «Cierra al día siguiente».
8. «Copiar a todos los días» copia el horario de ese día a toda la semana (pregunta antes).
9. Guardá y fijate el horario de hoy en Ubicación y en el pie de la web.
10. Para un feriado o un evento: publicá una Novedad («Este lunes cerramos por feriado»).

**Si algo no anda:** sacá una captura y mandala con la hora aproximada.
