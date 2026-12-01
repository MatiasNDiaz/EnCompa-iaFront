# Auditoría de la ayuda del panel — Prompt 20, Etapa 1

Fecha: 01/12/2026, sobre el commit `6fcb0a5` (Prompt 19 cerrado y en producción).
Etapa 1: **solo diagnóstico, no se cambió ningún texto del panel.**

Cómo se hizo:
- **Inventario:** `scripts/inventario-textos-panel.mjs` lee el código del panel y lista cada texto
  que ve el admin con su archivo y línea (599 textos; está completo al final, en el Anexo).
- **Prueba de tareas:** `tests/e2e/zz-recorrido-manual.spec.ts` hace las tareas en **390 px**
  buscando cada botón con el nombre que usa el manual. Solo corre a pedido:
  `RECORRIDO_MANUAL=1 npx playwright test zz-recorrido-manual --project=mobile --no-deps --workers=1`.
  Escribe solo en la base local y solo cosas de prueba, que borra al terminar. Plato del día, horario
  y contraseña se revisan **sin guardar**.
- **Lectura del código** para lo que la prueba no ve (qué muestra la web, qué controles existen).

---

## Resumen

1. **El manual tiene dos errores que traban a un dueño:**
   - Para entrar dice que toques «el ícono de la persona»: **no existe** (se sacó en el Prompt 15).
   - Muestra la pantalla de Horarios vieja, con días especiales y «hasta dos horarios por día».
2. **Faltan en el manual 10 tareas de todos los días**, empezando por **agregar un producto**.
3. **Una tarea del prompt no se puede hacer:** **ordenar productos.** Las flechas ↑ ↓ existen solo
   para secciones y subsecciones.
4. **Fotos de productos: el panel muestra algo que la web no.** Avocado toast, Huevos benedictinos y
   French toast tienen en el panel una «Foto por defecto» (foto real del local). Desde el Prompt 19 la
   web ya no la usa: en la web se ven sin foto. Y el Inicio dice que los productos sin foto «muestran
   una imagen ilustrativa», cosa que ya no pasa.
5. **Los textos del panel están bien en general:** de vos, cortos, con avisos que dicen qué pasó.
   Lo que más falla son:
   - **Palabras técnicas** en errores: «no válido», «visibilidad», «espacio», «carpeta», «home».
   - **Un mismo concepto con tres nombres:** «Ocultar», «Ocultar de la web» y «Quitar de la web»;
     «borrador» y «sin publicar».
   - **Botones de confirmación que dicen solo «Eliminar» o «Vaciar».**
   - **El menú de una subsección que dice «Editar sección».**
6. Propongo **77 cambios de texto** (tabla de la sección 5). Necesito tu OK para eso y para **4
   decisiones** que cambian algo más que textos (sección 6).

Las dos [DECISIÓN DE MATI] del prompt quedaron con la recomendación, porque lo pegaste tal cual:
- **Link «¿Cómo se hace?» en cada pantalla:** sí.
- **Contacto:** quedó vacío. Voy a poner `[CONTACTO DE MATI]` hasta que me pases el dato.

---

## 1. Los 9 puntos que encontraste (sección 2 del prompt)

| # | Punto | Resultado |
|---|---|---|
| 1 | Captura vieja de Horarios | **Confirmado.** `docs/manual/11-horarios.webp` dice «los días especiales (un feriado, un evento, la lluvia)» y «Hasta dos horarios por día». Se saca de nuevo en la Etapa 3. |
| 2 | Captura que sobra | **Confirmado.** `docs/manual/12-dia-especial.webp` no la usa el manual ni el código (`features/help/images.ts` la dejó de importar en el Prompt 19). Se borra en la Etapa 3. |
| 3 | Tareas que faltan en el manual | **Confirmado, todas:** agregar producto · foto del producto · editar sección (foto y texto) · ocultar/eliminar sección (y que no se puede si tiene contenido) · ordenar con flechas · editar/ocultar/eliminar subsección · eliminar producto · «De la casa» · cambiar la contraseña · «Para revisar». **Con una corrección:** las flechas ordenan **secciones y subsecciones, no productos** (no hay forma de ordenar productos; ver decisión B). |
| 4 | Descripción del Inicio | **Confirmado.** «Desde acá actualizás la carta y el plato del día.» No nombra horarios ni novedades (cambio I1). |
| 5 | Dos nombres para la foto que no cargó el admin | **Confirmado y peor.** Después del Prompt 19: **(a)** «Imagen ilustrativa (todavía sin foto propia)» ya **no aparece nunca** (`thumbIsIllustrative` es siempre `false`); **(b)** «Foto por defecto» aparece en 3 productos, pero esa foto **no se ve en la web** (decisión A); **(c)** en secciones, «Imagen ilustrativa» **sigue existiendo**: Sandwiches está marcada así y la web le pone la etiqueta «Imagen ilustrativa». Propuesta: un solo texto, «Foto de muestra», para (c), y (b) según la decisión A. |
| 6 | Ayuda del banner «Se ve a la derecha del título» | **A medias.** En la computadora la foto ocupa el 60 % derecho; en el celular, el **72 %** del ancho, detrás del título, y se funde hacia la izquierda (`category-banner.tsx`). Lo que importa saber: el lado izquierdo de la foto queda tapado por el título (cambio S4). |
| 7 | «El ícono de la persona» | **Confirmado: no existe**, ni en `/` ni en `/en`, ni en el celular ni en la computadora. Se sacó a propósito en el Prompt 15 (`site-header.tsx`: «Sin acceso visible al panel»). Hoy se entra escribiendo la dirección. Propuesta: el manual da la dirección y explica cómo guardarla en la pantalla de inicio del celular; no vuelvo a poner el ícono. |
| 8 | «Se ve en la web al instante» | **Es verdad, también para las fotos.** Al guardar, el panel actualiza la web (Prompt 17) y avisa a las páginas abiertas, que se refrescan solas. El Prompt 19 lo probó con banners: la foto nueva aparece en menos de 5 segundos sin recargar. Se puede seguir diciendo. |
| 9 | «Si algo no funciona» sin contacto | **Confirmado.** Queda `[CONTACTO DE MATI]` hasta que me pases el dato. |

---

## 2. Hallazgos nuevos

1. **No se pueden ordenar los productos** (decisión B). Aparecen en el orden en que se cargaron.
2. **El formulario del plato del día cambia sus botones** y el manual no lo dice. Sin publicar:
   **Guardar sin publicar** / **Publicar**. Ya publicado: **Quitar de la web** / **Guardar cambios**.
3. **Mismo concepto, tres nombres:**
   - Plato del día: **Quitar de la web**.
   - Novedades, en la lista: **Ocultar** (y el aviso «Novedad ocultada»).
   - Novedades, en el formulario: **Ocultar de la web**.
   - Estado de una novedad: **Borrador**; estado de un plato: **Sin publicar**.
4. **Una subsección se maneja con textos de «sección».** Su menú ⋯ dice **Editar sección** y
   **Eliminar sección**, y el aviso dice «Sección eliminada».
5. **Botones de confirmación genéricos.** «Eliminar» (producto, sección, novedad) y «Vaciar» (plato).
   El criterio 8 pide que digan la acción.
6. **El plato del día se llama «espacio»** en tres mensajes: «Espacio vacío», «No encontramos ese
   espacio», «No pudimos vaciar el espacio». Además: «Momento no válido».
7. **Inicio, «Sin foto propia»:** dice «Hoy muestran una imagen ilustrativa». Desde el Prompt 19 se
   ven **sin foto** (cambio I2).
8. **Ejemplo inexistente.** Al crear una sección, el ejemplo de subsección es «Menú del día» dentro
   de «Almuerzos», y esa subsección ya no existe en la carta real (cambio S7).
9. **Foto de más de 8 MB** (decisión C). El panel la rechaza **antes** de achicarla, aunque después
   la comprimiría a unos cientos de KB. Las fotos de algunos celulares nuevos pesan más de 8 MB.
10. **Videos de iPhone** (no lo pude probar con un iPhone real). Novedades acepta MP4 o WebM, y el
    iPhone graba en `.mov`, así que ese video lo rechazaría. Las **fotos** del iPhone no tienen este
    problema: Safari las convierte a JPG al subirlas. Propuesta: avisarlo en el manual y probarlo con
    un iPhone (decisión D).
11. **Palabras técnicas** en errores y ayudas: «no válido», «visibilidad», «stock», «Carpeta no
    permitida», «home», «Hereda:», «La carta tiene un solo nivel», «Código del error», «la tarjeta es
    4:3», y los nombres de tipos de archivo (JPG, PNG, WebP, AVIF) en el cuadro de la foto.
12. **Errores que no dicen qué hacer:** «Revisá los datos.» y «Algún dato no es válido. Revisá el
    formulario.» El formulario ya muestra arriba «Hay un dato para revisar. Está marcado en rojo.»,
    que sí sirve; propongo usar ese mismo texto.
13. **Edición desde la carta pública:** no existe (se descartó en el Prompt 11). No hay nada que
    revisar ahí.

---

## 3. Prueba de tareas en 390 px (siguiendo el manual)

✓ = se pudo hacer con lo que dice el manual. △ = se pudo, pero el manual no lo explica o lo explica
distinto. ✗ = no se pudo.

| # | Tarea | Resultado | Qué pasó |
|---|---|---|---|
| 1 | Entrar y salir | ✗ / ✓ | **No hay ícono para entrar** en la web (`/` ni `/en`). Con la dirección `/admin/login`: Email, Contraseña, Ingresar → Inicio ✓. «Más» tiene Novedades, Mi cuenta, Ayuda, Ver la web y Cerrar sesión ✓ |
| 2 | Cambiar un precio | ✓ | Al salir del casillero aparece «Precio actualizado», como dice el manual |
| 3 | Agregar un producto con foto | △ | Funciona con **+ Agregar producto** (en la sección) o **Nuevo producto** (Inicio y Carta). El manual no lo explica |
| 4 | Cambiar la foto de un producto | △ | ⋯ → Editar → **Reemplazar foto** → Guardar cambios. El manual lo nombra de pasada |
| 5 | Editar nombre, descripción, ingredientes | ✓ | |
| 6 | «De la casa» | △ | Es un interruptor dentro de **Editar**; la etiqueta aparece en la lista. No está en el manual |
| 7 | Sin stock por hoy / Disponible otra vez | ✓ | |
| 8 | Ocultar y mostrar un producto | ✓ | |
| 9 | Cambiar de sección | ✓ | En el celular abre la lista «¿A qué sección pasa…?»; aviso «Producto movido» |
| 10 | Eliminar un producto | △ | La confirmación dice que se borra con su foto y que no se puede deshacer ✓; el botón dice solo **Eliminar** |
| 11 | Crear una sección con banner y momentos | ✓ | |
| 12 | Cambiar el banner y el texto de una sección | △ | **Editar sección** (arriba de la sección) → Guardar cambios. No está en el manual |
| 13 | Subsecciones: crear, ordenar, editar, eliminar | △ | **Nueva subsección** está al final, como dice el manual ✓. Flechas ↑ ↓ al lado del nombre (sin aviso al ordenar). Su ⋯ dice **Editar sección** / **Eliminar sección** |
| 14 | Ordenar productos | ✗ | **No existe** (decisión B) |
| 15 | Ocultar y eliminar una sección | △ | ⋯ de la sección en **Carta** → Ocultar de la carta ✓. Con contenido, aviso «No se puede eliminar… Tiene 1 subsección. Movelos o eliminalos primero.» ✓. No está en el manual |
| 16 | Plato del día | △ | Ya publicado, el formulario muestra **Quitar de la web / Guardar cambios**, no **Publicar / Guardar sin publicar** como dice el manual. **Vaciar** pide confirmación ✓ |
| 17 | Horarios | ✓ | Coincide con el manual actualizado en el Prompt 19 (la captura no: punto 1) |
| 18 | Feriado con una novedad | ✓ | Manual §8 → Novedades |
| 19 | Novedad con foto y con video | △ | Publicar ✓, ⋯ → **Ocultar** (el manual dice «Publicar u Ocultar» ✓), Eliminar ✓, video con portada y «Guardar borrador» ✓. Tres nombres para lo mismo (hallazgo 3) |
| 20 | Cambiar la contraseña | △ | Con la actual equivocada: «La contraseña actual no es correcta.» ✓. El manual solo dice dónde está |
| 21 | Errores comunes | ✓ | Foto de 9 MB → «La foto pesa más de 8 MB…» ✓; archivo de texto → «Esa imagen no sirve…» ✓; sin nombre → «Poné el nombre del producto.» ✓. **Sesión vencida:** el Prompt 18 la probó (vuelve al ingreso con «Tu sesión se cerró. Volvé a entrar para seguir.») |

