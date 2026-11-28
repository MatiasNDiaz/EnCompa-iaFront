import { Newspaper } from "lucide-react";
import type { Metadata } from "next";

import { Section } from "@/components/editorial/section";
import { Reveal } from "@/components/motion/reveal";
import { NEWS_BANNER } from "@/assets/sesion";
import { PageBanner } from "@/components/public/page-banner";
import { LinkButton } from "@/components/shared/link-button";
import { staggerDelay } from "@/config/motion";
import { NewsCard } from "@/features/news/components/news-card";
import { getPublishedNews } from "@/features/news/queries";
import { pageMetadata } from "@/i18n/metadata";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/novedades">): Promise<Metadata> {
  return pageMetadata((await params).locale, "/novedades", "news");
}

/** Lista de novedades publicadas, de la más reciente a la más vieja. */
export default async function NewsPage() {
  const t = await getTranslations("news");
  const news = await getPublishedNews();

  return (
    <>
      <PageBanner
        // Las croquetas con flores (pedido de Mati).
        photo={{ ...NEWS_BANNER, altKey: "croquetas" }}
        title={t("bannerTitle")}
        intro={t("bannerIntro")}
      />

      {/* Crema después del banner y antes del footer (patrón del Prompt 15). Sin título:
          el del banner ya dice qué es. */}
      <Section surface="cream" pad="none" untitled aria-label={t("listLabel")}>
        <div className="container-site pt-14 pb-24 md:pt-20 md:pb-32">
          {news.length > 0 ? (
            // Una por fila: cada tarjeta usa su propio diseño (elegido en el panel).
            <ul className="mx-auto flex max-w-6xl flex-col gap-8 md:gap-12">
              {news.map((post, i) => (
                <Reveal as="li" key={post.id} delay={staggerDelay(i)} eager={i === 0}>
                  <NewsCard post={post} priority={i < 2} />
                </Reveal>
              ))}
            </ul>
          ) : (
            <Reveal className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-3xl border border-dashed border-caramel/40 bg-card px-8 py-14 text-center">
              <Newspaper aria-hidden className="size-9 text-olive" strokeWidth={1.4} />
              <p className="font-serif text-h3">{t("emptyTitle")}</p>
              <p className="text-muted-foreground">{t("emptyText")}</p>
              <LinkButton href="/carta" variant="accent" className="mt-2">
                {t("viewMenu")}
              </LinkButton>
            </Reveal>
          )}
        </div>
      </Section>
    </>
  );
}
