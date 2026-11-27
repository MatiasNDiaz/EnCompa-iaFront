/**
 * Ritmo de fondos de una página (Prompt 15): banner → BLANCO → color → BLANCO → … → BLANCO.
 *
 * Cada página declara sus secciones en orden, con:
 * - `show`: si se renderiza (las condicionales, como "Hoy en En Compañía", dependen de
 *   que haya contenido);
 * - `kind`: "cream" o "color" fijos, "flex" (toma lo que le toca según la anterior) o
 *   "filler" (una sección de color que solo aparece si hace falta para separar dos blancas).
 *
 * Devuelve, para cada id que se muestra, "cream" o "color". Así el patrón se cumple con y
 * sin las secciones condicionales, en vez de depender de una superficie fija por componente.
 */
export type RhythmKind = "cream" | "color";
export type RhythmSlot = {
  id: string;
  show?: boolean;
  kind: RhythmKind | "flex" | "filler";
};

export function rhythm(slots: RhythmSlot[]): Record<string, RhythmKind | undefined> {
  const visible = slots.filter((s) => s.show !== false);
  const out: Record<string, RhythmKind | undefined> = {};
  // Lo que viene arriba de la primera sección es el banner (imagen = color).
  let previous: RhythmKind = "color";

  visible.forEach((slot, i) => {
    let kind: RhythmKind | undefined;
    if (slot.kind === "filler") {
      // Solo si la anterior es blanca y la siguiente también lo va a ser.
      const next = visible.slice(i + 1).find((s) => s.kind !== "filler");
      const nextIsCream = next ? next.kind === "cream" : true;
      kind = previous === "cream" && nextIsCream ? "color" : undefined;
    } else if (slot.kind === "flex") {
      kind = previous === "cream" ? "color" : "cream";
    } else {
      kind = slot.kind;
    }
    out[slot.id] = kind;
    if (kind) previous = kind;
  });

  return out;
}
