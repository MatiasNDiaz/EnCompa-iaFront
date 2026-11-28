"use client";

import { useTranslations } from "next-intl";
import { useState, type CSSProperties } from "react";

import { Lightbox } from "@/components/shared/lightbox";

import { Pic, toZoomItem, usePicAlt, type PicSource } from "./pic";

/**
 * 4–6 fotos chicas cuadradas, sin texto, en fila. En mobile, scroll horizontal con imán.
 * Cada una se amplía en el visor de toda la web (Lightbox).
 */
export function DetailStrip({ items, label }: { items: PicSource[]; label: string }) {
  const t = useTranslations("common");
  const altOf = usePicAlt();
  const [zoom, setZoom] = useState<number | null>(null);
  const slides = items.map((source, i) => toZoomItem(source, `${label}-${i}`, null, altOf(source)));
  return (
    <>
      <ul
        aria-label={label}
        className="snap-row -mx-5 flex gap-3 overflow-x-auto px-5 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:gap-4 md:overflow-visible md:px-0"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((source, i) => (
          <li
            key={i}
            data-reveal="up"
            style={{ "--reveal-delay": `${i * 90}ms` } as CSSProperties}
            className="relative aspect-square w-[42%] shrink-0 overflow-hidden rounded-[4px] sm:w-[30%] md:w-auto"
          >
            <button
              type="button"
              onClick={() => setZoom(i)}
              aria-label={t("a11y.enlarge", { alt: slides[i].alt })}
              className="group absolute inset-0 block size-full cursor-zoom-in overflow-hidden rounded-[4px] focus-visible:outline-offset-4"
            >
              <Pic
                source={source}
                sizes="(min-width: 768px) 18vw, 42vw"
                className="transition-transform duration-700 ease-soft group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
              />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox slides={slides} index={zoom} onIndexChange={setZoom} label={label} />
    </>
  );
}
