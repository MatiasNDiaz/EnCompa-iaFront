import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";

import { Section } from "@/components/editorial/section";
import { Reveal } from "@/components/motion/reveal";
import { PageBanner } from "@/components/public/page-banner";
import { PageHeader } from "@/components/public/page-header";
import { staggerDelay } from "@/config/motion";
import {
  SPECIALS_HREF,
  SPECIALS_LIST_ID,
  SPECIALS_VIEW,
  SPECIALS_VIEW_PARAM,
} from "@/config/specials";
import { getSiteContent } from "@/features/institutional/queries";
import { getCategoryImage } from "@/features/menu/category-image";
import { CategoryBanner } from "@/features/menu/components/category-banner";
import { MomentFilter } from "@/features/menu/components/moment-filter";
import {
  cartaHref,
  filterMenuByMoment,
  MOMENT_PARAM,
  momentTagline,
  parseMoment,
} from "@/features/menu/moments";
import { getMenu } from "@/features/menu/queries";
import { realCategoryImage } from "@/features/menu/real-photos";
import { SpecialsList } from "@/features/specials/components/specials-list";
import { getPublishedSpecials } from "@/features/specials/queries";
import { getContentLang } from "@/i18n/content-lang-server";
import { alternatesFor, toLocale } from "@/i18n/metadata";
import { getTranslations } from "next-intl/server";

/**
 * La URL canónica es siempre /carta: las variantes ?momento= no compiten en buscadores
 * (y no figuran en el sitemap).
 */
export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/[locale]/carta">): Promise<Metadata> {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const t = await getTranslations({ locale: toLocale(locale) });
  const moment = parseMoment(query[MOMENT_PARAM]);
  return {
    title:
      query[SPECIALS_VIEW_PARAM] === SPECIALS_VIEW
        ? t("menu.specialsTitle")
        : moment
          ? t("menu.menuOf", { moment: t(`menu.moments.${moment.value}.of`) })
          : t("common.nav.menu"),
    description: t("meta.menu.description"),
    alternates: alternatesFor("/carta", toLocale(locale)),
  };
}

/**
 * Índice de la carta: un banner fotográfico por sección; cada uno lleva a su detalle.
 * `?momento=manana|mediodia|tarde-noche` muestra solo lo que se sirve en ese momento;
 * un valor inválido o ausente muestra la carta completa.
 */
export default async function MenuPage({ searchParams }: PageProps<"/[locale]/carta">) {
  const [t, contentLang] = await Promise.all([getTranslations(), getContentLang()]);
  const [menu, content, specials, query] = await Promise.all([
    getMenu(),
    getSiteContent(),
    getPublishedSpecials(),
    searchParams,
  ]);
  // "Platos del día" solo existe si hay alguno publicado (si no, la URL muestra la carta).
  const showSpecials = query[SPECIALS_VIEW_PARAM] === SPECIALS_VIEW && specials.length > 0;
  const moment = showSpecials ? null : parseMoment(query[MOMENT_PARAM]);
  const sections = filterMenuByMoment(menu, moment);
  const tagline = moment ? momentTagline(content.moments?.items, moment) : null;

  const full = !showSpecials && !moment;

  return (
    <>
      {full ? (
        // El botellero iluminado (Prompt 15): antes era la foto quieta arriba de Cocktails.
        <PageBanner photo="botellero" title={t("common.nav.menu")} format="low" />
      ) : null}
      {!full && (
        <PageHeader
          eyebrow={t("common.brand.descriptor")}
          title={
            showSpecials
              ? t("menu.specialsTitle")
              : moment
                ? t("menu.menuMoment", { moment: t(`menu.moments.${moment.value}.label`) })
                : t("common.nav.menu")
          }
          // Debajo de la cinta: menos aire arriba que el resto de las páginas.
          className="pt-8 pb-6 md:pt-12 md:pb-8"
          intro={
            moment ? (
              <>
                {tagline && (
                  <p
                    lang={content.moments?.lang}
                    className="font-serif text-2xl text-foreground italic md:text-3xl"
                  >
                    {tagline}
                  </p>
                )}
                <Link
                  href="/carta"
                  scroll={false}
                  className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold tracking-wide text-olive underline decoration-olive/40 underline-offset-4 transition-colors hover:decoration-olive"
                >
                  {t("menu.fullMenu")}
                </Link>
              </>
            ) : undefined
          }
        />
      )}

      {/* Crema entre el banner y el footer (Prompt 15). Visualmente igual que antes. */}
      <Section surface="cream" pad="none" untitled aria-label={t("menu.label")}>
        {menu.length === 0 ? (
          <p className="container-site pb-24 text-center text-muted-foreground">{t("menu.soon")}</p>
        ) : (
          <>
            <MomentFilter
              active={moment}
              hrefFor={(m) => cartaHref(undefined, m)}
              specials={
                specials.length > 0 ? { href: SPECIALS_HREF, active: showSpecials } : undefined
              }
              className={
                full
                  ? "container-site pt-8 pb-10 md:pt-12 md:pb-14"
                  : "container-site pb-10 md:pb-14"
              }
            />

            {/* `key`: al cambiar de momento la lista se vuelve a montar y entra con un fundido. */}
            <div
              key={showSpecials ? SPECIALS_VIEW : (moment?.param ?? "todo")}
              className="motion-safe:animate-in motion-safe:duration-500 motion-safe:ease-out motion-safe:fade-in"
            >
              {showSpecials ? (
                <section
                  id={SPECIALS_LIST_ID}
                  aria-label={t("menu.specialsTitle")}
                  className="container-site pb-24 md:pb-32"
                >
                  <SpecialsList specials={specials} />
                </section>
              ) : sections.length === 0 ? (
                <p className="container-site pb-24 text-center text-muted-foreground">
                  {t("menu.emptyMoment")}{" "}
                  <Link href="/carta" scroll={false} className="font-semibold text-olive underline">
                    {t("menu.fullMenu")}
                  </Link>
                </p>
              ) : (
                <nav aria-label={t("menu.sectionsLabel")} className="container-site pb-24 md:pb-32">
                  <ul className="mx-auto flex max-w-5xl flex-col gap-4 md:gap-5">
                    {sections.map((category, index) => (
                      // Los dos primeros banners son la primera pantalla: visibles sin esperar al JS.
                      <Reveal
                        as="li"
                        key={category.id}
                        delay={staggerDelay(index)}
                        eager={index < 2}
                      >
                        <Link
                          href={cartaHref(category.slug, moment)}
                          className="block rounded-2xl transition-shadow duration-500 hover:shadow-[0_18px_40px_-20px_rgb(72_54_41/0.6)] focus-visible:outline-offset-4"
                        >
                          <CategoryBanner
                            // Foto real de En Compañía; si no hay, la de la base. Índice en la
                            // carta COMPLETA: cada sección conserva su imagen al filtrar.
                            image={
                              realCategoryImage(category.slug) ??
                              getCategoryImage(
                                category,
                                menu.findIndex((c) => c.id === category.id),
                              )
                            }
                            title={category.name}
                            subtitle={category.description}
                            priority={index < 2}
                            lang={contentLang}
                          />
                        </Link>
                      </Reveal>
                    ))}
                  </ul>
                </nav>
              )}
            </div>
          </>
        )}
      </Section>
    </>
  );
}
