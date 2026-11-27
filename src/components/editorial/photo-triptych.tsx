"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Pic, type PicSource } from "./pic";

export type TriptychItem = { source: PicSource; content?: ReactNode };

/**
 * Tira de 3 fotos verticales; la del medio, un poco más alta. Cada una puede llevar su
 * texto debajo. En mobile es un carrusel horizontal con imán (scroll-snap) y puntitos que
 * marcan cuál se ve (los puntitos son decorativos: el contenido se recorre deslizando o
 * con Tab).
 */
export function PhotoTriptych({ items, label }: { items: TriptychItem[]; label: string }) {
  const row = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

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
        className="snap-row -mx-5 flex gap-4 overflow-x-auto px-5 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-3 md:items-end md:gap-8 md:overflow-visible md:px-0"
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
                i === 1 ? "aspect-[4/5] md:aspect-[3/4]" : "aspect-[4/5]",
              )}
            >
              <Pic source={item.source} sizes="(min-width: 768px) 30vw, 78vw" />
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
    </div>
  );
}
