// Compara messages/es.json y messages/en.json: falla si a uno le falta una clave, si un
// valor está vacío o si los parámetros ({name}, {count}…) no coinciden.
// Uso: npm run i18n:check
import { readFileSync } from "node:fs";

const load = (locale) => JSON.parse(readFileSync(`messages/${locale}.json`, "utf8"));

/** { "a.b.c": valor } */
function flatten(obj, prefix = "", out = {}) {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) flatten(value, path, out);
    else out[path] = value;
  }
  return out;
}

const params = (value) =>
  typeof value === "string" ? [...value.matchAll(/\{(\w+)/g)].map((m) => m[1]).sort().join(",") : "";

const es = flatten(load("es"));
const en = flatten(load("en"));
const problems = [];

for (const key of Object.keys(es)) if (!(key in en)) problems.push(`falta en en.json: ${key}`);
for (const key of Object.keys(en)) if (!(key in es)) problems.push(`falta en es.json: ${key}`);
for (const [key, value] of Object.entries({ ...es, ...en })) {
  const empty = Array.isArray(value) ? value.length === 0 : String(value ?? "").trim() === "";
  if (empty) problems.push(`vacío: ${key}`);
}
for (const key of Object.keys(es)) {
  if (key in en && params(es[key]) !== params(en[key]))
    problems.push(`parámetros distintos en ${key}: {${params(es[key])}} vs {${params(en[key])}}`);
  if (Array.isArray(es[key]) && Array.isArray(en[key]) && es[key].length !== en[key].length)
    problems.push(`listas de distinto largo en ${key}`);
}

if (problems.length) {
  console.error(`✗ ${problems.length} problema(s) en los mensajes:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`✓ messages/es.json y messages/en.json: ${Object.keys(es).length} claves, iguales.`);
