# Auditoría de rendimiento y feedback del panel — En Compañía

Prompt 18 · Etapa 1 (medición e inventario). Fecha: 30/11/2026. Solo se agregó el script de medición
(`tests/e2e/perf/admin-navigation.spec.ts`); el panel no se tocó.

---

## Resumen

**Por qué el panel se siente lento: dos causas, y las dos se pueden corregir.**

1. **Al tocar una sección no pasa nada hasta que llega la sección entera.** Ninguna ruta del panel tiene
   `loading.tsx`. En Next 16, una ruta dinámica sin `loading.tsx` **no se prefetchea**, y el clic no
   muestra ninguna señal hasta que el servidor termina. Medido: en todas las navegaciones, "primer cambio
   en pantalla" y "contenido listo" son **el mismo número**.
2. **Cada consulta cruza el continente.** Las funciones de Vercel corren en **Washington (`iad1`)** y la
   base de Supabase está en **São Paulo (`sa-east-1`)**. Cada navegación del panel hace **2 viajes en
   serie** a la base (el rol del usuario y los datos de la sección), más el salto del navegador a
   Washington.

| | Hoy (estimado en producción) | Con las correcciones (estimado) |
|---|---|---|
| Primer cambio en pantalla al tocar la sidebar | = contenido listo (~0,7 s en desktop) | **< 100 ms** (skeleton) |
| Contenido listo, desktop | **~650–750 ms** | **~250–300 ms** |

---

## 1. Condiciones de medición

| | |
|---|---|
| Build | `next build && next start` (producción, puerto 3100). **No** `next dev` |
| Base | Supabase **local** (Docker): latencia casi cero. **Los números locales no incluyen el viaje entre regiones**, que se mide aparte (sección 3) |
| Navegador | Chromium (Playwright), clics reales en la navegación del panel, admin de prueba |
| Desktop | 1440 × 900 |
| Mobile | 390 × 844 (DPR 3) · **Fast 4G** (9 Mbps / 1,5 Mbps / 60 ms) · **CPU 4× más lenta** |
| Repeticiones | 5 por par. La 1.ª es la "primera navegación"; mediana y p75 de las 4 siguientes |
| Script | `PERF=1 PLAYWRIGHT_BASE_URL=http://localhost:3100 npx playwright test tests/e2e/perf --project=desktop --no-deps --workers=1` |

---

## 2. Medición local (antes)

"Visual" es el primer cambio en pantalla (ítem activo, skeleton o URL). "Contenido" es cuando se ve el
título de la sección. "RSC" es el request del servidor para la navegación. Todo en milisegundos.

### Desktop

| Navegación | 1.ª visual | 1.ª contenido | Siguientes, visual (med / p75) | Siguientes, contenido (med / p75) | RSC (med) |
|---|---|---|---|---|---|
| Plato del día → Horarios | 111 | 111 | 38 / 43 | 38 / 43 | 25 |
| Horarios → Carta | 87 | 87 | 47 / 48 | 47 / 48 | 34 |
| Carta → Novedades | 69 | 69 | 39 / 40 | 39 / 40 | 27 |
| Novedades → Inicio | 54 | 54 | 35 / 37 | 35 / 37 | 32 |
| Inicio → Plato del día | 44 | 44 | 34 / 35 | 34 / 35 | 24 |

### Mobile 390 px · Fast 4G · CPU 4×

| Navegación | 1.ª visual | 1.ª contenido | Siguientes, visual (med / p75) | Siguientes, contenido (med / p75) | RSC (med) |
|---|---|---|---|---|---|
| Plato del día → Horarios | 1683 | 1683 | 314 / 349 | 314 / 349 | 102 |
| Horarios → Carta | 909 | 909 | 333 / 349 | 333 / 349 | 99 |
| Carta → Novedades | 543 | 543 | 187 / 214 | 187 / 214 | 106 |
| Novedades → Inicio | 256 | 256 | 155 / 165 | 155 / 165 | 100 |
| Inicio → Plato del día | 309 | 309 | 188 / 199 | 188 / 199 | 96 |

Esta es la línea de base "antes" (corrida completa; los resultados quedan en `perf-results/`, que git
ignora). Una corrida anterior dio cifras del mismo orden, pero la **1.ª navegación en mobile varía mucho**
(por ejemplo, Plato del día → Horarios: 1088 ms en una corrida y 1683 ms en otra) porque incluye bajar y
ejecutar el JS de la sección con la CPU lenta. Las siguientes navegaciones son estables (±60 ms).

**Lo que dicen estos números:**
- **Visual = contenido en el 100 % de los casos.** El admin toca y no ve nada (ni el ítem activo) hasta
  que llega todo. En mobile eso es hasta **1,7 s** sin señal la primera vez.
