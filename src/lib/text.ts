/**
 * Divide un texto de la base en párrafos (separados por línea en blanco).
 * "En Compañía" va con un espacio que no se corta: el nombre nunca queda partido entre dos
 * renglones (pedido de Mati: en el celular quedaba "En" solo al final de la línea). Las
 * palabras no cambian.
 */
export function toParagraphs(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(/\n\s*\n/)
    .map((p) => keepNameTogether(p.trim()))
    .filter(Boolean);
}

/** "En Compañía" con espacio no separable (U+00A0). */
export const keepNameTogether = (text: string) => text.replace(/\bEn Compañía/g, "En Compañía");