Capturas del recorrido: `perf-results/p20/` (no van al repo).

---

## 4. Glosario (una palabra por concepto)

| Usar | En vez de | Dónde se nota |
|---|---|---|
| **sección** | categoría | ya es así en todo el panel |
| **subsección** (en su menú, avisos y confirmación) | «sección» para una subsección, grupo | menú ⋯ de la subsección |
| **foto** | imagen | «Esa imagen no sirve», «Imagen ilustrativa» |
| **foto de la sección** (y «banner» solo entre paréntesis la primera vez en el manual) | foto del banner, banner | etiqueta del formulario de sección |
| **foto de muestra** | imagen ilustrativa, foto por defecto, foto de respaldo | formulario de producto y de sección |
| **portada** (de un video) | miniatura, poster | ya es así |
| **Ocultar de la carta / Mostrar en la carta** (productos y secciones: dejan de verse, quedan guardados) | despublicar, visibilidad | ya es así |
| **Publicar / Quitar de la web** (plato del día y novedades) | Ocultar, Ocultar de la web | lista y formulario de novedades |
| **sin publicar** (estado) | borrador | novedades |
| **Guardar sin publicar** | Guardar borrador | formulario de novedades |
| **Eliminar** (se borra para siempre) | borrar, quitar | ya es así |
| **Vaciar** (solo el plato del día: borra foto y textos, el lugar queda) | resetear, espacio vacío | avisos del plato |
| **Sin stock por hoy** (la acción) · «Sin stock hoy» (la etiqueta que ve el cliente) | stock, agotado | «No pudimos cambiar el stock» |
| **plato del día** / **plato de la mañana**… | espacio | mensajes del plato |
| **momento del día** (Mañana · Mediodía · Tarde / Noche) | momento no válido | errores del plato |
| **Pasar a otra sección** (verbo) · **Cambiar de sección** (botón) | mover, movelos | «Movelos o eliminalos primero» |
| **web** · **carta** · **inicio de la web** | sitio, home | «Las tarjetas de la home…» |
| **Ingresar** · **Cerrar sesión** | entrar/loguearse, salir | manual §1 |
| **tocá** | hacé clic, clic | ya es así |
| **guardar** | subir al servidor, cargar | ya es así |
| **para corregir** | no válido, inválido | errores de formularios |

---

## 5. Cambios de texto propuestos (antes → después)

Rutas relativas a `src/`. Los textos con `${…}` mantienen su parte variable.

### Inicio y textos de todo el panel

| # | Archivo:línea | Antes | Después | Criterio |
|---|---|---|---|---|
| I1 | `app/admin/(protected)/dashboard/page.tsx:101` | Desde acá actualizás la carta y el plato del día. Los cambios se ven en la web al instante. | Desde acá cambiás la carta, el plato del día, los horarios y las novedades. Lo que guardás se ve en la web al instante. | 4 |
| I2 | `app/admin/(protected)/dashboard/page.tsx:84` | Hoy muestran una imagen ilustrativa. Cuando puedas, subí la foto real. | En la web se ven sin foto. Cuando puedas, subí una. | 6 (ya no es cierto) |
| I3 | `app/admin/(protected)/dashboard/page.tsx:139` | Para revisar (sin explicación) | Para revisar · *nuevo, debajo:* «Tocá cada punto para ver esos productos en la carta.» | 4 |
| I4 | `features/admin/menu/tree.ts:43` | Sin foto propia | Sin foto | 3 (depende de la decisión A) |
| I5 | `app/admin/login/page.tsx:28` | Ingresá con tu cuenta de administrador. | Ingresá con tu email y tu contraseña. | 2 |
| I6 | `app/admin/(protected)/layout.tsx:27` | Acceso denegado | Esta cuenta no puede usar el panel | 2, 7 |
| I7 | `app/admin/(protected)/layout.tsx:29` | Tu cuenta no tiene permisos para administrar este sitio. | Cerrá sesión y volvé a ingresar con la cuenta del panel. | 7 |
| I8 | `components/admin/admin-error.tsx:52` | Código del error: | Si avisás del problema, pasá este código: | 2, 7 |
| I9 | `features/auth/actions.ts:56` | Revisá los datos. | Hay datos para corregir. Están marcados en rojo. *(Corregido al aplicar: este mensaje es del cambio de contraseña, no del ingreso.)* | 7 |
| I10 | `features/auth/actions.ts:67` | No pudimos verificar tu cuenta. | No pudimos comprobar tu cuenta. Volvé a ingresar. | 7 |
| I11 | varias (6 acciones) | Tu sesión terminó. Volvé a ingresar. | *mismo texto*, en un solo archivo `features/admin/copy.ts` | 3 (centralizar) |
| I12 | `features/admin/menu/actions.ts:54` · `news/actions.ts:56` · `specials/actions.ts:43` | Algún dato no es válido. Revisá el formulario. | Hay un dato para corregir. Está marcado en rojo. | 2, 7 |
| I13 | `features/admin/menu/actions.ts:71` · `news/actions.ts:73` · `specials/actions.ts:60` | Revisá los datos. | Hay datos para corregir. Están marcados en rojo. | 7 |
| I14 | `features/admin/menu/actions.ts:56` · `news/actions.ts:58` · `specials/actions.ts:45` · `hours/actions.ts:41` | No tenés permiso para hacer esto. | Esta cuenta no puede hacer cambios. Volvé a ingresar con la cuenta del panel. | 7 |
| I15 | `components/admin/form-error-summary.tsx:25` | Hay un dato para revisar. Está marcado en rojo. | Hay un dato para corregir. Está marcado en rojo. | 3 (igual que I12) |
| I16 | `components/admin/form-error-summary.tsx:26` | Hay ${count} datos para revisar. Están marcados en rojo. | Hay ${count} datos para corregir. Están marcados en rojo. | 3 |

### Fotos y videos (todas las pantallas)

| # | Archivo:línea | Antes | Después | Criterio |
|---|---|---|---|---|
| F1 | `components/admin/image-field.tsx:100` | Tocá acá o arrastrala. JPG, PNG, WebP o AVIF, hasta 8 MB. | Tocá acá para elegir una foto (hasta 8 MB). En la compu también podés arrastrarla. | 2, 9 |
| F2 | `lib/storage/image-rules.ts:28` | Esa imagen no sirve: subí una foto JPG, PNG, WebP o AVIF. | Ese archivo no es una foto. Elegí una foto de tu celular o tu compu. | 2, 7 |
| F3 | `lib/storage/image-rules.ts:30` · `video-rules.ts:26` | El archivo está vacío. | Esa foto está vacía o dañada. Elegí otra. · (video) Ese video está vacío o dañado. Elegí otro. | 7 |
| F4 | `features/admin/media/actions.ts:47` | Carpeta no permitida. | No pudimos subir el archivo. Recargá la página y probá de nuevo. | 2, 7 |
| F5 | `features/admin/media/actions.ts:50` | Foto no válida. | Esa foto no se puede usar. Probá con otra. | 2, 7 |
| F6 | `features/admin/media/actions.ts:93` | Video no válido. | Ese video no se puede usar. Probá con otro MP4 de hasta 50 MB. | 2, 7 |
| F7 | `features/admin/media/server.ts:28` | La foto no es válida. Volvé a subirla. | No pudimos leer la foto. Volvé a elegirla. | 2 |
| F8 | `features/admin/media/server.ts:44` | Esa imagen no sirve: subí una foto JPG, PNG, WebP o AVIF. | *igual que F2* | 3 |
| F9 | `features/admin/media/server.ts:54` | El video no es válido. Volvé a subirlo. | No pudimos leer el video. Volvé a elegirlo. | 2 |
| F10 | `components/admin/video-field.tsx:78` | Tocá acá. MP4 o WebM, hasta 50 MB. | Tocá acá para elegir un video MP4 (hasta 50 MB). | 9 (ver decisión D) |

### Carta (lista de secciones)

| # | Archivo:línea | Antes | Después | Criterio |
|---|---|---|---|---|
| K1 | `features/admin/menu/components/carta-index.tsx:61` | Tocá una sección para ver sus productos. Los cambios se ven en la web al instante. | Tu carta, como se ve en «Nuestra carta» de la web. Tocá una sección para cambiar sus productos. Con las flechas cambiás el orden de las secciones. | 4 |
| K2 | `features/admin/menu/components/menu-items.tsx:74` | Hereda: | Igual que su sección: | 2 |
| K3 | `features/admin/menu/components/menu-items.tsx:182` · `menu/actions.ts:33` | Tiene ${…}. Movelos o eliminalos primero. · Esta sección tiene productos o subsecciones. Movelos o eliminalos primero. | Tiene ${…}. Primero pasalos a otra sección o eliminalos. · Esta sección tiene productos o subsecciones. Primero pasalos a otra sección o eliminalos. | 3 |
| K4 | `features/admin/menu/components/menu-items.tsx:190` | Eliminar | Eliminar sección · (subsección) Eliminar subsección | 8 |
| K5 | `features/admin/menu/components/menu-items.tsx:189` | La sección está vacía. Se borra junto con la foto del banner. No se puede deshacer. | La sección está vacía. Se borra junto con su foto. No se puede deshacer. · (subsección) La subsección está vacía. Se borra y no se puede deshacer. | 2, 8 |
| K6 | `features/admin/menu/components/menu-items.tsx:199` | Sección eliminada (sin más texto) | Sección eliminada · «Ya no aparece en la web.» (subsección: «Subsección eliminada») | 6 |
| K7 | `features/admin/menu/components/menu-items.tsx:212` | Sección oculta / Sección visible | *igual*, y «Subsección oculta / visible» cuando corresponde | 3 |
| K8 | `features/admin/menu/components/menu-items.tsx:233` · `:246` | Editar sección · Eliminar sección (también en subsecciones) | En subsecciones: Editar subsección · Eliminar subsección | 3 |
| K9 | `features/admin/menu/actions.ts:52` | Ya existe algo con ese nombre. Probá con otro. | Ya hay una sección o un producto con ese nombre. Cambiale algo al nombre. | 7 |
| K10 | `features/admin/menu/actions.ts:134` | Una sección no puede estar dentro de sí misma. | Elegí otra sección: no puede ir dentro de sí misma. | 7 |
| K11 | `features/admin/menu/actions.ts:180` | La carta tiene un solo nivel: una subsección va dentro de una sección principal, y una sección con subsecciones no puede pasar a ser subsección. | Una subsección no puede tener subsecciones adentro. Elegí una sección principal. | 2, 9 |
| K12 | `features/admin/menu/actions.ts:221` · `:248` · `:346` · `:369` · `:424` | No pudimos eliminar la sección. · No pudimos guardar el orden. · No pudimos eliminar el producto. · No pudimos cambiar el producto de sección. · No pudimos guardar el precio. | *mismo texto* + « Probá de nuevo.» | 7 |
| K13 | `features/admin/menu/actions.ts:239` · `:403` | No pudimos cambiar la visibilidad. | No pudimos ocultarlo ni mostrarlo. Probá de nuevo. | 2, 7 |
| K14 | `features/admin/menu/actions.ts:385` | No pudimos cambiar el stock. | No pudimos marcarlo sin stock. Probá de nuevo. | 2, 7 |

### Sección y subsección (formulario y pantalla)

| # | Archivo:línea | Antes | Después | Criterio |
|---|---|---|---|---|
| S1 | `features/admin/menu/components/section-form.tsx:193` | Foto del banner | Foto de la sección | 3 |
| S2 | `features/admin/menu/components/section-form.tsx:194` | Se ve a la derecha del título. Una foto horizontal funciona mejor. | Es la foto grande de la sección en la carta. Usá una foto horizontal: el lado izquierdo queda detrás del título. | 5 (punto 6) |
| S3 | `features/admin/menu/components/section-form.tsx:196` | Imagen ilustrativa | Foto de muestra (no es del bar). Subí una foto real para reemplazarla. | 3, 5 (punto 5) |
| S4 | `features/admin/menu/components/section-form.tsx:224` | Opcional. Una frase que explique qué hay en esta subsección. | *igual* ✓ | — |
| S5 | `features/admin/menu/components/section-form.tsx:225` | Una frase que presente la sección, debajo del título. | Opcional. Una frase que se ve debajo del título, por ejemplo «El arte de preparar una buena taza». | 5 |
| S6 | `features/admin/menu/components/section-form.tsx:206` · `:186` | Título · Título de la sección | Nombre de la sección | 3 (igual que «Nombre de la subsección») |
| S7 | `features/admin/menu/components/section-form.tsx:244` | Elegí una solo si es una subsección (por ejemplo, «Menú del día» dentro de «Almuerzos»). | Elegí una solo si es una subsección (por ejemplo, «Sin alcohol» dentro de «Bebidas»). | 5 (ejemplo real) |
| S8 | `features/admin/menu/components/section-form.tsx:313` | Las tarjetas de la home filtran la carta por momento. Sin ninguno, la sección aparece solo en la carta completa. | En el inicio de la web, cada momento muestra solo sus secciones. Si no elegís ninguno, la sección se ve solo en la carta completa. | 2 |
| S9 | `features/admin/menu/components/section-form.tsx:312` | Si no elegís ninguno, usa los de «${parent.name}». | Si no elegís ninguno, usa los mismos que «${parent.name}». | 9 |

