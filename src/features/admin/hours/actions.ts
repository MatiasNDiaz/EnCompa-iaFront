"use server";

import type { PostgrestError } from "@supabase/supabase-js";
import { refresh, updateTag } from "next/cache";

import type { ActionResult } from "@/features/admin/menu/types";
import { openingHoursSchema } from "@/features/hours/schemas";
import { loginIfSessionExpired, requireAdmin } from "@/lib/auth/admin";
import { CACHE_TAGS } from "@/lib/cache/tags";
import { notifySiteUpdate } from "@/lib/live/notify";

import { validateWeek, weekSchema, weekToStored, type WeekDayValues } from "./schemas";

/**
 * Server Actions de horarios. Igual que el resto del panel: requireAdmin() + las mismas
 * reglas que el formulario + CHECK y RLS en la base (migración 21).
 * Al guardar se invalida `settings` (el horario semanal): Ubicación, el inicio y el footer se
 * actualizan en el momento. (Los días especiales se sacaron en el Prompt 19.)
 */

const SESSION_ERROR = { ok: false, error: "Tu sesión terminó. Volvé a ingresar." } as const;
const INVALID = { ok: false, error: "Hay horarios para revisar en el formulario." } as const;

async function admin() {
  // Sesión vencida → login con aviso, y de vuelta a esta sección (fuera del try).
  await loginIfSessionExpired();
  try {
    return (await requireAdmin()).supabase;
  } catch {
    return null;
  }
}

type Supabase = NonNullable<Awaited<ReturnType<typeof admin>>>;

function friendly(error: PostgrestError, fallback: string): string {
  switch (error.code) {
    case "23514":
      return "Algún horario no es válido. Revisá el formulario.";
    case "42501":
      return "No tenés permiso para hacer esto.";
    default:
      console.error("[horarios]", error.code, error.message);
      return fallback;
  }
}

/** Invalida la caché, avisa a las páginas abiertas (en vivo) y refresca el panel. */
async function saved(supabase: Supabase) {
  updateTag(CACHE_TAGS.settings);
  await notifySiteUpdate(supabase, "hours");
  refresh();
}

/** Guarda el horario semanal completo (los 7 días). */
export async function saveWeeklyHours(days: WeekDayValues[]): Promise<ActionResult> {
  const supabase = await admin();
  if (!supabase) return SESSION_ERROR;

  const parsed = weekSchema.safeParse(days);
  if (!parsed.success || Object.keys(validateWeek(parsed.data)).length > 0) return INVALID;
  const hours = openingHoursSchema.safeParse(weekToStored(parsed.data));
  if (!hours.success) return INVALID;

  const { error } = await supabase
    .from("site_settings")
    .update({ opening_hours: hours.data })
    .eq("singleton", true)
    .select("singleton")
    .single();
  if (error)
    return { ok: false, error: friendly(error, "No pudimos guardar el horario. Probá de nuevo.") };

  await saved(supabase);
  return { ok: true, data: undefined };
}
