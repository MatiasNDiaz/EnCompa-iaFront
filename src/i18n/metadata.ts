import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";

import { routing, type AppLocale } from "./routing";

/** Ruta pública en un idioma: español sin prefijo, inglés con /en. */
export function localizedPath(path: string, locale: AppLocale): string {
  if (locale === routing.defaultLocale) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/**
 * canonical + hreflang (es-AR, en y x-default → español) de una página. Las variantes con
 * query (?momento=…) no compiten: la canónica es siempre la ruta sin parámetros.
 */
export function alternatesFor(path: string, locale: AppLocale): Metadata["alternates"] {
  return {
    canonical: localizedPath(path, locale),
    languages: {
      "es-AR": localizedPath(path, "es"),
      en: localizedPath(path, "en"),
      "x-default": localizedPath(path, "es"),
    },
  };
}

export const toLocale = (value: string): AppLocale =>
  hasLocale(routing.locales, value) ? value : routing.defaultLocale;

/** Título y descripción de messages/<locale>.json → meta.<page>, con sus alternates. */
export async function pageMetadata(
  rawLocale: string,
  path: string,
  page: "about" | "training" | "tour" | "gallery" | "location" | "news" | "menu",
): Promise<Metadata> {
  const locale = toLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: `meta.${page}` });
  return {
    title: t("title"),
    description: t("description"),
    alternates: alternatesFor(path, locale),
  };
}
