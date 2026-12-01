#!/usr/bin/env node
/**
 * Prompt 19 · Borra de Storage los banners VIEJOS de la carta que ya nadie usa (OK de Mati,
 * 01/12/2026). Son los que cargó la migración inicial con nombre fijo
 * (site-media/categories/<sección>.webp) y que seed-category-banners.mjs reemplazó.
 *
 *   node scripts/remove-unused-category-banners.mjs            (solo lista, no borra)
 *   node scripts/remove-unused-category-banners.mjs --borrar   (borra, pidiendo confirmar)
 *
 *   Producción: SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SECRET_KEY=… (igual que el seed)
 *
 * Qué cuenta como "viejo sin uso": archivo en categories/ cuyo nombre NO es un uuid (los del
 * panel y del seed siempre lo son) y que NO figura en categories.image_path ni en
 * products.image_path. Si alguno está en uso, no se toca.
 * Contra un proyecto remoto pide escribir el host exacto. La clave nunca se imprime.
 */
import { execSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

import { createClient } from "@supabase/supabase-js";

const frontRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const backRoot = resolve(frontRoot, "../EnCompa-iaBack");
const BUCKET = "site-media";
const FOLDER = "categories";
const UUID_FILE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/i;
const remove = process.argv.includes("--borrar");

const fail = (message) => {
  console.error(`\n✗ ${message}`);
  process.exit(1);
};
const ask = (question) =>
  new Promise((done) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    rl.question(question, (answer) => {
      rl.close();
      done(answer.trim());
    });
  });

let url = process.env.SUPABASE_URL;
let secret = process.env.SUPABASE_SECRET_KEY;
if (!url) {
  try {
    const status = JSON.parse(
      execSync("npx supabase status -o json", {
        cwd: backRoot,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }),
    );
    url = status.API_URL;
    secret = status.SECRET_KEY;
  } catch {
    fail("No hay SUPABASE_URL y Supabase local no está corriendo (npm run db:start en EnCompa-iaBack).");
  }
}
if (!secret) fail("Falta SUPABASE_SECRET_KEY.");

const host = new URL(url).hostname;
const isLocal = ["127.0.0.1", "localhost"].includes(host);
console.log(`Destino: ${url} (${isLocal ? "LOCAL" : "REMOTO"}) · ${remove ? "BORRAR" : "solo listar"}`);

const supabase = createClient(url, secret, { auth: { persistSession: false } });

// Qué rutas están en uso.
const inUse = new Set();
for (const table of ["categories", "products"]) {
  const { data, error } = await supabase.from(table).select("image_path").not("image_path", "is", null);
  if (error) fail(`${table}: ${error.message}`);
  data.forEach((row) => inUse.add(row.image_path));
}

const { data: files, error: listError } = await supabase.storage
  .from(BUCKET)
  .list(FOLDER, { limit: 1000 });
if (listError) fail(`No se pudo listar ${FOLDER}/: ${listError.message}`);

const candidates = [];
for (const file of files.filter((f) => f.id)) {
  const path = `${FOLDER}/${file.name}`;
  if (UUID_FILE.test(file.name)) continue;
  if (inUse.has(path)) {
    console.log(`= ${path}: en uso, no se toca`);
    continue;
  }
  candidates.push(path);
}

if (!candidates.length) {
  console.log("\nNo hay banners viejos sin uso. Nada para borrar.");
  process.exit(0);
}
console.log(`\nBanners viejos sin uso (${candidates.length}):`);
candidates.forEach((p) => console.log(`  - ${p}`));

if (!remove) {
  console.log("\nNo se borró nada. Para borrarlos: agregá --borrar al comando.");
  process.exit(0);
}

if (!isLocal) {
  const confirmation = await ask(`\n⚠ Proyecto REMOTO. Para borrarlos escribí exactamente "${host}": `);
  if (confirmation !== host) fail("Cancelado: no coincide el host.");
}

const { data: removed, error: removeError } = await supabase.storage.from(BUCKET).remove(candidates);
if (removeError) fail(`No se pudieron borrar: ${removeError.message}`);
console.log(`\n✓ ${removed.length} archivo(s) borrado(s).`);
