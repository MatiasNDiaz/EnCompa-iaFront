import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";

import { BRAND_IMAGES } from "@/assets/brand";
import { Pic, type PicSource } from "@/components/editorial/pic";
import { IllustrativeTag } from "@/components/shared/media-image";
import { cn } from "@/lib/utils";

/**
 * Tarjeta de una sección de la carta: foto arriba (4:3) y nombre + bajada abajo. Sin
 * foto: la textura de marca con "Foto pendiente". `wide`: ocupa 2 columnas (plato del día).
 */
export function CategoryCard({
  href,
  title,
  subtitle,
  source,
  stock = false,
  wide = false,
  priority = false,
}: {
  href: string;
  title: string;
  subtitle?: string | null;
  source: PicSource | null;
  stock?: boolean;
  wide?: boolean;
  priority?: boolean;
}) {
  return (
    <Link href={href} className="group block h-full rounded-[6px] focus-visible:outline-offset-4">
      <div
        className={cn(
          "relative overflow-hidden rounded-[5px] bg-espresso",
          wide ? "aspect-[4/3] sm:aspect-[2/1] lg:aspect-[16/7]" : "aspect-[4/3]",
        )}
      >
        <Pic
          source={source ?? { image: BRAND_IMAGES.texturaEspresso, alt: "" }}
          decorative
          priority={priority}
          sizes={
            wide
              ? "(min-width: 1024px) 60vw, (min-width: 640px) 90vw, 100vw"
              : "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          }
          className="transition-transform duration-700 ease-soft group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
        />
        {stock && (
          <IllustrativeTag className="right-2 bottom-2 bg-espresso/45 px-1.5 py-0.5 text-[0.58rem] font-normal text-cream/90" />
        )}
        {!source && (
          <span className="absolute right-3 bottom-3 rounded-full bg-cream/15 px-2.5 py-1 text-[0.65rem] font-semibold tracking-wide text-cream/90">
            Foto pendiente
          </span>
        )}
      </div>
      <div className="flex items-start justify-between gap-4 pt-4">
        <div>
          <h2 className={cn("font-serif leading-tight", wide ? "text-h2" : "text-h3")}>{title}</h2>
          {subtitle && <p className="mt-1 font-serif text-lg text-olive italic">{subtitle}</p>}
        </div>
        <ArrowRight
          aria-hidden
          className="mt-2 size-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1"
        />
      </div>
    </Link>
  );
}
