import "server-only";

import { cache } from "react";

import { CACHE_TAGS } from "@/lib/cache/tags";
import { createPublicClient } from "@/lib/supabase/public";
import { QueryError } from "@/lib/supabase/query-error";
import type { Tables } from "@/types/database.types";

/** Categorías de la galería (CHECK de la base) con su etiqueta visible. */
export const GALLERY_CATEGORIES = [
  { key: "espacio", label: "Espacio" },
  { key: "cafe", label: "Café" },
  { key: "tapas", label: "Tapeo" },
  { key: "cocktails", label: "Cocktails" },
  { key: "equipo", label: "Equipo" },
  { key: "momentos", label: "Momentos" },
] as const;

/** Columnas que usa la web (auditoría H6: nada de select("*")). */
const GALLERY_COLUMNS =
  "id, media_type, title, description, media_path, poster_path, category, is_published, sort_order";
export type GalleryItem = Omit<Tables<"gallery_items">, "created_at" | "updated_at">;

/** Ítems publicados (filtrado acá y en la RLS). */
export const getGalleryItems = cache(async (): Promise<GalleryItem[]> => {
  const { data, error } = await createPublicClient([CACHE_TAGS.gallery])
    .from("gallery_items")
    .select(GALLERY_COLUMNS)
    // Filtros iguales a los de la RLS (auditoría H4): dos capas, no una.
    .eq("is_published", true)
    .order("sort_order")
    .order("created_at", { ascending: false });

  if (error) throw new QueryError("la galería", error);
  return data;
});
