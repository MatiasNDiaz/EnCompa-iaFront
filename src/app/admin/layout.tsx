import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";

import { RevealObserver } from "@/components/motion/reveal-observer";
import { SITE } from "@/config/site";

import { FONT_CLASSES, JS_FLAG } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `Panel · ${SITE.name}`, template: `%s · ${SITE.name}` },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#fef9ed",
};

/**
 * Layout raíz del panel: siempre en español, sin idiomas (Prompt 16). El proveedor de
 * next-intl está solo porque el panel muestra componentes de la web (vista previa de la
 * carta), que leen sus textos de messages/es.json.
 */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="es-AR" className={FONT_CLASSES} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: JS_FLAG }} />
      </head>
      <body className="min-h-dvh">
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
        <RevealObserver />
      </body>
    </html>
  );
}
