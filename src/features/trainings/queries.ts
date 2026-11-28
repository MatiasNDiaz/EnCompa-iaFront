import "server-only";

import { getLocale } from "next-intl/server";
import { cache } from "react";

import { localizeTraining } from "@/features/institutional/localize";
import { CACHE_TAGS } from "@/lib/cache/tags";
import { createPublicClient } from "@/lib/supabase/public";
import { QueryError } from "@/lib/supabase/query-error";
import type { Tables } from "@/types/database.types";

export type TrainingImage = Tables<"training_images">;
export type Training = Tables<"trainings"> & {
  training_images: TrainingImage[];
  /** "es-AR" si en /en la formación quedó en español (ver institutional/localize.ts). */
  lang?: string;
};

/** Capacitaciones publicadas con sus fotos ordenadas (una sola consulta con embed). */
const fetchTrainings = cache(async (): Promise<Training[]> => {
  const { data, error } = await createPublicClient([CACHE_TAGS.trainings])
    .from("trainings")
    .select("*, training_images(*)")
    .order("sort_order")
    .order("sort_order", { referencedTable: "training_images" });

  if (error) throw new QueryError("las capacitaciones", error);
  return data;
});

/**
 * Las capacitaciones en el idioma de la página. No se editan desde el panel: en /en se
 * muestran traducidas (src/content/translations-en.ts).
 */
export async function getTrainings(): Promise<Training[]> {
  const [trainings, locale] = await Promise.all([fetchTrainings(), getLocale()]);
  return trainings.map((training) => localizeTraining(training, locale));
}
