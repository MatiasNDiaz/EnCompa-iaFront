# Auditoría de Supabase y del panel — En Compañía

Prompt 17 · Etapa 1 (inventario y diagnóstico). Fecha: 30/11/2026.
Revisado en el código actual (`EnCompa-iaFront` y `EnCompa-iaBack`) y en la base **local**. No se tocó
producción ni se cambió código: solo lectura.

---

## Veredicto final

**El sistema está sano y listo para producción, con 1 corrección alta antes del lanzamiento.**

> **Actualización (Etapas 2 y 3, 30/11):** todos los hallazgos quedaron resueltos y verificados,
> salvo H5, que se mantiene a propósito (ver "Etapa 3 · Resultado").

- **Críticos: 0.** No hay agujeros de seguridad. La RLS está activa en las 12 tablas, todas las
  acciones del panel exigen admin, no hay secretos en el navegador y la base no tiene errores de lint.
- **Altos: 1.** La página de Ubicación calcula "hoy" en el servidor, y como es una página estática,
  después de las 00:00 sigue mostrando el día anterior (detalle en H1).
- **Medios: 3. Bajos: 5.** Son mejoras de robustez y orden, no fallas visibles.
- **Lo que hoy no existe:** la actualización **en vivo** de una página ya abierta. Quien entra o
  navega después de un cambio ya ve el dato nuevo en la primera carga, pero quien tiene la página
  abierta no lo ve hasta recargar. Implementarlo es la decisión pendiente del prompt (sección 7).

---

## 1. Entorno

| Tema | Estado |
|---|---|
| Next.js | 16.4.6 (App Router). `cacheComponents` / `use cache`: **no activados** |
| Supabase | `@supabase/ssr` 0.12.7, `@supabase/supabase-js` 2.119.0, CLI 3.1.0 (hay 3.4.0) |
| Páginas públicas | Estáticas (SSG), en es y en |
| `vercel.json` / crons | **No existen.** No hay Route Handlers ni tareas programadas |
| Plan de Vercel | La API no lo informa. Por el equipo personal ("matiasndiaz's projects") es **Hobby**. Hoy no importa porque no hay crons; si se agrega uno, puede correr **1 vez por día** |
| Traducción automática | **No existe.** En el Prompt 16 se decidió que lo que carga el panel queda en español en /en (sin `*_en`, sin IA, sin cron). Por eso la advertencia del cron cada 10 minutos **no aplica** |

---

## 2. Escrituras (todo lo que hace el admin)

Todas las acciones están en `src/features/admin/*/actions.ts`. **Todas** llaman a `requireAdmin()`,
validan con Zod en el servidor y miran el `error` de Supabase. Después de guardar, todas invalidan su tag
con `updateTag()` y refrescan el panel con `refresh()`.

| Acción | Tablas y Storage | Confirma la fila | Invalida |
|---|---|---|---|
| Sección: crear / editar (con banner) | `categories`, `categories/` | ✓ `.select().single()` | `menu` |
| Sección: ocultar | `categories` | ✓ | `menu` |
| Sección: ordenar | RPC `reorder_categories` | — (RPC) | `menu` |
| Sección: eliminar (bloqueada si tiene hijos o productos) | `categories` + borra banner | ✗ | `menu` |
| Producto: crear / editar (con foto) | `products`, `products/` | ✓ | `menu` |
| Producto: precio rápido · mover · ocultar · sin stock hoy | `products` (solo la columna que cambia) | ✓ | `menu` |
| Producto: eliminar | `products` + borra foto | ✓ (devuelve `image_path`) | `menu` |
| Plato del día: guardar · publicar/quitar · vaciar | `daily_specials`, `specials/` | ✓ | `specials` |
| Horario semanal | `site_settings.opening_hours` | ✓ | `settings` + `hours` |
| Día especial: crear / editar | `opening_exceptions` | ✓ | `settings` + `hours` |
| Día especial: eliminar | `opening_exceptions` | ✗ | `settings` + `hours` |
| Días especiales pasados: borrar | RPC `purge_past_opening_exceptions` | — (RPC) | `settings` + `hours` |
| Novedad: crear / editar (imagen o video + portada) | `news_posts`, `news/` | ✓ | `news` |
| Novedad: publicar / ocultar | `news_posts` | ✓ | `news` |
| Novedad: eliminar | `news_posts` + borra media y portada | ✗ | `news` |
| Subir foto / video | URL firmada a `site-media` (carpeta permitida) | — | — |
| Descartar subidas | borra en `site-media` | — | — |
| Cambiar contraseña · cerrar sesión | Auth | — | — |

