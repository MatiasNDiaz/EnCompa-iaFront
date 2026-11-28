import type { Metadata } from "next";

import { SESSION_SPACE } from "@/assets/sesion";
import { AnchorChips } from "@/components/editorial/anchor-chips";
import { picAlt, toZoomItem, type PicSource } from "@/components/editorial/pic";
import { Section } from "@/components/editorial/section";
import { SectionTitle } from "@/components/editorial/section-title";
import { ZoomGrid } from "@/components/editorial/zoom-grid";
import { FixedBackdrop } from "@/components/public/fixed-backdrop";
import { PageBanner } from "@/components/public/page-banner";
import { getTour, type TourAreaKey } from "@/features/tour/queries";
import { getMediaUrl } from "@/lib/storage/media";
import { pageMetadata } from "@/i18n/metadata";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({ params }: PageProps<"/[locale]/recorrido">): Promise<Metadata> {
  return pageMetadata((await params).locale, "/recorrido", "tour");
}

const session = (id: string): PicSource => {
  const s = SESSION_SPACE.find((p) => p.id === id)!;
  return { image: s.image, alt: s.alt, altKey: `sesion.${id}` };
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
  { surface: "cream" | "olive"; icon: "plato" | "copa"; grid: string; item: string[] }
> = {
  salon: {
    surface: "cream",
    icon: "plato",
    grid: "grid grid-cols-2 auto-rows-[8.5rem] gap-2 sm:auto-rows-[11rem] md:grid-cols-3 md:auto-rows-[13rem] md:gap-3",
    item: ["col-span-2 row-span-2"],
  },
  barra: {
    surface: "olive",
    icon: "copa",
    grid: "grid grid-cols-2 auto-rows-[9rem] gap-2 sm:auto-rows-[12rem] md:grid-cols-3 md:gap-3",
    item: ["col-span-2 row-span-2", "", "", "col-span-2 md:col-span-3"],
  },
  rincones: {
    surface: "cream",
    icon: "plato",
    grid: "grid grid-cols-3 auto-rows-[13rem] gap-2 sm:auto-rows-[20rem] md:gap-3",
    item: ["", "sm:-translate-y-6"],
  },
  detalles: {
    surface: "cream",
    icon: "plato",
    grid: "grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3",
    item: Array(6).fill("aspect-square"),
  },
};

/**
 * Recorré el espacio (CLAUDE.md §4 · 02): los 4 ambientes del cliente, cada uno con su
 * descripción oficial y 3–6 fotos reales ampliables.
 * Patrón de fondos (Prompt 15): el salón (crema) · la barra (verde) · nuestros rincones
 * (crema) · fondo fijo · los detalles (crema).
 */
export default async function TourPage() {
  const t = await getTranslations();
  const tour = await getTour();
  const tp = await getTranslations("photos");
  const areaText = (key: string, field: "title" | "description") =>
    t(`tour.areas.${key}.${field}` as "tour.areas.salon.title");

  return (
    <>
      <PageBanner photo="salon-dia" title={t("common.exploreSpace")} intro={t("common.brand.concept")} />

      <AnchorChips
        label={t("tour.areasLabel")}
        items={tour.map((area) => ({ id: area.key, label: areaText(area.key, "title") }))}
      />

      {tour.map((area) => {
        const look = LOOK[area.key];
        const items = [
          ...PHOTOS[area.key].map((p, i) =>
            toZoomItem(p, `${area.key}-${i}`, undefined, picAlt(p, tp)),
          ),
          ...area.images.flatMap((image) => {
            const url = getMediaUrl(image.image_path);
            return url ? [toZoomItem({ url, alt: image.title }, image.id, image.description)] : [];
          }),
        ].slice(0, 6);
        return (
          <FragmentWithBackdrop key={area.key} after={area.key === "rincones"}>
            <Section
              surface={look.surface}
              id={area.key}
              aria-labelledby={`${area.key}-title`}
              className="scroll-mt-[calc(var(--header-height)+3.5rem)] overflow-x-clip"
            >
              <div className="container-site">
                <SectionTitle
                  id={`${area.key}-title`}
                  icon={look.icon}
                  intro={<span className="font-serif text-xl italic">{areaText(area.key, "description")}</span>}
                >
                  {areaText(area.key, "title")}
                </SectionTitle>
                <div className="mx-auto mt-10 max-w-5xl md:mt-12">
                  <ZoomGrid
                    label={t("tour.photosOf", { title: areaText(area.key, "title") })}
                    items={items}
                    className={look.grid}
                    itemClassName={look.item}
                    sizes="(min-width: 1100px) 340px, (min-width: 768px) 33vw, 50vw"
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

/** El fondo fijo de la página va después de "Nuestros rincones" (entre dos cremas). */
function FragmentWithBackdrop({ after, children }: { after: boolean; children: React.ReactNode }) {
  return (
    <>
      {children}
      {after && <FixedBackdrop photo="barra-noche" />}
    </>
  );
}