- En local el servidor responde en 20–40 ms (desktop). Lo que pesa en mobile es la red simulada y el
  JavaScript que hay que ejecutar con la CPU lenta.

### First Load JS por ruta (desktop, sin caché)

| Ruta | JS transferido | JS sin comprimir | Archivos JS | Imágenes |
|---|---|---|---|---|
| `/admin/dashboard` | 330 KB | 1031 KB | 22 | 3 · 346 KB |
| `/admin/carta` | **436 KB** | 1345 KB | 27 | 11 · 346 KB |
| `/admin/plato-del-dia` | 396 KB | 1231 KB | 25 | 6 · 346 KB |
| `/admin/horarios` | 377 KB | 1179 KB | 24 | 3 · 346 KB |
| `/admin/novedades` | **428 KB** | 1324 KB | 27 | 4 · 346 KB |
| `/admin/cuenta` | 380 KB | 1190 KB | 25 | 3 · 346 KB |
| `/admin/ayuda` | 330 KB | 1031 KB | 22 | 10 · 575 KB |

---

## 3. Región: Vercel en EE. UU., Supabase en Brasil

| Medición | Resultado |
|---|---|
| Región de Supabase (`supabase projects list`) | `sa-east-1` (São Paulo) |
| Región de las funciones de Vercel (deploy) | `iad1` (Washington DC) |
| Encabezado de una página dinámica en producción | `x-vercel-id: gru1::iad1` → entra por São Paulo y **se ejecuta en Washington** |
| Desde Argentina hasta el borde de Vercel / Supabase (RTT TCP) | 47 ms / 39 ms (los dos en São Paulo) |
| Tiempo hasta el primer byte, página **estática** (`/robots.txt`) | 190 ms |
| Tiempo hasta el primer byte, página **dinámica sin consultas** (`/admin/login`) | 356 ms → **+~165 ms** solo por ir a Washington y volver |
| Viaje Washington ↔ São Paulo por consulta | ~115–125 ms (valor típico entre esas dos regiones de AWS; **no medido**: se confirma en un Preview, ver abajo) |

**Por navegación del panel en producción:**
- salto a Washington: ~165 ms;
- rol del usuario (`profiles`): 1 viaje, ~120 ms;
- datos de la sección: otro viaje **en serie**, ~120 ms;
- render más red.

Total **≈ 650–750 ms en desktop**, sin ninguna señal visual mientras tanto. Con las funciones en **São
Paulo (`gru1`)**, los dos viajes a la base bajan a unos pocos milisegundos y el salto desaparece:
**≈ 250–300 ms**.

**Plan Hobby (documentación oficial de Vercel):** permite **una sola región** de funciones, y `gru1`
(São Paulo, `sa-east-1`) está disponible. Se cambia en *Settings → Functions → Function Regions* o con
`"regions": ["gru1"]` en `vercel.json`. Hace falta un deploy nuevo. Beneficia también a la web pública
cuando se regenera una página después de un cambio del panel.

**Medición en un Preview de Vercel (pendiente de tu OK):** con encabezados `Server-Timing` temporales,
para medir el viaje real a la base y el tiempo de cada consulta. No escribe datos.

---

## 4. Inventario del panel

| Ruta | `loading.tsx` | `error.tsx` | `<Suspense>` | Tipo | Consultas a Supabase |
|---|---|---|---|---|---|
| Layout `(protected)` | — | ✓ (del grupo) | — | Dinámico (cookies de sesión) | `getAdminStatus`: `getClaims()` + `profiles` (rol) |
| `/admin/dashboard` | ✗ | ✓ | ✗ | Dinámico | 5 conteos de `products` + `daily_specials`, en paralelo (`Promise.all`) |
| `/admin/carta` | ✗ | ✓ | ✗ | Dinámico | `categories_with_moments` + `products` (toda la carta), en paralelo |
| `/admin/carta/[id]` | ✗ | ✓ | ✗ | Dinámico | La misma `getAdminMenu` (metadata y página comparten `cache()`) |
| `/admin/plato-del-dia` | ✗ | ✓ | ✗ | Dinámico | `daily_specials` |
| `/admin/horarios` | ✗ | ✓ | ✗ | Dinámico | `site_settings` + `opening_exceptions`, en paralelo |
| `/admin/novedades` | ✗ | ✓ | ✗ | Dinámico | `news_posts` |
| `/admin/cuenta` | ✗ | ✓ | ✗ | Dinámico | Ninguna (usa `getAdminStatus`) |
| `/admin/ayuda` | ✗ | ✓ | ✗ | Dinámico (por el layout) | Ninguna |