- **Doble envío:** los formularios deshabilitan el botón mientras guardan (`isSubmitting` / `saving`).
- **Pisarse:** precio, mover, stock y visibilidad actualizan **solo su columna**, así que dos acciones
  seguidas no se pisan.

---

## 3. Lecturas públicas

Todas en `src/features/*/queries.ts` y todas con **`createPublicClient`**: sin cookies, rol `anon`,
fetch con `force-cache` y un tag por tema, deduplicadas en el render con `cache()` de React. **Ninguna
página pública lee cookies**, por eso pueden ser estáticas.

| Función | Tabla | Columnas | Tag | Dónde se usa |
|---|---|---|---|---|
| `getMenu` | `categories_with_moments` + `products` | explícitas | `menu` | `/carta`, `/carta/[sección]`, sitemap |
| `getPublishedSpecials` | `daily_specials` | explícitas | `specials` | inicio, `/carta` |
| `getOpeningExceptions` | `opening_exceptions` | explícitas, `limit 120` | `hours` | **layout (footer de todas las páginas)**, inicio, Ubicación |
| `getPublishedNews` | `news_posts` | explícitas, `limit 60` | `news` | **layout (navbar)**, inicio, `/novedades`, sitemap |
| `getSiteSettings` | `site_settings` | `*` | `settings` | layout (footer), inicio, Ubicación |
| `getSiteContent` | `site_content` | `*` | `institutional` | inicio, Nosotros, Formación |
| `getTrainings` | `trainings` + `training_images` | `*` (join embebido) | `trainings` | inicio, Formación |
| `getGalleryItems` | `gallery_items` | `*` | `gallery` | Galería |
| `getTour` | `tour_images` | `*` | `tour` | (Recorrido ya no existe; queda el componente sin uso `HomeSpace`) |

Los filtros de "publicado / visible / disponible / desde hoy" los aplica **solo la RLS**. Las queries no
los repiten (H4).

---

## 4. Base de datos

- **RLS activa en las 12 tablas** de `public`. Cada tabla tiene lectura pública de lo publicado, y el
  admin lee y escribe todo. Las políticas usan `(select private.is_admin())`, que se evalúa una sola vez
  por consulta.
- **Vista** `categories_with_moments` con `security_invoker = true`: respeta la RLS de quien consulta.
- **Funciones `SECURITY DEFINER`:** solo `private.is_admin` y `private.is_category_visible`, las dos
  con `search_path = ''`. `is_admin` no la puede ejecutar `anon`.
- **Claves foráneas sin índice:** ninguna.
- **Storage:** bucket `site-media`, público, con límite de 50 MB y solo jpeg, png, webp, avif, mp4 y
  webm. El admin sube solo a carpetas permitidas (`products`, `categories`, `specials`, `news`,
  `branding`, `gallery`, `tour`, `trainings`, `institutional`).
- **`supabase db lint`:** sin errores.
- **pgTAP:** 232 tests, **1 falla** por un test desactualizado (H3). No es un error de la base.

---

## 5. Matriz de invalidación (qué debería actualizarse y qué se actualiza hoy)

En Next 16 sin `cacheComponents`, invalidar un tag regenera **todas las páginas que leyeron ese dato**,
en es y en a la vez. La caché de datos es una sola para los dos idiomas, así que **no hace falta un tag
por idioma**.

| Acción del panel | Debería actualizar | Hoy | ¿Diferencia? |
|---|---|---|---|
| Carta (secciones, productos, precio, stock, mover, ocultar) | `/carta`, `/carta/[sección]`, sitemap | `menu` → esas páginas | ✓ Ninguna |
| Plato del día | inicio, `/carta` | `specials` → inicio y `/carta` | ✓ Ninguna |
| Horario semanal / días especiales | footer de todas, inicio, Ubicación | `settings` + `hours` → todas | ✓ Ninguna |
| Novedades | navbar de todas, inicio, `/novedades`, sitemap | `news` → todas | ✓ Ninguna |
| **Paso de la medianoche** (sin acción del admin) | "Hoy" en Ubicación; días especiales que ya pasaron | **Nada se regenera** | ✗ **H1** |
| Cualquier cambio, con la **página ya abierta** | Que se vea sin recargar | No existe | ✗ Decisión (sección 7) |

