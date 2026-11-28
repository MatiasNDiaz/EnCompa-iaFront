// Genera el azulejo de íconos del manual (trazados sin modificar, de public/brand/icons)
// para dar textura a los fondos de color (pedido de Mati: que no se vean lisos y planos):
// - patron-cafe-tragos.svg: tazas y copas en marrón oscuro, sobre espresso (el equipo).
// Uso: node scripts/build-icon-pattern.mjs
import { readFileSync, writeFileSync } from "node:fs";

const icon = (name, color, opacity = 1) => {
  const svg = readFileSync(`public/brand/icons/${name}.svg`, "utf8");
  const [x, y, w, h] = svg
    .match(/viewBox="([^"]+)"/)[1]
    .split(/\s+/)
    .map(Number);
  const body = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/<defs>[\s\S]*?<\/defs>/g, "")
    .replace(/<g clip-path="[^"]*"><\/g>/g, "")
    // Trazo del mismo color: engrosa la línea fina del manual para que se lea como textura.
    .replaceAll('fill="currentColor"', `fill="${color}" stroke="${color}" stroke-width="3.2"`);
  return { x, y, w, h, body, opacity };
};

// Coloca un ícono con su ancho final y una leve rotación.
const place = ({ x, y, w, h, body, opacity }, left, top, width, rotate) => {
  const s = width / w;
  const cx = left + width / 2;
  const cy = top + (h * s) / 2;
  return `<g opacity="${opacity}" transform="rotate(${rotate} ${cx} ${cy}) translate(${left} ${top}) scale(${s}) translate(${-x} ${-y})">${body}</g>`;
};

const SIZE = 280;
const tile = (wide, narrow, file) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">${[
    place(wide, 10, 24, 104, -8),
    place(narrow, 168, 14, 64, 10),
    place(narrow, 30, 150, 64, -6),
    place(wide, 152, 168, 104, 7),
  ].join("")}</svg>`;
  writeFileSync(`public/images/brand/${file}`, svg);
  console.log("ok", file, Math.round(svg.length / 1024), "KB");
};

const BROWN = "#33251b";
tile(icon("taza", BROWN), icon("copa", BROWN), "patron-cafe-tragos.svg");

// - patron-blanco-espaciado.svg: una taza, una copa y un plato en blanco translúcido,
//   bien separados (azulejo grande), sobre oliva (Nosotros · valores). Pedido de Mati:
//   fondo liso, con solo los íconos necesarios para que no se vea vacío.
const WIDE = 560;
const WHITE = "#ffffff";
const sparse = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDE}" height="${WIDE}" viewBox="0 0 ${WIDE} ${WIDE}">${[
  place(icon("taza", WHITE, 0.1), 46, 58, 118, -8),
  place(icon("copa", WHITE, 0.1), 372, 196, 78, 9),
  place(icon("plato", WHITE, 0.1), 118, 384, 120, 6),
].join("")}</svg>`;
writeFileSync("public/images/brand/patron-blanco-espaciado.svg", sparse);
console.log("ok", "patron-blanco-espaciado.svg", Math.round(sparse.length / 1024), "KB");
