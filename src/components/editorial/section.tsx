import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Superficies del sitio (globals.css → .surface-*). Regla: nunca dos secciones seguidas
 * con la misma superficie; el test de layout lo verifica leyendo `data-surface`.
 * - cream: base · cream-deep: separa dos claros · espresso: noche, barra, coctelería ·
 *   olive: el verde del footer (marca, valores) · terracotta: misión/visión, acentos ·
 *   photo: foto estática con overlay (sin efecto fijo).
 */
export type Surface = "cream" | "cream-deep" | "espresso" | "olive" | "terracotta" | "photo";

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
  sm: "py-12 md:py-16",
  md: "py-16 md:py-24",
} as const;

export function Section({
  surface,
  pad = "md",
  edge,
  as: Tag = "section",
  className,
  children,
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
}) {
  return (
    <Tag
      data-surface={surface}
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
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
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
