import "server-only";

import { getLocale } from "next-intl/server";
import { cache } from "react";

import { CACHE_TAGS } from "@/lib/cache/tags";
import { createPublicClient } from "@/lib/supabase/public";
import { QueryError } from "@/lib/supabase/query-error";
import type { Tables } from "@/types/database.types";

import { localizeSiteBlock } from "./localize";
import { SITE_SECTIONS, valueItemsSchema, type SiteSection, type ValueItem } from "./schemas";

/** Columnas que usa la web (auditoría H6: nada de select("*")). */
const SITE_CONTENT_COLUMNS = "id, section, title, subtitle, content, quote, items, image_path";

export type SiteContentBlock = Omit<
  Tables<"site_content">,
  "items" | "section" | "created_at" | "updated_at"
> & {
  section: SiteSection;
  items: ValueItem[] | null;
  /** "es-AR" si en /en el bloque quedó en español (ver localize.ts). */
  lang?: string;
};

export type SiteContentMap = Partial<Record<SiteSection, SiteContentBlock>>;

const isSection = (value: string): value is SiteSection =>
  (SITE_SECTIONS as readonly string[]).includes(value);

/** Todo el contenido institucional, en español, indexado por sección (una sola consulta). */
const fetchSiteContent = cache(async (): Promise<SiteContentMap> => {
  const { data, error } = await createPublicClient([CACHE_TAGS.institutional])
    .from("site_content")
    .select(SITE_CONTENT_COLUMNS);

  if (error) throw new QueryError("el contenido institucional", error);

  const map: SiteContentMap = {};
  for (const row of data) {
    if (!isSection(row.section)) continue;
    const items = valueItemsSchema.safeParse(row.items);
    map[row.section] = { ...row, section: row.section, items: items.success ? items.data : null };
  }
  return map;
});

/**
 * El contenido institucional en el idioma de la página. No se edita desde el panel: en
 * /en se muestra traducido (src/content/translations-en.ts).
 */
export async function getSiteContent(): Promise<SiteContentMap> {
  const [content, locale] = await Promise.all([fetchSiteContent(), getLocale()]);
  if (locale === "es") return content;
  const map: SiteContentMap = {};
  for (const [section, block] of Object.entries(content) as [SiteSection, SiteContentBlock][])
    map[section] = localizeSiteBlock(block, locale);
  return map;
}
