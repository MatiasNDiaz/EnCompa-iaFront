import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

import { Pic, type PicSource } from "./pic";

/**
 * Dos fotos superpuestas con desfase: una vertical grande y una chica montada en la
 * esquina, con un marco fino caramelo desplazado detrás de la grande. `flip`: la chica a
 * la izquierda. El borde de la chica toma el color de la superficie (--surface-bg).
 */
export function PhotoDuo({
  main,
  accent,
  flip = false,
  landscape = false,
  className,
}: {
  main: PicSource;
  /** Foto grande horizontal (4:3) en vez de vertical: para fotos que no se pueden recortar. */
  landscape?: boolean;
  /** Sin `accent`: una sola foto con el marco desplazado. */
  accent?: PicSource;
  flip?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative pb-12 md:pb-16",
        flip ? "pl-10 md:pl-14" : "pr-10 md:pr-14",
        className,
      )}
    >
      {/* Marco desplazado: misma caja que la foto grande, corrida 1rem. */}
      <span
        aria-hidden
        className={cn(
          "absolute top-4 bottom-8 rounded-[5px] border border-caramel md:bottom-12",
          flip ? "right-4 left-6 md:left-10" : "right-6 left-4 md:right-10",
        )}
      />
      <Reveal variant={flip ? "right" : "left"}>
        <div
          className={cn(
            "relative overflow-hidden rounded-[5px]",
            landscape ? "aspect-[4/3]" : "aspect-[4/5]",
          )}
        >
          <Pic source={main} sizes="(min-width: 768px) 36vw, 82vw" />
        </div>
      </Reveal>
      {accent && (
        <Reveal
          variant="up"
          delay={300}
          className={cn("absolute bottom-0 w-[46%]", flip ? "left-0" : "right-0")}
        >
          <div className="relative aspect-square overflow-hidden rounded-[5px] border-[6px] border-(--surface-bg,var(--color-cream)) shadow-[0_24px_48px_-24px_rgb(40_30_22/0.6)]">
            <Pic source={accent} sizes="(min-width: 768px) 17vw, 40vw" />
          </div>
        </Reveal>
      )}
    </div>
  );
}
