"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";

import { Reveal } from "@/components/motion/reveal";
import { BackdropQuote, FixedBackdrop } from "@/components/public/fixed-backdrop";
import type { PhotoId } from "@/content/photos";
import { cn } from "@/lib/utils";

export type GalleryPhoto = {
  id: string;
  type: "image" | "video";
  src: string;
  srcSet?: string;
  poster?: string | null;
  alt: string;
  caption?: string | null;
  focal?: string;
  blur?: string;
};

export type Chapter = {
  slug: string;
  numeral: string;
  title: string;
  /** Línea oficial (una o más). */
  lines: string[];
  backdrop: PhotoId;
  photos: GalleryPhoto[];
};

type Block = { kind: "feature" | "pair" | "offset" | "trio" | "full" | "detail"; items: number[] };

const SIZES: Record<Block["kind"], number> = {
  feature: 3,
  pair: 2,
  offset: 1,
  trio: 3,
  full: 1,
  detail: 1,
};
const ORDER: Block["kind"][] = ["feature", "pair", "offset", "trio", "full", "detail"];

/** Reparte las fotos del capítulo en composiciones que no se repiten seguidas. */
function compose(count: number, start: number): Block[] {
  const blocks: Block[] = [];
  let i = 0;
  let k = start;
  while (i < count) {
    const left = count - i;
    let kind = ORDER[k % ORDER.length];
    k++;
    if (SIZES[kind] > left) kind = left >= 2 ? "pair" : "offset";
    if (blocks.at(-1)?.kind === kind) {
      kind = ORDER[k % ORDER.length];
      k++;
      if (SIZES[kind] > left)
        kind = left >= 2 ? "pair" : left === 1 && kind !== "offset" ? "offset" : "full";
    }
    blocks.push({ kind, items: Array.from({ length: SIZES[kind] }, (_, j) => i + j) });
    i += SIZES[kind];
  }
  return blocks;
}

/**
 * Galería editorial: capítulos curados (cada uno abre con un fondo fijo), composiciones
 * variadas según el ritmo (una grande + dos chicas, díptico, desplazada, tríptico, a todo
 * el ancho, detalle), índice sticky que marca el capítulo actual y visor a pantalla
 * completa que recorre todo en orden (al final de un capítulo sigue con el próximo).
 * Las fotos se ven con su color natural: sin filtros ni velos.
 */
