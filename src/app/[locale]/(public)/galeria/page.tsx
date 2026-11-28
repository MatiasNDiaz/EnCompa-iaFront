import type { Metadata } from "next";

import { GALLERY_BANNER, SESSION_PHOTOS } from "@/assets/sesion";
import { picAlt, toZoomItem, type PicSource } from "@/components/editorial/pic";
import { Section } from "@/components/editorial/section";
import { PageBanner } from "@/components/public/page-banner";
import {
  FilteredGallery,
  type FilteredItem,
  type GalleryFilter,
} from "@/features/gallery/components/filtered-gallery";
import { getGalleryItems } from "@/features/gallery/queries";
import { getMediaUrl } from "@/lib/storage/media";
import { pageMetadata } from "@/i18n/metadata";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/galeria">): Promise<Metadata> {
  return pageMetadata((await params).locale, "/galeria", "gallery");
}

/** Filtros: la etiqueta sale de messages → gallery.filters.<slug>. */
const FILTER_SLUGS = ["cafe-y-tapeo", "cocktails", "equipo", "momentos"] as const;

/** Fotos reales por filtro (el espacio vive en /recorrido). Equipo: las 10 mejores. */
const PHOTOS: Record<string, PicSource[]> = {
  "cafe-y-tapeo": [
    "latte-taza",
    "croquetas",
    {
      image: SESSION_PHOTOS.cafeCappuccinoCroissants,
      alt: "Cappuccino con latte art y croissants",
      altKey: "sesion.cafeCappuccinoCroissants",
    },
    "french-toast-frutas",
    "alitas",
    "cafe-medialunas",
    "plato-mediodia",
    "cafe-filtrado",
    "latte-cerca",
    "bocados-bandeja",
    "macarons",
    "moza-mesa",
    "macarons-invitada",
    "mozo-bandeja",
  ],
  cocktails: [
    "coctel-twist",
    "espumante-copas",
    "coctel-mano",
    "vasos-fila",
    "coctel-rojo",
    "aperitivo-barra",
    "dos-copas",
    "bandeja-aperitivos",
    "limones",
    "copas-bandeja",
    "aperitivo-entrega",
    "coctel-citrico",
  ],
  equipo: [
    "barra-en-accion",
    "bartender-patio",
    "bartender-tonica",
    "sonrisa-barra",
    "preparando-copas",
    "cuchara-bartender",
    "moza-ofreciendo",
    "cocina-retrato",
    "dos-en-la-barra",
    "charla-patio",
  ],
  momentos: ["salon-lleno", "grupo-barra", "brindis-foto", "patio-gente", "flores"],
};

/** Categorías del panel (gallery_items.category) → filtro. "espacio" solo en "Todo". */
const CMS_FILTER: Record<string, string> = {
  cafe: "cafe-y-tapeo",
  tapas: "cafe-y-tapeo",
  cocktails: "cocktails",
  equipo: "equipo",
  momentos: "momentos",
};

/**
 * Galería única del sitio (Prompt 14): mosaico con filtros, 18 fotos visibles y "Ver
 * más". Sin bandas de capítulo ni fondos fijos. En "Todo" las categorías se intercalan
 * para que no queden bloques de lo mismo. Lo cargado desde el panel se suma al final.
 */
export default async function GalleryPage() {
  const t = await getTranslations();
  const cms = await getGalleryItems();
  const tp = await getTranslations("photos");
  const filters: GalleryFilter[] = FILTER_SLUGS.map((slug) => ({
    slug,
    label: t(`gallery.filters.${slug}`),
  }));

  const byFilter = Object.entries(PHOTOS).map(([filter, list]) =>
    list.map((source, i): FilteredItem => ({
      ...toZoomItem(source, `${filter}-${i}`, undefined, picAlt(source, tp)),
      filter,
    })),
  );
  // Intercalado: una de cada filtro por vuelta.
  const longest = Math.max(...byFilter.map((l) => l.length));
  const own = Array.from({ length: longest }, (_, i) => byFilter.flatMap((l) => l[i] ?? []));

  const fromPanel = cms.flatMap((item): FilteredItem[] => {
    const url = getMediaUrl(item.media_path);
    if (!url) return [];
    const video = item.media_type === "video";
    const poster = getMediaUrl(item.poster_path);
    if (video && !poster) return [];
    return [
      {
        id: item.id,
        src: video ? poster! : url,
        video: video ? url : undefined,
        alt: item.title,
        caption: item.description,
        ratio: 4 / 3,
        filter: CMS_FILTER[item.category] ?? "espacio",
      },
    ];
  });

  return (
    <>
      {/* El salón: las mesas y la banqueta verde (pedido de Mati: algo del lugar). */}
      <PageBanner
        photo={{
          image: GALLERY_BANNER.image,
          alt: GALLERY_BANNER.alt,
          altKey: "sesion.salon-banner",
        }}
        title={t("common.nav.gallery")}
        intro={t("common.brand.descriptor")}
      />
      <Section surface="cream" aria-label={t("gallery.label")}>
        <div className="container-site">
          <FilteredGallery items={[...own.flat(), ...fromPanel]} filters={filters} />
        </div>
      </Section>
    </>
  );
}