**Sobre la API:** según la documentación de Next 16.4 que viene instalada, `updateTag` (solo en Server
Actions) **vence el dato al instante**, y la siguiente visita espera el dato nuevo en vez de mostrar el
viejo. Es lo correcto y es lo que ya usa el panel. `revalidateTag(tag, "max")` sirve el dato viejo
mientras regenera, así que no conviene usarlo acá.

---

## 6. Hallazgos

### Lo bueno

- Seguridad en capas: `requireAdmin()` + Zod + RLS en todas las escrituras; sin claves secretas en el
  front (`.env.example` lo prohíbe y el bundle está limpio).
- Las lecturas públicas sin cookies permiten páginas estáticas y rápidas, y cada tag regenera solo lo que
  cambió.
- Las acciones confirman la fila con `.select()` en casi todos los updates, así que si la RLS la filtrara
  no dirían "guardado" sin guardar.
- Las fotos que se reemplazan o eliminan se borran de Storage, y un fallo del borrado no hace fallar el
  guardado (queda en el log).
- "Sin stock hoy" y el horario del footer calculan "hoy" **en el navegador**, con la fecha de Argentina.
- Si Supabase falla al regenerar una página, Next sigue mostrando la última versión buena. Es mejor que
  guardar una carta vacía (ver nota en H5).

### Lo malo (por severidad)

| # | Sev. | Dónde | Problema | Impacto | Solución propuesta |
|---|---|---|---|---|---|
| H1 | **Alta** | `src/app/[locale]/(public)/contacto/page.tsx:83` (`today={barToday()}`) | Ubicación calcula "hoy" en el servidor y la página es estática | Después de las 00:00 resalta el día anterior, marca "Hoy" en la excepción de ayer y sigue listando días especiales que ya pasaron, hasta que el admin cambie algo de horarios | Calcular "hoy" y filtrar las excepciones pasadas **en el navegador**, como ya hace el footer. Sin cambios visibles |
| H2 | Media | Toda la web | No hay actualización en vivo | Quien tiene la página abierta no ve el cambio hasta recargar o navegar | Realtime Broadcast (sección 7) |
| H3 | Media | `EnCompa-iaBack/supabase/tests/database/03_panel_carta.test.sql:48` | El test espera 8 secciones raíz con texto de banner y hay 9 desde la migración de la carta impresa | pgTAP en rojo: tapa fallas reales | Actualizar el test (no la migración) |
| H4 | Media | `src/features/*/queries.ts` | Los filtros de publicado / visible / disponible / fecha están solo en la RLS | Si una política se cambiara mal, la web mostraría borradores. Una sola capa | Repetir los filtros en cada query |
| H5 | Baja | `src/lib/supabase/query-error.ts` | Si Supabase falla, la página muestra la pantalla de error, y el build falla si la base no responde | Bajo: en producción Next sigue sirviendo la última versión buena | **Se mantiene a propósito:** devolver vacío haría que Next guardara una carta vacía. Lo documento |
| H6 | Baja | gallery, settings, site_content, trainings, tour | `select("*")` en lecturas públicas | Trae columnas de más | Columnas explícitas |
| H7 | Baja | `deleteNews`, `deleteException`, `deleteSection` | Delete sin `.select()` | Si la RLS filtrara la fila, diría "eliminado" sin borrar (muy improbable con un solo admin) | Agregar `.select("id")` |
| H8 | Baja | Políticas SELECT (pública + admin) | Dos políticas permisivas de lectura para `authenticated` | Aviso de rendimiento del advisor, irrelevante con 1 admin | Unificar en una política por tabla |
| H9 | Baja | Storage | No hay chequeo de archivos huérfanos ni de filas rotas | Posibles archivos sueltos si un borrado falló | Script de detección; **te muestro el resultado antes de borrar nada** |

---

## Etapa 2 · Resultado (30/11)

