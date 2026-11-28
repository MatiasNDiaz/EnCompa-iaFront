import "server-only";

import { getLocale } from "next-intl/server";

import { contentLangFor } from "./content-lang";

/** Igual que useContentLang, para componentes de servidor async. */
export async function getContentLang() {
  return contentLangFor(await getLocale());
}
