import { useLocale } from "next-intl";

import { HTML_LANG } from "./routing";

/**
 * Idioma del CONTENIDO DE LA BASE (lo que se carga desde el panel): siempre español.
 *
 * En las páginas en inglés, cada bloque con ese contenido lleva `lang="es-AR"`: los
 * lectores de pantalla lo leen con pronunciación española, los buscadores saben que esa
 * parte está en español y el test de idiomas (tests/e2e/i18n.spec.ts) lo ignora.
 * En las páginas en español devuelve `undefined`: el atributo ni se escribe.
 *
 * Uso: `<p lang={contentLang}>{category.description}</p>`
 * (En componentes async de servidor: getContentLang, de ./content-lang-server.)
 */
export const CONTENT_LANG = HTML_LANG.es;

export const contentLangFor = (locale: string) => (locale === "es" ? undefined : CONTENT_LANG);

/** Componentes de servidor no async y componentes de cliente. */
export function useContentLang() {
  return contentLangFor(useLocale());
}
