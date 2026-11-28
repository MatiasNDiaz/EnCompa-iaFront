import { photo, type PhotoId } from "@/content/photos";

import type { CategoryImage } from "./category-image";

/**
 * Fotos REALES de En Compañía (sesión profesional del 16-11 e inauguración) para las
 * secciones de la carta (Prompt 15, Etapa 5). Tienen prioridad sobre lo cargado en la base
 * (fotos de banco y las de celular de Desayunos y Almuerzos).
 * - Sandwiches no está: no hay foto real; queda la ilustrativa CC0 de la base, con su
 *   rótulo "Imagen ilustrativa" (créditos en docs/CREDITOS-IMAGENES.md).
 * - Para que una sección vuelva a usar la foto del panel, sacala de acá.
 */
export const REAL_CATEGORY_PHOTOS: Record<string, PhotoId> = {
  cafeteria: "latte-taza",
  "desayunos-y-brunch": "french-toast-frutas",
  pasteleria: "croissant",
  almuerzos: "plato-mediodia",
  "tapeo-y-para-compartir": "croquetas",
  postres: "macarons",
  // La mano con el trago naranja en el patio (pedido de Mati).
  cocteleria: "brindis-foto",
  // Secciones nuevas de la carta impresa (27-11).
  bebidas: "vasos-fila",
  destilados: "patio-botellas",
};

/** El tamaño mediano del catálogo (≥ 1080 px: el banner usa ~38 rem en desktop). */
export function realCategoryImage(slug: string): CategoryImage | null {
  const id = REAL_CATEGORY_PHOTOS[slug];
  if (!id) return null;
  const p = photo(id);
  return {
    src: `${p.path}-${p.widths[1] ?? p.widths[0]}.webp`,
    isStock: false,
    isPending: false,
    focal: p.focal,
  };
}
