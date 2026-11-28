/**
 * Datos de marca y navegación. Solo información oficial del CLAUDE.md; lo editable
 * (dirección, redes, horarios…) vive en `site_settings` y se administra desde el CMS.
 */
export const SITE = {
  name: "En Compañía",
  /** Descriptor de la marca: el mismo del logo 2026, en todos los textos de la web. */
  descriptor: "Café · Tapeo · Cocktails",
  claim: "Donde los encuentros saben mejor.",
  locality: "La Cumbre, Córdoba",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

/** `key`: el texto sale de messages/*.json → common.nav.<key> (Prompt 16). */
export type NavKey = "home" | "menu" | "about" | "training" | "gallery" | "location" | "news";
export type NavItem = { href: string; key: NavKey };

/** Navegación principal (dirección de arte: mínima). */
export const MAIN_NAV: NavItem[] = [
  { href: "/", key: "home" },
  { href: "/carta", key: "menu" },
  { href: "/nosotros", key: "about" },
  // Formación y equipo en una sola página.
  { href: "/capacitaciones", key: "training" },
  { href: "/galeria", key: "gallery" },
  { href: "/contacto", key: "location" },
];

/** Secciones adicionales: menú mobile y footer (hoy todas están en la principal). */
export const SECONDARY_NAV: NavItem[] = [];

export const ALL_NAV: NavItem[] = [...MAIN_NAV, ...SECONDARY_NAV];

/** Ítem "Novedades": va después de "Galería" y solo si hay alguna publicada. */
export const NEWS_NAV_ITEM: NavItem = { href: "/novedades", key: "news" };

/** Qué ítems condicionales se muestran (según haya contenido publicado). */
export type NavExtras = { news: boolean };

export function withExtras(items: NavItem[], extras: NavExtras): NavItem[] {
  const added = extras.news ? [NEWS_NAV_ITEM] : [];
  const gallery = items.findIndex((item) => item.href === "/galeria");
  const at = gallery === -1 ? items.length : gallery + 1;
  return [...items.slice(0, at), ...added, ...items.slice(at)];
}
