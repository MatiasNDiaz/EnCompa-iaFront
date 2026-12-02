// Logos 2026: una versión de 640 px de cada archivo del cliente (los de 1200 px quedan
// como están). El logo se muestra a 120-320 px de ancho: con 640 alcanza para pantallas
// de alta densidad y pesa la tercera parte (Prompt 21). BrandLogo arma el srcset con los dos.
//
// Uso: node scripts/logos-variantes.mjs   (rehace solo si falta o si cambió el de 1200)
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";

const DIR = "public/images/imagenes-actualizadas/logos-2026-actualizados";
const WIDTH = 640;

for (const file of readdirSync(DIR).filter((f) => /_1200x\d+\.webp$/.test(f))) {
  const input = join(DIR, file);
  const { width, height } = await sharp(input).metadata();
  const h = Math.round((height * WIDTH) / width);
  const out = join(DIR, file.replace(/_1200x\d+\.webp$/, `_${WIDTH}x${h}.webp`));
  if (existsSync(out) && statSync(out).mtimeMs >= statSync(input).mtimeMs) continue;
  // Sin pérdida visible en trazos finos (la bajada): calidad alta y alfa sin comprimir de más.
  await sharp(input)
    .resize({ width: WIDTH })
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(out);
  console.log(
    `✓ ${out} (${Math.round(statSync(out).size / 1024)} KB, antes ${Math.round(statSync(input).size / 1024)} KB)`,
  );
}
