import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

import { Pic, type PicSource } from "./pic";

const TILTS = ["-3deg", "2.4deg", "-1.2deg"];
/** Posición de cada polaroid: se montan unas sobre otras con desfase. */
const PLACES = [
  "relative z-10 w-[72%]",
  "absolute top-[18%] right-0 z-20 w-[56%]",
  "absolute bottom-0 left-[12%] z-30 w-[44%]",
];

/**
 * 2–3 fotos con borde crema, levemente rotadas, que se acomodan a su ángulo al entrar
 * (data-reveal="polaroid", globals.css). Solo en la historia.
 */
export function PolaroidStack({ items, className }: { items: PicSource[]; className?: string }) {
  return (
    <div className={cn("relative", items.length > 2 ? "pb-[38%]" : "pb-[22%]", className)}>
      {items.slice(0, 3).map((source, i) => (
        <figure
          key={i}
          data-reveal="polaroid"
          style={
            { "--tilt": TILTS[i], "--reveal-delay": `${i * 220}ms` } as CSSProperties
          }
          className={cn(
            "bg-[#fffdf6] p-2.5 pb-9 shadow-[0_22px_40px_-22px_rgb(40_30_22/0.65)] md:p-3 md:pb-11",
            PLACES[i],
          )}
        >
          <div className="relative aspect-[4/5] overflow-hidden">
            <Pic source={source} sizes="(min-width: 768px) 26vw, 64vw" />
          </div>
        </figure>
      ))}
    </div>
  );
}
