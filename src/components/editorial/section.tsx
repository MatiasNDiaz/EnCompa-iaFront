import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Superficies del sitio (globals.css → .surface-*).
 * PATRÓN (Prompt 15): banner → BLANCO → color/imagen → BLANCO → … → BLANCO → footer.
 * - "Blanco" es solo `cream`. Todo lo demás (incluido `cream-deep`) cuenta como color.
 * - `data-surface` vale "cream" | "color" (lo lee tests/e2e/layout-rules.spec.ts) y
 *   `data-tone`, la superficie real.
 * - Si una sección es condicional, calcular las superficies con `rhythm()` (./rhythm).
 * - espresso: noche, barra, coctelería · olive: el verde del footer · terracotta:
 *   misión/visión · photo: foto estática con velo (sin efecto fijo).
 */
export type Surface = "cream" | "cream-deep" | "espresso" | "olive" | "terracotta" | "photo";

/** "cream" o "color": lo único que importa para el patrón. */
export const surfaceKind = (surface: Surface) => (surface === "cream" ? "cream" : "color");

const TONE: Record<Surface, string> = {
  cream: "surface-cream",
  "cream-deep": "surface-cream-deep",
  espresso: "surface-espresso",
  olive: "surface-olive",
  terracotta: "surface-terracotta",
  photo: "bg-espresso text-cream",
};

/** Color de cada superficie clara, para dibujar el borde rasgado de la siguiente. */
const EDGE_FILL = {
  cream: "var(--color-cream)",
  "cream-deep": "color-mix(in oklab, var(--color-cream) 88%, var(--color-caramel))",
} as const;

/** Padding vertical estándar: aire, no huecos. */
const PAD = {
  none: "",
  sm: "py-10 md:py-16",
  md: "py-14 md:py-24",
  /** El inicio: más aire entre bloques. */
  lg: "py-16 md:py-28 lg:py-32",
} as const;

export function Section({
  surface,
  pad = "md",
  edge,
  as: Tag = "section",
  className,
  children,
  untitled = false,
  ...attributes
}: {
  surface: Surface;
  pad?: keyof typeof PAD;
  /**
   * `torn-*`: borde de papel rasgado arriba, del color de la sección anterior (solo entre
   * crema y una superficie oscura). `line`: línea fina caramelo.
   */
  edge?: "torn-cream" | "torn-cream-deep" | "line";
  as?: "section" | "div" | "header";
  className?: string;
  children: ReactNode;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "data-banner"?: string;
  /**
   * Sección sin título por diseño (una frase, una banda de foto, la continuación de la
   * sección anterior). Las demás llevan <SectionTitle>: lo verifica el test de layout.
   */
  untitled?: boolean;
}) {
  return (
    <Tag
      data-surface={surfaceKind(surface)}
      data-tone={surface}
      data-untitled={untitled || undefined}
      className={cn(
        "relative isolate",
        TONE[surface],
        PAD[pad],
        edge === "line" && "border-t border-caramel/50",
        className,
      )}
      {...attributes}
    >
      {edge?.startsWith("torn") && (
        <TornEdge fill={EDGE_FILL[edge === "torn-cream" ? "cream" : "cream-deep"]} />
      )}
      {children}
    </Tag>
  );
}

/** Contorno de papel rasgado: pseudoaleatorio pero fijo (igual en servidor y cliente). */
const TORN_PATH = (() => {
  let seed = 7;
  const rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const points: string[] = [];
  for (let x = 0; x <= 1200; x += 14 + Math.round(rand() * 22)) {
    points.push(`${x} ${(3 + rand() * 9).toFixed(1)}`);
  }
  return `M0 0H1200V${(3 + rand() * 9).toFixed(1)}L${points.reverse().join("L")}V0Z`;
})();

/** Borde irregular de papel, dibujado con el color de la sección de arriba. */
function TornEdge({ fill }: { fill: string }) {
  return (
    <svg
      aria-hidden
      className="edge-torn"
      viewBox="0 0 1200 14"
      preserveAspectRatio="none"
      style={{ fill }}
    >
      <path d={TORN_PATH} />
    </svg>
  );
}