**Verificación de sesión por navegación**

| Capa | Qué hace | ¿Sale a la red? |
|---|---|---|
| `proxy.ts` (cada request de `/admin`, también RSC y prefetch) | `getClaims()`: verifica la firma del token (ES256) y redirige sin sesión | **No**: claves asimétricas (`jwks.json` con ES256 en producción y en local), cacheadas de forma global (`GLOBAL_JWKS`) |
| Layout | `getAdminStatus()`: `getClaims()` + **consulta del rol** en `profiles` | **Sí: 1 viaje a la base** |
| Página | `requireAdmin()` → reutiliza `getAdminStatus()` (`cache()`) y **después** consulta los datos | **Sí: 1 viaje más, en serie** |
| Server Actions | `requireAdmin()` en cada una (verificación fuerte) | Se mantiene así |

El matcher del proxy deja afuera `_next`, `api`, `_vercel` y todo lo que tiene un punto (imágenes, robots),
así que no corre en archivos estáticos.

---

## 5. Causas revisadas (por impacto)

| # | Causa | ¿Se da? | Evidencia | Impacto |
|---|---|---|---|---|
| C1 | **Sin `loading.tsx` ni `<Suspense>`** | **Sí** | Ningún `loading.tsx` en `src/app/admin`. Doc de Next 16: "Dynamic Route: prefetching is skipped, or the route is partially prefetched if `loading.tsx` is present" | **Alto**: 0 feedback hasta 1,7 s (mobile); sin prefetch útil |
| C2 | **Regiones distintas** (Vercel `iad1`, Supabase `sa-east-1`) | **Sí** | `x-vercel-id: gru1::iad1`; `supabase projects list` → `sa-east-1` | **Alto**: ~400 ms por navegación en producción |
| C3 | **Rol y datos en serie** | **Sí** | La página espera `getAdminStatus()` y recién después consulta (`requireAdmin()` en cada `queries.ts` del panel) | **Medio** con `iad1` (~120 ms), **mínimo** con `gru1` (~3 ms) |
| C4 | **"Ver la web" prefetchea el inicio público** | **Sí** | Link a `/` con prefetch en `admin-shell.tsx:34` y `admin-nav.tsx:131`. Cada pantalla del panel baja `fachada-calle-1536.webp` (**180 KB**, el hero público) | **Medio**: 180 KB y un prefetch de más en cada visita, sobre todo en mobile |
| C5 | **Formularios y diálogos cargados de entrada** | **Sí** | Carta 436 KB y Novedades 428 KB de JS, contra 330 KB del Inicio. Los formularios (React Hook Form + Zod) y los diálogos se cargan aunque no se abran | **Medio** en mobile (CPU 4×) |
| C6 | **Miniaturas = archivo original** | **Sí** | La lista de la Carta pide `categories/*.webp` completos de Storage (en producción ~85 KB cada banner) | **Bajo–medio** |
| C7 | Links de la sidebar | **No** (está bien) | `<Link>` de Next en `admin-nav.tsx` y `admin-shell.tsx`; sin `router.push` ni `window.location` | — |
| C8 | Consultas duplicadas o `select("*")` en el panel | **No** | Las consultas del panel usan `cache()` y columnas explícitas; el dashboard ya usa `Promise.all` | — |
| C9 | `getClaims()` saliendo a la red | **No** | ES256 + caché global de claves | — |
| C10 | Realtime o refrescos en cadena en el panel | **No** | `<LiveUpdates />` está solo en el layout público. Las acciones hacen `updateTag` + aviso + `refresh()` una sola vez | — |
| C11 | Arranque en frío | No medido | Requiere sesión en producción. Se puede medir en el Preview junto con C2 | A confirmar |

---

## 6. Inventario de feedback (hoy)

Los avisos usan **Base UI Toast** (`src/components/ui/toaster.tsx`), ya instalado. **Sonner no está
instalado**; propongo seguir con Base UI y no sumar dependencias.

