/**
 * Avisos en vivo (Prompt 17): qué cambió y qué páginas públicas tienen que refrescarse.
 * Lo usan las Server Actions (al avisar) y <LiveUpdates /> (al recibir).
 */
export const SITE_UPDATES_CHANNEL = "site-updates";
export const SITE_UPDATE_EVENT = "site-update";

export type SiteScope = "menu" | "specials" | "hours" | "news";

/**
 * ¿El cambio afecta a la página abierta? `path` sin el prefijo de idioma ("/carta/postres").
 * - menu: la carta y sus secciones.
 * - specials: el inicio ("Hoy en En Compañía") y la carta (filtro "Platos del día").
 * - hours y news: el footer (horario de hoy) y la navbar (ítem Novedades) están en todas.
 */
export function scopeAffects(scope: SiteScope, path: string): boolean {
  const inCarta = path === "/carta" || path.startsWith("/carta/");
  switch (scope) {
    case "menu":
      return inCarta;
    case "specials":
      return path === "/" || inCarta;
    case "hours":
    case "news":
      return true;
  }
}

export const isSiteScope = (value: unknown): value is SiteScope =>
  value === "menu" || value === "specials" || value === "hours" || value === "news";
