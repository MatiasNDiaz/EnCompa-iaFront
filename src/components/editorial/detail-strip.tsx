import type { CSSProperties } from "react";

import { Pic, usePicAlt, type PicSource } from "./pic";

/**
 * 4–6 fotos chicas cuadradas, sin texto, en fila. En mobile, scroll horizontal con imán.
 */
export function DetailStrip({ items, label }: { items: PicSource[]; label: string }) {
  const altOf = usePicAlt();
  return (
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
          title={altOf(source)}
        >
          <Pic source={source} sizes="(min-width: 768px) 18vw, 42vw" />
        </li>
      ))}
    </ul>
  );
}
