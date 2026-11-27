import type { StaticImageData } from "next/image";

import { Photo } from "@/components/shared/photo";
import { photo, src, srcSet, type PhotoId } from "@/content/photos";
import { cn } from "@/lib/utils";

/**
 * Una foto para las composiciones editoriales: del catálogo (`PhotoId`, con sus 3 tamaños)
 * o una importada estática (las de la sesión del 16-11 y los platos del local).
 */
export type PicSource =
  | PhotoId
  | { image: StaticImageData; alt: string; focal?: string }
  /** Foto cargada desde el panel (URL pública de Storage). */
  | { url: string; alt: string; focal?: string };

export const picAlt = (source: PicSource) =>
  typeof source === "string" ? photo(source).alt : source.alt;

/** Para los visores (ZoomGrid): URL, srcset y foco de cualquier PicSource. */
export function toZoomItem(source: PicSource, id: string, caption?: string | null) {
  if (typeof source === "string") {
    const p = photo(source);
    return {
      id,
      src: src(p),
      srcSet: srcSet(p),
      alt: p.alt,
      focal: p.focal,
      blur: p.blur,
      ratio: p.width / p.height,
      caption,
    };
  }
  if ("url" in source)
    return { id, src: source.url, alt: source.alt, focal: source.focal, caption };
  return {
    id,
    src: source.image.src,
    alt: source.alt,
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
      // eslint-disable-next-line @next/next/no-img-element -- foto del panel (Storage)
      <img
        src={source.url}
        alt={decorative ? "" : source.alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={cn("absolute inset-0 size-full object-cover", className)}
        style={{ objectPosition: source.focal ?? "50% 50%" }}
      />
    );
  }
  const { image, alt, focal = "50% 50%" } = source;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- archivo ya optimizado
    <img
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