| Acción | Mientras guarda | Bien | Error | Doble envío | Confirmación |
|---|---|---|---|---|---|
| Producto: crear / editar (formulario) | Botón deshabilitado (`isSubmitting`), "Guardando…" | Toast | Toast + errores junto al campo (Zod) | Protegido | — |
| Precio rápido | Campo deshabilitado (`saving`) | Toast "Precio actualizado" | Toast | Protegido | — |
| Sin stock hoy · ocultar · mover (menú ⋯ del producto) | **Nada** | Toast | Toast "No se pudo completar" | **No protegido** (el servidor pone un valor fijo, así que no duplica, pero no hay señal) | — |
| Sección: guardar | "Guardando…" | Toast | Toast / campo | Protegido | — |
| Sección: mostrar/ocultar · reordenar | **Nada** | Toast / ninguno | Toast | **No protegido** | — |
| Sección / producto: eliminar | — | Toast | Toast (si tiene contenido, explica qué mover) | — | ✓ Diálogo de confirmación |
| Plato del día: publicar · quitar · vaciar | Tarjeta atenuada, botones deshabilitados (`useTransition`, `aria-busy`) | Toast | Toast | Protegido | Vaciar: ✓ |
| Plato del día: formulario | "Guardando…" / "Publicando…" | Toast | Toast + campo | Protegido | — |
| Horario semanal | "Guardando…" | Toast "Horario guardado" | Toast "Revisá los horarios" + campos en rojo | Protegido | — |
| Día especial: crear · editar · eliminar · borrar pasados | Botones deshabilitados (`useTransition`) | Toast | Toast | Protegido | Eliminar: ✓ |
| Novedad: formulario · publicar · ocultar · eliminar | "Guardando…" / tarjeta atenuada | Toast | Toast + campo | Protegido | Eliminar: ✓ |
| Subir foto / video | Vista previa; **sin progreso de subida** | — | Mensaje en el campo | — | — |
| Cambiar contraseña | "Guardando…" | Toast | Campo | Protegido | — |
| Sesión vencida (cualquier acción) | — | — | Toast "Tu sesión terminó. Volvé a ingresar." **sin llevar al login** | — | — |
| Cambios sin guardar | Aviso al cerrar la pestaña **y** al tocar la sidebar (`useUnsavedChanges`) | — | — | — | ✓ |

---

## 7. Cambios propuestos (Etapa 2 y 3)

| # | Cambio | Sev. | Impacto estimado | Riesgo |
|---|---|---|---|---|
| P1 | **Funciones en `gru1` (São Paulo)** — decisión 2.3, cambio remoto | **Alta** | **−400 a −450 ms** por navegación en producción | Bajo. Lo aplicás vos en Vercel, o yo agrego `"regions": ["gru1"]` a `vercel.json` con tu OK. Requiere deploy |
| P2 | **`loading.tsx` en cada sección** con skeletons de la forma real (3 tarjetas del plato, filas de días, lista de la carta) | **Alta** | Primer cambio en pantalla **< 100 ms** (hoy 150–1700 ms en mobile). Habilita el prefetch del shell + skeleton | Bajo |
| P3 | **Indicador en la sidebar** con `useLinkStatus` (existe en Next 16.4): el ítem se marca al instante con un estado "cargando" sutil | Media | Señal inmediata | Bajo |
| P4 | **"Ver la web" sin prefetch** (`prefetch={false}`; abre en otra pestaña) | Media | **−180 KB** y un prefetch menos en cada pantalla | Muy bajo. Solo toca componentes del panel |
| P5 | **Rol y datos en paralelo**: la consulta de la sección arranca sin esperar la del rol. Seguridad: el layout sigue sin renderizar nada si no es admin, la RLS filtra igual y las Server Actions mantienen `requireAdmin()` | Media (con `iad1`) / Baja (con `gru1`) | −1 viaje (~120 ms con `iad1`) | Medio: te lo detallo antes de hacerlo |
| P6 | **Formularios y diálogos con `dynamic()`** al abrirse | Media | Carta / Novedades: −60 a −100 KB de JS (a medir) | Bajo |
| P7 | **Miniaturas chicas** en las listas del panel | Baja | −70 KB por banner en la lista de la carta | Bajo (a verificar qué permite el plan para optimizar imágenes) |
| P8 | **Acciones de un toque sin señal** (stock, ocultar, mover, reordenar, visibilidad de sección): pendiente visible y sin doble toque | Media (feedback) | — | Bajo (Etapa 3) |
| P9 | **Sesión vencida → login** con aviso y vuelta a la misma sección | Media (feedback) | — | Bajo (Etapa 3) |
| P10 | **Progreso de subida** ("Subiendo foto…") | Baja (feedback) | — | Bajo (Etapa 3) |

`cacheComponents` / Partial Prerendering: **no lo propongo**. Cambia el modelo de caché de toda la app,
incluida la web pública, y P1 + P2 ya alcanzan los objetivos.

---

## 8. Decisiones pendientes

1. **Región (2.3):** recomiendo `gru1`. Decime si lo cambiás vos en el dashboard o si agrego `vercel.json`.
2. **UI optimista (3.2):** recomiendo la opción recomendada del prompt, que es optimista solo en las
   acciones rápidas de un toque.
3. **Medición en un Preview** con `Server-Timing` temporal, sin escribir datos: confirma C2, C3 y el
   arranque en frío (C11).
