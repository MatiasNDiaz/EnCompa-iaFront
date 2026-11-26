// Fotos de la inauguración: de los originales (assets-fuente/, fuera del repo) a WebP livianos
// en public/images/inauguracion/, sin metadatos (EXIF/GPS). Los originales solo se leen.
//
// Uso: npm run fotos:inauguracion
// Selección y motivos: docs/CREDITOS-IMAGENES.md → "Inauguración".
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";

const SOURCE = "../assets-fuente/Imagenes inauguracion";
const TARGET = "public/images/inauguracion";

/** Corrige el tono naranja de las tomas de noche (menos rojo, más azul), sin enfriarlas. */
const WARM = [0.96, 1, 1.14];

/** [número de la foto, archivo de salida, corregir tono cálido] */
const PHOTOS = [
  [213, "coctel-twist-de-limon.webp", true],
  [23, "bartender-sirviendo-gin.webp", false],
  [104, "cafe-filtrado.webp", true],
  [143, "moza-sirviendo-mesa.webp", true],
  [297, "salon-inauguracion.webp", true],
  [279, "barra-inauguracion.webp", true],
  [3, "barra-patio-cartel.webp", false],
  [203, "coctel-en-la-barra.webp", true],
  [43, "brindis-patio.webp", false],
  [234, "macarons.webp", true],
  [56, "equipo-barra.webp", true],
];

if (!existsSync(SOURCE)) {
  console.error(`✗ No están los originales en ${SOURCE}`);
  process.exit(1);
}
mkdirSync(TARGET, { recursive: true });

let total = 0;
for (const [n, file, warm] of PHOTOS) {
  let image = sharp(join(SOURCE, `EN COMPAÑIA INAUGURACION-${n}.jpg`))
    .rotate() // respeta la orientación de la cámara antes de descartar el EXIF
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true });
  if (warm) image = image.linear(WARM, [0, 0, 0]);
  const info = await image.webp({ quality: 78, effort: 6 }).toFile(join(TARGET, file));
  total += info.size;
  console.log(
    `✓ ${file} ← ${n} (${info.width}×${info.height}, ${Math.round(info.size / 1024)} KB)`,
  );
}
// Fachada de día (hero). El cliente borró con IA una moto que cruzaba por delante.
const facade = await sharp(join(SOURCE, "Fachada de Café En Compañía.png"))
  .webp({ quality: 82, effort: 6 })
  .toFile(join(TARGET, "fachada-dia.webp"));
total += facade.size;
const front = await sharp(join(SOURCE, "Fachada completa del café En Compañía.png"))
  .webp({ quality: 82, effort: 6 })
  .toFile(join(TARGET, "fachada-frente.webp"));
total += front.size;
console.log(`✓ fachada-frente.webp (${front.width}×${front.height})`);
console.log(`✓ fachada-dia.webp (${facade.width}×${facade.height})`);

console.log(`\n${PHOTOS.length + 2} fotos,${(total / 1024 / 1024).toFixed(1)} MB en ${TARGET}`);
