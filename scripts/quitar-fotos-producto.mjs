#!/usr/bin/env node
/**
 * Deja SIN FOTO los 3 productos a los que se les cargó una foto con el script
 * seed-product-photos.mjs (Prompt 20, ya revertido): Avocado Toast, Huevos benedictinos y
 * French toast. Vuelven a estar como antes.
 *
 *   node scripts/quitar-fotos-producto.mjs              (solo muestra qué haría; no cambia nada)
 *   node scripts/quitar-fotos-producto.mjs --aplicar    (lo hace)
 *
 *   Producción: SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SECRET_KEY=… (como los otros scripts)
 *   Sin SUPABASE_URL usa Supabase LOCAL.
 *
 * Para cada producto: si tiene foto, pone products.image_path en vacío (NULL) y borra ese
 * archivo de Storage (site-media/products/…). Si ya no tiene foto, no hace nada.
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
const SLUGS = ["avocado-toast", "huevos-benedictinos", "french-toast"];
const apply = process.argv.includes("--aplicar");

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
console.log(`Destino: ${url} (${isLocal ? "LOCAL" : "REMOTO"}) · ${apply ? "APLICAR" : "solo mostrar"}`);

const supabase = createClient(url, secret, { auth: { persistSession: false } });

const { data: rows, error } = await supabase
  .from("products")
  .select("id, name, slug, image_path")
  .in("slug", SLUGS);
if (error) fail(error.message);

const withPhoto = rows.filter((row) => row.image_path);
for (const row of rows) {
  console.log(row.image_path ? `- ${row.name}: tiene foto (${row.image_path})` : `= ${row.name}: ya está sin foto`);
}
for (const slug of SLUGS.filter((s) => !rows.some((row) => row.slug === s))) {
  console.log(`· ${slug}: no existe en esta base`);
}
if (!withPhoto.length) {
  console.log("\nNada para cambiar.");
  process.exit(0);
}
if (!apply) {
  console.log(`\nNo se cambió nada. Para dejar ${withPhoto.length} producto(s) sin foto: agregá --aplicar.`);
  process.exit(0);
}
if (!isLocal) {
  const confirmation = await ask(`\n⚠ Proyecto REMOTO. Para continuar escribí exactamente "${host}": `);
  if (confirmation !== host) fail("Cancelado: no coincide el host.");
}

for (const row of withPhoto) {
  // Solo si sigue teniendo ESA foto (por si alguien la cambió desde el panel mientras tanto).
  const { data: updated, error: updateError } = await supabase
    .from("products")
    .update({ image_path: null })
    .eq("id", row.id)
    .eq("image_path", row.image_path)
    .select("id");
  if (updateError) fail(`${row.name}: ${updateError.message}`);
  if (!updated?.length) {
    console.log(`! ${row.name}: la foto cambió mientras tanto; no se tocó`);
    continue;
  }
  const { error: removeError } = await supabase.storage.from(BUCKET).remove([row.image_path]);
  console.log(
    removeError
      ? `✓ ${row.name}: sin foto (el archivo ${row.image_path} no se pudo borrar: ${removeError.message})`
      : `✓ ${row.name}: sin foto (archivo borrado)`,
  );
}
console.log("\nListo. Los productos quedaron como antes.");