### Producto

| # | Archivo:línea | Antes | Después | Criterio |
|---|---|---|---|---|
| P1 | `features/admin/menu/components/product-form.tsx:127` | Una foto horizontal se ve mejor (la tarjeta es 4:3). | Opcional. Va arriba de la tarjeta del producto en la carta. Una foto horizontal queda mejor. | 2, 5 |
| P2 | `features/admin/menu/components/product-form.tsx:132` | Imagen ilustrativa (todavía sin foto propia) | *se saca* (ya no aparece nunca) | 3 |
| P3 | `features/admin/menu/components/product-form.tsx:133` | Foto por defecto | según la decisión A: *se saca*, o «Foto de muestra: en la web todavía no se ve. Subí una para que aparezca.» | 3, 6 |
| P4 | `features/admin/menu/components/product-form.tsx:199` | Una o dos frases que lo presenten. | Opcional. Una o dos frases que lo presenten. | 5 |
| P5 | `features/admin/menu/components/product-form.tsx:214` | Separalos con comas. Es opcional. | Opcional. Separalos con comas, por ejemplo «pan de masa madre, palta, huevo». | 5, 9 |
| P6 | `features/admin/menu/components/product-form.tsx:229` | Lo destaca con la etiqueta «De la casa». | Le suma la etiqueta «De la casa» en la carta, para destacar algo propio del bar. | 5 |
| P7 | `features/admin/menu/components/product-menu.tsx:76` | Eliminar | Eliminar producto | 8 |
| P8 | `features/admin/menu/components/product-menu.tsx:54` | No se pudo completar | No se pudo hacer el cambio | 7 |
| P9 | `features/admin/menu/schemas.ts:27` | Elegí una sección válida. | Elegí una sección de la lista. | 2 |
| P10 | `features/admin/menu/schemas.ts:42` | El precio es demasiado alto. | Revisá el precio: es demasiado alto. | 7 |

### Plato del día

| # | Archivo:línea | Antes | Después | Criterio |
|---|---|---|---|---|
| D1 | `app/admin/(protected)/plato-del-dia/page.tsx:16` | Un plato recomendado para cada momento del día. En la web se ven en la carta, en «Platos del día». Solo se ven los publicados. | *igual* + «Cargá la foto y el título, y tocá Publicar.» | 4 |
| D2 | `features/admin/specials/components/specials-board.tsx:100` | Se muestra primero de ${horario} (hora de Córdoba). | De ${horario} (hora de Córdoba) aparece primero en «Platos del día». | 9 |
| D3 | `features/admin/specials/components/specials-board.tsx:156` | Vaciar | Vaciar plato | 8 |
| D4 | `features/admin/specials/components/specials-board.tsx:168` | Espacio vacío | Plato vaciado | 2 |
| D5 | `features/admin/specials/actions.ts:23` | No encontramos ese espacio. Recargá la página. | No encontramos ese plato. Recargá la página. | 2 |
| D6 | `features/admin/specials/actions.ts:190` | No pudimos vaciar el espacio. Probá de nuevo. | No pudimos vaciar el plato. Probá de nuevo. | 2 |
| D7 | `features/admin/specials/actions.ts:82` · `:136` · `:166` | Momento no válido. | No encontramos ese momento del día. Recargá la página. | 2, 7 |

### Horarios

| # | Archivo:línea | Antes | Después | Criterio |
|---|---|---|---|---|
| H1 | `features/admin/hours/actions.ts:22` | Hay horarios para revisar en el formulario. | Hay horarios para corregir. Están marcados en rojo. | 7 |
| H2 | `features/admin/hours/actions.ts:39` | Algún horario no es válido. Revisá el formulario. | Hay horarios para corregir. Están marcados en rojo. | 2, 7 |

### Novedades

| # | Archivo:línea | Antes | Después | Criterio |
|---|---|---|---|---|
| N1 | `app/admin/(protected)/novedades/page.tsx:16` | Eventos, promociones y propuestas especiales. Se ven en «Novedades», en el menú de la web, de la más reciente a la más vieja. Solo se ven las publicadas. | *igual* + «Para avisar un feriado o un día con otro horario, también publicá una novedad.» | 4 |
| N2 | `features/admin/news/components/news-board.tsx:234` | Ocultar | Quitar de la web | 3 |
| N3 | `features/admin/news/components/news-board.tsx:146` · `news-form.tsx:165` | Novedad ocultada | Novedad quitada de la web | 3 |
| N4 | `features/admin/news/components/news-board.tsx:143` | No se pudo ocultar | No se pudo quitar de la web | 3 |
| N5 | `features/admin/news/components/news-board.tsx:147` | Ya no se ve en la web. Queda guardada como borrador. | Ya no se ve en la web. Queda guardada sin publicar. | 3 |
| N6 | `features/admin/news/components/news-board.tsx:205` | Borrador | Sin publicar | 3 |
| N7 | `features/admin/news/components/news-form.tsx:392` | Ocultar de la web | Quitar de la web | 3 |
| N8 | `features/admin/news/components/news-form.tsx:393` | Guardar borrador | Guardar sin publicar | 3 |
| N9 | `features/admin/news/components/news-form.tsx:165` | Borrador guardado | Guardada sin publicar | 3 |
| N10 | `features/admin/news/components/news-board.tsx:155` | Eliminar | Eliminar novedad | 8 |
| N11 | `features/admin/news/components/news-board.tsx:113` | Foto o video, título, descripción y un mensaje final. Solo se ven las publicadas. | Foto o video, título y descripción son obligatorios. Se ve en la web cuando tocás «Publicar». | 5, 10 |

**Total: 77 cambios** (79 filas menos S4, que queda igual, e I11, que solo junta textos repetidos). Algunas filas cubren varias ubicaciones del mismo texto. Lo que
no figura en estas tablas **ya cumple** los criterios (marcado ✓ en el Anexo).

---

## 6. Decisiones que cambian algo más que textos (necesito tu OK)

**A. Las 3 «fotos por defecto» de productos.**
- **Situación:** el panel les muestra a Avocado toast, Huevos benedictinos y French toast una foto
  real del local (`src/assets/local`), pero la web no la usa.
- **Recomendado: cargarlas como foto propia de cada producto**, con un script como el de los banners
  del Prompt 19 (primero en local; en producción lo corrés vos). Así se ven en la web y el panel no
  muestra nada que la web no tenga.
- **Alternativa:** que el panel deje de mostrarlas (cambio de código chico).

**B. Ordenar productos.**
- **Situación:** hoy no se puede.
- **Recomendado:** dejarlo fuera de este prompt (es una función nueva) y que el manual diga
  «Los productos se ven en el orden en que se cargaron».
- **Si lo querés:** flechas ↑ ↓ como las de las secciones, en un prompt aparte.

**C. Fotos de más de 8 MB.**
- **Recomendado:** achicar la foto **antes** de controlar el peso (cambio en `media/upload.ts`). El
  límite de 8 MB queda igual para lo que se guarda. Así ninguna foto del celular queda afuera.
- **Si preferís no tocarlo:** el manual explica cómo mandarla más liviana.

**D. Videos de iPhone (`.mov`).**
- **Recomendado:** que vos o un dueño prueben subir un video desde un iPhone.
- **Si no funciona:** el manual explica la salida (compartir el video por WhatsApp a uno mismo y
  guardarlo, que lo convierte a MP4) y el texto del campo dice «MP4».
- **Hoy no lo puedo verificar.**

---

## Etapa 2 · Aplicado (01/12/2026, con el OK de Mati)

- **Textos:** los 77 cambios de la sección 5. Los repetidos quedaron en
  `src/features/admin/copy.ts` (sesión vencida, permisos, «datos para corregir»). El texto de
  «no es una foto» quedó en `lib/storage/image-rules.ts` (`NOT_A_PHOTO`), que usan el navegador y
  el servidor.
- **Además, por coherencia con el glosario:** el formulario para editar una subsección se titula
  «Editar subsección».
- **Decisión A (fotos por defecto):**
  - `scripts/seed-product-photos.mjs` carga las 3 fotos reales como foto propia de cada producto.
    Nunca pisa una foto cargada desde el panel. Corrido en local dos veces: 3 cargadas, después 0.
  - El panel ya no muestra fotos de respaldo: muestra la misma foto que la web, o ninguna.
  - Se sacó `LOCAL_PRODUCT_PHOTOS`.
- **Decisión B (ordenar productos):** queda para otro prompt. El manual (Etapa 3) dice que se ven en
  el orden en que se cargaron.
- **Decisión C (fotos pesadas):**
  - Al elegirla: solo se controla que sea una foto y que no pase de 40 MB (tope para que el
    navegador no se trabe).
  - Antes de subirla: se achica y recién ahí se controlan los 8 MB.
  - El servidor controla lo mismo que antes.
- **Decisión D (video de iPhone):** lo prueban Mati y los dueños.

**Revertido el 01/12/2026 (Mati):** «No hay que mostrar fotos de producto».
- Se revirtieron las decisiones A y C. Volvieron:
  - las fotos de respaldo y las notas «Foto por defecto» en el panel;
  - el control de 8 MB al elegir la foto.
- Se borró `seed-product-photos.mjs`.
- La carta de la web volvió a mostrar los productos **sin foto**. Esto deshace también la foto en
  la tarjeta que había agregado el Prompt 19, Etapa 2.
- Volvieron los textos de foto de producto: «Sin foto propia» y la ayuda del campo de foto.
- Para dejar sin foto los 3 productos cargados en producción: `scripts/quitar-fotos-producto.mjs`
  (lo corre Mati).
- El resto de los textos de la Etapa 2 queda como está.
- **Contacto para el manual:** WhatsApp de Mati (va en la Etapa 3).

## 7. Lo que sigue (Etapas 2 y 3, con tu OK)

- **Etapa 2:**
  - aplicar la tabla de la sección 5;
  - juntar los textos repetidos en `features/admin/copy.ts`;
  - actualizar los tests que buscan esos textos;
  - el link «¿Cómo se hace?» va en la Etapa 3, junto con los `id` del manual.
- **Etapa 3:**
  - manual nuevo por tareas, con índice y la tabla «¿Qué uso?»;
  - script de capturas `scripts/capturas-manual.mjs`;
  - capturas nuevas en 390 px; borrar `12-dia-especial.webp` y las que ya no se usen;
  - entrar al panel con la dirección y «agregar a la pantalla de inicio»;
  - `[CONTACTO DE MATI]` hasta que me pases el dato.

---

## Anexo · Inventario completo de textos

`scripts/inventario-textos-panel.mjs` (599 textos). Columna **Auditoría**: ✓ cumple los criterios ·
`#` el cambio propuesto en la sección 5 · *técnico* = no lo ve el admin (nombres internos, valores
de atributos).

