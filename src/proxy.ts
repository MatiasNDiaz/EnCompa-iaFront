import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";

import { routing } from "@/i18n/routing";
import { updateSession } from "@/lib/supabase/proxy";

/**
 * Idiomas (Prompt 16): el español va sin prefijo (/nosotros se sirve internamente como
 * /es/nosotros) y el inglés con /en. Ese rewrite lo hace next-intl acá y no en
 * next.config: con el rewrite de next.config, volver atrás a /carta (sin ?momento=)
 * mostraba el filtro anterior en el build de producción.
 *
 * La cookie NEXT_LOCALE no la toca el proxy (`localeCookie: false`): la guarda el selector
 * de idioma cuando la persona elige, y la leen los redirects de next.config, que corren
 * antes que el proxy (src/i18n/redirects.ts).
 */
const intl = createMiddleware({ ...routing, localeCookie: false });

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/admin")) return updateSession(request);
  return intl(request);
}

export const config = {
  // /admin: sesión de Supabase. El resto: idioma de la web pública. Quedan afuera
  // /api, _next, _vercel y los archivos (todo lo que tiene un punto: imágenes, robots…).
  // Las páginas públicas se siguen sirviendo prerenderizadas: el proxy solo reescribe la URL.
  matcher: ["/admin/:path*", "/((?!admin|api|_next|_vercel|.*\\..*).*)"],
};
