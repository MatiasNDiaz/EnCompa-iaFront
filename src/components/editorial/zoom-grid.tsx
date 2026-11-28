"use client";

import { useTranslations } from "next-intl";

import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";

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
 * baja la chica) y el visor, la grande. Visor accesible: <dialog> nativo (foco atrapado,
 * Esc, foco devuelto), flechas, swipe y contador.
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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const startX = useRef<number | null>(null);

  const go = useCallback(
    (delta: number) =>
      setIndex((i) => (i === null ? i : (i + delta + items.length) % items.length)),
    [items.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  const current = index === null ? null : items[index];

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
              onClick={() => {
                setIndex(i);
                dialogRef.current?.showModal();
              }}
              aria-label={t("a11y.enlarge", { alt: item.alt })}
              className="group relative block size-full overflow-hidden rounded-[5px] focus-visible:outline-offset-4"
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

      <dialog
        ref={dialogRef}
        aria-label={current ? current.alt : label}
        onClose={() => setIndex(null)}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-espresso/95 p-0 text-cream backdrop:bg-espresso/80"
      >
        {current && (
          <div
            className="relative flex h-full flex-col"
            onPointerDown={(e: PointerEvent) => (startX.current = e.clientX)}
            onPointerUp={(e: PointerEvent) => {
              if (startX.current === null) return;
              const dx = e.clientX - startX.current;
              startX.current = null;
              if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            }}
          >
            <div className="flex items-center justify-between px-4 py-3 sm:px-6">
              <p className="text-sm tabular-nums" aria-live="polite">
                {index! + 1} / {items.length}
              </p>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label={t("a11y.close")}
                autoFocus
                className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-cream/10"
              >
                <X className="size-6" aria-hidden />
              </button>
            </div>
            <figure className="flex min-h-0 flex-1 flex-col items-center justify-center px-2 pb-4 sm:px-16">
              {current.video ? (
                <video
                  key={current.id}
                  src={current.video}
                  poster={current.src}
                  controls
                  playsInline
                  preload="none"
                  aria-label={current.alt}
                  className="max-h-full min-h-0 w-auto max-w-full"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- srcset propio
                <img
                  key={current.id}
                  src={current.src}
                  srcSet={current.srcSet}
                  sizes="100vw"
                  alt={current.alt}
                  className="max-h-full min-h-0 w-auto max-w-full object-contain"
                />
              )}
              {current.caption && (
                <figcaption className="px-4 pt-3 text-center text-sm text-cream/85">
                  {current.caption}
                </figcaption>
              )}
            </figure>
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label={t("previous")}
                  className="absolute top-1/2 left-2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream/10 transition-colors hover:bg-cream/20 sm:inline-flex"
                >
                  <ChevronLeft className="size-6" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label={t("next")}
                  className="absolute top-1/2 right-2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream/10 transition-colors hover:bg-cream/20 sm:inline-flex"
                >
                  <ChevronRight className="size-6" aria-hidden />
                </button>
              </>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
