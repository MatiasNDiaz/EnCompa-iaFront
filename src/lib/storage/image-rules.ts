/**
 * Reglas de imágenes del panel. Las usa el cliente (para avisar antes de subir) y el
 * servidor (que revisa el archivo real en Storage después de subirlo).
 */
export const IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
} as const;

export type ImageType = keyof typeof IMAGE_TYPES;

/** 8 MiB (el bucket admite hasta 50 MiB por los videos de la galería). */
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/** Carpetas del bucket que usa el panel (carta, plato del día y novedades). */
export type ImageFolder = "products" | "categories" | "specials" | "news";

export const IMAGE_ACCEPT = Object.keys(IMAGE_TYPES).join(",");

export function isImageType(type: string): type is ImageType {
  return type in IMAGE_TYPES;
}

/**
 * Tope de la foto ORIGINAL que se elige en el panel (Prompt 20). El navegador la achica
 * antes de subirla (compress-image.ts) y recién ahí se controla MAX_IMAGE_BYTES: así una
 * foto de celular de 12 MB entra. Este tope solo evita que el navegador se trabe.
 */
export const MAX_ORIGINAL_IMAGE_BYTES = 40 * 1024 * 1024;

/** Lo mismo dice el navegador y el servidor cuando el archivo no es una foto. */
export const NOT_A_PHOTO = "Ese archivo no es una foto. Elegí una foto de tu celular o tu compu.";

/** Al ELEGIR la foto (antes de achicarla): tipo, vacía y el tope del original. */
export function pickedImageProblem(file: { type: string; size: number }): string | null {
  if (!isImageType(file.type)) return NOT_A_PHOTO;
  if (file.size === 0) return "Esa foto está vacía o dañada. Elegí otra.";
  if (file.size > MAX_ORIGINAL_IMAGE_BYTES)
    return "La foto es demasiado grande (más de 40 MB). Probá con otra.";
  return null;
}

/** La foto que se SUBE (ya achicada) y la que revisa el servidor: mensaje, o null si sirve. */
export function imageProblem(file: { type: string; size: number }): string | null {
  if (!isImageType(file.type)) return NOT_A_PHOTO;
  if (file.size > MAX_IMAGE_BYTES) return "La foto pesa más de 8 MB. Probá con una más liviana.";
  if (file.size === 0) return "Esa foto está vacía o dañada. Elegí otra.";
  return null;
}

/** Ruta que el panel genera para cada foto: `<carpeta>/<uuid>.<ext>`. */
export const UPLOAD_PATH = /^(products|categories|specials|news)\/[0-9a-f-]{36}\.(jpg|png|webp|avif)$/;

/** Cambio de foto que viaja con cada formulario. */
export type ImageChange = { kind: "keep" } | { kind: "remove" } | { kind: "new"; path: string };
