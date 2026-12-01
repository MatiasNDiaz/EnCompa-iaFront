#!/usr/bin/env node
/**
 * Prompt 20 · Inventario de los textos que lee el admin en el panel.
 *
 *   node scripts/inventario-textos-panel.mjs > salida.tsv
 *
 * Recorre el código del panel con el compilador de TypeScript y lista, con archivo y línea:
 * texto entre etiquetas JSX, atributos que se leen (placeholder, aria-label, title, alt, label,
 * description…) y textos entre comillas que parecen frases (empiezan con mayúscula o signo y
 * tienen letras), salvo clases CSS, rutas, imports y claves técnicas.
 * Solo lee archivos; no cambia nada.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIRS = [
  "src/app/admin",
  "src/components/admin",
  "src/features/admin",
  "src/features/help",
  "src/features/auth",
  "src/lib/auth",
  "src/lib/storage",
  "src/lib/validation",
];
const SKIP_ATTRS = new Set([
  "className", "key", "href", "src", "id", "name", "type", "role", "variant", "size", "side",
  "align", "accept", "autoComplete", "inputMode", "method", "target", "rel", "htmlFor", "sizes",
  "mode", "as", "lang", "dir", "form", "pattern", "step", "enterKeyHint", "data-slot",
]);
const looksLikeText = (s) =>
  /[A-Za-zÁÉÍÓÚáéíóúÑñ]{2}/.test(s) &&
  /^[¿¡«"(A-ZÁÉÍÓÚÑ0-9…·•✓]/.test(s.trim()) &&
  !/^[A-Z_]+$/.test(s) && // CONSTANTES
  !/^(https?:|\/|\.|@|#)/.test(s) &&
  !/^[a-z]+(-[a-z0-9]+)+$/.test(s);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(tsx?|mts)$/.test(name) && !name.endsWith(".d.ts")) out.push(full);
  }
  return out;
}

const rows = [];
for (const dir of DIRS) {
  let files = [];
  try {
    files = walk(resolve(root, dir));
  } catch {
    continue;
  }
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const rel = relative(root, file).replaceAll("\\", "/");
    const add = (node, kind, text) => {
      const clean = text.replace(/\s+/g, " ").trim();
      if (!clean) return;
      const { line } = sf.getLineAndCharacterOfPosition(node.getStart());
      rows.push([rel, line + 1, kind, clean]);
    };
    const visit = (node) => {
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
      if (ts.isJsxText(node)) {
        if (/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(node.text)) add(node, "jsx", node.text);
      } else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
        const parent = node.parent;
        let attr = null;
        if (ts.isJsxAttribute(parent)) attr = parent.name.getText();
        else if (ts.isJsxExpression(parent) && ts.isJsxAttribute(parent.parent))
          attr = parent.parent.name.getText();
        if (attr && SKIP_ATTRS.has(attr)) return;
        if (ts.isPropertyAssignment(parent) && parent.name === node) return; // clave de objeto
        if (ts.isElementAccessExpression(parent)) return;
        if (ts.isLiteralTypeNode(parent)) return; // tipos "a" | "b"
        if (ts.isCallExpression(parent) && /^(cn|clsx|require|redirect|updateTag|revalidatePath)$/.test(parent.expression.getText())) return;
        if (attr ? /[A-Za-zÁÉÍÓÚáéíóúÑñ]{2}/.test(node.text) : looksLikeText(node.text))
          add(node, attr ? `attr:${attr}` : "string", node.text);
      } else if (ts.isTemplateExpression(node)) {
        const text = node.getText().slice(1, -1);
        if (looksLikeText(text)) add(node, "template", text);
        return;
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }
}

console.log("archivo\tlínea\ttipo\ttexto");
for (const row of rows) console.log(row.join("\t"));
console.error(`${rows.length} textos`);