| # | Estado | Qué se hizo |
|---|---|---|
| H1 | ✅ Resuelto | `OpeningHoursBlock` pasó a calcular "hoy" en el navegador con `useBarToday()` (`src/hooks/use-bar-today.ts`), que vuelve a mirar la fecha cada minuto. El footer usa el mismo hook. El HTML inicial usa el día del servidor y al hidratar se corrige, sin desajustes |
| H2 | ✅ Resuelto | Actualización en vivo con Realtime Broadcast, tal como se describe abajo (sección 7) |

**Archivos**
- **Back:** migración `20261130120000_site_updates_realtime.sql`, test `07_site_updates.test.sql` (12 tests) y `config.toml` con `[realtime] enabled = true`. Estaba apagado en local desde el primer commit; en la nube viene prendido.
- **Front:**
  - `src/lib/live/scopes.ts`, `src/lib/live/notify.ts` y `src/components/public/live-updates.tsx`.
  - Las 4 `actions.ts` del panel ahora avisan después de `updateTag`.
  - `next.config.ts`: la CSP suma el WebSocket de Supabase (`wss://<proyecto>.supabase.co`). Sin eso el navegador bloqueaba la conexión.
  - Tipos regenerados.

**Verificado**
- **pgTAP:** `07_site_updates` 12/12. Solo el admin avisa, el scope se valida, anon puede escuchar `site-updates` y ningún otro canal, y anon no puede mandar avisos falsos.
- **Prueba con aviso desde la base, en `/carta`:**
  - Un aviso de la carta → 1 refresco.
  - 4 avisos seguidos → 1 solo refresco.
  - Un aviso de la carta estando en el inicio → no refresca.
  - El scroll se conserva.
  - Sin errores en consola.
- **E2E `admin-carta-live.spec.ts` (desktop y 390 px):**
  - El admin cambia un precio en el panel y la página abierta del visitante lo muestra en menos de 5 s, sin recargar y con el mismo scroll.
  - Una visita nueva lo ve en la primera carga en `/carta/cafeteria` y `/en/carta/cafeteria`.
- **Regresión:** typecheck y lint limpios. Tests de horarios 6/6. Web pública, idiomas y reglas de diseño: 149 pasaron, 7 se saltearon.

**Límites de Realtime** (documentación oficial, `supabase.com/docs/guides/realtime/limits`)

| Plan | Conexiones simultáneas | Mensajes por segundo | Uniones a canales por segundo |
|---|---|---|---|
| Free | 200 | 100 | 100 |
| Pro | 500 | 500 | 500 |

- Cada pestaña **visible** con la web abierta es 1 conexión. Las pestañas ocultas se desconectan.
- Si se superara el límite, Supabase rechaza la conexión nueva. Esa página no se actualiza sola, pero **funciona igual que antes**: el cambio se ve al navegar o recargar.

**Para producción (con tu OK)**
1. `npx supabase db push`: aplica esta migración, la de la Etapa 3 (H8) y la de la carta impresa.
2. En el dashboard de Supabase, confirmar que **Realtime** está habilitado (viene así por defecto).
3. Deploy del front.

No hay variables de entorno nuevas.

---

## Etapa 3 · Resultado (30/11)

| # | Estado | Qué se hizo |
|---|---|---|
| H3 | ✅ Resuelto | El test ahora espera **9** secciones con texto de banner (las 8 originales + Destilados). Bebidas va sin texto a propósito: la carta impresa no tiene |
| H4 | ✅ Resuelto | Cada consulta pública repite el filtro de la RLS: `is_published` (novedades, platos, galería, recorrido, formación), `is_active` (secciones), `is_available` (productos) y `date >= hoy` (días especiales) |
| H5 | ➖ Se mantiene | Si Supabase falla al regenerar una página, Next sigue mostrando la última versión buena. Devolver "vacío" haría que guardara una carta vacía para todos |
| H6 | ✅ Resuelto | Sin `select("*")`: galería, ajustes, contenido institucional, formación (con sus fotos) y recorrido piden columnas explícitas. Los tipos quedaron con `Omit<…, "created_at" \| "updated_at">` |
| H7 | ✅ Resuelto | Eliminar sección, novedad o día especial confirma la fila con `.select("id")`. Si no se borró, avisa y **no borra los archivos**: antes podía quedar una fila apuntando a un archivo borrado |
| H8 | ✅ Resuelto | Migración `20261130130000_rls_select_unificada.sql`: una sola política de lectura por rol en 9 tablas, con la misma visibilidad de antes. Test nuevo `08_rls_unificada` (6 tests) |
| H9 | ✅ Revisado | `EnCompa-iaBack/scripts/storage-audit.sql`, de solo lectura. **Local: 13 archivos, 0 huérfanos, 0 filas rotas.** Probado simulando los dos casos en una transacción descartada. **No se borró nada** |

