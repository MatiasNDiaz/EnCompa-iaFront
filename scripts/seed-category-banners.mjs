#!/usr/bin/env node
/**
 * Prompt 19 · Etapa 3 — Carga en la BASE los banners que hoy muestra la web para cada
 * sección de la carta (las fotos reales del catálogo, captura 3_banners_deseados.png), así el
 * panel y la web muestran lo mismo y, de acá en adelante, manda lo que cargue el admin.
 *
 *   node scripts/seed-category-banners.mjs                 (Supabase LOCAL)
 *   SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SECRET_KEY=… node scripts/seed-category-banners.mjs
 *
 * - Sube cada foto como una subida del panel: site-media/categories/<uuid>.webp (nombre
 *   único, sin upsert) y actualiza categories.image_path + image_is_illustrative = false.
 * - Idempotente: si la sección ya tiene ESA foto (mismo contenido, md5), no hace nada.
 * - NO borra el banner anterior: lo lista al final para borrarlo aparte, con OK.
 * - Sandwiches no está: ya usaba la foto de la base.
 * - Contra un proyecto remoto pide escribir el host exacto. La clave secreta nunca se
 *   imprime ni se guarda.
 */
import { createHash, randomUUID } from "node:crypto";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

import { createClient } from "@supabase/supabase-js";

const frontRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const backRoot = resolve(frontRoot, "../EnCompa-iaBack");
const BUCKET = "site-media";

/** Sección → foto del catálogo (las que mostraba la web, REAL_CATEGORY_PHOTOS del Prompt 15). */
const BANNERS = {
  cafeteria: "latte-taza",
  "desayunos-y-brunch": "french-toast-frutas",
  pasteleria: "croissant",
  "tapeo-y-para-compartir": "croquetas",
  postres: "macarons",
  cocteleria: "brindis-foto",
  bebidas: "vasos-fila",
  // Con la foto que mostraba la web (pedido de Mati, 01/12).
  almuerzos: "plato-mediodia",
  destilados: "patio-botellas",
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
const md5 = (buffer) => createHash("md5").update(buffer).digest("hex");

// Catálogo de fotos (generado por npm run fotos): path y anchos de cada una.
const catalog = readFileSync(resolve(frontRoot, "src/content/photos.generated.ts"), "utf8");
const json = catalog.slice(catalog.indexOf("{"), catalog.lastIndexOf("}") + 1);
const PHOTO_FILES = JSON.parse(json);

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
    fail(
      "No hay SUPABASE_URL y Supabase local no está corriendo (npm run db:start en EnCompa-iaBack).",
    );
  }
}
if (!secret) fail("Falta SUPABASE_SECRET_KEY.");

const host = new URL(url).hostname;
const isLocal = ["127.0.0.1", "localhost"].includes(host);
console.log(`Destino: ${url} (${isLocal ? "LOCAL" : "REMOTO"})`);
if (!isLocal) {
  const confirmation = await ask(
    `⚠ Proyecto REMOTO. Para continuar escribí exactamente "${host}": `,
  );
  if (confirmation !== host) fail("Cancelado: no coincide el host.");
}

const supabase = createClient(url, secret, { auth: { persistSession: false } });

/** md5 del archivo que hoy usa la sección (para saber si ya es esa foto). */
async function currentMd5(path) {
  if (!path) return null;
  const { data, error } = await supabase.storage.from(BUCKET).download(path);
  if (error || !data) return null;
  return md5(Buffer.from(await data.arrayBuffer()));
}

const previous = [];
let changed = 0;

for (const [slug, photoId] of Object.entries(BANNERS)) {
  const photo = PHOTO_FILES[photoId];
  if (!photo) fail(`No está la foto "${photoId}" en el catálogo.`);
  const width = Math.max(...photo.widths);
  const file = readFileSync(resolve(frontRoot, `public${photo.path}-${width}.webp`));
  const hash = md5(file);

  const { data: section, error } = await supabase
    .from("categories")
    .select("id, image_path")
    .eq("slug", slug)
    .is("parent_id", null)
    .maybeSingle();
  if (error) fail(`${slug}: ${error.message}`);
  if (!section) {
    console.log(`· ${slug}: no existe en esta base (se salta)`);
    continue;
  }

  if ((await currentMd5(section.image_path)) === hash) {
    console.log(`= ${slug}: ya tiene ${photoId} (no se cambia nada)`);
    continue;
  }

  const path = `categories/${randomUUID()}.webp`;
  const upload = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: "image/webp", upsert: false });
  if (upload.error) fail(`${slug}: no se pudo subir (${upload.error.message})`);

  const { data: updated, error: updateError } = await supabase
    .from("categories")
    .update({ image_path: path, image_is_illustrative: false })
    .eq("id", section.id)
    .select("id");
  if (updateError || !updated?.length) {
    await supabase.storage.from(BUCKET).remove([path]); // compensación
    fail(`${slug}: no se pudo guardar en la base (${updateError?.message ?? "0 filas"})`);
  }

  if (section.image_path) previous.push(section.image_path);
  changed++;
  console.log(`✓ ${slug}: ${photoId} (${Math.round(file.length / 1024)} KB) → ${path}`);
}

console.log(`\n${changed} sección(es) actualizada(s).`);
if (previous.length) {
  console.log(
    "\nBanners anteriores que quedaron sin uso (NO se borraron; borrarlos aparte con OK):",
  );
  previous.forEach((p) => console.log(`  - ${p}`));
}
