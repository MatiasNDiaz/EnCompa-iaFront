// Genera public/images/brand/patron-cafe-tragos.svg: un azulejo con la taza y la copa del
// manual (trazados sin modificar, de public/brand/icons) en marrón oscuro, para dar textura
// a los fondos espresso. Uso: node scripts/build-icon-pattern.mjs
import { readFileSync, writeFileSync } from "node:fs";

const COLOR = "#33251b";
const icon = (name) => {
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
    .replaceAll('fill="currentColor"', `fill="${COLOR}" stroke="${COLOR}" stroke-width="3.2"`);
  return { x, y, w, h, body };
};

// Coloca un ícono con su ancho final y una leve rotación.
const place = ({ x, y, w, h, body }, left, top, width, rotate) => {
  const s = width / w;
  const cx = left + width / 2;
  const cy = top + (h * s) / 2;
  return `<g transform="rotate(${rotate} ${cx} ${cy}) translate(${left} ${top}) scale(${s}) translate(${-x} ${-y})">${body}</g>`;
};

const taza = icon("taza");
const copa = icon("copa");
const SIZE = 280;
const tile = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">${[
  place(taza, 10, 24, 104, -8),
  place(copa, 168, 14, 64, 10),
  place(copa, 30, 150, 64, -6),
  place(taza, 152, 168, 104, 7),
].join("")}</svg>`;

writeFileSync("public/images/brand/patron-cafe-tragos.svg", tile);
console.log("ok", Math.round(tile.length / 1024), "KB");
