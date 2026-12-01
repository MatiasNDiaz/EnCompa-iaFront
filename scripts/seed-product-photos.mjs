#!/usr/bin/env node
/**
 * Prompt 20 · Carga como FOTO PROPIA de 3 productos las fotos reales del local que hasta
 * ahora solo mostraba el panel (public/images/local/plato-*.webp). Así se ven en la web y el
 * panel ya no muestra nada que la carta no tenga.
 *
 *   node scripts/seed-product-photos.mjs                 (Supabase LOCAL)
 *   SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SECRET_KEY=… node scripts/seed-product-photos.mjs
 *
 * - Sube cada foto como una subida del panel: site-media/products/<uuid>.webp (nombre único,
 *   sin upsert) y guarda products.image_path.
 * - NUNCA pisa una foto cargada desde el panel: si el producto ya tiene foto, no lo toca.
 *   Por eso correrlo dos veces no cambia nada.
 * - Si un producto no existe en esa base, lo saltea.
 * - Contra un proyecto remoto pide escribir el host exacto. La clave nunca se imprime.
 */
import { randomUUID } from "node:crypto";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

import { createClient } from "@supabase/supabase-js";

const frontRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const backRoot = resolve(frontRoot, "../EnCompa-iaBack");
const BUCKET = "site-media";

/** Producto (slug) → foto real del local. */
const PHOTOS = {
  "avocado-toast": "public/images/local/plato-avocado-toast.webp",
  "huevos-benedictinos": "public/images/local/plato-huevos-benedictinos.webp",
  "french-toast": "public/images/local/plato-tostada-frutos-rojos.webp",
};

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
console.log(`Destino: ${url} (${isLocal ? "LOCAL" : "REMOTO"})`);
if (!isLocal) {
  const confirmation = await ask(`⚠ Proyecto REMOTO. Para continuar escribí exactamente "${host}": `);
  if (confirmation !== host) fail("Cancelado: no coincide el host.");
}

const supabase = createClient(url, secret, { auth: { persistSession: false } });
let changed = 0;

for (const [slug, file] of Object.entries(PHOTOS)) {
  const { data: rows, error } = await supabase
    .from("products")
    .select("id, name, image_path")
    .eq("slug", slug);
  if (error) fail(`${slug}: ${error.message}`);
  if (!rows?.length) {
    console.log(`· ${slug}: no existe en esta base (se saltea)`);
    continue;
  }
  if (rows.length > 1) fail(`${slug}: hay ${rows.length} productos con ese slug; no se toca nada.`);
  const [product] = rows;
  if (product.image_path) {
    console.log(`= ${product.name}: ya tiene foto (${product.image_path}); no se cambia`);
    continue;
  }

  const bytes = readFileSync(resolve(frontRoot, file));
  const path = `products/${randomUUID()}.webp`;
  const upload = await supabase.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType: "image/webp", upsert: false });
  if (upload.error) fail(`${slug}: no se pudo subir (${upload.error.message})`);

  // Solo si sigue sin foto (por si alguien la cargó desde el panel mientras tanto).
  const { data: updated, error: updateError } = await supabase
    .from("products")
    .update({ image_path: path })
    .eq("id", product.id)
    .is("image_path", null)
    .select("id");
  if (updateError || !updated?.length) {
    await supabase.storage.from(BUCKET).remove([path]); // compensación
    fail(`${slug}: no se pudo guardar en la base (${updateError?.message ?? "ya tenía foto"})`);
  }
  changed++;
  console.log(`✓ ${product.name}: ${file} (${Math.round(bytes.length / 1024)} KB) → ${path}`);
}

console.log(`\n${changed} producto(s) con foto nueva.`);
if (changed > 0 && !isLocal) {
  console.log(
    "En la web aparecen con el próximo deploy o apenas guardes cualquier cambio en la carta desde el panel.",
  );
}
