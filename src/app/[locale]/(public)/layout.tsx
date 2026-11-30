import { getTranslations } from "next-intl/server";

import { BackToTop } from "@/components/public/back-to-top";
import { LiveUpdates } from "@/components/public/live-updates";
import { MobileMenuCta } from "@/components/public/mobile-menu-cta";
import { ScrollToTop } from "@/components/public/scroll-to-top";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { getOpeningExceptions } from "@/features/hours/queries";
import { getPublishedNews } from "@/features/news/queries";
import { getSiteSettings } from "@/features/settings/queries";

export default async function PublicLayout({ children }: LayoutProps<"/[locale]">) {
  const t = await getTranslations("common");
  const [settings, exceptions, news] = await Promise.all([
    getSiteSettings(),
    getOpeningExceptions(),
    getPublishedNews(),
  ]);

  return (
    <>
      <a
        href="#contenido"
        className="sr-only z-50 rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t("a11y.skipToContent")}
      </a>
      {/* "Novedades" solo aparece si hay algo publicado. */}
      <SiteHeader extras={{ news: news.length > 0 }} />
      {/* pb en mobile: espacio para el botón fijo "Ver carta" (no tapa contenido). */}
      <main id="contenido" className="pb-24 md:pb-0">
        {children}
      </main>
      <SiteFooter settings={settings} exceptions={exceptions} />
      <MobileMenuCta />
      <BackToTop />
      <ScrollToTop />
      {/* Se refresca sola cuando el admin cambia algo (Realtime, Prompt 17). */}
      <LiveUpdates />
    </>
  );
}
