import { notFound } from "next/navigation";

/**
 * Cualquier ruta pública que no existe (/no-existe, /en/no-existe) cae acá y muestra el
 * 404 del sitio ([locale]/not-found.tsx) en su idioma. Sin esta ruta, Next mostraría su
 * 404 genérico, porque la app tiene dos layouts raíz ([locale] y admin) y ninguno arriba.
 */
export default function CatchAll() {
  notFound();
}
