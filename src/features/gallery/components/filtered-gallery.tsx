"use client";

import { useTranslations } from "next-intl";

import { useEffect, useState } from "react";

import { ZoomGrid, type ZoomItem } from "@/components/editorial/zoom-grid";
import { cn } from "@/lib/utils";

export type GalleryFilter = { slug: string; label: string };
export type FilteredItem = ZoomItem & { filter: string };

const FIRST = 18;
const MORE = 12;
const PARAM = "filtro";

/**
 * Galería en mosaico con filtros (Todo · Café y tapeo · Cocktails · Equipo · Momentos).
 * El filtro va en la URL (?filtro=) para compartirlo. Muestra 18 fotos y "Ver más" suma
 * de a 12. El visor recorre lo filtrado ("7 / 42").
 */
export function FilteredGallery({
  items,
  filters,
}: {
  items: FilteredItem[];
  filters: GalleryFilter[];
}) {
  const t = useTranslations("gallery");
  const [active, setActive] = useState("todo");
  const [shown, setShown] = useState(FIRST);

  // El filtro de la URL se lee después de montar (la página es estática).
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get(PARAM);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la URL solo existe en el cliente
    if (fromUrl && filters.some((f) => f.slug === fromUrl)) setActive(fromUrl);
  }, [filters]);

  const choose = (slug: string) => {
    setActive(slug);
    setShown(FIRST);
    const url = new URL(window.location.href);
    if (slug === "todo") url.searchParams.delete(PARAM);
    else url.searchParams.set(PARAM, slug);
    window.history.replaceState(null, "", url);
  };

  const list = active === "todo" ? items : items.filter((item) => item.filter === active);
  const all = [{ slug: "todo", label: t("all") }, ...filters];

  return (
    <div>
      <div
        role="toolbar"
        aria-label={t("filterLabel")}
        className="snap-row -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {all.map((filter) => (
          <button
            key={filter.slug}
            type="button"
            aria-pressed={active === filter.slug}
            onClick={() => choose(filter.slug)}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center rounded-full border px-5 text-sm font-semibold tracking-wide transition-colors duration-300",
              active === filter.slug
                ? "border-olive bg-olive text-cream"
                : "border-border hover:border-olive/60",
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div
        key={active}
        className="mt-8 motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in"
      >
        <ZoomGrid
          label={t("photosLabel")}
          items={list}
          limit={shown}
          className="columns-2 gap-2 md:columns-3 md:gap-4 [&>li]:mb-2 [&>li]:break-inside-avoid md:[&>li]:mb-4"
          sizes="(min-width: 768px) 30vw, 50vw"
        />
      </div>

      {shown < list.length && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setShown((n) => n + MORE)}
            className="inline-flex min-h-12 items-center rounded-full border border-foreground/30 px-7 text-sm font-semibold tracking-wide transition-colors hover:border-foreground hover:bg-foreground/5"
          >
            {t("seeMore", { count: list.length - shown })}
          </button>
        </div>
      )}
    </div>
  );
}
