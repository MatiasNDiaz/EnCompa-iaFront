import "server-only";

import { cache } from "react";

import { openingHoursSchema, type OpeningHours } from "@/features/hours/schemas";
import { requireAdmin } from "@/lib/auth/admin";
import { QueryError } from "@/lib/supabase/query-error";

/** Horario semanal, con la sesión del admin. Sin caché: siempre el estado real. */
export const getAdminHours = cache(async (): Promise<{ hours: OpeningHours | null }> => {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("site_settings")
    .select("opening_hours")
    .maybeSingle();
  if (error) throw new QueryError("el horario", error);
  const hours = openingHoursSchema.safeParse(data?.opening_hours);
  return { hours: hours.success ? hours.data : null };
});
