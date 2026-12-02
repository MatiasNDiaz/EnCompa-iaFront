// Fotos de la web: de los originales (assets-fuente/, fuera del repo; solo se leen) a
// public/images/fotos/<tema>/<nombre>-<ancho>.webp, en 3 tamaños, con color original
// (sin filtros), en sRGB y sin metadatos (EXIF/GPS). También escribe
// src/content/photos.generated.ts (medidas y miniatura de carga).
//
// Uso: npm run fotos            (idempotente: no rehace lo que ya está al día)
// Por qué 3 tamaños propios: el optimizador de imágenes de Vercel está apagado
// (images.unoptimized, se agotó el cupo del plan gratis).
import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import sharp from "sharp";

const SOURCE = "../assets-fuente/Imagenes inauguracion";
const TARGET = "public/images/fotos";
/** Banners y fondos fijos van más grandes. 1920 (Prompt 21): sin él, una pantalla de
 *  1440 px saltaba de 1280 a la de 2560 (el doble de peso). */
const LARGE = [828, 1280, 1920, 2560];
const NORMAL = [640, 1080, 1600];

const shot = (n) => `EN COMPAÑIA INAUGURACION-${n}.jpg`;
/** Sesión profesional del 16-11 (otra carpeta de assets-fuente). */
const session = (n) => `../OneDrive_2026-11-19/EN COMPAÑIA 16-11/EN COMPAÑIA SESIÓN 1-${n}.jpg`;

/** [archivo original, tema/nombre, es banner o fondo fijo] */
const PHOTOS = [
  ["Fachada de Café En Compañía.png", "fachada/fachada-calle", true],
  ["Fachada completa del café En Compañía.png", "fachada/fachada-frente", false],
  [shot(7), "fachada/cartel-toldos", true],
  [shot(274), "fachada/cartel-noche", true],
  [shot(2), "espacio/patio-botellas", true],
  [shot(3), "espacio/patio-barra-hiedra", true],
  [shot(29), "espacio/barra-ventana", false],
  [shot(97), "espacio/botellero", true],
  [shot(151), "espacio/copas-lampara", true],
  [shot(279), "espacio/barra-noche", true],
  [shot(104), "cafe/cafe-filtrado", true],
  ["EN COMPAÑIA SESIÓN 1-112.jpg", "cafe/cafe-medialunas", true],
  [shot(86), "tapeo/bocados-bandeja", false],
  [shot(143), "tapeo/moza-mesa", false],
  [shot(137), "tapeo/mozo-bandeja", false],
  [shot(234), "pasteleria/macarons", false],
  [shot(240), "pasteleria/macarons-invitada", false],
  [shot(4), "cocktails/limones", false],
  [shot(15), "cocktails/vasos-fila", false],
  [shot(68), "cocktails/espumante-copas", true],
  [shot(75), "cocktails/copas-bandeja", true],
  [shot(81), "cocktails/bandeja-aperitivos", false],
  [shot(100), "cocktails/dos-copas", false],
  [shot(131), "cocktails/aperitivo-barra", false],
  [shot(134), "cocktails/aperitivo-entrega", false],
  [shot(201), "cocktails/coctel-citrico", true],
  [shot(203), "cocktails/coctel-mano", false],
  [shot(213), "cocktails/coctel-twist", false],
  [shot(219), "cocktails/coctel-rojo", true],
  // El spritz en la barra (agregada por Mati): fondo de "Nuestra propuesta".
  [shot(347), "cocktails/spritz-barra", true],
  [shot(11), "equipo/sirviendo-aperitivo", false],
  [shot(12), "equipo/preparando-copas", false],
  [shot(13), "equipo/barra-en-accion", true],
  [shot(22), "equipo/revolviendo-gin", false],
  [shot(23), "equipo/bartender-tonica", false],
  [shot(41), "equipo/charla-patio", false],
  [shot(44), "equipo/bartender-patio", false],
  [shot(46), "equipo/midiendo-gin", false],
  [shot(50), "equipo/cuchara-bartender", false],
  [shot(56), "equipo/dos-en-la-barra", true],
  [shot(58), "equipo/moza-perfil", false],
  [shot(84), "equipo/mozo-ventanas", false],
  [shot(87), "equipo/ofreciendo-bocados", false],
  [shot(139), "equipo/camisa-salon", false],
  [shot(140), "equipo/moza-ofreciendo", false],
  [shot(160), "equipo/bartender-noche", false],
  [shot(242), "equipo/sonrisa-barra", false],
  [shot(310), "equipo/cocina-retrato", false],
  [session(78), "cafe/latte-taza", false],
  [session(79), "cafe/latte-cerca", false],
  [session(115), "espacio/salon-dia", true],
  [session(122), "fachada/cartel-hiedra", true],
  [session(127), "pasteleria/french-toast-frutas", false],
  [session(69), "pasteleria/croissant", false],
  [session(168), "platos/plato-mediodia", false],
  [session(194), "tapeo/alitas", false],
  [session(204), "tapeo/croquetas", false],
  [shot(17), "momentos/flores", false],
  // Los dueños y su hijo (en el medio) brindando bajo el cartel (agregada por Mati).
  [shot(37), "momentos/familia-brindis", true],
  [shot(43), "momentos/brindis-foto", true],
  [shot(103), "momentos/patio-gente", true],
  [shot(296), "momentos/grupo-barra", true],
  [shot(297), "momentos/salon-lleno", true],
];

if (!existsSync(SOURCE)) {
  console.error(`✗ No están los originales en ${SOURCE}`);
  process.exit(1);
}

const manifest = {};
let total = 0;
let made = 0;
for (const [file, slug, large] of PHOTOS) {
  const input = join(SOURCE, file);
  const meta = await sharp(input).metadata();
  const turned = (meta.orientation ?? 1) >= 5;
  const [w, h] = turned ? [meta.height, meta.width] : [meta.width, meta.height];
  // Nunca agrandar: los anchos se recortan al lado mayor del original.
  const max = Math.round((large ? LARGE : NORMAL).at(-1) * Math.min(1, w / h));
  const widths = [...new Set((large ? LARGE : NORMAL).map((s) => Math.min(s, max, w)))];
  for (const width of widths) {
    const out = join(TARGET, `${slug}-${width}.webp`);
    if (!existsSync(out) || statSync(out).mtimeMs < statSync(input).mtimeMs) {
      mkdirSync(dirname(out), { recursive: true });
      await sharp(input)
        .rotate()
        .toColorspace("srgb")
        .resize({ width })
        .webp({ quality: large ? 74 : 76, effort: 5 })
        .toFile(out);
      made++;
    }
    total += statSync(out).size;
  }
  const blur = await sharp(input).rotate().resize({ width: 16 }).webp({ quality: 40 }).toBuffer();
  const biggest = widths.at(-1);
  manifest[slug.split("/")[1]] = {
    path: `/images/fotos/${slug}`,
    widths,
    width: biggest,
    height: Math.round((biggest * h) / w),
    blur: `data:image/webp;base64,${blur.toString("base64")}`,
  };
}

writeFileSync(
  "src/content/photos.generated.ts",
  `// Generado por scripts/optimize-photos.mjs (npm run fotos). No editar a mano.\nexport const PHOTO_FILES = ${JSON.stringify(manifest, null, 2)} as const;\n`,
);
console.log(
  `${PHOTOS.length} fotos, ${made} archivos nuevos, ${(total / 1048576).toFixed(1)} MB en ${TARGET}`,
);
