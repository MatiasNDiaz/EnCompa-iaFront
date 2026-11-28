"use client";

import { useTranslations } from "next-intl";

import { Play } from "lucide-react";
import Image, { getImageProps } from "next/image";
import { useMemo, useState } from "react";

import { Lightbox, type LightboxSlide } from "@/components/shared/lightbox";
import { cn } from "@/lib/utils";

export type LightboxItem = {
  id: string;
  type: "image" | "video";
  /** URL pública ya resuelta en el servidor. */
  src: string;
  alt: string;
  caption?: string | null;
  poster?: string | null;
};

type LightboxGalleryProps = {
  items: LightboxItem[];
  /** Clases de la grilla de miniaturas. */
  className?: string;
  /** Clases de cada miniatura (aspect ratio, etc.). */
  thumbClassName?: string;
  sizes: string;
  /** Nombre accesible de la galería (p. ej. "Fotos de El salón"). */
  label: string;
};

function toSlide(item: LightboxItem): LightboxSlide {
  if (item.type === "video")
    return {
      id: item.id,
      src: item.poster ?? "",
      video: item.src,
      alt: item.alt,
      caption: item.caption,
    };
  const { props } = getImageProps({ src: item.src, alt: item.alt, fill: true, sizes: "100vw" });
  return {
    id: item.id,
    src: props.src,
    srcSet: props.srcSet,
    alt: item.alt,
    caption: item.caption,
  };
}

/**
 * Grilla de miniaturas + el visor de toda la web (Lightbox): cierra con la X, Escape o
 * tocando fuera de la foto; deslizar, flechas en pantalla y del teclado.
 */
export function LightboxGallery({
  items,
  className,
  thumbClassName,
  sizes,
  label,
}: LightboxGalleryProps) {
  const t = useTranslations("common");
  const [index, setIndex] = useState<number | null>(null);
  // Para el visor, la versión optimizada por Next a pantalla completa (srcset 640–3840).
  const slides = useMemo(() => items.map(toSlide), [items]);

  return (
    <>
      <ul aria-label={label} className={className}>
        {items.map((item, i) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={t("a11y.enlarge", { alt: item.alt })}
              className={cn(
                "group relative block w-full cursor-zoom-in overflow-hidden rounded-xl bg-secondary focus-visible:outline-offset-4",
                thumbClassName,
              )}
            >
              {(item.type === "image" || item.poster) && (
                <Image
                  src={item.type === "video" ? item.poster! : item.src}
                  alt=""
                  fill
                  sizes={sizes}
                  className="object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
                />
              )}
              <span
                aria-hidden
                className="absolute inset-0 bg-espresso/0 transition-colors duration-500 group-hover:bg-espresso/15"
              />
              {item.type === "video" && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex size-14 items-center justify-center rounded-full bg-cream/90 text-espresso">
                    <Play className="ml-1 size-6" aria-hidden />
                  </span>
                </span>
              )}
            </button>
            {item.caption && <p className="mt-2 text-sm text-muted-foreground">{item.caption}</p>}
          </li>
        ))}
      </ul>

      <Lightbox slides={slides} index={index} onIndexChange={setIndex} label={label} />
    </>
  );
}