export function EditorialGallery({ chapters }: { chapters: Chapter[] }) {
  const flat = chapters.flatMap((c) => c.photos.map((photo, i) => ({ photo, chapter: c, i })));
  const offsets = chapters.map((_, ci) =>
    chapters.slice(0, ci).reduce((n, c) => n + c.photos.length, 0),
  );

  const [active, setActive] = useState(chapters[0]?.slug);
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);

  // Índice: marca el capítulo que ocupa la parte de arriba de la pantalla.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) setActive(e.target.id.replace("capitulo-", ""));
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    document.querySelectorAll("[data-chapter]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const open = (n: number, el: HTMLElement) => {
    trigger.current = el;
    setIndex(n);
    dialogRef.current?.showModal();
  };
  const go = useCallback(
    (d: number) => setIndex((i) => (i === null ? i : (i + d + flat.length) % flat.length)),
    [flat.length],
  );
  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  const onDown = (e: PointerEvent) => (touchX.current = e.clientX);
  const onUp = (e: PointerEvent) => {
    if (touchX.current === null) return;
    const dx = e.clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  };

  const current = index === null ? null : flat[index];
  const neighbours =
    index === null
      ? []
      : [flat[(index + 1) % flat.length], flat[(index - 1 + flat.length) % flat.length]];

  const tile = (n: number, className: string, sizes: string) => {
    const { photo } = flat[n];
    return (
      <button
        type="button"
        onClick={(e) => open(n, e.currentTarget)}
        aria-label={`Ampliar: ${photo.alt}`}
        className={cn(
          "group relative block w-full overflow-hidden rounded-2xl bg-secondary",
          className,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- srcset propio */}
        <img
          src={photo.type === "video" ? (photo.poster ?? photo.src) : photo.src}
          srcSet={photo.type === "video" ? undefined : photo.srcSet}
          sizes={sizes}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.03] group-focus-visible:scale-[1.03]"
          style={{
            objectPosition: photo.focal,
            backgroundImage: photo.blur ? `url(${photo.blur})` : undefined,
            backgroundSize: "cover",
          }}
        />
        {(photo.caption ?? photo.alt) && (
          <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-espresso/80 to-transparent px-4 pt-10 pb-3 text-left text-sm text-cream opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
            {photo.caption ?? photo.alt}
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      <nav
        aria-label="Capítulos de la galería"
        className="sticky top-(--header-height) z-20 border-b border-border/60 bg-background/90 backdrop-blur-md"
      >
        <ol className="container-site flex [scrollbar-width:none] gap-6 overflow-x-auto py-3 text-sm whitespace-nowrap md:justify-center md:gap-10">
          {chapters.map((c) => (
            <li key={c.slug}>
              <a
                href={`#capitulo-${c.slug}`}
                aria-current={active === c.slug ? "location" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 border-b-2 border-transparent tracking-wide text-muted-foreground transition-colors hover:text-foreground",
                  active === c.slug && "border-terracotta text-foreground",
                )}
              >
                <span className="font-serif text-terracotta">{c.numeral}.</span> {c.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {chapters.map((c, ci) => (
        <section
          key={c.slug}
          id={`capitulo-${c.slug}`}
          data-chapter
          aria-labelledby={`titulo-${c.slug}`}
          className="scroll-mt-[calc(var(--header-height)+3.5rem)]"
        >
          <FixedBackdrop photo={c.backdrop}>
            <p className="eyebrow text-caramel">Capítulo {c.numeral}</p>
            <h2
              id={`titulo-${c.slug}`}
              className="mt-3 font-serif text-[clamp(2.6rem,1.6rem+4vw,5rem)] leading-none"
            >
              {c.title}
            </h2>
            {c.lines.map((line) => (
              <BackdropQuote key={line}>
                <span className="mt-4 block text-[0.6em]">{line}</span>
              </BackdropQuote>
            ))}
          </FixedBackdrop>

          <div className="container-site flex flex-col gap-4 overflow-x-clip py-14 md:gap-8 md:py-24">
            {compose(c.photos.length, ci).map((b, bi) => {
              const at = (j: number) => offsets[ci] + b.items[j];
              const key = `${c.slug}-${bi}`;
              if (b.kind === "feature")
                return (
                  <div key={key} className="grid gap-4 md:grid-cols-12 md:gap-6">
                    <Reveal variant="clip" className="md:col-span-8">
                      {tile(
                        at(0),
                        "aspect-[4/3] md:h-full md:aspect-auto md:min-h-[28rem]",
                        "(min-width: 768px) 62vw, 100vw",
                      )}
                    </Reveal>
                    <div className="grid grid-cols-2 gap-4 md:col-span-4 md:grid-cols-1 md:gap-6">
                      {[1, 2].map((j) => (
                        <Reveal key={j} delay={j * 90} variant="right">
                          {tile(
                            at(j),
                            "aspect-[4/5] md:aspect-[4/3]",
                            "(min-width: 768px) 30vw, 50vw",
                          )}
                        </Reveal>
                      ))}
                    </div>
                  </div>
                );
              if (b.kind === "pair")
                return (
                  <div key={key} className="grid grid-cols-2 gap-4 md:mx-auto md:w-10/12 md:gap-6">
                    {[0, 1].map((j) => (
                      <Reveal key={j} delay={j * 90} variant={j ? "right" : "left"}>
                        {tile(at(j), "aspect-[4/5]", "(min-width: 768px) 40vw, 50vw")}
                      </Reveal>
                    ))}
                  </div>
                );
              if (b.kind === "trio")
                return (
                  <div key={key} className="grid gap-4 sm:grid-cols-3 md:gap-6">
                    {[0, 1, 2].map((j) => (
                      <Reveal
                        key={j}
                        delay={j * 90}
                        className={j === 1 ? "sm:translate-y-8" : undefined}
                      >
                        {tile(
                          at(j),
                          "aspect-[4/5] sm:aspect-[3/4]",
                          "(min-width: 640px) 32vw, 100vw",
                        )}
                      </Reveal>
                    ))}
                  </div>
                );
              if (b.kind === "full")
                return (
                  <Reveal key={key} variant="clip">
                    {tile(at(0), "aspect-[4/3] sm:aspect-[21/9]", "100vw")}
                  </Reveal>
                );
              if (b.kind === "offset") {
                const p = flat[at(0)].photo;
                return (
                  <div key={key} className="grid items-end gap-4 md:grid-cols-12 md:gap-8">
                    <Reveal variant="left" className="md:col-span-7 md:col-start-3">
                      {tile(at(0), "aspect-[3/2]", "(min-width: 768px) 55vw, 100vw")}
                    </Reveal>
                    <Reveal
                      delay={120}
                      as="p"
                      className="font-serif text-lg text-muted-foreground italic md:col-span-3"
                    >
                      {p.caption ?? p.alt}
                    </Reveal>
                  </div>
                );
              }
              return (
                <Reveal key={key} variant="fade" className="mx-auto w-2/3 py-6 sm:w-1/3 md:py-12">
                  {tile(at(0), "aspect-square", "(min-width: 640px) 33vw, 66vw")}
                </Reveal>
              );
            })}
          </div>
        </section>
      ))}

      <dialog
        ref={dialogRef}
        aria-label={current ? current.photo.alt : "Galería"}
        onClose={() => {
          setIndex(null);
          trigger.current?.focus();
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-espresso/95 p-0 text-cream backdrop:bg-espresso/80"
      >
        {current && (
          <div className="relative flex h-full flex-col" onPointerDown={onDown} onPointerUp={onUp}>
            <div className="flex items-center justify-between px-4 py-3 sm:px-6">
              <p className="text-sm tabular-nums" aria-live="polite">
                {current.i + 1} / {current.chapter.photos.length} · {current.chapter.title}
              </p>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Cerrar"
                autoFocus
                className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-cream/10"
              >
                <X className="size-6" aria-hidden />
              </button>
            </div>
            <figure className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-2 sm:px-16">
              <div className="relative h-full w-full">
                {current.photo.type === "video" ? (
                  <video
                    key={current.photo.id}
                    src={current.photo.src}
                    poster={current.photo.poster ?? undefined}
                    controls
                    playsInline
                    preload="none"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- srcset propio
                  <img
                    key={current.photo.id}
                    src={current.photo.src}
                    srcSet={current.photo.srcSet}
                    sizes="100vw"
                    alt={current.photo.alt}
                    className="absolute inset-0 size-full object-contain"
                  />
                )}
              </div>
              {(current.photo.caption ?? current.photo.alt) && (
                <figcaption className="px-4 py-4 text-center text-sm text-cream/85">
                  {current.photo.caption ?? current.photo.alt}
                </figcaption>
              )}
            </figure>
            {/* Precarga la anterior y la siguiente. */}
            <div hidden>
              {neighbours.map((n) =>
                n.photo.type === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element -- precarga
                  <img
                    key={n.photo.id}
                    src={n.photo.src}
                    srcSet={n.photo.srcSet}
                    sizes="100vw"
                    alt=""
                  />
                ) : null,
              )}
            </div>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Anterior"
              className="absolute top-1/2 left-2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream/10 transition-colors hover:bg-cream/20 sm:inline-flex"
            >
              <ChevronLeft className="size-6" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Siguiente"
              className="absolute top-1/2 right-2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream/10 transition-colors hover:bg-cream/20 sm:inline-flex"
            >
              <ChevronRight className="size-6" aria-hidden />
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
