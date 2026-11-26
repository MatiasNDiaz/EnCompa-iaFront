import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Pic, type PicSource } from "./pic";
import { Section, type Surface } from "./section";

/**
 * Mitad foto a sangre (hasta el borde de la pantalla), mitad panel de color con el texto,
 * como el hero del inicio. Sin radio. La foto tiene un parallax interno suave (6–8 %).
 * En mobile, la foto arriba y el panel debajo. El texto del panel se alinea con el
 * contenedor del sitio (no queda pegado al borde en pantallas anchas).
 */
export function SplitBleed({
  source,
  surface,
  photoSide = "left",
  banner = false,
  className,
  children,
  ...attributes
}: {
  source: PicSource;
  surface: Surface;
  photoSide?: "left" | "right";
  /** Como banner de página: foto con prioridad, sin parallax y con el alto del banner. */
  banner?: boolean;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}) {
  const right = photoSide === "right";
  return (
    <Section
      surface={surface}
      pad="none"
      as={banner ? "header" : "section"}
      data-banner={banner ? "" : undefined}
      className={cn(
        "md:grid md:grid-cols-2",
        banner ? "md:min-h-[min(62svh,46rem)]" : "md:min-h-[32rem]",
        className,
      )}
      {...attributes}
    >
      <div
        className={cn(
          "relative overflow-hidden",
          banner ? "h-[34svh] min-h-60 md:h-auto" : "aspect-[4/3] md:aspect-auto",
          !banner && "parallax-inner",
          right && "md:order-2",
        )}
      >
        <div className={cn("absolute inset-0", banner && "banner-media")}>
          <Pic
            source={source}
            priority={banner}
            decorative={banner}
            sizes="(min-width: 768px) 50vw, 100vw"
          />
        </div>
      </div>
      <div
        className={cn(
          "flex items-center px-5 sm:px-8",
          banner ? "py-10 md:py-16" : "py-14 md:py-20",
          right
            ? "md:order-1 md:pr-12 md:pl-[max(3rem,calc((100vw-84rem)/2+3rem))] lg:pr-16"
            : "md:pr-[max(3rem,calc((100vw-84rem)/2+3rem))] md:pl-12 lg:pl-16",
        )}
      >
        <div className="w-full max-w-xl">{children}</div>
      </div>
    </Section>
  );
}
