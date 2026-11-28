"use client";

import { useTranslations } from "next-intl";

import { Play } from "lucide-react";
import { useState, type CSSProperties } from "react";

import { Lightbox } from "@/components/shared/lightbox";
import { cn } from "@/lib/utils";

/** Una foto ampliable, con su srcset (si lo tiene) ya resuelto en el servidor. */
export type ZoomItem = {
  id: string;
  src: string;
  srcSet?: string;
  alt: string;
  caption?: string | null;
  focal?: string;
  blur?: string;
  /** Ancho/alto, para mosaicos con la proporción real de cada foto. */
  ratio?: number;
  /** Si es un video: la miniatura es `src` (póster) y el visor lo reproduce. */
  video?: string;
};

/**
 * Grilla de fotos ampliables: la composición la da `className` (grilla CSS) y
 * `itemClassName[i]` (cuánto ocupa cada una). Las miniaturas usan el srcset (el celular
 * baja la chica) y el visor (Lightbox, el mismo de toda la web), la grande.
 */
export function ZoomGrid({
  items,
  label,
  className,
  itemClassName,
  sizes,
  limit,
}: {
  items: ZoomItem[];
  /** Cuántas miniaturas mostrar (el visor igual recorre todas). */
  limit?: number;
  label: string;
  className?: string;
  /** Clases de cada foto por posición (cuánto ocupa en la grilla). */
  itemClassName?: string[];
  sizes: string;
}) {
  const t = useTranslations("common");
  const [index, setIndex] = useState<number | null>(null);

  return (
    <>
      <ul aria-label={label} className={className}>
        {items.slice(0, limit ?? items.length).map((item, i) => (
          <li
            key={item.id}
            data-reveal="up"
            style={
              {
                "--reveal-delay": `${(i % 4) * 110}ms`,
                ...(item.ratio && { aspectRatio: String(item.ratio) }),
              } as CSSProperties
            }
            className={cn("relative min-h-0", itemClassName?.[i])}
          >
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={t("a11y.enlarge", { alt: item.alt })}
              className="group relative block size-full cursor-zoom-in overflow-hidden rounded-[5px] focus-visible:outline-offset-4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- srcset propio */}
              <img
                src={item.src}
                srcSet={item.srcSet}
                sizes={sizes}
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
                style={{
                  objectPosition: item.focal,
                  ...(item.blur && {
                    backgroundImage: `url(${item.blur})`,
                    backgroundSize: "cover",
                  }),
                }}
              />
              {item.video && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex size-14 items-center justify-center rounded-full bg-cream/90 text-espresso">
                    <Play className="ml-1 size-6" aria-hidden />
                  </span>
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <Lightbox slides={items} index={index} onIndexChange={setIndex} label={label} />
    </>
  );
}
