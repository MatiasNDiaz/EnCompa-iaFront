import { photo, type PhotoId } from "@/content/photos";

import type { CategoryImage } from "./category-image";

/**
 * Fotos REALES profesionales (sesión del 16-11 e inauguración) para las secciones de la
 * carta. Tienen prioridad sobre lo cargado en la base (fotos de banco y las de celular
 * de Desayunos y Almuerzos). Para que una sección use la foto del panel, sacala de acá.
 * Cocktails: la botella azul y los Fernet en la barra del patio (confirmada por Mati).
 */
export const REAL_CATEGORY_PHOTOS: Record<string, PhotoId> = {
  cafeteria: "latte-taza",
  "desayunos-y-brunch": "french-toast-frutas",
  pasteleria: "macarons",
  almuerzos: "plato-mediodia",
  "tapeo-y-para-compartir": "croquetas",
  cocteleria: "patio-botellas",
};

/** El tamaño mediano del catálogo (para banners sin srcset). */
export function realCategoryImage(slug: string): CategoryImage | null {
  const id = REAL_CATEGORY_PHOTOS[slug];
  if (!id) return null;
  const p = photo(id);
  return { src: `${p.path}-${p.widths[1] ?? p.widths[0]}.webp`, isStock: false, isPending: false };
}
