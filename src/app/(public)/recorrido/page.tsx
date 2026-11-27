import type { Metadata } from "next";

import { SESSION_SPACE } from "@/assets/sesion";
import { AnchorChips } from "@/components/editorial/anchor-chips";
import { toZoomItem, type PicSource } from "@/components/editorial/pic";
import { Section, type Surface } from "@/components/editorial/section";
import { ZoomGrid } from "@/components/editorial/zoom-grid";
import { Reveal } from "@/components/motion/reveal";
import { FixedBackdrop } from "@/components/public/fixed-backdrop";
import { PageBanner } from "@/components/public/page-banner";
import { TEXTS } from "@/content/texts";
import { getTour, type TourAreaKey } from "@/features/tour/queries";
import { getMediaUrl } from "@/lib/storage/media";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Recorré el espacio",
  description:
    "El salón, la barra, nuestros rincones y los detalles de En Compañía, en fotos reales.",
  alternates: { canonical: "/recorrido" },
};

const session = (id: string): PicSource => {
  const s = SESSION_SPACE.find((p) => p.id === id)!;
  return { image: s.image, alt: s.alt };
};

/** Fotos reales de cada ambiente (las del panel se suman al final). */
const PHOTOS: Record<TourAreaKey, PicSource[]> = {
  salon: ["salon-lleno", session("salon-mesas"), "barra-ventana"],
  barra: [session("barra-cafe"), "botellero", "patio-botellas", "copas-lampara"],
  rincones: [session("salon-rincon-ventana"), "patio-barra-hiedra", "patio-gente"],
  detalles: ["cartel-toldos", "cartel-noche", "limones", "vasos-fila"],
};

/**
 * Cada ambiente con su superficie y su composición (que no se repita): grilla con una
 * foto protagonista, columna de dos, tira vertical y detalles cuadrados.
 */
const LOOK: Record<
  TourAreaKey,
  { surface: Surface; grid: string; item: string[]; photoFirst: boolean }
> = {
  salon: {
    surface: "cream",
    grid: "grid grid-cols-2 auto-rows-[8.5rem] gap-2 sm:auto-rows-[11rem] md:gap-3",
    item: ["col-span-2 row-span-2"],
    photoFirst: false,
  },
  barra: {
    surface: "olive",
    grid: "grid grid-cols-2 auto-rows-[9rem] gap-2 sm:auto-rows-[12rem] md:grid-cols-3 md:gap-3",
    item: ["col-span-2 row-span-2", "", "", "col-span-2 md:col-span-3"],
    photoFirst: true,
  },
  rincones: {
    surface: "espresso",
    grid: "grid grid-cols-3 auto-rows-[13rem] gap-2 sm:auto-rows-[18rem] md:gap-3",
    item: ["", "sm:-translate-y-6"],
    photoFirst: false,
  },
  detalles: {
    surface: "cream-deep",
    grid: "grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3",
    item: Array(6).fill("aspect-square"),
    photoFirst: true,
  },
};

/**
 * Recorré el espacio (CLAUDE.md §4 · 02): los 4 ambientes del cliente, cada uno con su
 * descripción oficial y 3–6 fotos reales ampliables. Un fondo fijo entre La barra y
 * Nuestros rincones.
 */
export default async function TourPage() {
  const tour = await getTour();

  return (
    <>
      <PageBanner photo="salon-dia" title="Recorré el espacio" intro={TEXTS.concept} />

      <AnchorChips
        label="Ambientes"
        items={tour.map((area) => ({ id: area.key, label: area.title }))}
      />

      {tour.map((area) => {
        const look = LOOK[area.key];
        const items = [
          ...PHOTOS[area.key].map((p, i) => toZoomItem(p, `${area.key}-${i}`)),
          ...area.images.flatMap((image) => {
            const url = getMediaUrl(image.image_path);
            return url ? [toZoomItem({ url, alt: image.title }, image.id, image.description)] : [];
          }),
        ].slice(0, 6);
        return (
          <FragmentWithBackdrop key={area.key} after={area.key === "barra"}>
            <Section
              surface={look.surface}
              id={area.key}
              aria-labelledby={`${area.key}-title`}
              className="scroll-mt-[calc(var(--header-height)+3.5rem)] overflow-x-clip"
            >
              <div className="container-site grid items-center gap-8 md:grid-cols-12 md:gap-14">
                <Reveal
                  variant={look.photoFirst ? "right" : "left"}
                  className={cn("md:col-span-4", look.photoFirst && "md:order-2 md:col-start-9")}
                >
                  <h2 id={`${area.key}-title`} className="text-h2">
                    {area.title}
                  </h2>
                  <p className="mt-3 font-serif text-xl italic opacity-90">{area.description}</p>
                </Reveal>
                <div
                  className={cn(
                    "md:col-span-8",
                    look.photoFirst ? "md:order-1 md:col-start-1" : "md:col-start-5",
                  )}
                >
                  <ZoomGrid
                    label={`Fotos de ${area.title}`}
                    items={items}
                    className={look.grid}
                    itemClassName={look.item}
                    sizes="(min-width: 768px) 30vw, 50vw"
                  />
                </div>
              </div>
            </Section>
          </FragmentWithBackdrop>
        );
      })}
    </>
  );
}

/** El fondo fijo de la página va después de "La barra". */
function FragmentWithBackdrop({ after, children }: { after: boolean; children: React.ReactNode }) {
  return (
    <>
      {children}
      {after && <FixedBackdrop photo="barra-noche" />}
    </>
  );
}
