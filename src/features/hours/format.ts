import { weekdayName, weekdayOf } from "@/lib/time";

// Sin Zod: este archivo lo usa el footer en el navegador (ver constants.ts).
import { WEEKDAYS, type TimeRange, type Weekday } from "./constants";

/**
 * Palabras de los horarios en el idioma de la página (messages → hours). El panel usa las
 * de por defecto (español).
 */
export type HoursWords = { closed: string; to: string; and: string };
export const ES_HOURS: HoursWords = { closed: "Cerrado", to: "a", and: "y" };
import type { OpeningHours } from "./schemas";

/** "09:00" → "9:00". */
export const formatTime = (time: string) => time.replace(/^0(\d)/, "$1");

/** "9:00 a 15:00 y 19:00 a 1:00" · sin franjas: "Cerrado". Formato de 24 h en los dos idiomas. */
export function formatRanges(
  ranges: TimeRange[] | null | undefined,
  words: HoursWords = ES_HOURS,
): string {
  if (!ranges?.length) return words.closed;
  return ranges
    .map((r) => `${formatTime(r.open)} ${words.to} ${formatTime(r.close)}`)
    .join(` ${words.and} `);
}

export type WeekRow = { day: Weekday; label: string; value: string };

/** Una fila por día, de lunes a domingo. */
export function weekRows(
  hours: OpeningHours | null,
  words: HoursWords = ES_HOURS,
  locale = "es",
): WeekRow[] | null {
  if (!hours) return null;
  return WEEKDAYS.map((day, i) => ({
    day,
    label: weekdayName(i, locale),
    value: formatRanges(hours.find((h) => h.day === day)?.ranges, words),
  }));
}

/** Horario de una fecha, según el horario semanal (los días especiales se sacaron, Prompt 19). */
export function hoursFor(
  date: string,
  hours: OpeningHours | null,
  words: HoursWords = ES_HOURS,
): { value: string } | null {
  if (!hours) return null;
  const day = hours.find((h) => h.day === weekdayOf(date));
  return { value: formatRanges(day?.ranges, words) };
}
