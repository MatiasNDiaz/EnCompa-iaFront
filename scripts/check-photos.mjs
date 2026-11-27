// Cruza el catálogo de fotos (src/content/photos.ts) con el código y con public/images/fotos:
// lista las fotos sin usar, los archivos huérfanos y los banners o fondos fijos repetidos.
// Uso: npm run fotos:check   (falla si hay huérfanos, repetidos o más de 5 sin usar)
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const walk = (d) =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)],
  );

const generated = readFileSync("src/content/photos.generated.ts", "utf8");
const ids = [...generated.matchAll(/^ {2}"?([a-z0-9-]+)"?: \{$/gm)].map((m) => m[1]);
const code = walk("src")
  .filter((f) => /\.tsx?$/.test(f) && !f.includes(join("src", "content", "photos")))
  .map((f) => readFileSync(f, "utf8"))
  .join("\n");

// Las marcadas `published: false` en photos.ts no cuentan como "sin usar".
const catalog = readFileSync("src/content/photos.ts", "utf8");
const unpublished = new Set(
  [...catalog.matchAll(/id: "([a-z0-9-]+)",[^}]*?published: false/g)].map((m) => m[1]),
);
const unused = ids.filter((id) => !unpublished.has(id) && !code.includes(`"${id}"`));

const expected = new Set(
  [
    ...generated.matchAll(/"?path"?: "\/images\/fotos\/([^"]+)",\s*"?widths"?: \[([\d,\s]+)\]/g),
  ].flatMap(([, path, widths]) => widths.split(",").map((w) => `${path}-${w.trim()}.webp`)),
);
const files = walk("public/images/fotos").map((f) =>
  relative("public/images/fotos", f).replaceAll("\\", "/"),
);
const orphans = files.filter((f) => !expected.has(f));
const missing = [...expected].filter((f) => !files.includes(f));

const heroes = [
  ...code.matchAll(/<(?:PageBanner|FixedBackdrop)[^>]*?photo="([a-z0-9-]+)"/g),
  ...code.matchAll(/backdrop: "([a-z0-9-]+)"/g),
].map((m) => m[1]);
const repeated = heroes.filter((id, i) => heroes.indexOf(id) !== i);

console.log(`Catálogo: ${ids.length} fotos · banners y fondos fijos: ${heroes.length}`);
console.log(`Sin usar (${unused.length}): ${unused.join(", ") || "ninguna"}`);
console.log(`No publicadas (${unpublished.size}): ${[...unpublished].join(", ") || "ninguna"}`);
console.log(`Archivos huérfanos: ${orphans.join(", ") || "ninguno"}`);
console.log(`Archivos faltantes: ${missing.join(", ") || "ninguno"}`);
console.log(`Banners o fondos repetidos: ${[...new Set(repeated)].join(", ") || "ninguno"}`);
if (unused.length > 5 || orphans.length || missing.length || repeated.length) process.exit(1);
