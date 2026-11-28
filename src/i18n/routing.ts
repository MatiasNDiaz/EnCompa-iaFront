import { defineRouting } from "next-intl/routing";

/**
 * Idiomas de la web pública (Prompt 16). El panel (/admin) queda afuera: siempre en español.
 * - es: idioma principal, SIN prefijo (/, /nosotros, /carta…): las URLs de siempre.
 * - en: con prefijo (/en, /en/nosotros…), mismas rutas.
 *
 * El español sin prefijo se sirve como /es/... desde el proxy (src/proxy.ts); las páginas
 * siguen prerenderizadas. Sin detección por el idioma del navegador: la elección del
 * visitante queda en la cookie NEXT_LOCALE (redirects de next.config, i18n/redirects.ts).
 *
 * Lo que se carga desde el panel (carta, plato del día, novedades, horarios, textos
 * institucionales, formaciones) NO se traduce: se muestra en español también en /en,
 * marcado con lang="es-AR" (ver i18n/content-lang.ts).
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
