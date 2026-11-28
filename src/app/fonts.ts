import { Cormorant_Garamond, Meddon, Montserrat } from "next/font/google";

// next/font: se descargan en build y se sirven desde el propio dominio (sin requests a Google).
// Compartidas por los dos layouts raíz (web pública [locale] y panel /admin).
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
});

/**
 * Manuscrita para el claim en inglés ("Where gatherings taste better."): el dibujo del logo
 * solo existe en español. Meddon es la más parecida al trazo del manual. Sin precarga: se
 * descarga solo en las páginas que la usan (/en).
 */
const script = Meddon({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
});

export const FONT_CLASSES = `${cormorant.variable} ${montserrat.variable} ${script.variable}`;

/** Marca <html> con `.js` antes del primer pintado: solo entonces se ocultan los bloques animados. */
export const JS_FLAG = "document.documentElement.classList.add('js')";
