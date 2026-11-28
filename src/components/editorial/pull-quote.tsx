import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/**
 * Cita oficial destacada: « » grandes en caramelo, Cormorant itálica, con una línea fina
 * arriba. Reemplaza a las bandas de "frase sola" con fondo fijo.
 */
export function PullQuote({
  children,
  cite,
  size = "lg",
  lang,
  className,
}: {
  children: ReactNode;
  cite?: ReactNode;
  size?: "md" | "lg";
  /** Idioma de la cita cuando viene de la base (ver i18n/content-lang). */
  lang?: string;
  className?: string;
}) {
  return (
    <Reveal as="figure" className={cn("border-t border-caramel/70 pt-6", className)}>
      <blockquote
        lang={lang}
        className={cn(
          "relative font-serif leading-snug text-balance italic",
          size === "lg"
            ? "text-[clamp(1.6rem,1.1rem+1.8vw,2.6rem)]"
            : "text-[clamp(1.35rem,1.1rem+0.9vw,1.85rem)]",
        )}
      >
        <span aria-hidden className="mr-1 align-[-0.1em] text-[1.6em] leading-none text-caramel">
          «
        </span>
        {children}
        <span aria-hidden className="ml-1 align-[-0.1em] text-[1.6em] leading-none text-caramel">
          »
        </span>
      </blockquote>
      {cite && <figcaption className="mt-4 text-sm tracking-wide opacity-80">{cite}</figcaption>}
    </Reveal>
  );
}
