import type { MetadataRoute } from "next";

import { ALL_NAV, SITE } from "@/config/site";
import { getMenu } from "@/features/menu/queries";
import { getPublishedNews } from "@/features/news/queries";
import { localizedPath } from "@/i18n/metadata";
import { routing } from "@/i18n/routing";

type Entry = MetadataRoute.Sitemap[number];

/** URL absoluta, igual a la canónica de cada página (el inicio sin "/" final). */
const absolute = (path: string) =>
  path === "/" ? new URL(SITE.url).origin : new URL(path, SITE.url).toString();

/**
 * Cada página pública en sus dos idiomas (español sin prefijo, inglés con /en), y en
 * cada una los alternates hreflang: es-AR, en y x-default (el español).
 */
function bothLanguages(path: string, extra: Omit<Entry, "url" | "alternates">): Entry[] {
  const languages = {
    "es-AR": absolute(localizedPath(path, "es")),
    en: absolute(localizedPath(path, "en")),
    "x-default": absolute(localizedPath(path, "es")),
  };
  return routing.locales.map((locale) => ({
    url: absolute(localizedPath(path, locale)),
    alternates: { languages },
    ...extra,
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ALL_NAV.flatMap((item) =>
    bothLanguages(item.href, {
      changeFrequency: item.href === "/carta" ? "weekly" : "monthly",
      priority: item.href === "/" ? 1 : item.href === "/carta" ? 0.9 : 0.7,
    }),
  );

  // Recorré el espacio: no está en la navbar (se llega desde el hero), pero se indexa.
  pages.push(...bothLanguages("/recorrido", { changeFrequency: "monthly", priority: 0.7 }));

  // Una URL por sección de la carta.
  const categories = (await getMenu()).flatMap((category) =>
    bothLanguages(`/carta/${category.slug}`, { changeFrequency: "weekly", priority: 0.8 }),
  );

  // Novedades: solo la lista (no hay páginas de detalle), si hay alguna publicada.
  const news = await getPublishedNews();
  const newsPages =
    news.length > 0
      ? bothLanguages("/novedades", {
          lastModified: news[0].publishedAt ?? undefined,
          changeFrequency: "weekly",
          priority: 0.7,
        })
      : [];

  return [...pages, ...categories, ...newsPages];
}
