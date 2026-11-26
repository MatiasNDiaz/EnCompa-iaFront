import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { LOCAL_PHOTOS } from "@/assets/local";
import { Pic, type PicSource } from "@/components/editorial/pic";
import { Section } from "@/components/editorial/section";
import { Reveal } from "@/components/motion/reveal";
import type { SiteContentBlock } from "@/features/institutional/queries";
import { cartaHref, momentFromTitle, type DayMoment } from "@/features/menu/moments";
import { cn } from "@/lib/utils";

/** La foto de cada momento: lo que se sirve en ese momento. */
const PHOTOS: Record<DayMoment, PicSource> = {
  morning: {
    image: LOCAL_PHOTOS.platoTostadaFrutosRojos,
    alt: "Tostada con crema y frutos rojos",
  },
  midday: { image: LOCAL_PHOTOS.platoEnsalada, alt: "Ensalada de hojas verdes, cítricos y rabanitos" },
  evening: "bandeja-aperitivos",
};

/**
 * Panel de cada momento: el color cuenta el día (crema → caramelo → espresso). Es
 * también el respaldo del efecto "del día a la noche" cuando el navegador no lo soporta
 * o con prefers-reduced-motion.
 */
const PANEL: Record<DayMoment, string> = {
  morning: "bg-cream text-espresso",
  midday: "bg-[color-mix(in_oklab,var(--color-cream)_70%,var(--color-caramel))] text-espresso",
  evening: "bg-espresso text-cream",
};

/**
 * "Un mismo lugar, diferentes momentos": mañana, mediodía y tarde/noche.
 * - Fondo "del día a la noche" (efecto 8.1, globals.css): mientras se baja, crema →
 *   caramelo → terracota → espresso; el texto pasa a crema a tiempo.
 * - Tarjetas "foto primero" (opción A): la foto con el nombre del momento encima; con
 *   hover o foco, la foto hace un zoom leve y sube el panel con el texto. En pantallas
 *   táctiles (sin hover) se ven la foto y el texto juntos desde el principio.
 * - Cada tarjeta es un único link a la carta filtrada (/carta?momento=…).
 */
export function HomeMoments({ block }: { block?: SiteContentBlock }) {
  if (!block?.items?.length) return null;

  return (
    <Section surface="cream" aria-labelledby="momentos" className="day-to-night overflow-x-clip">
      <div className="container-site">
        <Reveal className="dtn-ink mx-auto max-w-2xl text-center">
          <h2 id="momentos" className="text-h2">
            {block.title}
          </h2>
          {block.content && <p className="mt-4 text-lead opacity-85">{block.content}</p>}
        </Reveal>

        <ol className="mt-10 grid gap-5 md:mt-14 md:grid-cols-3 md:gap-6">
          {block.items.map((item, i) => {
            const [label, ...rest] = item.title.split("·");
            const moment = momentFromTitle(item.title, i);
            const value: DayMoment = moment?.value ?? "morning";
            return (
              <li
                key={item.title}
                data-reveal="up"
                style={{ "--reveal-delay": `${i * 140}ms` } as CSSProperties}
              >
                <Link
                  href={cartaHref(undefined, moment)}
                  className="group relative flex h-full flex-col overflow-hidden rounded-2xl shadow-[0_24px_44px_-30px_rgb(40_30_22/0.7)] focus-visible:outline-offset-4 [@media(hover:hover)]:aspect-[3/4]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden [@media(hover:hover)]:absolute [@media(hover:hover)]:inset-0 [@media(hover:hover)]:aspect-auto">
                    <Pic
                      source={PHOTOS[value]}
                      sizes="(min-width: 768px) 30vw, 100vw"
                      className="transition-transform duration-500 ease-soft group-hover:scale-[1.05] group-focus-visible:scale-[1.05]"
                    />
                    <span
                      aria-hidden
                      className="absolute inset-0 bg-[linear-gradient(180deg,rgb(40_30_22/0.55)_0%,transparent_45%)]"
                    />
                    <p className="absolute top-5 left-6 font-serif text-[1.9rem] text-cream italic [text-shadow:0_1px_12px_rgb(40_30_22/0.6)]">
                      {label.trim()}
                    </p>
                  </div>

                  {/* Panel: debajo de la foto en táctil; sube sobre la foto con hover. */}
                  <div
                    className={cn(
                      "flex flex-1 flex-col gap-2 p-6",
                      PANEL[value],
                      "[@media(hover:hover)]:absolute [@media(hover:hover)]:inset-x-0 [@media(hover:hover)]:bottom-0 [@media(hover:hover)]:translate-y-[calc(100%-4.25rem)] [@media(hover:hover)]:transition-transform [@media(hover:hover)]:duration-500 [@media(hover:hover)]:ease-soft",
                      "[@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-focus-visible:translate-y-0",
                      // Sin animaciones: el panel se ve entero desde el principio.
                      "motion-reduce:[@media(hover:hover)]:translate-y-0",
                    )}
                  >
                    <h3 className="font-serif text-h3 leading-tight">
                      {rest.join("·").trim() || label.trim()}
                    </h3>
                    <p className="opacity-85">{item.description}</p>
                    <span className="mt-2 inline-flex items-center gap-2 text-sm font-semibold tracking-wide">
                      Ver la carta {moment?.ofLabel ?? ""}
                      <ArrowRight aria-hidden className="size-4" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </Section>
  );
}
