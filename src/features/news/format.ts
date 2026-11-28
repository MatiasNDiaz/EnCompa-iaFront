import { barLongDate, barToday, formatDayDate } from "@/lib/time";

import type { NewsPost } from "./types";

/** "Sábado 23 de noviembre" (fecha del evento) o la fecha de publicación. */
export function newsDateLabel(
  post: Pick<NewsPost, "eventDate" | "publishedAt">,
  locale = "es",
): string | null {
  if (post.eventDate) return formatDayDate(post.eventDate, true, locale);
  if (post.publishedAt) return barLongDate(new Date(post.publishedAt), locale);
  return null;
}

const SHORT_DATE = new Intl.DateTimeFormat("es-AR", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** "18 de noviembre, 2026" (tarjetas): la fecha del evento o la de publicación. */
export function newsShortDate(
  post: Pick<NewsPost, "eventDate" | "publishedAt">,
  locale = "es",
): string {
  const iso = post.eventDate ?? (post.publishedAt ? barToday(new Date(post.publishedAt)) : null);
  if (!iso) return "";
  const date = new Date(`${iso}T12:00:00Z`);
  if (locale !== "es")
    return new Intl.DateTimeFormat(locale, { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" }).format(date);
  return SHORT_DATE.format(date).replace(/ de (\d{4})$/, ", $1");
}
