import type { ReactNode } from "react";

/**
 * Se vuelve a montar en cada navegación entre secciones de la carta (Anterior / Siguiente):
 * la sección entra con un fundido + deslizamiento corto (sin animación con
 * prefers-reduced-motion). El scroll al tope lo maneja <ScrollToTop /> del layout público.
 * Keyframe propio (.menu-enter en globals.css): la entrada de tw-animate animaba también
 * `filter` sobre toda la página.
 */
export default function MenuCategoryTemplate({ children }: { children: ReactNode }) {
  return <div className="menu-enter">{children}</div>;
}
