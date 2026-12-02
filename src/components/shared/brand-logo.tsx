import type { StaticImageData } from "next/image";

import horizontalCremaSmall from "../../../public/images/imagenes-actualizadas/logos-2026-actualizados/horizontal-crema_640x254.webp";
import horizontalCrema from "../../../public/images/imagenes-actualizadas/logos-2026-actualizados/horizontal-crema_1200x476.webp";
import horizontalVerdeSmall from "../../../public/images/imagenes-actualizadas/logos-2026-actualizados/horizontal-verde_640x254.webp";
import horizontalVerde from "../../../public/images/imagenes-actualizadas/logos-2026-actualizados/horizontal-verde_1200x476.webp";
import selloCremaSmall from "../../../public/images/imagenes-actualizadas/logos-2026-actualizados/sello-crema_640x461.webp";
import selloCrema from "../../../public/images/imagenes-actualizadas/logos-2026-actualizados/sello-crema_1200x864.webp";
import selloVerdeSmall from "../../../public/images/imagenes-actualizadas/logos-2026-actualizados/sello-verde_640x461.webp";
import selloVerde from "../../../public/images/imagenes-actualizadas/logos-2026-actualizados/sello-verde_1200x864.webp";
import { cn } from "@/lib/utils";

import { EagerImg } from "./eager-img";

/**
 * Logos oficiales 2026 ("Café · Tapeo · Cocktails"), archivos del cliente en
 * public/images/imagenes-actualizadas/logos-2026-actualizados/ (nunca redibujados ni
 * reemplazados por texto). Las versiones crema van solo sobre fondos oscuros.
 */
type Logo = { src: StaticImageData; small: StaticImageData };
/** Cada logo en 1200 px y en 640 px (scripts/logos-variantes.mjs): el navegador elige. */
const raster = (src: StaticImageData, small: StaticImageData): Logo => ({ src, small });

const LOGOS: Record<BrandLogoProps["variant"], Logo> = {
  /** Verde, horizontal con bajada · sobre crema. */
  dark: raster(horizontalVerde, horizontalVerdeSmall),
  /** Crema, horizontal con bajada · sobre foto u oscuro. */
  lightWithTagline: raster(horizontalCrema, horizontalCremaSmall),
  /** Crema, horizontal · sobre oscuro (el logo 2026 incluye siempre la bajada). */
  light: raster(horizontalCrema, horizontalCremaSmall),
  /** Sello ovalado crema · decorativo sobre oscuro. */
  seal: raster(selloCrema, selloCremaSmall),
  /** Sello ovalado verde · sobre crema. */
  sealDark: raster(selloVerde, selloVerdeSmall),
};

type BrandLogoProps = {
  variant: "dark" | "lightWithTagline" | "light" | "seal" | "sealDark";
  className?: string;
  /** Ancho con que se muestra (el navegador elige el archivo justo con el srcset). */
  sizes?: string;
  /** Repeticiones decorativas: alt vacío y oculto para lectores de pantalla. */
  decorative?: boolean;
  priority?: boolean;
  /**
   * Media query en la que el logo se VE (p. ej. "(min-width: 768px)" si un contenedor lo
   * oculta en el celular). Fuera de ella el navegador no baja el archivo: un <img> oculto
   * con display:none igual se descarga.
   */
  onlyFrom?: string;
};

/** GIF transparente de 1 px: lo que "baja" el <picture> donde el logo no se ve. */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

export function BrandLogo({
  variant,
  className,
  sizes = "10rem",
  decorative = false,
  priority = false,
  onlyFrom,
}: BrandLogoProps) {
  const logo = LOGOS[variant];
  // <img> con srcset propio: con el optimizador apagado, next/image servía siempre el de
  // 1200 px (Prompt 21). Con prioridad, desde un componente cliente: ver EagerImg.
  const Img = priority ? EagerImg : "img";
  const img = (
    <Img
      src={logo.src.src}
      srcSet={`${logo.small.src} ${logo.small.width}w, ${logo.src.src} ${logo.src.width}w`}
      sizes={sizes}
      width={logo.src.width}
      height={logo.src.height}
      alt={decorative ? "" : "En Compañía"}
      aria-hidden={decorative || undefined}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={cn("h-auto", className)}
      style={{ color: "transparent" }}
    />
  );
  if (!onlyFrom) return img;
  return (
    <picture>
      <source media={`not all and ${onlyFrom}`} srcSet={BLANK} />
      {img}
    </picture>
  );
}
