import { defineRouting } from "next-intl/routing";

/**
 * Idiomas de la web pública (Prompt 16). El panel (/admin) queda afuera: siempre en español.
 * - es: idioma principal, SIN prefijo (/, /nosotros, /carta…): las URLs de siempre.
 * - en: con prefijo (/en, /en/nosotros…), mismas rutas.
 *
 * La web pública NO pasa por el proxy (se sirve prerenderizada): el ruteo lo hacen los
 * rewrites y redirects de next.config.ts (ver i18n/rewrites.ts). Sin detección por el idioma
 * del navegador; la elección del visitante queda en la cookie NEXT_LOCALE.
 */
export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "es",
  localePrefix: "as-needed",
  localeDetection: false,
  localeCookie: { name: "NEXT_LOCALE", maxAge: 60 * 60 * 24 * 365 },
});

export type AppLocale = (typeof routing.locales)[number];

/** Atributo lang de <html> y del hreflang. */
export const HTML_LANG: Record<AppLocale, string> = { es: "es-AR", en: "en" };

/** og:locale. */
export const OG_LOCALE: Record<AppLocale, string> = { es: "es_AR", en: "en_US" };
