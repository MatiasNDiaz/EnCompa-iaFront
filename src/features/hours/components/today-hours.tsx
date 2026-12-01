"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { useBarToday } from "@/hooks/use-bar-today";

import { hoursFor } from "../format";
import type { OpeningHours } from "../schemas";

/**
 * "Hoy: 9:00 a 23:00" en el footer, según el horario semanal. El "hoy" se calcula en
 * el navegador con la hora del local: el footer está en páginas estáticas y no puede
 * quedar con el día en que se generaron. En el servidor (y sin JavaScript) muestra
 * "Ver horarios", con el mismo alto: no mueve nada al cambiar.
 */
export function TodayHours({ hours }: { hours: OpeningHours | null }) {
  const t = useTranslations("hours");
  const today = useBarToday();
  const words = { closed: t("closed"), to: t("to"), and: t("and") };
  const info = today ? hoursFor(today, hours, words) : null;

  return (
    <Link href="/contacto#horarios" className="underline-offset-4 hover:underline">
      {info ? (
        <>
          <span className="font-semibold">{t("todayColon")}</span> {info.value.toLowerCase()}
        </>
      ) : (
        t("seeHours")
      )}
    </Link>
  );
}
