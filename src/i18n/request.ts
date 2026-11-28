import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import * as rootParams from "next/root-params";

import { routing } from "./routing";

/**
 * Idioma de cada pedido: el segmento [locale] de la web pública (root param). El panel
 * (/admin) no tiene ese segmento: ahí siempre es español.
 */
export default getRequestConfig(async ({ locale }) => {
  if (!locale) {
    const param = await rootParams.locale().catch(() => undefined);
    locale = hasLocale(routing.locales, param) ? param : routing.defaultLocale;
  }
  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
    timeZone: "America/Argentina/Cordoba",
  };
});
