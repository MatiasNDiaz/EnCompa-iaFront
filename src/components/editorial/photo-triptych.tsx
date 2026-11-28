"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Lightbox } from "@/components/shared/lightbox";
import { cn } from "@/lib/utils";

import { Pic, toZoomItem, usePicAlt, type PicSource } from "./pic";

export type TriptychItem = { source: PicSource; content?: ReactNode };

/**
 * Tira de 3 fotos verticales; la del medio, un poco más alta. Cada una puede llevar su
 * texto debajo. En mobile es un carrusel horizontal con imán (scroll-snap) y puntitos que
 * marcan cuál se ve (los puntitos son decorativos: el contenido se recorre deslizando o
 * con Tab). Cada foto se amplía en el visor de toda la web (Lightbox).
 */
export function PhotoTriptych({
  items,
  label,
  equal = false,
}: {
  items: TriptychItem[];
  label: string;
  /** Las 3 fotos exactamente del mismo tamaño (4:5), alineadas arriba y abajo. */
  equal?: boolean;
}) {
  const t = useTranslations("common");
  const altOf = usePicAlt();
  const row = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const slides = items.map((item, i) =>
    toZoomItem(item.source, `${label}-${i}`, null, altOf(item.source)),
  );

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.i));
      },
      { root: el, threshold: 0.6 },
    );
    el.querySelectorAll("[data-i]").forEach((child) => io.observe(child));
    return () => io.disconnect();
  }, []);

  return (
    <div>
      <ol
        ref={row}
        aria-label={label}
        className={cn(
          "snap-row -mx-5 flex gap-4 overflow-x-auto px-5 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0",
          equal ? "md:items-start" : "md:items-end",
        )}
      >
        {items.map((item, i) => (
          <li
            key={i}
            data-i={i}
            data-reveal="up"
            style={{ "--reveal-delay": `${i * 140}ms` } as React.CSSProperties}
            className="w-[78%] shrink-0 md:w-auto"
          >
            <div
              className={cn(
                "relative overflow-hidden rounded-[5px]",
                i === 1 && !equal ? "aspect-[4/5] md:aspect-[3/4]" : "aspect-[4/5]",
              )}
            >
              <button
                type="button"
                onClick={() => setZoom(i)}
                aria-label={t("a11y.enlarge", { alt: slides[i].alt })}
                className="group absolute inset-0 block size-full cursor-zoom-in overflow-hidden rounded-[5px] focus-visible:outline-offset-4"
              >
                {/* sizes generoso: en pantallas 2x pide la versión grande (nada pixelado). */}
                <Pic
                  source={item.source}
                  sizes="(min-width: 1344px) 420px, (min-width: 768px) 32vw, 80vw"
                  className="transition-transform duration-700 ease-soft group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
                />
              </button>
            </div>
            {item.content && <div className="mt-5">{item.content}</div>}
          </li>
        ))}
      </ol>
      <div aria-hidden className="mt-5 flex justify-center gap-2 md:hidden">
        {items.map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 rounded-full bg-current transition-[width,opacity] duration-300",
              i === active ? "w-5 opacity-80" : "w-1.5 opacity-30",
            )}
          />
        ))}
      </div>
      <Lightbox slides={slides} index={zoom} onIndexChange={setZoom} label={label} />
    </div>
  );
}
