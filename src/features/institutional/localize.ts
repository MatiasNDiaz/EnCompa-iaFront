import { SITE_CONTENT_EN, TRAININGS_EN } from "@/content/translations-en";
import { CONTENT_LANG } from "@/i18n/content-lang";

/**
 * Textos institucionales y formaciones en el idioma de la página (Prompt 16).
 *
 * No se editan desde el panel, así que su inglés vive en src/content/translations-en.ts.
 * Cada traducción guarda la huella del español del que sale: si el texto de la base
 * cambió, no se aplica (quedaría vieja) y el bloque se muestra en español con
 * `lang="es-AR"`. Lo que sí se edita desde el panel (carta, plato del día, novedades,
 * horarios) no pasa por acá: siempre en español.
 */

/** Huella corta (FNV-1a) de los textos en español. */
export function fingerprint(parts: (string | null | undefined)[]): string {
  const s = JSON.stringify(parts);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

type SiteBlockFields = {
  section: string;
  title: string | null;
  subtitle: string | null;
  content: string | null;
  quote: string | null;
  items: { title: string; description: string }[] | null;
};

type TrainingFields = {
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
};

/** `lang`: undefined si el texto está en el idioma de la página; "es-AR" si quedó en español. */
export type Localized<T> = T & { lang?: string };

export function localizeSiteBlock<T extends SiteBlockFields>(
  block: T,
  locale: string,
): Localized<T> {
  if (locale === "es") return block;
  const en = SITE_CONTENT_EN[block.section as keyof typeof SITE_CONTENT_EN];
  const source = fingerprint([
    block.title,
    block.subtitle,
    block.content,
    block.quote,
    ...(block.items ?? []).flatMap((item) => [item.title, item.description]),
  ]);
  if (!en || en.source !== source) return { ...block, lang: CONTENT_LANG };
  return {
    ...block,
    title: en.title,
    subtitle: en.subtitle,
    content: en.content,
    quote: en.quote,
    items: en.items,
  };
}

export function localizeTraining<T extends TrainingFields>(
  training: T,
  locale: string,
): Localized<T> {
  if (locale === "es") return training;
  const en = TRAININGS_EN[training.slug];
  const source = fingerprint([training.title, training.subtitle, training.description]);
  if (!en || en.source !== source) return { ...training, lang: CONTENT_LANG };
  return { ...training, title: en.title, subtitle: en.subtitle, description: en.description };
}
