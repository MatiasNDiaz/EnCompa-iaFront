# Estado del sitio y pendientes

Actualizado: 28-11-2026. Resumen de lo que se hizo en las últimas etapas y de lo que falta
para terminar. Sitio publicado: https://en-compa-ia-front.vercel.app (español) y
https://en-compa-ia-front.vercel.app/en (inglés).

---

## Pendientes

### 1. Subir la carta impresa a la base de producción (lo hace Mati)

**Qué es:** el 27-11 se actualizó la carta con los nombres y precios de las fotos de la carta
impresa del local (carpeta `assets-fuente/WhatsApp Unknown 2026-11-27 at 20.47.06`). Ese cambio
es una migración de la base de datos (`EnCompa-iaBack/supabase/migrations/20261127210000_carta_impresa.sql`):

- Actualiza nombres, descripciones y precios de los productos.
- Suma las secciones **Bebidas** (Sin alcohol · Cervezas) y **Destilados** (shot de 45 ml, por tipo).
- Lo que no está en la carta impresa no se borra: queda oculto y se puede volver a mostrar
  desde el panel (por ejemplo, Almuerzos y Postres).

Hoy está aplicada **solo en la base local** (la de desarrollo). La web publicada sigue
mostrando la carta anterior hasta que se suba a producción.

**Cómo se sube** (pide la contraseña de la base; la escribe Mati, no se guarda en ningún lado):

```powershell
cd EnCompa-iaBack
git push origin main        # sube el commit 4503c7c al repositorio
npx supabase db push        # aplica la migración en la base de producción
```

### 2. Confirmar el precio del Penicillin

En la carta impresa dice "$1.5000". Se cargó **$15.000**. Si es otro, se corrige desde el panel
(Carta → Cocktails → Penicillin → precio).

### 3. Lighthouse (rendimiento)

Queda para después. Antes del sitio bilingüe, en mobile: inicio 85, carta 83, novedades 87,
el resto 100. Cada página pesa ahora unos 4 KB comprimidos más (los textos en inglés).

### 4. A verificar en Supabase / Vercel (de etapas anteriores)

- **Site URL y Redirect URLs** de Supabase Auth con la dirección real del sitio (o la de
  vercel.app mientras no haya dominio propio).
- Límite de intentos en `/admin/login` (firewall de Vercel).
- Vencimiento de la sesión del panel (requiere plan Pro de Supabase).

### 5. Contenido del local (desde el panel)

- Horarios reales y días especiales.
- Fotos de los platos del día y de las novedades cuando haya.

### 6. Si se cambia un texto institucional

Los textos de Nosotros, el inicio y Formación (historia, esencia, momentos, valores, etc.)
**no se editan desde el panel**: vienen de la base y su inglés está en
`EnCompa-iaFront/src/content/translations-en.ts`. Si alguien cambia el español en la base, la
versión en inglés de ese bloque vuelve a mostrarse en español (marcado) y los tests avisan:
hay que actualizar la traducción en ese archivo. Todas las traducciones se pueden leer y
revisar en [TRADUCCIONES.md](TRADUCCIONES.md).

---

## Cambios realizados

### Diseño (Prompt 15)

- Patrón de fondos blanco / color / blanco en todas las páginas y títulos de sección
  centrados con dos íconos del manual y una línea fina.
- Inicio: hero con la foto de la fachada oscurecida y los botones "Ver carta" y "Recorré el
  espacio" centrados; "Nuestra propuesta" con la foto de la barra de noche de fondo y tres
  tarjetas blancas (Café, Tapeo y Cocktails con el spritz).
- Nosotros: fotos de los dueños y de la familia; Formación: títulos en mayúsculas, fondo
  marrón con tazas y copas, título chico en el bloque de Coctelería.
- Botón "volver arriba" con hover bordó.

### Carta

- Nombres y precios de la carta impresa (ver pendiente 1).
- Las tarjetas de productos van sin fotos; las fotos quedan solo en los banners de sección.

### Sitio bilingüe español / inglés (Prompt 16)

- Español sin prefijo (las direcciones de siempre) e inglés en `/en` (`/en/nosotros`,
  `/en/carta`…).
- Selector **ES | EN** en la navbar (a la izquierda de "Nuestra carta") y arriba del menú
  mobile. Cambia en el acto, se queda en la misma página (con su filtro y su posición) y
  recuerda la elección para la próxima visita.
- Sin redirección automática por el idioma del navegador: la web abre en español.
- **En inglés va todo lo que el panel no puede editar:** menú, botones, títulos, etiquetas,
  días de la semana, horarios en formato 24 h, la página 404, las descripciones de las fotos y
  los textos institucionales (hero, bienvenida, propuesta, momentos, historia, esencia,
  misión, visión, valores, formaciones, footer).
- **Queda en español** lo que se carga desde el panel: productos, categorías, plato del día,
  novedades, horarios y excepciones.
