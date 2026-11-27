import type { Metadata } from "next";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import type { PicSource } from "@/components/editorial/pic";
import { PageBanner } from "@/components/public/page-banner";
import { PageHeader } from "@/components/public/page-header";
import { staggerDelay } from "@/config/motion";
import { SITE } from "@/config/site";
import {
  SPECIALS_HREF,
  SPECIALS_LIST_ID,
  SPECIALS_NAV_HREF,
  SPECIALS_VIEW,
  SPECIALS_VIEW_PARAM,
} from "@/config/specials";
import { getSiteContent } from "@/features/institutional/queries";
import { getCategoryImage } from "@/features/menu/category-image";
import { CategoryCard } from "@/features/menu/components/category-card";
import { MomentFilter } from "@/features/menu/components/moment-filter";
import {
  cartaHref,
  filterMenuByMoment,
  MOMENT_PARAM,
  momentTagline,
  parseMoment,
} from "@/features/menu/moments";
import { getMenu } from "@/features/menu/queries";
import { REAL_CATEGORY_PHOTOS } from "@/features/menu/real-photos";
import { SpecialsList } from "@/features/specials/components/specials-list";
import { getPublishedSpecials } from "@/features/specials/queries";

const DESCRIPTION = `Carta de ${SITE.name}: cafetería, desayunos y brunch, pastelería, almuerzos, tapeo, postres y coctelería.`;

/**
 * La URL canónica es siempre /carta: las variantes ?momento= no compiten en buscadores
 * (y no figuran en el sitemap).
 */
export async function generateMetadata({ searchParams }: PageProps<"/carta">): Promise<Metadata> {
  const query = await searchParams;
  const moment = parseMoment(query[MOMENT_PARAM]);
  return {
    title:
      query[SPECIALS_VIEW_PARAM] === SPECIALS_VIEW
        ? "Platos del día"
        : moment
          ? `Carta ${moment.ofLabel}`
          : "Nuestra carta",
    description: DESCRIPTION,
    alternates: { canonical: "/carta" },
  };
}

/**
 * Índice de la carta: un banner fotográfico por sección; cada uno lleva a su detalle.
 * `?momento=manana|mediodia|tarde-noche` muestra solo lo que se sirve en ese momento;
 * un valor inválido o ausente muestra la carta completa.
 */
export default async function MenuPage({ searchParams }: PageProps<"/carta">) {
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
      {full ? <PageBanner photo="cafe-medialunas" title="Nuestra carta" format="low" /> : null}
      {!full && (
        <PageHeader
          eyebrow={SITE.descriptor}
          title={
            showSpecials ? "Platos del día" : moment ? `Carta · ${moment.label}` : "Nuestra carta"
          }
          // Debajo de la cinta: menos aire arriba que el resto de las páginas.
          className="pt-8 pb-6 md:pt-12 md:pb-8"
          intro={
            moment ? (
              <>
                {tagline && (
                  <p className="font-serif text-2xl text-foreground italic md:text-3xl">
                    {tagline}
                  </p>
                )}
                <Link
                  href="/carta"
                  scroll={false}
                  className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold tracking-wide text-olive underline decoration-olive/40 underline-offset-4 transition-colors hover:decoration-olive"
                >
                  Ver carta completa
                </Link>
              </>
            ) : undefined
          }
        />
      )}

      {menu.length === 0 ? (
        <p className="container-site pb-24 text-center text-muted-foreground">
          Muy pronto vas a poder ver la carta completa.
        </p>
      ) : (
        <>
          <MomentFilter
            active={moment}
            hrefFor={(m) => cartaHref(undefined, m)}
            specials={
              specials.length > 0 ? { href: SPECIALS_HREF, active: showSpecials } : undefined
            }
            className={
              full ? "container-site pt-8 pb-10 md:pt-12 md:pb-14" : "container-site pb-10 md:pb-14"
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
                aria-label="Platos del día"
                className="container-site pb-24 md:pb-32"
              >
                <SpecialsList specials={specials} />
              </section>
            ) : sections.length === 0 ? (
              <p className="container-site pb-24 text-center text-muted-foreground">
                Todavía no hay secciones cargadas para este momento.{" "}
                <Link href="/carta" scroll={false} className="font-semibold text-olive underline">
                  Ver carta completa
                </Link>
              </p>
            ) : (
              <div className="container-site pb-24 md:pb-32">
                <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-10">
                  {/* El plato del día, si hay, primero y más grande. */}
                  {full && specials[0] && (
                    <Reveal as="li" eager className="sm:col-span-2">
                      <CategoryCard
                        href={SPECIALS_NAV_HREF}
                        title="Platos del día"
                        subtitle={specials[0].title}
                        source={
                          specials[0].imageUrl
                            ? { url: specials[0].imageUrl, alt: specials[0].title }
                            : null
                        }
                        wide
                        priority
                      />
                    </Reveal>
                  )}
                  {sections.map((category, index) => {
                    const real = REAL_CATEGORY_PHOTOS[category.slug];
                    // Índice en la carta COMPLETA: cada sección conserva su imagen al filtrar.
                    const image = getCategoryImage(
                      category,
                      menu.findIndex((c) => c.id === category.id),
                    );
                    const source: PicSource | null = real
                      ? real
                      : image.isPending
                        ? null
                        : typeof image.src === "string"
                          ? { url: image.src, alt: category.name }
                          : { image: image.src, alt: category.name };
                    return (
                      <Reveal
                        as="li"
                        key={category.id}
                        delay={staggerDelay(index % 3)}
                        eager={index < 3}
                      >
                        <CategoryCard
                          href={cartaHref(category.slug, moment)}
                          title={category.name}
                          subtitle={category.description}
                          source={source}
                          stock={!real && image.isStock}
                          priority={index < 3}
                        />
                      </Reveal>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
