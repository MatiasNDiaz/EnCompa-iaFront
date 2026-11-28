import { useTranslations } from "next-intl";

import { photo as resolve, srcSet, src, type PhotoId } from "@/content/photos";
import { cn } from "@/lib/utils";

/**
 * Foto del catálogo (src/content/photos.ts) con srcset propio: el navegador elige el
 * tamaño (el optimizador de Vercel está apagado). Llena su contenedor (`fill`, que debe
 * ser relative con tamaño) o va con su proporción. Placeholder borroso hasta que carga.
 */
export function Photo({
  id,
  sizes,
  fill = false,
  priority = false,
  decorative = false,
  className,
  style,
}: {
  id: PhotoId;
  sizes: string;
  fill?: boolean;
  priority?: boolean;
  /** alt="" (fondos con el texto en el HTML). */
  decorative?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const t = useTranslations("photos");
  const p = resolve(id);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- srcset propio
    <img
      src={src(p)}
      srcSet={srcSet(p)}
      sizes={sizes}
      width={p.width}
      height={p.height}
      alt={decorative ? "" : t(id)}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={cn(fill ? "absolute inset-0 size-full object-cover" : "h-auto w-full", className)}
      style={{
        objectPosition: p.focal,
        backgroundImage: `url(${p.blur})`,
        backgroundSize: "cover",
        backgroundPosition: p.focal,
        ...style,
      }}
    />
  );
}