**Verificado**
- **pgTAP:** 250/250 (8 archivos).
- **`supabase db lint`:** sin errores.
- **Typecheck y lint:** limpios.
- **E2E completo** contra el build de producción: **238 pasaron, 10 se saltearon** (los mismos de siempre).

**Storage en producción:** el chequeo se corre de solo lectura:

```
cd EnCompa-iaBack
npx supabase db query --remote --read-only -f scripts/storage-audit.sql
```

---

## Deploy · Verificación en producción (30/11)

Todo con consultas de **solo lectura** (`db query --remote --read-only`).

| Control | Resultado |
|---|---|
| Storage | 8 archivos (680 kB, banners de secciones): **0 huérfanos, 0 filas rotas**. No se borró nada |
| Realtime antes del push | Existen `realtime.send` y `realtime.messages` con RLS |
| `db push` (lo corrió Mati) | Aplicadas `20261127210000_carta_impresa`, `20261130120000_site_updates_realtime` y `20261130130000_rls_select_unificada` |
| `notify_site_update` | SECURITY DEFINER, `search_path` vacío, `anon` sin permiso de ejecución y `authenticated` con permiso (adentro exige admin) |
| Política de `realtime.messages` | Recibir solo en `site-updates` (anon y authenticated); sin política para enviar |
| Reglas de lectura | Máximo 1 por rol en cada tabla (23 combinaciones tabla-rol) |
| RLS | Activa en 12 de 12 tablas |
| Carta impresa | 10 secciones raíz, 36 en total, 172 productos |

---

## 7. Actualización en vivo (Realtime Broadcast): cómo funciona

**Aprobada e implementada**, con un ajuste a lo que dice el prompt. El prompt manda el aviso desde el servidor
con la API REST, y eso necesita la **clave secreta**, que este proyecto no usa en el front (lo pediste y
lo dice `.env.example`). La propuesta sin clave secreta:

1. Una función en la base, `public.notify_site_update(scope)`, que **solo el admin** puede ejecutar y
   que manda el mensaje con `realtime.send()` al canal privado `site-updates`.
2. Cada Server Action la llama con la sesión del admin **después** de `updateTag`. Si falla, queda en el
   log y el guardado sigue bien.
3. Políticas en `realtime.messages`: `anon` solo **recibe** en `site-updates` y nadie de afuera puede
   mandar.
4. `<LiveUpdates />` en el layout público, con una sola suscripción. Hace `router.refresh()` con espera
   de ~800 ms y como máximo una vez cada 3 s, se desconecta con la pestaña oculta y refresca al volver.
5. El límite de conexiones simultáneas está anotado en la sección "Etapa 2 · Resultado".

No suma variables de entorno ni dependencias, porque `supabase-js` ya está instalado. Necesita **1
migración nueva**.

---

## 8. Pendientes de deploy fuera del código

Último estado conocido; conviene confirmarlo en los paneles.

- Migración de la **carta impresa** (`20261127210000`): pendiente de aplicar en producción (la corrés vos
  con `npx supabase db push`).
- **Supabase Auth:** Site URL y Redirect URLs con el dominio real (o el de vercel.app).
- **Vercel:** límite de intentos en `/admin/login` (firewall).
- **Contenido del dueño:** precios, horarios reales y momentos de algunas secciones.

---

## 9. Plan de las etapas siguientes

1. **Etapa 2:** corregir H1 y, si das el OK, Realtime (sección 7) con su migración y pgTAP.
2. **Etapa 3:** corregir H3, y con tu OK H4, H6, H7 y H8. Correr el script de Storage (H9) y mostrarte el
   resultado sin borrar.
3. **Etapa 4:** pgTAP en verde, Playwright de cada acción del panel (visita nueva y en vivo con dos
   navegadores, en 390 px y desktop), build, Lighthouse, documentación y reporte.

Todo en local, con commit por etapa y sin push. Nada remoto sin tu OK.