- El panel de administración no cambió y sigue siempre en español.
- SEO: título y descripción por idioma, `hreflang`, sitemap con las dos versiones de cada
  página y datos para Google en el idioma de la página.
- Glosario y tono revisados; todas las traducciones en [TRADUCCIONES.md](TRADUCCIONES.md).
- Capturas de todas las páginas en inglés y comparaciones español | inglés en
  [capturas/en/](capturas/en/).
- Tests automáticos: rutas, selector, cookie, SEO y un detector que falla si aparece texto
  fijo en español en `/en`.

### Fotos y banners (28-11)

- Todos los banners de página: título centrado sobre un velo oscuro suave.
- Nosotros: los chicos riendo en el sillón.
- Formación: todo el equipo reunido en el patio, uno de espaldas con el logo.
- Galería: el salón con las mesas y la banqueta verde.
- Novedades: las croquetas con flores.
- Ubicación: la fachada entera, sin tanto zoom (el banner conserva su tamaño).
- Formación · **En la cocina**: cuatro fotos nuevas de la cocina en dos filas en zigzag, con
  frases del texto oficial "Nuestra esencia".
- Nosotros · **Valores**: fondo verde liso con pocas tazas, copas y platos blancos.
- Tablet (768 px): sin scroll horizontal en "Hoy en En Compañía" y el botón de Formación en
  una línea.
- Inicio · **Detrás de cada experiencia, hay conocimiento**: siempre en marrón con las tazas y
  copas de fondo y la tarjeta crema. Antes cambiaba sola según hubiera o no plato del día o
  novedad publicados (por eso en la web publicada, sin nada publicado, se veía en blanco).
- Inicio · **La experiencia** (nueva, entre la foto del claim y el equipo): la foto del mozo
  con la bandeja de tragos y el texto oficial "Bienvenido · A gusto · Con ganas de volver",
  con los íconos del manual. Aparece cuando no hay "Hoy en En Compañía"; si hay plato del
  día o novedad publicados, ese bloque ocupa su lugar (así nunca quedan dos secciones
  blancas seguidas).
- Inicio: se sacó la banda "Entrá. Recorré. Descubrí." con el botón "Recorré el espacio" (el
  recorrido sigue accesible desde el botón del hero).

### Toques y visor de fotos (28-11)

- **Un solo toque** en "Ver carta" (botón fijo de abajo), "Volver arriba" y el botón del menú.
  Causa: si la página todavía venía deslizándose, el celular usaba el primer toque para
  frenarla y no mandaba el click. Ahora esos botones responden al levantar el dedo
  (`src/hooks/use-instant-tap.ts`).
- Los efectos de hover (`hover:`, `group-hover:`) y las tarjetas de los momentos del inicio
  solo se activan con mouse o trackpad: `(hover: hover) and (pointer: fine)` (globals.css).
  En celulares y tablets que dicen tener hover, el primer toque ya no "pasa el mouse".
- **Un solo visor de fotos** para toda la web (`src/components/shared/lightbox.tsx`): galería,
  recorrido, formación y nosotros (tríptico "La experiencia" y la tira del servicio, que
  ahora también se amplían). Cierra con la X, con Escape y tocando o haciendo click fuera de
  la foto. Con varias fotos: deslizar con el dedo, flechas en pantalla y flechas del teclado.
  Mientras está abierto la página de atrás no se mueve.

### Tarjetas, cartel y Ubicación (28-11)

- Sin tarjetas montadas sobre las fotos: "Detrás de cada experiencia, hay conocimiento" (inicio)
  y "En la cocina" (Formación) son ahora una sola tarjeta con la foto y el texto lado a lado
  (en mobile, la foto arriba y el texto abajo). La foto se ve entera, sin nada encima.
- Formación · la cocina va justo después de Coctelería, con el título "COCINA | OFICIO, SABOR Y DEDICACIÓN"; abajo, "Más que un café o un bar…".
- Ubicación: en desktop el banner usa la fachada desde la calle (la de frente se cortaba
  demasiado en el formato ancho); en mobile sigue la fachada de frente.

### Galería en el hero y Formación (30-11)

- Se sacó la página **Recorrido**: el botón izquierdo del hero ahora es "Mirá la galería" y
  lleva a /galeria; /recorrido y /en/recorrido redirigen a la Galería (308).
- Formación · **Cocina**: más ancha, con una bajada y, en cada fila, título, frase oficial y
  un texto nuevo (escrito para la web; revisar si se quiere ajustar). Las fotos cambian de a
  una en cadena: arriba, abajo, arriba… cada 2,5 s.
- Formación · **Coctelería**: de fondo, la barra del patio con el cartel de En Compañía (con
  velo oscuro para leer el texto), en lugar del marrón liso.
- Formación · **Café**: se sacó el lugar del certificado ("Certificado — foto pendiente"). La
  certificación sigue nombrada en los datos (Institución / Certificación).
