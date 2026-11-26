import type { Metadata } from "next";

import { LOCAL_PHOTOS } from "@/assets/local";
import { SESSION_PHOTOS, SESSION_SPACE } from "@/assets/sesion";
import { PageBanner } from "@/components/public/page-banner";
import { SITE } from "@/config/site";
import { photo, srcSet, src, type PhotoId } from "@/content/photos";
import { TEXTS } from "@/content/texts";
import {
  EditorialGallery,
  type Chapter,
  type GalleryPhoto,
} from "@/features/gallery/components/editorial-gallery";
import { getGalleryItems } from "@/features/gallery/queries";
import { getSiteContent } from "@/features/institutional/queries";
import { getTour } from "@/features/tour/queries";
import { getMediaUrl } from "@/lib/storage/media";

export const metadata: Metadata = {
  title: "Galería",
  description:
    "Recorré En Compañía antes de visitarnos: fotos y videos del espacio, el café, el tapeo, los cocktails, el equipo y los momentos.",
  alternates: { canonical: "/galeria" },
};

const fromCatalog = (id: PhotoId): GalleryPhoto => {
  const p = photo(id);
  return {
    id,
    type: "image",
    src: src(p),
    srcSet: srcSet(p),
    alt: p.alt,
    caption: p.caption,
    focal: p.focal,
    blur: p.blur,
  };
};
const fromStatic = (
  id: string,
  image: { src: string; blurDataURL?: string },
  alt: string,
): GalleryPhoto => ({ id, type: "image", src: image.src, alt, blur: image.blurDataURL });

/**
 * Galería ÚNICA del sitio (sección 06), en capítulos curados como una revista: de lo
 * general a lo particular, alternando planos abiertos y detalles. Reúne las fotos de la
 * inauguración, las del salón (sesión del 16-11) y los platos reales; lo que se cargue
 * desde el panel (gallery_items y el recorrido) se suma a su capítulo.
 * "Café" y "Tapeo" van juntos: con las fotos de hoy, Café solo no llega a 4.
 */
export default async function GalleryPage() {
  const [items, tour, content] = await Promise.all([
    getGalleryItems(),
    getTour(),
    getSiteContent(),
  ]);

  const cms: Record<string, GalleryPhoto[]> = {};
  for (const item of items) {
    const key = item.category === "tapas" ? "cafe" : item.category;
    (cms[key] ??= []).push({
      id: item.id,
      type: item.media_type === "video" ? "video" : "image",
      src: getMediaUrl(item.media_path)!,
      poster: getMediaUrl(item.poster_path),
      alt: item.title,
      caption: item.description,
    });
  }
  for (const area of tour)
    for (const image of area.images)
      (cms.espacio ??= []).push({
        id: image.id,
        type: "image",
        src: getMediaUrl(image.image_path)!,
        alt: image.title,
        caption: image.description ? `${area.title} · ${image.description}` : area.title,
      });

  const sessionSpace = SESSION_SPACE.map((s) => fromStatic(s.id, s.image, s.alt));
  const plates = (
    [
      [
        "plato-huevos-benedictinos",
        LOCAL_PHOTOS.platoHuevosBenedictinos,
        "Huevos benedictinos sobre pan tostado",
      ],
      [
        "plato-avocado-toast",
        LOCAL_PHOTOS.platoAvocadoToast,
        "Avocado toast con huevo pochado y flores",
      ],
      ["plato-tostada", LOCAL_PHOTOS.platoTostadaFrutosRojos, "Tostada con crema y frutos rojos"],
      [
        "plato-ensalada",
        LOCAL_PHOTOS.platoEnsalada,
        "Ensalada de hojas verdes, cítricos y rabanitos",
      ],
      ["plato-sopa", LOCAL_PHOTOS.platoSopaVerde, "Sopa verde con huevo pochado"],
      ["plato-ensalada-2", LOCAL_PHOTOS.platoEnsalada2, "Ensalada de estación en la mesa"],
    ] as const
  ).map(([id, image, alt]) => fromStatic(id, image, alt));

  const C = (ids: PhotoId[]) => ids.map(fromCatalog);
  const chapters: Chapter[] = [
    {
      slug: "espacio",
      numeral: "I",
      title: "El espacio",
      lines: [TEXTS.concept],
      backdrop: "patio-botellas",
      photos: [
        ...C(["fachada-frente", "botellero", "copas-lampara"]),
        sessionSpace[0],
        ...C(["cartel-toldos", "barra-ventana", "barra-noche"]),
        ...sessionSpace.slice(1, 3),
        ...C(["cartel-noche", "fachada-calle"]),
        sessionSpace[3],
        ...(cms.espacio ?? []),
      ],
    },
    {
      slug: "cafe-y-tapeo",
      numeral: "II",
      title: "Café y tapeo",
      lines: [content.offer_coffee?.subtitle, content.offer_tapas?.subtitle].filter(
        (l): l is string => Boolean(l),
      ),
      backdrop: "cafe-filtrado",
      photos: [
        fromStatic(
          "cafe-cappuccino",
          SESSION_PHOTOS.cafeCappuccinoCroissants,
          "Cappuccino con latte art y croissants",
        ),
        ...C(["bocados-bandeja", "moza-mesa"]),
        ...plates.slice(0, 2),
        ...C(["macarons", "mozo-bandeja"]),
        ...plates.slice(2),
        ...C(["macarons-invitada"]),
        ...(cms.cafe ?? []),
      ],
    },
    {
      slug: "cocktails",
      numeral: "III",
      title: "Cocktails",
      lines: content.offer_cocktails?.subtitle ? [content.offer_cocktails.subtitle] : [],
      backdrop: "coctel-rojo",
      photos: [
        ...C([
          "coctel-twist",
          "vasos-fila",
          "coctel-mano",
          "espumante-copas",
          "aperitivo-barra",
          "dos-copas",
          "bandeja-aperitivos",
          "limones",
          "copas-bandeja",
          "aperitivo-entrega",
          "coctel-citrico",
        ]),
        ...(cms.cocktails ?? []),
      ],
    },
    {
      slug: "equipo",
      numeral: "IV",
      title: "El equipo",
      lines: ["Detrás de cada experiencia, hay conocimiento"],
      backdrop: "dos-en-la-barra",
      photos: [
        ...C([
          "barra-en-accion",
          "bartender-tonica",
          "sonrisa-barra",
          "preparando-copas",
          "revolviendo-gin",
          "midiendo-gin",
          "cuchara-bartender",
          "moza-ofreciendo",
          "camisa-salon",
          "sirviendo-aperitivo",
          "cocina-retrato",
          "moza-perfil",
          "ofreciendo-bocados",
          "mozo-ventanas",
          "bartender-noche",
          "charla-patio",
        ]),
        ...(cms.equipo ?? []),
      ],
    },
    {
      slug: "momentos",
      numeral: "V",
      title: "Momentos",
      lines: [SITE.claim],
      backdrop: "brindis-foto",
      photos: [
        ...C(["salon-lleno", "grupo-barra", "patio-gente", "flores"]),
        ...(cms.momentos ?? []),
      ],
    },
  ];

  return (
    <>
      <PageBanner
        photo="patio-barra-hiedra"
        eyebrow="06 · Galería"
        title="Galería"
        intro="Espacio · Café · Tapeo · Cocktails · Equipo"
      />
      <EditorialGallery chapters={chapters} />
    </>
  );
}
