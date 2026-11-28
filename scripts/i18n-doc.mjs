// Genera docs/TRADUCCIONES.md: todos los textos fijos del sitio, español | inglés, para que
// Mati o el dueño los lean y pidan cambios. Sale de messages/es.json y messages/en.json.
// Uso: npm run i18n:doc  (correrlo después de cambiar un texto en messages/).
import { readFileSync, writeFileSync } from "node:fs";

const load = (locale) => JSON.parse(readFileSync(`messages/${locale}.json`, "utf8"));

// Node lee el .ts directamente (quita los tipos; el import de tipos no se ejecuta).
const institutionalEn = await import(new URL("../src/content/translations-en.ts", import.meta.url));

/** { "a.b.c": valor } */
function flatten(obj, prefix = "", out = {}) {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) flatten(value, path, out);
    else out[path] = value;
  }
  return out;
}

/**
 * Celda de tabla Markdown: listas con " · ", sin saltos de línea ni barras sueltas, y sin
 * las marcas de formato (<db>…</db>), que en Markdown se leerían como HTML.
 */
const cell = (value) =>
  (Array.isArray(value) ? value.join(" · ") : String(value))
    .replace(/<\/?\w+>/g, "")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n\s*\r?\n/g, " ¶ ")
    .replace(/\r?\n/g, " ");

/** Nombre de cada grupo de textos, en español. */
const SECTIONS = {
  meta: "Títulos y descripciones para Google y redes",
  common: "Comunes a todo el sitio (menú, botones, pie, accesibilidad)",
  home: "Inicio",
  menu: "Carta",
  specials: "Plato del día",
  hours: "Horarios",
  notFound: "Página no encontrada (404)",
  error: "Error al cargar una sección",
  about: "Nosotros",
  training: "Formación",
  tour: "Recorré el espacio",
  gallery: "Galería",
  location: "Ubicación",
  news: "Novedades",
  photos: "Descripciones de las fotos (para lectores de pantalla y Google)",
};

function render() {
  const es = flatten(load("es"));
  const en = flatten(load("en"));
  const groups = new Map();
  for (const key of Object.keys(es)) {
    const top = key.split(".")[0];
    if (!groups.has(top)) groups.set(top, []);
    groups.get(top).push(key);
  }

  const lines = [
    "# Traducciones del sitio (español | inglés)",
    "",
    "Archivo generado con `npm run i18n:doc` desde `messages/es.json` y `messages/en.json`.",
    "No se edita a mano: para cambiar un texto, se cambia en `messages/` y se vuelve a generar.",
    "",
    "- Son los **textos fijos** de la web: menú, botones, títulos, etiquetas, horarios, la",
    "  página 404 y las descripciones de las fotos. El español es el oficial y no cambia.",
    "- Al final, los **textos institucionales y las formaciones** (historia, esencia,",
    "  momentos, hero…): vienen de la base pero no se editan desde el panel.",
    "- **No están acá** los textos que se cargan desde el panel (carta, categorías,",
    "  productos, plato del día, novedades, horarios y excepciones): se muestran siempre en",
    "  español, también en la versión en inglés.",
    "- `{nombre}` es un dato que se completa solo (por ejemplo, el nombre de una sección).",
    "",
  ];

  // Textos institucionales y formaciones (src/content/translations-en.ts): no se editan
  // desde el panel, así que también van en inglés.
  const { SITE_CONTENT_EN: site, TRAININGS_EN: trainings } = institutionalEn;
  const rowsOf = (label, es, en) => {
    const out = [];
    for (const field of ["title", "subtitle", "content", "quote", "description"])
      if (es[field])
        out.push(`| ${cell(es[field])} | ${cell(en[field])} | \`${label}.${field}\` |`);
    (es.items ?? []).forEach((item, i) => {
      out.push(
        `| ${cell(item.title)} | ${cell(en.items[i].title)} | \`${label}.items.${i}.title\` |`,
      );
      out.push(
        `| ${cell(item.description)} | ${cell(en.items[i].description)} | \`${label}.items.${i}.description\` |`,
      );
    });
    return out;
  };
  const institutional = [
    "## Textos institucionales y formaciones",
    "",
    "Vienen de la base pero no se editan desde el panel: su inglés está en",
    "`src/content/translations-en.ts`. Los párrafos se separan con «¶».",
    "",
    "| Español | Inglés | Clave |",
    "|---|---|---|",
    ...Object.entries(site).flatMap(([section, block]) => rowsOf(section, block.es, block)),
    ...Object.entries(trainings).flatMap(([slug, t]) => rowsOf(`trainings.${slug}`, t.es, t)),
    "",
  ];

  for (const [top, keys] of groups) {
    lines.push(`## ${SECTIONS[top] ?? top}`, "", "| Español | Inglés | Clave |", "|---|---|---|");
    for (const key of keys)
      lines.push(`| ${cell(es[key])} | ${cell(en[key] ?? "—")} | \`${key}\` |`);
    lines.push("");
  }
  lines.push(...institutional);
  return lines.join("\n");
}

const DOC = "docs/TRADUCCIONES.md";

if (process.argv.includes("--check")) {
  let current = "";
  try {
    current = readFileSync(DOC, "utf8");
  } catch {}
  if (current.replace(/\r\n/g, "\n") !== render()) {
    console.warn(`! ${DOC} está desactualizado: correr npm run i18n:doc`);
    process.exitCode = 1;
  } else console.log(`✓ ${DOC} al día.`);
} else {
  writeFileSync(DOC, render());
  console.log(`✓ ${DOC} generado.`);
}
