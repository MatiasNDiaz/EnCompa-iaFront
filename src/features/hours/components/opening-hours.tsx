"use client";

import { useLocale, useTranslations } from "next-intl";

import { useBarToday } from "@/hooks/use-bar-today";
import { weekdayOf } from "@/lib/time";
import { cn } from "@/lib/utils";

import { weekRows } from "../format";
import type { OpeningHours } from "../schemas";

/**
 * Horarios en Ubicación: la tabla semanal con hoy resaltado (los días especiales se sacaron,
 * Prompt 19). "Hoy" se calcula en el navegador (useBarToday): la
 * página es estática y no puede quedar con el día anterior después de medianoche.
 * `renderedOn` = el día del servidor, solo para el HTML inicial. Sin horario, `fallback`.
 */
export function OpeningHoursBlock({
  hours,
  renderedOn,
  fallback,
}: {
  hours: OpeningHours | null;
  renderedOn: string;
  fallback: React.ReactNode;
}) {
  const today = useBarToday(renderedOn) ?? renderedOn;
  const t = useTranslations("hours");
  const locale = useLocale();
  const words = { closed: t("closed"), to: t("to"), and: t("and") };
  const rows = weekRows(hours, words, locale);
  const todayKey = weekdayOf(today);

  return (
    <div className="flex flex-col gap-6">
      {rows ? (
        <dl className="grid grid-cols-[auto_1fr] gap-y-1">
          {rows.map((row) => {
            const isToday = row.day === todayKey;
            return (
              <div
                key={row.day}
                aria-current={isToday ? "date" : undefined}
                className={cn(
                  "col-span-2 grid grid-cols-subgrid items-baseline gap-x-6 rounded-xl px-3 py-1.5",
                  isToday && "bg-olive text-cream",
                )}
              >
                <dt className={cn("font-medium", isToday && "font-semibold")}>
                  {row.label}
                  {isToday && <span className="sr-only"> ({t("today").toLowerCase()})</span>}
                </dt>
                <dd
                  className={cn(
                    "flex items-baseline justify-between gap-3 tabular-nums",
                    isToday ? "text-cream" : "text-muted-foreground",
                  )}
                >
                  {row.value}
                  {isToday && (
                    <span
                      aria-hidden
                      className="text-[0.65rem] font-semibold tracking-[0.16em] uppercase"
                    >
                      {t("today")}
                    </span>
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
      ) : (
        fallback
      )}
    </div>
  );
}