| Archivo:línea | Tipo | Texto | Auditoría |
|---|---|---|---|
| `app/admin/(protected)/ayuda/loading.tsx:6` | attr:label | la ayuda | ✓ |
| `app/admin/(protected)/ayuda/page.tsx:7` | string | Ayuda | ✓ |
| `app/admin/(protected)/ayuda/page.tsx:14` | attr:eyebrow | Ayuda | ✓ |
| `app/admin/(protected)/carta/loading.tsx:11` | attr:label | la carta | ✓ |
| `app/admin/(protected)/carta/page.tsx:7` | string | Carta | ✓ |
| `app/admin/(protected)/carta/[id]/loading.tsx:6` | attr:label | la sección | ✓ |
| `app/admin/(protected)/carta/[id]/page.tsx:12` | string | Carta | ✓ |
| `app/admin/(protected)/carta/[id]/page.tsx:14` | string | Carta | ✓ |
| `app/admin/(protected)/cuenta/loading.tsx:11` | attr:label | tu cuenta | ✓ |
| `app/admin/(protected)/cuenta/page.tsx:8` | string | Mi cuenta | ✓ |
| `app/admin/(protected)/cuenta/page.tsx:17` | attr:eyebrow | Mi cuenta | ✓ |
| `app/admin/(protected)/cuenta/page.tsx:18` | attr:title | Tu acceso al panel | ✓ |
| `app/admin/(protected)/cuenta/page.tsx:22` | jsx | Ingresás con | ✓ |
| `app/admin/(protected)/cuenta/page.tsx:30` | jsx | Cambiar la contraseña | ✓ |
| `app/admin/(protected)/cuenta/page.tsx:32` | jsx | Por seguridad te pedimos la actual. Al cambiarla se cierra la sesión en tus otros dispositivos. | ✓ |
| `app/admin/(protected)/cuenta/page.tsx:40` | jsx | Cerrar sesión | ✓ |
| `app/admin/(protected)/cuenta/page.tsx:42` | jsx | Hacelo siempre si usaste una compu o un celular que no es tuyo. | ✓ |
| `app/admin/(protected)/dashboard/loading.tsx:11` | attr:label | el inicio | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:13` | string | Inicio | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:16` | string | Buen día | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:17` | string | Buenas tardes | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:18` | string | Buenas noches | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:29` | string | Nuevo producto | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:30` | string | Sumá un plato, un trago o un café a la carta. | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:35` | string | Nueva sección | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:36` | string | Creá una sección con su foto y su texto. | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:41` | string | Plato del día | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:42` | string | Elegí qué recomendar a la mañana, al mediodía y a la noche. | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:62` | string | Todavía no hay ningún plato del día publicado. | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:63` | template | Publicados: ${specials .filter((special) => special.isPublished) .map((special) => momentLabel(special.moment).toLowerCase()) .join(", ")}. | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:72` | string | Se ven atenuados en la carta. Mañana vuelven solos. | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:78` | string | En la web se ven sin precio. | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:84` | string | Hoy muestran una imagen ilustrativa. Cuando puedas, subí la foto real. | I2 |
| `app/admin/(protected)/dashboard/page.tsx:90` | string | No aparecen en la carta de la web. | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:101` | attr:description | Desde acá actualizás la carta y el plato del día. Los cambios se ven en la web al instante. | I1 |
| `app/admin/(protected)/dashboard/page.tsx:104` | attr:aria-labelledby | accesos | *técnico* |
| `app/admin/(protected)/dashboard/page.tsx:106` | jsx | Accesos rápidos | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:139` | jsx | Para revisar | I3 |
| `app/admin/(protected)/dashboard/page.tsx:141` | jsx | en la carta | ✓ |
| `app/admin/(protected)/dashboard/page.tsx:148` | jsx | Todo en orden: cada producto tiene precio y foto, y hay plato del día para cada momento. | ✓ |
| `app/admin/(protected)/horarios/loading.tsx:11` | attr:label | los horarios | ✓ |
| `app/admin/(protected)/horarios/page.tsx:8` | string | Horarios | ✓ |
| `app/admin/(protected)/horarios/page.tsx:16` | attr:eyebrow | Horarios | ✓ |
| `app/admin/(protected)/horarios/page.tsx:17` | attr:title | Horarios | ✓ |
| `app/admin/(protected)/horarios/page.tsx:18` | attr:description | El horario de cada día de la semana. Se ve en Ubicación y en el pie de la web, con la hora de Córdoba. Para avisar un día distinto (un feriado, un evento), publicá una novedad. | ✓ |
| `app/admin/(protected)/horarios/page.tsx:21` | attr:aria-labelledby | horario-semana | *técnico* |
| `app/admin/(protected)/horarios/page.tsx:23` | jsx | Horario de la semana | ✓ |
| `app/admin/(protected)/horarios/page.tsx:26` | jsx | Un horario por día: a qué hora abre y a qué hora cierra. Si cierra después de medianoche, marcá «Cierra al día siguiente». | ✓ |
| `app/admin/(protected)/layout.tsx:9` | string | Panel | ✓ |
| `app/admin/(protected)/layout.tsx:27` | jsx | Acceso denegado | I6 |
| `app/admin/(protected)/layout.tsx:29` | jsx | Tu cuenta no tiene permisos para administrar este sitio. | I7 |
| `app/admin/(protected)/novedades/loading.tsx:6` | attr:label | las novedades | ✓ |
| `app/admin/(protected)/novedades/page.tsx:7` | string | Novedades | ✓ |
| `app/admin/(protected)/novedades/page.tsx:14` | attr:eyebrow | Novedades | ✓ |
| `app/admin/(protected)/novedades/page.tsx:15` | attr:title | Novedades | ✓ |
| `app/admin/(protected)/novedades/page.tsx:16` | attr:description | Eventos, promociones y propuestas especiales. Se ven en «Novedades», en el menú de la web, de la más reciente a la más vieja. Solo se ven las publicadas. | N1 |
| `app/admin/(protected)/plato-del-dia/loading.tsx:11` | attr:label | el plato del día | ✓ |
| `app/admin/(protected)/plato-del-dia/page.tsx:7` | string | Plato del día | ✓ |
| `app/admin/(protected)/plato-del-dia/page.tsx:14` | attr:eyebrow | Plato del día | ✓ |
| `app/admin/(protected)/plato-del-dia/page.tsx:15` | attr:title | Plato del día | ✓ |
| `app/admin/(protected)/plato-del-dia/page.tsx:16` | attr:description | Un plato recomendado para cada momento del día. En la web se ven en la carta, en «Platos del día». Solo se ven los publicados. | D1 |
| `app/admin/layout.tsx:12` | template | Panel · ${SITE.name} | ✓ |
| `app/admin/login/page.tsx:9` | string | Ingreso al panel | ✓ |
| `app/admin/login/page.tsx:26` | jsx | Panel de En Compañía | ✓ |
| `app/admin/login/page.tsx:28` | jsx | Ingresá con tu cuenta de administrador. | I5 |
| `app/admin/login/page.tsx:36` | jsx | Tu sesión se cerró. Volvé a entrar para seguir. | ✓ |
| `components/admin/admin-error.tsx:33` | jsx | Algo no salió bien | ✓ |
| `components/admin/admin-error.tsx:35` | jsx | No pudimos cargar esta parte del panel. Lo que ya estaba guardado sigue a salvo. Probá de nuevo en unos segundos; si sigue pasando, revisá tu conexión. | ✓ |
| `components/admin/admin-error.tsx:41` | jsx | Reintentar | ✓ |
| `components/admin/admin-error.tsx:48` | jsx | Ir al inicio del panel | ✓ |
| `components/admin/admin-error.tsx:52` | jsx | Código del error: | I8 |
| `components/admin/admin-nav.tsx:126` | attr:aria-haspopup | dialog | *técnico* |
| `components/admin/admin-nav.tsx:136` | jsx | Más | ✓ |
| `components/admin/admin-nav.tsx:141` | attr:title | Más | ✓ |
| `components/admin/admin-nav.tsx:178` | jsx | Ver la web | ✓ |
| `components/admin/admin-nav.tsx:179` | jsx | (se abre en otra pestaña) | ✓ |
| `components/admin/admin-shell.tsx:25` | attr:loading | eager | *técnico* |
| `components/admin/admin-shell.tsx:48` | jsx | Ver la web | ✓ |
| `components/admin/admin-shell.tsx:49` | jsx | (se abre en otra pestaña) | ✓ |
| `components/admin/admin-shell.tsx:71` | jsx | Panel | ✓ |
| `components/admin/admin-shell.tsx:74` | attr:aria-label | Panel | ✓ |
| `components/admin/admin-shell.tsx:89` | jsx | Panel | ✓ |
| `components/admin/admin-shell.tsx:103` | attr:aria-label | Panel | ✓ |
| `components/admin/admin-skeletons.tsx:25` | attr:aria-live | polite | *técnico* |
| `components/admin/admin-skeletons.tsx:25` | attr:aria-busy | true | *técnico* |
| `components/admin/admin-skeletons.tsx:26` | jsx | Cargando | ✓ |
| `components/admin/admin-skeletons.tsx:100` | attr:aria-busy | true | *técnico* |
| `components/admin/admin-skeletons.tsx:101` | jsx | Cargando el formulario… | ✓ |
| `components/admin/form-error-summary.tsx:25` | string | Hay un dato para revisar. Está marcado en rojo. | I15 |
| `components/admin/form-error-summary.tsx:26` | template | Hay ${count} datos para revisar. Están marcados en rojo. | I16 |
| `components/admin/image-field.tsx:91` | attr:alt | Vista previa de la foto | ✓ |
| `components/admin/image-field.tsx:99` | jsx | Subí una foto | ✓ |
| `components/admin/image-field.tsx:100` | jsx | Tocá acá o arrastrala. JPG, PNG, WebP o AVIF, hasta 8 MB. | F1 |
| `components/admin/image-field.tsx:110` | jsx | Foto nueva: se sube al guardar | ✓ |
| `components/admin/image-field.tsx:131` | jsx | Reemplazar foto | ✓ |
| `components/admin/image-field.tsx:142` | jsx | Quitar | ✓ |
| `components/admin/image-field.tsx:148` | jsx | Deshacer | ✓ |
| `components/admin/video-field.tsx:66` | attr:preload | metadata | *técnico* |
| `components/admin/video-field.tsx:67` | attr:aria-label | Vista previa del video | ✓ |
| `components/admin/video-field.tsx:77` | jsx | Subí un video | ✓ |
| `components/admin/video-field.tsx:78` | jsx | Tocá acá. MP4 o WebM, hasta 50 MB. | F10 |
| `components/admin/video-field.tsx:83` | jsx | Video nuevo ( | ✓ |
| `components/admin/video-field.tsx:83` | jsx | ): se sube al guardar | ✓ |
| `components/admin/video-field.tsx:109` | jsx | Reemplazar video | ✓ |
| `components/admin/video-field.tsx:115` | jsx | Deshacer | ✓ |
| `features/admin/hours/actions.ts:21` | string | Tu sesión terminó. Volvé a ingresar. | ✓ |
| `features/admin/hours/actions.ts:22` | string | Hay horarios para revisar en el formulario. | H1 |
| `features/admin/hours/actions.ts:39` | string | Algún horario no es válido. Revisá el formulario. | H2 |
| `features/admin/hours/actions.ts:41` | string | No tenés permiso para hacer esto. | I14 |
| `features/admin/hours/actions.ts:72` | string | No pudimos guardar el horario. Probá de nuevo. | ✓ |
| `features/admin/hours/components/range-fields.tsx:66` | attr:label | Abre | ✓ |
| `features/admin/hours/components/range-fields.tsx:75` | attr:label | Cierra | ✓ |
| `features/admin/hours/components/range-fields.tsx:100` | jsx | Cierra al día siguiente | ✓ |
| `features/admin/hours/components/range-fields.tsx:101` | jsx | (después de las 00:00) | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:42` | template | ¿Copiar el horario del ${label} a todos los días? | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:44` | string | Se reemplaza el horario de los otros seis días. Después tocá «Guardar horario». | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:45` | string | Copiar | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:46` | string | Cancelar | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:61` | string | Revisá los horarios | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:61` | string | Hay horarios marcados en rojo. | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:67` | string | No se pudo guardar | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:72` | string | Horario guardado | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:72` | string | Ya se ve en Ubicación y en el pie de la web. | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:102` | string | Abierto | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:102` | string | Cerrado | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:129` | jsx | Cerrado todo el día. | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:140` | jsx | Copiar a todos los días | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:141` | jsx | (el horario del | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:155` | attr:aria-live | polite | *técnico* |
| `features/admin/hours/components/weekly-hours-form.tsx:156` | string | Tenés cambios sin guardar. | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:156` | string | El horario está guardado. | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:159` | string | Guardando… | ✓ |
| `features/admin/hours/components/weekly-hours-form.tsx:159` | string | Guardar horario | ✓ |
| `features/admin/hours/schemas.ts:33` | string | Elegí una hora. | ✓ |
| `features/admin/hours/schemas.ts:35` | string | Elegí una hora. | ✓ |
| `features/admin/hours/schemas.ts:69` | string | Agregá un horario o marcá el día como cerrado. | ✓ |
| `features/admin/hours/schemas.ts:82` | template | Cierra después de que abre el ${next}. Revisá los dos horarios. | ✓ |
| `features/admin/media/actions.ts:44` | string | Tu sesión terminó. Volvé a ingresar. | ✓ |
| `features/admin/media/actions.ts:47` | string | Carpeta no permitida. | F4 |
| `features/admin/media/actions.ts:50` | string | Foto no válida. | F5 |
| `features/admin/media/actions.ts:54` | string | No pudimos preparar la subida. Probá de nuevo. | ✓ |
| `features/admin/media/actions.ts:88` | string | Tu sesión terminó. Volvé a ingresar. | ✓ |
| `features/admin/media/actions.ts:93` | string | Video no válido. | F6 |
| `features/admin/media/actions.ts:97` | string | No pudimos preparar la subida. Probá de nuevo. | ✓ |
| `features/admin/media/server.ts:28` | string | La foto no es válida. Volvé a subirla. | F7 |
| `features/admin/media/server.ts:36` | string | No encontramos la foto subida. Probá de nuevo. | ✓ |
| `features/admin/media/server.ts:43` | string | La foto pesa más de 8 MB. Probá con una más liviana. | ✓ |
| `features/admin/media/server.ts:44` | string | Esa imagen no sirve: subí una foto JPG, PNG, WebP o AVIF. | F8 |
| `features/admin/media/server.ts:54` | string | El video no es válido. Volvé a subirlo. | F9 |
| `features/admin/media/server.ts:61` | string | No encontramos el video subido. Probá de nuevo. | ✓ |
| `features/admin/media/server.ts:68` | string | El video pesa más de 50 MB. Probá con uno más corto o más liviano. | ✓ |
| `features/admin/media/server.ts:69` | string | Ese video no sirve: subí un video MP4 o WebM. | ✓ |
| `features/admin/media/upload.ts:42` | string | No pudimos subir la foto. Revisá tu conexión y probá de nuevo. | ✓ |
| `features/admin/media/upload.ts:63` | string | No pudimos subir el video. Revisá tu conexión y probá de nuevo. | ✓ |
| `features/admin/menu/actions.ts:32` | string | Tu sesión terminó. Volvé a ingresar. | ✓ |
| `features/admin/menu/actions.ts:33` | string | Esta sección tiene productos o subsecciones. Movelos o eliminalos primero. | K3 |
| `features/admin/menu/actions.ts:52` | string | Ya existe algo con ese nombre. Probá con otro. | K9 |
| `features/admin/menu/actions.ts:54` | string | Algún dato no es válido. Revisá el formulario. | I12 |
| `features/admin/menu/actions.ts:56` | string | No tenés permiso para hacer esto. | I14 |
| `features/admin/menu/actions.ts:71` | string | Revisá los datos. | I13 |
| `features/admin/menu/actions.ts:134` | string | Una sección no puede estar dentro de sí misma. | K10 |
| `features/admin/menu/actions.ts:145` | string | No encontramos esa sección. Recargá la página. | ✓ |
| `features/admin/menu/actions.ts:180` | string | La carta tiene un solo nivel: una subsección va dentro de una sección principal, y una sección con subsecciones no puede pasar a ser subsección. | K11 |
| `features/admin/menu/actions.ts:185` | string | No pudimos guardar la sección. Probá de nuevo. | ✓ |
| `features/admin/menu/actions.ts:210` | string | No encontramos esa sección. Recargá la página. | ✓ |
| `features/admin/menu/actions.ts:221` | string | No pudimos eliminar la sección. | K12 |
| `features/admin/menu/actions.ts:223` | string | No encontramos esa sección. Recargá la página. | ✓ |
| `features/admin/menu/actions.ts:239` | string | No pudimos cambiar la visibilidad. | K13 |
| `features/admin/menu/actions.ts:248` | string | No pudimos guardar el orden. | K12 |
| `features/admin/menu/actions.ts:279` | string | No encontramos ese producto. Recargá la página. | ✓ |
| `features/admin/menu/actions.ts:320` | string | No pudimos guardar el producto. Probá de nuevo. | ✓ |
| `features/admin/menu/actions.ts:346` | string | No pudimos eliminar el producto. | K12 |
| `features/admin/menu/actions.ts:347` | string | No encontramos ese producto. Recargá la página. | ✓ |
| `features/admin/menu/actions.ts:369` | string | No pudimos cambiar el producto de sección. | K12 |
| `features/admin/menu/actions.ts:385` | string | No pudimos cambiar el stock. | K14 |
| `features/admin/menu/actions.ts:403` | string | No pudimos cambiar la visibilidad. | K13 |
| `features/admin/menu/actions.ts:424` | string | No pudimos guardar el precio. | K12 |
| `features/admin/menu/components/carta-index.tsx:59` | attr:eyebrow | Carta | ✓ |
| `features/admin/menu/components/carta-index.tsx:60` | attr:title | La carta | ✓ |
| `features/admin/menu/components/carta-index.tsx:61` | attr:description | Tocá una sección para ver sus productos. Los cambios se ven en la web al instante. | K1 |
| `features/admin/menu/components/carta-index.tsx:65` | jsx | Nueva sección | ✓ |
| `features/admin/menu/components/carta-index.tsx:68` | jsx | Nuevo producto | ✓ |
| `features/admin/menu/components/carta-index.tsx:81` | attr:placeholder | Buscar un producto, un ingrediente o una sección | ✓ |
| `features/admin/menu/components/carta-index.tsx:82` | attr:aria-label | Buscar en la carta | ✓ |
| `features/admin/menu/components/carta-index.tsx:88` | attr:aria-label | Borrar la búsqueda | ✓ |
| `features/admin/menu/components/carta-index.tsx:97` | attr:aria-label | Filtrar productos | ✓ |
| `features/admin/menu/components/carta-index.tsx:122` | attr:aria-live | polite | *técnico* |
| `features/admin/menu/components/carta-index.tsx:122` | attr:aria-label | Resultados | ✓ |
| `features/admin/menu/components/carta-index.tsx:125` | string | No encontramos productos con esa búsqueda. | ✓ |
| `features/admin/menu/components/carta-index.tsx:141` | attr:aria-label | Secciones de la carta | ✓ |
| `features/admin/menu/components/carta-index.tsx:170` | jsx | Oculta | ✓ |
| `features/admin/menu/components/carta-index.tsx:176` | template | · ${counts.children} ${counts.children === 1 ? "subsección" : "subsecciones"} | ✓ |
| `features/admin/menu/components/menu-editor.tsx:183` | string | ¿Descartar los cambios? | ✓ |
| `features/admin/menu/components/menu-editor.tsx:184` | string | Tenés cambios sin guardar. Si cerrás ahora se pierden. | ✓ |
| `features/admin/menu/components/menu-editor.tsx:185` | string | Descartar | ✓ |
| `features/admin/menu/components/menu-editor.tsx:186` | string | Seguir editando | ✓ |
| `features/admin/menu/components/menu-editor.tsx:205` | string | Producto movido | ✓ |
| `features/admin/menu/components/menu-editor.tsx:206` | template | «${product.name}» ahora está en ${sectionPath(menu.sections, categoryId)}. | ✓ |
| `features/admin/menu/components/menu-editor.tsx:208` | string | No se pudo mover | ✓ |
| `features/admin/menu/components/menu-editor.tsx:225` | string | Editar producto | ✓ |
| `features/admin/menu/components/menu-editor.tsx:225` | string | Nuevo producto | ✓ |
| `features/admin/menu/components/menu-editor.tsx:228` | string | Editar sección | ✓ |
| `features/admin/menu/components/menu-editor.tsx:230` | string | Nueva subsección | ✓ |
| `features/admin/menu/components/menu-editor.tsx:231` | string | Nueva sección | ✓ |
| `features/admin/menu/components/menu-editor.tsx:232` | string | Cambiar de sección | ✓ |
| `features/admin/menu/components/menu-editor.tsx:244` | template | ¿A qué sección pasa «${sheet.product.name}»? | ✓ |
| `features/admin/menu/components/menu-editor.tsx:335` | jsx | Está acá | ✓ |
| `features/admin/menu/components/menu-editor.tsx:348` | jsx | Crear sección | ✓ |
| `features/admin/menu/components/menu-items.tsx:36` | string | Mañana | ✓ |
| `features/admin/menu/components/menu-items.tsx:37` | string | Mediodía | ✓ |
| `features/admin/menu/components/menu-items.tsx:38` | string | Tarde / Noche | ✓ |
| `features/admin/menu/components/menu-items.tsx:74` | jsx | Hereda: | K2 |
| `features/admin/menu/components/menu-items.tsx:137` | attr:tone | olive | *técnico* |
| `features/admin/menu/components/menu-items.tsx:137` | jsx | De la casa | ✓ |
| `features/admin/menu/components/menu-items.tsx:140` | jsx | Oculto | ✓ |
| `features/admin/menu/components/menu-items.tsx:143` | attr:tone | warning | *técnico* |
| `features/admin/menu/components/menu-items.tsx:143` | jsx | Sin stock hoy | ✓ |
| `features/admin/menu/components/menu-items.tsx:181` | template | No se puede eliminar «${section.name}» | ✓ |
| `features/admin/menu/components/menu-items.tsx:182` | template | Tiene ${parts.join(" y ")}. Movelos o eliminalos primero. | K3 |
| `features/admin/menu/components/menu-items.tsx:187` | template | ¿Eliminar «${section.name}»? | ✓ |
| `features/admin/menu/components/menu-items.tsx:189` | string | La sección está vacía. Se borra junto con la foto del banner. No se puede deshacer. | K5 |
| `features/admin/menu/components/menu-items.tsx:190` | string | Eliminar | K4 |
| `features/admin/menu/components/menu-items.tsx:196` | string | No se pudo eliminar | ✓ |
| `features/admin/menu/components/menu-items.tsx:199` | string | Sección eliminada | K6 |
| `features/admin/menu/components/menu-items.tsx:212` | string | Sección oculta | K7 |
| `features/admin/menu/components/menu-items.tsx:212` | string | Sección visible | K7 |
| `features/admin/menu/components/menu-items.tsx:213` | string | Ya no aparece en la web. | ✓ |
| `features/admin/menu/components/menu-items.tsx:213` | string | Ya se ve en la web. | ✓ |
| `features/admin/menu/components/menu-items.tsx:215` | string | No se pudo ocultar | ✓ |
| `features/admin/menu/components/menu-items.tsx:215` | string | No se pudo mostrar | ✓ |
| `features/admin/menu/components/menu-items.tsx:222` | template | Opciones de la sección ${section.name} | ✓ |
| `features/admin/menu/components/menu-items.tsx:233` | jsx | Editar sección | K8 |
| `features/admin/menu/components/menu-items.tsx:237` | jsx | Ver en la web | ✓ |
| `features/admin/menu/components/menu-items.tsx:242` | string | Ocultar de la carta | ✓ |
| `features/admin/menu/components/menu-items.tsx:242` | string | Mostrar en la carta | ✓ |
| `features/admin/menu/components/menu-items.tsx:245` | attr:tone | danger | *técnico* |
| `features/admin/menu/components/menu-items.tsx:246` | jsx | Eliminar sección | K8 |
| `features/admin/menu/components/menu-items.tsx:276` | string | No se pudo reordenar | ✓ |
| `features/admin/menu/components/menu-items.tsx:291` | template | Subir ${section.name} | ✓ |
| `features/admin/menu/components/menu-items.tsx:300` | template | Bajar ${section.name} | ✓ |
| `features/admin/menu/components/price-inline.tsx:41` | string | No se guardó el precio | ✓ |
| `features/admin/menu/components/price-inline.tsx:48` | string | Precio actualizado | ✓ |
| `features/admin/menu/components/price-inline.tsx:50` | template | «${productName}» quedó sin precio. | ✓ |
| `features/admin/menu/components/price-inline.tsx:51` | template | «${productName}» ahora cuesta ${formatPrice(result.data.price)}. | ✓ |
| `features/admin/menu/components/price-inline.tsx:57` | jsx | Precio de | ✓ |
| `features/admin/menu/components/price-inline.tsx:65` | attr:placeholder | Sin precio | ✓ |
| `features/admin/menu/components/price-inline.tsx:70` | string | Enter | *técnico* |
| `features/admin/menu/components/price-inline.tsx:71` | string | Escape | *técnico* |
| `features/admin/menu/components/product-form.tsx:98` | string | Subiendo foto… | ✓ |
| `features/admin/menu/components/product-form.tsx:112` | string | Producto guardado | ✓ |
| `features/admin/menu/components/product-form.tsx:112` | string | Producto creado | ✓ |
| `features/admin/menu/components/product-form.tsx:113` | string | Ya se ve en la web. | ✓ |
| `features/admin/menu/components/product-form.tsx:113` | string | Está oculto: no aparece en la web. | ✓ |
| `features/admin/menu/components/product-form.tsx:126` | attr:label | Foto del producto | ✓ |
| `features/admin/menu/components/product-form.tsx:127` | attr:hint | Una foto horizontal se ve mejor (la tarjeta es 4:3). | P1 |
| `features/admin/menu/components/product-form.tsx:132` | string | Imagen ilustrativa (todavía sin foto propia) | P2 |
| `features/admin/menu/components/product-form.tsx:133` | string | Foto por defecto | P3 |
| `features/admin/menu/components/product-form.tsx:141` | attr:label | Nombre | ✓ |
| `features/admin/menu/components/product-form.tsx:152` | attr:label | Sección | ✓ |
| `features/admin/menu/components/product-form.tsx:160` | jsx | Elegí una sección | ✓ |
| `features/admin/menu/components/product-form.tsx:165` | string | (oculta) | ✓ |
| `features/admin/menu/components/product-form.tsx:173` | attr:label | Precio | ✓ |
| `features/admin/menu/components/product-form.tsx:174` | attr:hint | Solo números, por ejemplo 8500. Dejalo vacío si todavía no tiene precio. | ✓ |
| `features/admin/menu/components/product-form.tsx:198` | attr:label | Descripción | ✓ |
| `features/admin/menu/components/product-form.tsx:199` | attr:hint | Una o dos frases que lo presenten. | P4 |
| `features/admin/menu/components/product-form.tsx:213` | attr:label | Ingredientes | ✓ |
| `features/admin/menu/components/product-form.tsx:214` | attr:hint | Separalos con comas. Es opcional. | P5 |
| `features/admin/menu/components/product-form.tsx:228` | attr:title | De la casa | ✓ |
| `features/admin/menu/components/product-form.tsx:229` | attr:description | Lo destaca con la etiqueta «De la casa». | P6 |
| `features/admin/menu/components/product-form.tsx:238` | attr:aria-label | De la casa | ✓ |
| `features/admin/menu/components/product-form.tsx:245` | attr:title | Visible en la carta | ✓ |
| `features/admin/menu/components/product-form.tsx:246` | attr:description | Si lo apagás no aparece en la web (por ejemplo, un producto de temporada). | ✓ |
| `features/admin/menu/components/product-form.tsx:255` | attr:aria-label | Visible en la carta | ✓ |
| `features/admin/menu/components/product-form.tsx:275` | jsx | Cancelar | ✓ |
| `features/admin/menu/components/product-form.tsx:279` | string | Guardando… | ✓ |
| `features/admin/menu/components/product-form.tsx:281` | string | Guardar cambios | ✓ |
| `features/admin/menu/components/product-form.tsx:282` | string | Crear producto | ✓ |
| `features/admin/menu/components/product-menu.tsx:45` | string | (max-width: 767px) | *técnico* |
| `features/admin/menu/components/product-menu.tsx:54` | string | No se pudo completar | P8 |
| `features/admin/menu/components/product-menu.tsx:72` | template | ¿Eliminar «${product.name}»? | ✓ |
| `features/admin/menu/components/product-menu.tsx:74` | string | Se borra de la carta junto con su foto. No se puede deshacer. | ✓ |
| `features/admin/menu/components/product-menu.tsx:75` | string | Se borra de la carta. No se puede deshacer. | ✓ |
| `features/admin/menu/components/product-menu.tsx:76` | string | Eliminar | P7 |
| `features/admin/menu/components/product-menu.tsx:82` | string | Producto eliminado | ✓ |
| `features/admin/menu/components/product-menu.tsx:82` | string | Ya no aparece en la web. | ✓ |
| `features/admin/menu/components/product-menu.tsx:89` | template | Opciones de ${product.name} | ✓ |
| `features/admin/menu/components/product-menu.tsx:100` | jsx | Editar | ✓ |
| `features/admin/menu/components/product-menu.tsx:105` | jsx | Cambiar de sección | ✓ |
| `features/admin/menu/components/product-menu.tsx:110` | jsx | Cambiar de sección | ✓ |
| `features/admin/menu/components/product-menu.tsx:117` | jsx | Mover a | ✓ |
| `features/admin/menu/components/product-menu.tsx:128` | attr:aria-label | Está acá | ✓ |
| `features/admin/menu/components/product-menu.tsx:139` | jsx | Crear sección | ✓ |
| `features/admin/menu/components/product-menu.tsx:151` | string | Disponible otra vez | ✓ |
| `features/admin/menu/components/product-menu.tsx:151` | template | «${product.name}» ya se ve normal en la carta. | ✓ |
| `features/admin/menu/components/product-menu.tsx:152` | string | No se pudo marcar como disponible | ✓ |
| `features/admin/menu/components/product-menu.tsx:156` | jsx | Disponible otra vez | ✓ |
| `features/admin/menu/components/product-menu.tsx:164` | string | Sin stock por hoy | ✓ |
| `features/admin/menu/components/product-menu.tsx:164` | string | Se ve atenuado en la carta y mañana vuelve solo. | ✓ |
| `features/admin/menu/components/product-menu.tsx:165` | string | No se pudo marcar sin stock | ✓ |
| `features/admin/menu/components/product-menu.tsx:169` | jsx | Sin stock por hoy | ✓ |
| `features/admin/menu/components/product-menu.tsx:179` | string | Producto oculto | ✓ |
| `features/admin/menu/components/product-menu.tsx:179` | string | Ya no aparece en la web. | ✓ |
| `features/admin/menu/components/product-menu.tsx:180` | string | No se pudo ocultar | ✓ |
| `features/admin/menu/components/product-menu.tsx:184` | jsx | Ocultar de la carta | ✓ |
| `features/admin/menu/components/product-menu.tsx:192` | string | Producto visible | ✓ |
| `features/admin/menu/components/product-menu.tsx:192` | string | Ya se ve en la web. | ✓ |
| `features/admin/menu/components/product-menu.tsx:193` | string | No se pudo mostrar | ✓ |
| `features/admin/menu/components/product-menu.tsx:197` | jsx | Mostrar en la carta | ✓ |
| `features/admin/menu/components/product-menu.tsx:202` | attr:tone | danger | *técnico* |
| `features/admin/menu/components/product-menu.tsx:203` | jsx | Eliminar | ✓ |
| `features/admin/menu/components/section-detail.tsx:26` | jsx | Esta sección ya no existe. | ✓ |
| `features/admin/menu/components/section-detail.tsx:28` | jsx | Volver a la carta | ✓ |
| `features/admin/menu/components/section-detail.tsx:41` | attr:aria-label | Ubicación | ✓ |
| `features/admin/menu/components/section-detail.tsx:47` | string | La carta | ✓ |
| `features/admin/menu/components/section-detail.tsx:61` | template | Subsección de ${parent.name} | ✓ |
| `features/admin/menu/components/section-detail.tsx:61` | string | Sección de la carta | ✓ |
| `features/admin/menu/components/section-detail.tsx:73` | jsx | Editar sección | ✓ |
| `features/admin/menu/components/section-detail.tsx:79` | jsx | Agregar producto | ✓ |
| `features/admin/menu/components/section-detail.tsx:83` | jsx | Oculta | ✓ |
| `features/admin/menu/components/section-detail.tsx:119` | jsx | Nueva subsección | ✓ |
| `features/admin/menu/components/section-detail.tsx:137` | jsx | Oculta | ✓ |
| `features/admin/menu/components/section-detail.tsx:140` | attr:layout | row | *técnico* |
| `features/admin/menu/components/section-detail.tsx:152` | jsx | Sin productos todavía: no se ve en la web hasta que agregues uno. | ✓ |
| `features/admin/menu/components/section-detail.tsx:160` | jsx | Agregar producto en | ✓ |
| `features/admin/menu/components/section-detail.tsx:170` | jsx | Esta sección todavía no tiene productos, así que no se ve en la web. | ✓ |
| `features/admin/menu/components/section-detail.tsx:173` | jsx | Agregar el primero | ✓ |
| `features/admin/menu/components/section-form.tsx:119` | string | Subiendo foto… | ✓ |
| `features/admin/menu/components/section-form.tsx:136` | string | Subsección | ✓ |
| `features/admin/menu/components/section-form.tsx:136` | string | Sección | ✓ |
| `features/admin/menu/components/section-form.tsx:140` | string | Se ve en la carta de la web cuando tenga al menos un producto. | ✓ |
| `features/admin/menu/components/section-form.tsx:141` | string | Está oculta: no aparece en la web. | ✓ |
| `features/admin/menu/components/section-form.tsx:153` | jsx | Así se ve dentro de « | ✓ |
| `features/admin/menu/components/section-form.tsx:159` | string | Nombre de la subsección | ✓ |
| `features/admin/menu/components/section-form.tsx:167` | jsx | Acá abajo van sus productos. | ✓ |
| `features/admin/menu/components/section-form.tsx:174` | jsx | Así se ve en la carta | ✓ |
| `features/admin/menu/components/section-form.tsx:186` | string | Título de la sección | S6 |
| `features/admin/menu/components/section-form.tsx:193` | attr:label | Foto del banner | S1 |
| `features/admin/menu/components/section-form.tsx:194` | attr:hint | Se ve a la derecha del título. Una foto horizontal funciona mejor. | S2 |
| `features/admin/menu/components/section-form.tsx:196` | string | Imagen ilustrativa | S3 |
| `features/admin/menu/components/section-form.tsx:199` | attr:aspect | banner | *técnico* |
| `features/admin/menu/components/section-form.tsx:206` | string | Nombre de la subsección | S6 |
| `features/admin/menu/components/section-form.tsx:206` | string | Título | S6 |
| `features/admin/menu/components/section-form.tsx:221` | attr:label | Texto breve | ✓ |
| `features/admin/menu/components/section-form.tsx:224` | string | Opcional. Una frase que explique qué hay en esta subsección. | S4 |
| `features/admin/menu/components/section-form.tsx:225` | string | Una frase que presente la sección, debajo del título. | S5 |
| `features/admin/menu/components/section-form.tsx:240` | attr:label | ¿Va dentro de otra sección? | ✓ |
| `features/admin/menu/components/section-form.tsx:243` | string | Esta sección tiene subsecciones, así que es una sección principal. | ✓ |
| `features/admin/menu/components/section-form.tsx:244` | string | Elegí una solo si es una subsección (por ejemplo, «Menú del día» dentro de «Almuerzos»). | S7 |
| `features/admin/menu/components/section-form.tsx:254` | jsx | No, es una sección principal | ✓ |
| `features/admin/menu/components/section-form.tsx:257` | jsx | Sí, dentro de | ✓ |
| `features/admin/menu/components/section-form.tsx:264` | jsx | Momentos del día | ✓ |
| `features/admin/menu/components/section-form.tsx:312` | template | Si no elegís ninguno, usa los de «${parent.name}». | S9 |
| `features/admin/menu/components/section-form.tsx:313` | string | Las tarjetas de la home filtran la carta por momento. Sin ninguno, la sección aparece solo en la carta completa. | S8 |
| `features/admin/menu/components/section-form.tsx:318` | attr:title | Visible en la carta | ✓ |
| `features/admin/menu/components/section-form.tsx:319` | attr:description | Si la apagás, la sección y sus productos no aparecen en la web. | ✓ |
| `features/admin/menu/components/section-form.tsx:328` | attr:aria-label | Visible en la carta | ✓ |
| `features/admin/menu/components/section-form.tsx:347` | jsx | Cancelar | ✓ |
| `features/admin/menu/components/section-form.tsx:351` | string | Guardando… | ✓ |
| `features/admin/menu/components/section-form.tsx:353` | string | Guardar cambios | ✓ |
| `features/admin/menu/components/section-form.tsx:355` | string | Crear subsección | ✓ |
| `features/admin/menu/components/section-form.tsx:356` | string | Crear sección | ✓ |
| `features/admin/menu/schemas.ts:20` | string | Poné un título. | ✓ |
| `features/admin/menu/schemas.ts:21` | string | El título es muy largo (máximo 120 caracteres). | ✓ |
| `features/admin/menu/schemas.ts:22` | string | El texto es muy largo (máximo 300 caracteres). | ✓ |
| `features/admin/menu/schemas.ts:27` | string | Elegí una sección válida. | P9 |
| `features/admin/menu/schemas.ts:39` | string | Escribí el precio solo con números (por ejemplo 8500). | ✓ |
| `features/admin/menu/schemas.ts:41` | string | El precio no puede ser negativo. | ✓ |
| `features/admin/menu/schemas.ts:42` | string | El precio es demasiado alto. | P10 |
| `features/admin/menu/schemas.ts:45` | string | Elegí una sección. | ✓ |
| `features/admin/menu/schemas.ts:49` | string | Poné el nombre del producto. | ✓ |
| `features/admin/menu/schemas.ts:50` | string | El nombre es muy largo (máximo 120 caracteres). | ✓ |
| `features/admin/menu/schemas.ts:51` | string | La descripción es muy larga (máximo 1000 caracteres). | ✓ |
| `features/admin/menu/schemas.ts:52` | string | Los ingredientes son muy largos (máximo 500 caracteres). | ✓ |
| `features/admin/menu/tree.ts:42` | string | Sin precio | ✓ |
| `features/admin/menu/tree.ts:43` | string | Sin foto propia | I4 |
| `features/admin/menu/tree.ts:44` | string | Ocultos | ✓ |
| `features/admin/menu/tree.ts:45` | string | Sin stock hoy | ✓ |
| `features/admin/news/actions.ts:38` | string | Tu sesión terminó. Volvé a ingresar. | ✓ |
| `features/admin/news/actions.ts:39` | string | No encontramos esa novedad. Recargá la página. | ✓ |
| `features/admin/news/actions.ts:56` | string | Algún dato no es válido. Revisá el formulario. | I12 |
| `features/admin/news/actions.ts:58` | string | No tenés permiso para hacer esto. | I14 |
| `features/admin/news/actions.ts:73` | string | Revisá los datos. | I13 |
| `features/admin/news/actions.ts:180` | string | No pudimos guardar la novedad. Probá de nuevo. | ✓ |
| `features/admin/news/actions.ts:192` | string | No pudimos guardar la novedad. Probá de nuevo. | ✓ |
| `features/admin/news/actions.ts:221` | string | PGRST116 | *técnico* |
| `features/admin/news/actions.ts:222` | string | No pudimos cambiar el estado. Probá de nuevo. | ✓ |
| `features/admin/news/actions.ts:249` | string | No pudimos eliminarla. Probá de nuevo. | ✓ |
| `features/admin/news/components/layout-picker.tsx:25` | jsx | Diseño de la tarjeta | ✓ |
| `features/admin/news/components/layout-picker.tsx:27` | jsx | Cómo se ve en la lista de Novedades. En el celular la foto va siempre arriba. | ✓ |
| `features/admin/news/components/news-board.tsx:71` | string | ¿Descartar los cambios? | ✓ |
| `features/admin/news/components/news-board.tsx:72` | string | Tenés cambios sin guardar. Si cerrás ahora se pierden. | ✓ |
| `features/admin/news/components/news-board.tsx:73` | string | Descartar | ✓ |
| `features/admin/news/components/news-board.tsx:74` | string | Seguir editando | ✓ |
| `features/admin/news/components/news-board.tsx:87` | jsx | Nueva novedad | ✓ |
| `features/admin/news/components/news-board.tsx:93` | jsx | Todavía no hay novedades | ✓ |
| `features/admin/news/components/news-board.tsx:95` | jsx | Publicá un evento, una promoción o una propuesta especial. Mientras no haya ninguna publicada, «Novedades» no aparece en el menú de la web. | ✓ |
| `features/admin/news/components/news-board.tsx:100` | attr:aria-label | Novedades | ✓ |
| `features/admin/news/components/news-board.tsx:112` | string | Editar novedad | ✓ |
| `features/admin/news/components/news-board.tsx:112` | string | Nueva novedad | ✓ |
| `features/admin/news/components/news-board.tsx:113` | attr:description | Foto o video, título, descripción y un mensaje final. Solo se ven las publicadas. | N11 |
| `features/admin/news/components/news-board.tsx:143` | string | No se pudo publicar | N4 |
| `features/admin/news/components/news-board.tsx:143` | string | No se pudo ocultar | N4 |
| `features/admin/news/components/news-board.tsx:146` | string | Novedad publicada | N3 |
| `features/admin/news/components/news-board.tsx:146` | string | Novedad ocultada | N3 |
| `features/admin/news/components/news-board.tsx:147` | string | Ya se ve en la web. | N5 |
| `features/admin/news/components/news-board.tsx:147` | string | Ya no se ve en la web. Queda guardada como borrador. | N5 |
| `features/admin/news/components/news-board.tsx:153` | template | ¿Eliminar «${post.title}»? | ✓ |
| `features/admin/news/components/news-board.tsx:154` | template | Se borra junto con ${post.mediaType === "video" ? "el video y su portada" : "su foto"}. No se puede deshacer. | ✓ |
| `features/admin/news/components/news-board.tsx:155` | string | Eliminar | N10 |
| `features/admin/news/components/news-board.tsx:156` | string | Cancelar | ✓ |
| `features/admin/news/components/news-board.tsx:162` | string | No se pudo eliminar | ✓ |
| `features/admin/news/components/news-board.tsx:163` | string | Novedad eliminada | ✓ |
| `features/admin/news/components/news-board.tsx:163` | string | Ya no aparece en la web. | ✓ |
| `features/admin/news/components/news-board.tsx:180` | template | Editar «${post.title}» | ✓ |
| `features/admin/news/components/news-board.tsx:205` | string | Publicada | N6 |
| `features/admin/news/components/news-board.tsx:205` | string | Borrador | N6 |
| `features/admin/news/components/news-board.tsx:212` | template | Evento · ${date} | ✓ |
| `features/admin/news/components/news-board.tsx:214` | template | Publicada el ${date.toLowerCase()} | ✓ |
| `features/admin/news/components/news-board.tsx:215` | string | Todavía no se publicó | ✓ |
| `features/admin/news/components/news-board.tsx:221` | template | Opciones de ${post.title} | ✓ |
| `features/admin/news/components/news-board.tsx:229` | jsx | Editar | ✓ |
| `features/admin/news/components/news-board.tsx:234` | jsx | Ocultar | N2 |
| `features/admin/news/components/news-board.tsx:238` | jsx | Publicar | ✓ |
| `features/admin/news/components/news-board.tsx:244` | jsx | Ver en la web | ✓ |
| `features/admin/news/components/news-board.tsx:249` | jsx | Eliminar | ✓ |
| `features/admin/news/components/news-form.tsx:115` | string | Subiendo foto… | ✓ |
| `features/admin/news/components/news-form.tsx:126` | string | Subiendo portada… | ✓ |
| `features/admin/news/components/news-form.tsx:134` | string | Subiendo video… | ✓ |
| `features/admin/news/components/news-form.tsx:160` | string | Novedad guardada | ✓ |
| `features/admin/news/components/news-form.tsx:160` | string | Novedad publicada | ✓ |
| `features/admin/news/components/news-form.tsx:161` | string | Ya se ve en la web. | ✓ |
| `features/admin/news/components/news-form.tsx:165` | string | Novedad ocultada | N3, N9 |
| `features/admin/news/components/news-form.tsx:165` | string | Borrador guardado | N3, N9 |
| `features/admin/news/components/news-form.tsx:166` | string | No se ve en la web hasta que la publiques. | ✓ |
| `features/admin/news/components/news-form.tsx:199` | attr:aria-label | Modo | ✓ |
| `features/admin/news/components/news-form.tsx:207` | jsx | Datos | ✓ |
| `features/admin/news/components/news-form.tsx:214` | jsx | Vista previa | ✓ |
| `features/admin/news/components/news-form.tsx:230` | jsx | Foto o video | ✓ |
| `features/admin/news/components/news-form.tsx:234` | string | Foto | ✓ |
| `features/admin/news/components/news-form.tsx:235` | string | Video | ✓ |
| `features/admin/news/components/news-form.tsx:264` | attr:label | Foto | ✓ |
| `features/admin/news/components/news-form.tsx:265` | attr:hint | Obligatoria. Una foto horizontal se ve mejor. | ✓ |
| `features/admin/news/components/news-form.tsx:274` | attr:label | Video | ✓ |
| `features/admin/news/components/news-form.tsx:275` | attr:hint | Obligatorio. En la web no arranca solo ni con sonido: se reproduce al tocarlo. | ✓ |
| `features/admin/news/components/news-form.tsx:281` | attr:label | Portada del video | ✓ |
| `features/admin/news/components/news-form.tsx:282` | attr:hint | Obligatoria. Es la imagen que se ve antes de reproducirlo y en la lista. | ✓ |
| `features/admin/news/components/news-form.tsx:298` | attr:label | Título | ✓ |
| `features/admin/news/components/news-form.tsx:303` | attr:placeholder | Noche de chicas | ✓ |
| `features/admin/news/components/news-form.tsx:313` | attr:label | Descripción | ✓ |
| `features/admin/news/components/news-form.tsx:314` | template | Contá de qué se trata. Para separar párrafos, dejá una línea en blanco (hasta ${NEWS_LIMITS.description} caracteres). | ✓ |
| `features/admin/news/components/news-form.tsx:329` | attr:label | Fecha del evento | ✓ |
| `features/admin/news/components/news-form.tsx:330` | attr:hint | Opcional. Si es un evento con fecha, se muestra arriba del título. | ✓ |
| `features/admin/news/components/news-form.tsx:345` | attr:label | Mensaje final | ✓ |
| `features/admin/news/components/news-form.tsx:346` | attr:hint | Opcional. Una frase destacada al cierre, por ejemplo «¡Te esperamos!». | ✓ |
| `features/admin/news/components/news-form.tsx:379` | jsx | Cancelar | ✓ |
| `features/admin/news/components/news-form.tsx:390` | string | Guardando… | ✓ |
| `features/admin/news/components/news-form.tsx:392` | string | Ocultar de la web | N7 |
| `features/admin/news/components/news-form.tsx:393` | string | Guardar borrador | N8 |
| `features/admin/news/components/news-form.tsx:402` | string | Publicando… | ✓ |
| `features/admin/news/components/news-form.tsx:404` | string | Guardar cambios | ✓ |
| `features/admin/news/components/news-form.tsx:405` | string | Publicar | ✓ |
| `features/admin/news/components/news-form.tsx:462` | jsx | Para ver la vista previa, elegí la foto (o el video y su portada). | ✓ |
| `features/admin/news/components/news-form.tsx:480` | attr:aria-label | Vista previa | ✓ |
| `features/admin/news/components/news-form.tsx:482` | jsx | Así se ve en Novedades: la novedad completa está en su tarjeta (no tiene una página aparte). | ✓ |
| `features/admin/news/components/news-form.tsx:485` | jsx | En la computadora | ✓ |
| `features/admin/news/components/news-form.tsx:489` | jsx | En el celular | ✓ |
| `features/admin/news/schemas.ts:11` | string | Escribí un título. | ✓ |
| `features/admin/news/schemas.ts:12` | template | El título es muy largo (máximo ${NEWS_LIMITS.title}). | ✓ |
| `features/admin/news/schemas.ts:16` | string | Escribí la descripción. | ✓ |
| `features/admin/news/schemas.ts:18` | template | La descripción es muy larga (máximo ${NEWS_LIMITS.description} caracteres). | ✓ |
| `features/admin/news/schemas.ts:22` | template | El mensaje final es muy largo (máximo ${NEWS_LIMITS.closingMessage} caracteres). | ✓ |
| `features/admin/news/schemas.ts:25` | string | Elegí una fecha válida. | ✓ |
| `features/admin/news/schemas.ts:37` | string | Subí una foto o un video. | ✓ |
| `features/admin/news/schemas.ts:38` | string | El video necesita una portada (una foto). | ✓ |
| `features/admin/specials/actions.ts:22` | string | Tu sesión terminó. Volvé a ingresar. | ✓ |
| `features/admin/specials/actions.ts:23` | string | No encontramos ese espacio. Recargá la página. | D5 |
| `features/admin/specials/actions.ts:43` | string | Algún dato no es válido. Revisá el formulario. | I12 |
| `features/admin/specials/actions.ts:45` | string | No tenés permiso para hacer esto. | I14 |
| `features/admin/specials/actions.ts:60` | string | Revisá los datos. | I13 |
| `features/admin/specials/actions.ts:82` | string | Momento no válido. | D7 |
| `features/admin/specials/actions.ts:117` | string | No pudimos guardar el plato. Probá de nuevo. | ✓ |
| `features/admin/specials/actions.ts:136` | string | Momento no válido. | D7 |
| `features/admin/specials/actions.ts:155` | string | No pudimos cambiar el estado. Probá de nuevo. | ✓ |
| `features/admin/specials/actions.ts:166` | string | Momento no válido. | D7 |
| `features/admin/specials/actions.ts:190` | string | No pudimos vaciar el espacio. Probá de nuevo. | D6 |
| `features/admin/specials/components/special-form.tsx:109` | string | Subiendo foto… | ✓ |
| `features/admin/specials/components/special-form.tsx:130` | string | Plato guardado | ✓ |
| `features/admin/specials/components/special-form.tsx:130` | string | Plato publicado | ✓ |
| `features/admin/specials/components/special-form.tsx:131` | template | Ya se ve en la web (${label}). | ✓ |
| `features/admin/specials/components/special-form.tsx:135` | string | Plato quitado de la web | ✓ |
| `features/admin/specials/components/special-form.tsx:135` | string | Plato guardado | ✓ |
| `features/admin/specials/components/special-form.tsx:136` | string | No se ve en la web hasta que lo publiques. | ✓ |
| `features/admin/specials/components/special-form.tsx:156` | attr:aria-label | Modo | ✓ |
| `features/admin/specials/components/special-form.tsx:164` | jsx | Datos | ✓ |
| `features/admin/specials/components/special-form.tsx:171` | jsx | Vista previa | ✓ |
| `features/admin/specials/components/special-form.tsx:177` | jsx | Así se ve en la web (en un celular). | ✓ |
| `features/admin/specials/components/special-form.tsx:185` | attr:label | Foto del plato | ✓ |
| `features/admin/specials/components/special-form.tsx:186` | attr:hint | Obligatoria para publicar. Una foto horizontal o cuadrada se ve mejor. | ✓ |
| `features/admin/specials/components/special-form.tsx:194` | attr:label | Título | ✓ |
| `features/admin/specials/components/special-form.tsx:195` | attr:hint | Obligatorio para publicar. | ✓ |
| `features/admin/specials/components/special-form.tsx:210` | attr:label | Subtítulo | ✓ |
| `features/admin/specials/components/special-form.tsx:211` | attr:hint | Una línea que lo presente. Es opcional. | ✓ |
| `features/admin/specials/components/special-form.tsx:226` | attr:label | Texto | ✓ |
| `features/admin/specials/components/special-form.tsx:227` | attr:hint | Contá cómo es el plato. Es opcional. | ✓ |
| `features/admin/specials/components/special-form.tsx:241` | attr:label | Precio | ✓ |
| `features/admin/specials/components/special-form.tsx:242` | attr:hint | Opcional. Solo números, por ejemplo 12500. | ✓ |
| `features/admin/specials/components/special-form.tsx:266` | attr:label | Ingredientes | ✓ |
| `features/admin/specials/components/special-form.tsx:267` | template | Opcional. Escribilos como quieras, por ejemplo separados por comas (hasta ${MAX_INGREDIENTS_LENGTH} caracteres). | ✓ |
| `features/admin/specials/components/special-form.tsx:274` | attr:placeholder | Pan de masa madre, palta, huevo, tomates cherry… | ✓ |
| `features/admin/specials/components/special-form.tsx:301` | jsx | Cancelar | ✓ |
| `features/admin/specials/components/special-form.tsx:312` | string | Guardando… | ✓ |
| `features/admin/specials/components/special-form.tsx:314` | string | Quitar de la web | ✓ |
| `features/admin/specials/components/special-form.tsx:315` | string | Guardar sin publicar | ✓ |
| `features/admin/specials/components/special-form.tsx:324` | string | Publicando… | ✓ |
| `features/admin/specials/components/special-form.tsx:326` | string | Guardar cambios | ✓ |
| `features/admin/specials/components/special-form.tsx:327` | string | Publicar | ✓ |
| `features/admin/specials/components/special-form.tsx:376` | string | Título del plato | ✓ |
| `features/admin/specials/components/specials-board.tsx:70` | string | ¿Descartar los cambios? | ✓ |
| `features/admin/specials/components/specials-board.tsx:71` | string | Tenés cambios sin guardar. Si cerrás ahora se pierden. | ✓ |
| `features/admin/specials/components/specials-board.tsx:72` | string | Descartar | ✓ |
| `features/admin/specials/components/specials-board.tsx:73` | string | Seguir editando | ✓ |
| `features/admin/specials/components/specials-board.tsx:97` | template | Plato del día · ${momentLabel(current.moment)} | ✓ |
| `features/admin/specials/components/specials-board.tsx:100` | template | Se muestra primero de ${scheduleLabel(current.moment)} (hora de Córdoba). | D2 |
| `features/admin/specials/components/specials-board.tsx:140` | string | No se pudo publicar | ✓ |
| `features/admin/specials/components/specials-board.tsx:140` | string | No se pudo quitar | ✓ |
| `features/admin/specials/components/specials-board.tsx:144` | string | Plato publicado | ✓ |
| `features/admin/specials/components/specials-board.tsx:144` | string | Plato quitado de la web | ✓ |
| `features/admin/specials/components/specials-board.tsx:146` | template | Ya se ve en la web (${label.toLowerCase()}). | ✓ |
| `features/admin/specials/components/specials-board.tsx:147` | string | Ya no se ve en la web. Sus datos quedan guardados. | ✓ |
| `features/admin/specials/components/specials-board.tsx:153` | template | ¿Vaciar el plato de ${label.toLowerCase()}? | ✓ |
| `features/admin/specials/components/specials-board.tsx:155` | string | Se borran la foto y los textos, y deja de verse en la web. No se puede deshacer. | ✓ |
| `features/admin/specials/components/specials-board.tsx:156` | string | Vaciar | D3 |
| `features/admin/specials/components/specials-board.tsx:157` | string | Cancelar | ✓ |
| `features/admin/specials/components/specials-board.tsx:164` | string | No se pudo vaciar | ✓ |
| `features/admin/specials/components/specials-board.tsx:168` | string | Espacio vacío | D4 |
| `features/admin/specials/components/specials-board.tsx:169` | template | El plato de ${label.toLowerCase()} quedó listo para cargar uno nuevo. | ✓ |
| `features/admin/specials/components/specials-board.tsx:196` | jsx | Sin foto | ✓ |
| `features/admin/specials/components/specials-board.tsx:209` | string | Publicado | ✓ |
| `features/admin/specials/components/specials-board.tsx:209` | string | Sin publicar | ✓ |
| `features/admin/specials/components/specials-board.tsx:224` | jsx | Todavía no cargaste un plato para | ✓ |
| `features/admin/specials/components/specials-board.tsx:234` | string | Sin título | ✓ |
| `features/admin/specials/components/specials-board.tsx:251` | jsx | Para publicarlo falta | ✓ |
| `features/admin/specials/components/specials-board.tsx:259` | string | Cargar plato | ✓ |
| `features/admin/specials/components/specials-board.tsx:259` | string | Editar | ✓ |
| `features/admin/specials/components/specials-board.tsx:270` | jsx | Quitar de la web | ✓ |
| `features/admin/specials/components/specials-board.tsx:282` | jsx | Publicar | ✓ |
| `features/admin/specials/components/specials-board.tsx:298` | jsx | Ver en la web | ✓ |
| `features/admin/specials/components/specials-board.tsx:309` | jsx | Vaciar | ✓ |
| `features/admin/specials/schemas.ts:13` | string | El título es muy largo (máximo 120 caracteres). | ✓ |
| `features/admin/specials/schemas.ts:14` | string | El subtítulo es muy largo (máximo 160 caracteres). | ✓ |
| `features/admin/specials/schemas.ts:15` | string | El texto es muy largo (máximo 1000 caracteres). | ✓ |
| `features/admin/specials/schemas.ts:20` | template | Los ingredientes son muy largos (máximo ${MAX_INGREDIENTS_LENGTH} caracteres). | ✓ |
| `features/admin/specials/schemas.ts:26` | string | Para publicarlo necesita una foto y un título. | ✓ |
| `features/help/components/manual-view.tsx:71` | attr:placeholder | blur | *técnico* |
| `features/help/components/manual-view.tsx:103` | attr:aria-label | Temas del manual | ✓ |
| `features/help/components/manual-view.tsx:106` | jsx | Temas | ✓ |
| `features/help/manual.ts:92` | string | Manual del panel | ✓ |
| `features/help/manual.ts:96` | string | MANUAL-PANEL.md | *técnico* |
| `features/auth/actions.ts:21` | string | Email o contraseña incorrectos. | ✓ |
| `features/auth/actions.ts:33` | string | Demasiados intentos. Esperá unos minutos y volvé a probar. | ✓ |
| `features/auth/actions.ts:56` | string | Revisá los datos. | I9 |
| `features/auth/actions.ts:65` | string | Tu sesión terminó. Volvé a ingresar. | ✓ |
| `features/auth/actions.ts:67` | string | No pudimos verificar tu cuenta. | I10 |
| `features/auth/actions.ts:78` | string | Demasiados intentos. Esperá unos minutos y volvé a probar. | ✓ |
| `features/auth/actions.ts:80` | string | La contraseña actual no es correcta. | ✓ |
| `features/auth/actions.ts:87` | string | La nueva contraseña tiene que ser distinta de la actual. | ✓ |
| `features/auth/actions.ts:90` | string | No pudimos cambiar la contraseña. Probá de nuevo. | ✓ |
| `features/auth/components/login-form.tsx:36` | jsx | Email | ✓ |
| `features/auth/components/login-form.tsx:55` | jsx | Contraseña | ✓ |
| `features/auth/components/login-form.tsx:79` | string | Ingresando… | ✓ |
| `features/auth/components/login-form.tsx:79` | string | Ingresar | ✓ |
| `features/auth/components/logout-button.tsx:32` | jsx | Cerrar sesión | ✓ |
| `features/auth/components/password-form.tsx:17` | string | Contraseña actual | ✓ |
| `features/auth/components/password-form.tsx:18` | string | Nueva contraseña | ✓ |
| `features/auth/components/password-form.tsx:19` | string | Repetí la nueva contraseña | ✓ |
| `features/auth/components/password-form.tsx:45` | string | Contraseña actualizada | ✓ |
| `features/auth/components/password-form.tsx:45` | string | Cerramos la sesión en tus otros dispositivos. | ✓ |
| `features/auth/components/password-form.tsx:93` | jsx | Mostrar las contraseñas | ✓ |
| `features/auth/components/password-form.tsx:103` | string | Guardando… | ✓ |
| `features/auth/components/password-form.tsx:103` | string | Cambiar contraseña | ✓ |
| `features/auth/schemas.ts:5` | string | Ingresá un email válido. | ✓ |
| `features/auth/schemas.ts:6` | string | Ingresá tu contraseña. | ✓ |
| `features/auth/schemas.ts:16` | string | Al menos 12 caracteres, con mayúsculas, minúsculas y números. | ✓ |
| `features/auth/schemas.ts:20` | string | Tiene que tener al menos 12 caracteres. | ✓ |
| `features/auth/schemas.ts:21` | string | Es demasiado larga (máximo 72 caracteres). | ✓ |
| `features/auth/schemas.ts:22` | string | Sumá al menos una letra minúscula. | ✓ |
| `features/auth/schemas.ts:23` | string | Sumá al menos una letra mayúscula. | ✓ |
| `features/auth/schemas.ts:24` | string | Sumá al menos un número. | ✓ |
| `features/auth/schemas.ts:28` | string | Ingresá tu contraseña actual. | ✓ |
| `features/auth/schemas.ts:34` | string | Las contraseñas no coinciden. | ✓ |
| `features/auth/schemas.ts:38` | string | Tiene que ser distinta de la actual. | ✓ |
| `lib/auth/admin.ts:81` | string | No autorizado. | *técnico* |
| `lib/auth/admin.ts:82` | string | UnauthorizedError | *técnico* |
| `lib/storage/image-rules.ts:28` | string | Esa imagen no sirve: subí una foto JPG, PNG, WebP o AVIF. | F2 |
| `lib/storage/image-rules.ts:29` | string | La foto pesa más de 8 MB. Probá con una más liviana. | ✓ |
| `lib/storage/image-rules.ts:30` | string | El archivo está vacío. | F3 |
| `lib/storage/video-rules.ts:23` | string | Ese video no sirve: subí un video MP4 o WebM. | ✓ |
| `lib/storage/video-rules.ts:25` | string | El video pesa más de 50 MB. Probá con uno más corto o más liviano. | ✓ |
| `lib/storage/video-rules.ts:26` | string | El archivo está vacío. | F3 |

