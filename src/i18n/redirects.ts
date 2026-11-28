/**
 * Redirects de idioma (next.config). Corren antes que el proxy:
 * - /es/... (con prefijo) redirige a la URL sin prefijo: una sola URL por página.
 * - Cookie NEXT_LOCALE=en: quien eligió inglés vuelve a entrar en inglés.
 * El rewrite del español sin prefijo (/nosotros → /es/nosotros) lo hace el proxy (src/proxy.ts).
 * Quedan afuera: /admin, /en, /api, /_next y los archivos (todo lo que tiene un punto).
 */
const PUBLIC = "(?!admin|en(?:/|$)|es(?:/|$)|api|_next|_vercel|.*\\..*)";

export const localeRedirects = [
  { source: "/es", destination: "/", permanent: true },
  { source: "/es/:path*", destination: "/:path*", permanent: true },
  {
    source: "/",
    has: [{ type: "cookie" as const, key: "NEXT_LOCALE", value: "en" }],
    destination: "/en",
    permanent: false,
  },
  {
    source: `/:path(${PUBLIC}.*)`,
    has: [{ type: "cookie" as const, key: "NEXT_LOCALE", value: "en" }],
    destination: "/en/:path",
    permanent: false,
  },
];
