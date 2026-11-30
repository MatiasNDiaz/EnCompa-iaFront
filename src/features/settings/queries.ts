import "server-only";

import { cache } from "react";

import { CACHE_TAGS } from "@/lib/cache/tags";
import { createPublicClient } from "@/lib/supabase/public";
import { QueryError } from "@/lib/supabase/query-error";
import type { Tables } from "@/types/database.types";

import { openingHoursSchema, type OpeningHours } from "./schemas";

/** Columnas que usa la web (auditoría H6: nada de select("*")). */
const SETTINGS_COLUMNS =
  "id, singleton, business_name, address, phone, whatsapp, email, instagram_url, facebook_url, tiktok_url, opening_hours, google_maps_embed_url, google_maps_directions_url, logo_path, hero_media_path";

export type SiteSettings = Omit<
  Tables<"site_settings">,
  "opening_hours" | "created_at" | "updated_at"
> & {
  opening_hours: OpeningHours | null;
};

/** Configuración general (fila única). Horarios inválidos se tratan como "no cargados". */
export const getSiteSettings = cache(async (): Promise<SiteSettings | null> => {
  const { data, error } = await createPublicClient([CACHE_TAGS.settings])
    .from("site_settings")
    .select(SETTINGS_COLUMNS)
    .maybeSingle();

  if (error) throw new QueryError("la configuración del sitio", error);
  if (!data) return null;

  const hours = openingHoursSchema.safeParse(data.opening_hours);
  return { ...data, opening_hours: hours.success ? hours.data : null };
});
