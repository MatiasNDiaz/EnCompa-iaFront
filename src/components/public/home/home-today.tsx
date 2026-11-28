import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";

import { Pic, type PicSource } from "@/components/editorial/pic";
import { Section } from "@/components/editorial/section";
import { SectionTitle } from "@/components/editorial/section-title";
import { SPECIALS_NAV_HREF } from "@/config/specials";
import type { NewsPost } from "@/features/news/types";
import { type DailySpecial } from "@/features/specials/moments";
import { useContentLang } from "@/i18n/content-lang";

type Card = { href: string; label: string; title: string; text?: string | null; photo?: PicSource };

/**
 * "Hoy en En Compañía": el plato del día y la última novedad, lado a lado. Cada una
 * aparece solo si hay algo publicado; si no hay ninguna, la sección no se muestra. Es lo
 * que da motivo para volver a entrar a la web.
 */
export function HomeToday({ special, news }: { special?: DailySpecial; news?: NewsPost }) {
  const t = useTranslations();
  const contentLang = useContentLang();
  const cards: Card[] = [];
  if (special)
    cards.push({
      href: SPECIALS_NAV_HREF,
      label: t("home.today.specialLabel", { moment: t(`specials.moments.${special.moment}`) }),
      title: special.title,
      text: special.subtitle,
      photo: special.imageUrl ? { url: special.imageUrl, alt: special.title } : undefined,
    });
  if (news) {
    const url = news.media.type === "video" ? news.media.posterUrl : news.media.url;
    cards.push({
      href: "/novedades",
      label: t("common.nav.news"),
      title: news.title,
      photo: url ? { url, alt: news.title } : undefined,
    });
  }
  if (cards.length === 0) return null;

  return (
    // overflow-x-clip: la tarjeta de la derecha entra desde el costado (en 768 px se salía).
    <Section surface="cream" pad="lg" aria-labelledby="hoy" className="overflow-x-clip">
      <div className="container-site">
        <SectionTitle id="hoy">{t("home.today.title")}</SectionTitle>
        <ul className="mt-12 grid gap-5 md:mt-14 md:grid-cols-2 md:gap-8">
          {cards.map((card, i) => (
            <li
              key={card.href}
              data-reveal={i ? "right" : "left"}
              style={{ "--reveal-delay": `${i * 120}ms` } as CSSProperties}
            >
              <Link
                href={card.href}
                // minmax(0,1fr): una palabra larga no ensancha la tarjeta (en 768 px se salía).
                className="group grid h-full grid-cols-[38%_minmax(0,1fr)] overflow-hidden rounded-2xl border border-border bg-card transition-shadow duration-500 hover:shadow-[0_18px_40px_-24px_rgb(72_54_41/0.6)] focus-visible:outline-offset-4"
              >
                {/* lang: el alt de la foto es el título cargado en el panel (en español). */}
                <div lang={contentLang} className="relative min-h-40 overflow-hidden bg-secondary">
                  {card.photo && (
                    <Pic
                      source={card.photo}
                      sizes="(min-width: 768px) 18vw, 38vw"
                      className="transition-transform duration-700 ease-soft group-hover:scale-[1.04]"
                    />
                  )}
                </div>
                <div className="flex flex-col gap-2 p-5 md:p-7">
                  <p className="text-sm font-semibold tracking-wide text-olive">{card.label}</p>
                  <h3 lang={contentLang} className="font-serif text-h3 leading-tight hyphens-auto">
                    {card.title}
                  </h3>
                  {card.text && (
                    <p lang={contentLang} className="text-muted-foreground">
                      {card.text}
                    </p>
                  )}
                  <span className="mt-auto inline-flex items-center gap-2 pt-2 text-sm font-semibold tracking-wide">
                    {t("common.seeMore")}
                    <ArrowRight
                      aria-hidden
                      className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
