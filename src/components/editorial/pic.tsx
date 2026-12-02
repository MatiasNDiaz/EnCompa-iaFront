import type { StaticImageData } from "next/image";
import { useTranslations } from "next-intl";

import { EagerImg } from "@/components/shared/eager-img";
import { Photo } from "@/components/shared/photo";
import { photo, src, srcSet, type PhotoId } from "@/content/photos";
import { cn } from "@/lib/utils";

/**
 * Una foto para las composiciones editoriales: del catálogo (`PhotoId`, con sus 3 tamaños)
 * o una importada estática (las de la sesión del 16-11 y los platos del local).
 */
export type PicSource =
  | PhotoId
  /** `altKey`: clave de messages → photos (el alt en el idioma de la página). */
  | { image: StaticImageData; alt: string; altKey?: string; focal?: string }
  /** Foto cargada desde el panel (URL pública de Storage). */
  | { url: string; alt: string; focal?: string };

type PhotoT = (key: string) => string;

/**
 * Alt de cualquier PicSource en el idioma de la página. `t` = traductor de "photos"
 * (useTranslations / getTranslations): las claves son los ids del catálogo o un `altKey`.
 */
export const picAlt = (source: PicSource, t: (key: never) => string) => {
  const tr = t as unknown as PhotoT;
  return typeof source === "string"
    ? tr(source)
    : "altKey" in source && source.altKey
      ? tr(source.altKey)
      : source.alt;
};

/** Hook: alt de un PicSource en el idioma de la página. */
export function usePicAlt() {
  const t = useTranslations("photos");
  return (source: PicSource) => picAlt(source, t);
}

/** Para los visores (ZoomGrid): URL, srcset y foco de cualquier PicSource. */
export function toZoomItem(
  source: PicSource,
  id: string,
  caption?: string | null,
  /** Alt ya traducido (ver picAlt); sin él, el del catálogo en español. */
  alt?: string,
) {
  if (typeof source === "string") {
    const p = photo(source);
    return {
      id,
      src: src(p),
      srcSet: srcSet(p),
      alt: alt ?? p.alt,
      focal: p.focal,
      blur: p.blur,
      ratio: p.width / p.height,
      caption,
    };
  }
  if ("url" in source)
    return { id, src: source.url, alt: alt ?? source.alt, focal: source.focal, caption };
  return {
    id,
    src: source.image.src,
    alt: alt ?? source.alt,
    focal: source.focal,
    blur: source.image.blurDataURL,
    ratio: source.image.width / source.image.height,
    caption,
  };
}

export function Pic({
  source,
  sizes,
  className,
  priority = false,
  decorative = false,
}: {
  source: PicSource;
  sizes: string;
  /** Clases de la <img>; siempre llena su contenedor (que debe ser relative con tamaño). */
  className?: string;
  priority?: boolean;
  decorative?: boolean;
}) {
  const altOf = usePicAlt();
  // Con prioridad, desde un componente cliente: ver EagerImg (precarga de otras páginas).
  const Img = priority ? EagerImg : "img";
  if (typeof source === "string") {
    return (
      <Photo
        id={source}
        fill
        sizes={sizes}
        priority={priority}
        decorative={decorative}
        className={className}
      />
    );
  }
  if ("url" in source) {
    return (
      <Img
        src={source.url}
        alt={decorative ? "" : source.alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={cn("absolute inset-0 size-full object-cover", className)}
        style={{ objectPosition: source.focal ?? "50% 50%" }}
      />
    );
  }
  const { image, focal = "50% 50%" } = source;
  const alt = altOf(source);
  return (
    <Img
      src={image.src}
      width={image.width}
      height={image.height}
      alt={decorative ? "" : alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={cn("absolute inset-0 size-full object-cover", className)}
      style={{
        objectPosition: focal,
        ...(image.blurDataURL && {
          backgroundImage: `url(${image.blurDataURL})`,
          backgroundSize: "cover",
        }),
      }}
    />
  );
}
