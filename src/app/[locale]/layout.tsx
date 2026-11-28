import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { RevealObserver } from "@/components/motion/reveal-observer";
import { SITE } from "@/config/site";
import { HTML_LANG, OG_LOCALE, routing } from "@/i18n/routing";

import { FONT_CLASSES, JS_FLAG } from "../fonts";
import "../globals.css";

/** Las dos versiones de cada página se generan en el build (estáticas). */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(SITE.url),
    title: { default: t("defaultTitle"), template: `%s · ${SITE.name}` },
    description: t("defaultDescription"),
    openGraph: {
      type: "website",
      locale: OG_LOCALE[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      siteName: SITE.name,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#fef9ed",
};

/**
 * Textos que viajan al navegador: solo los que usan componentes de cliente (menú mobile,
 * volver arriba, visor de fotos, filtros de la galería, horario de hoy, alts de las fotos,
 * error de sección). El resto se resuelve en el servidor y no pesa en cada página.
 * Si un componente de cliente nuevo usa otro grupo de textos, sumarlo acá.
 */
const CLIENT_NAMESPACES = ["common", "error", "gallery", "hours", "photos"] as const;

/** Layout raíz de la web pública: un <html lang> por idioma (es-AR / en). */
export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const messages = await getMessages();
  const clientMessages = Object.fromEntries(CLIENT_NAMESPACES.map((ns) => [ns, messages[ns]]));

  return (
    // suppressHydrationWarning: el script JS_FLAG agrega `.js` a <html> antes de hidratar (intencional).
    <html lang={HTML_LANG[locale]} className={FONT_CLASSES} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: JS_FLAG }} />
      </head>
      <body className="min-h-dvh">
        <NextIntlClientProvider messages={clientMessages}>{children}</NextIntlClientProvider>
        <RevealObserver />
      </body>
    </html>
  );
}
