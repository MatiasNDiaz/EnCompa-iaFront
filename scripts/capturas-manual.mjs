#!/usr/bin/env node
/**
 * Vuelve a sacar TODAS las capturas del manual del panel (docs/MANUAL-PANEL.md).
 * Correrlo cada vez que cambie algo que el admin ve en el panel.
 *
 *   node scripts/capturas-manual.mjs
 *
 * Necesita Supabase LOCAL corriendo (npm run db:start en EnCompa-iaBack) y el build de
 * producción (npm run build): Playwright levanta `next start` solo. No guarda nada en la base.
 *
 * 1. Corre tests/e2e/zz-manual-capturas.spec.ts (390 px) → docs/manual/originales/*.png.
 * 2. Pasa cada PNG a WebP de 720 px → docs/manual/*.webp (scripts/manual-imagenes.mjs).
 * 3. Reescribe src/features/help/images.ts con las capturas que usa el manual.
 * 4. Avisa qué capturas faltan (las nombra el manual pero no existen) y cuáles sobran
 *    (existen pero el manual no las usa). Las que sobran NO se borran solas.
 */
import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MANUAL = "docs/MANUAL-PANEL.md";
const ORIGINALS = "docs/manual/originales";
const IMAGES_TS = "src/features/help/images.ts";

// 1. Capturas nuevas (se vacían los PNG viejos para no mezclar).
if (existsSync(ORIGINALS)) {
  for (const file of readdirSync(ORIGINALS).filter((f) => f.endsWith(".png")))
    rmSync(join(ORIGINALS, file));
}
execSync("npx playwright test zz-manual-capturas --project=mobile --no-deps --workers=1 --reporter=line", {
  stdio: "inherit",
  env: { ...process.env, CAPTURE_MANUAL: "1" },
});

// 2. PNG → WebP.
execSync("node scripts/manual-imagenes.mjs", { stdio: "inherit" });

// 3. images.ts a partir de lo que usa el manual.
const used = [...readFileSync(MANUAL, "utf8").matchAll(/!\[[^\]]*\]\((manual\/[^)]+\.webp)\)/g)].map(
  (m) => m[1],
);
const unique = [...new Set(used)];
const ident = (path) =>
  `img${path
    .replace(/^manual\//, "")
    .replace(/\.webp$/, "")
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")}`;
const lines = [
  'import type { StaticImageData } from "next/image";',
  "",
  ...unique.map((path) => `import ${ident(path)} from "../../../docs/${path}";`),
  "",
  "/**",
  " * Capturas del manual (docs/manual/*.webp, del celular), por la ruta que usa",
  " * docs/MANUAL-PANEL.md. ARCHIVO GENERADO por scripts/capturas-manual.mjs: no editar a mano.",
  " */",
  "export const MANUAL_IMAGES: Record<string, StaticImageData> = {",
  ...unique.map((path) => `  "${path}": ${ident(path)},`),
  "};",
  "",
];
writeFileSync(IMAGES_TS, lines.join("\n"));
console.log(`✓ ${IMAGES_TS} (${unique.length} capturas)`);

// 4. Faltan / sobran.
const onDisk = readdirSync("docs/manual")
  .filter((f) => f.endsWith(".webp"))
  .map((f) => `manual/${f}`);
const missing = unique.filter((path) => !onDisk.includes(path));
const extra = onDisk.filter((path) => !unique.includes(path));
if (missing.length) console.log(`\n✗ El manual usa capturas que no existen:\n  ${missing.join("\n  ")}`);
if (extra.length)
  console.log(`\n· Capturas que el manual ya no usa (borralas si no hacen falta):\n  ${extra.join("\n  ")}`);
if (!missing.length && !extra.length) console.log("\n✓ Todas las capturas del manual existen y se usan.");
