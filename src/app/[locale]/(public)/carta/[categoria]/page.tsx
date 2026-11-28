import { ArrowLeft, ArrowRight, X } from "lucide-react";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { BrandIcon, type BrandIconName } from "@/components/shared/brand-icon";
import { SITE } from "@/config/site";
import { getCategoryImage } from "@/features/menu/category-image";
import { CategoryBanner } from "@/features/menu/components/category-banner";
import { MOMENT_ICONS } from "@/features/menu/components/moment-filter";
import { ProductGrid } from "@/features/menu/components/product-list";
import { SubsectionHeading } from "@/features/menu/components/subsection-heading";
import {
  cartaHref,
  filterCategoryByMoment,
  filterMenuByMoment,
  MOMENT_PARAM,
  parseMoment,
} from "@/features/menu/moments";
import { getMenu } from "@/features/menu/queries";
import { getContentLang } from "@/i18n/content-lang-server";
import { alternatesFor, toLocale } from "@/i18n/metadata";
import { getTranslations } from "next-intl/server";
import { realCategoryImage } from "@/features/menu/real-photos";

/** Ícono de marca para las tarjetas sin foto. */
const CATEGORY_ICONS: Record<string, BrandIconName> = {
  cafeteria: "taza",
  pasteleria: "taza",
  "desayunos-y-brunch": "taza",
  cocteleria: "copa",
};

/**
 * Una página por sección. Se renderiza por visita porque lee `?momento=`; los datos vienen
 * de la caché de fetch (tag `menu`), no de una consulta a Supabase en cada visita.
 * La canónica es siempre /carta/<slug>, sin el parámetro.
 */
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/carta/[categoria]">): Promise<Metadata> {
  const { categoria, locale } = await params;
  const category = (await getMenu()).find((c) => c.slug === categoria);
  if (!category) return {};
  const t = await getTranslations({ locale: toLocale(locale) });
  return {
    title: `${category.name} · ${t("common.nav.menu")}`,
    description: t("meta.menuSection.description", { name: category.name, site: SITE.name }),
    alternates: alternatesFor(`/carta/${category.slug}`, toLocale(locale)),
  };
}

export default async function MenuCategoryPage({
  params,
  searchParams,
}: PageProps<"/[locale]/carta/[categoria]">) {
  const [t, contentLang] = await Promise.all([getTranslations(), getContentLang()]);
  const [{ categoria }, query, menu] = await Promise.all([params, searchParams, getMenu()]);
  const index = menu.findIndex((c) => c.slug === categoria);
  if (index === -1) notFound();

  const requestedMoment = parseMoment(query[MOMENT_PARAM]);
  const fullCategory = menu[index];
  const filtered = requestedMoment
    ? filterCategoryByMoment(fullCategory, requestedMoment.value)
    : fullCategory;
  // Entró directo a una sección que no se sirve en ese momento: se muestra completa, con aviso.
  const outOfMoment = requestedMoment !== null && filtered === null;
  const moment = outOfMoment ? null : requestedMoment;
  const category = filtered ?? fullCategory;

  // Anterior / Siguiente solo entre las secciones del momento elegido.
  const sections = filterMenuByMoment(menu, moment);
  const position = sections.findIndex((c) => c.id === category.id);
  const previous = sections[position - 1];
  const next = sections[position + 1];

  const icon = CATEGORY_ICONS[category.slug] ?? "plato";

  return (
    <>
      {/* "Volver" siempre visible arriba a la izquierda (fijo bajo el header). */}
      <div className="sticky top-(--header-height) z-20 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="container-site flex h-12 items-center justify-between gap-3">
          <Link
            href={cartaHref(undefined, moment)}
            className="group -ml-2 inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-sm font-semibold tracking-wide"
          >
            <ArrowLeft
              aria-hidden
              className="size-4 transition-transform duration-300 group-hover:-translate-x-1"
            />
            {t("common.back")}
          </Link>
          {moment && (
            <Link
              href={cartaHref(category.slug)}
              aria-label={t("menu.removeFilter", {
                moment: t(`menu.moments.${moment.value}.label`),
              })}
              className="-mr-1 inline-flex min-h-9 items-center gap-2 rounded-full border border-olive/30 bg-card py-1 pr-2.5 pl-3 text-xs font-semibold tracking-wide text-olive transition-colors hover:border-olive/60"
            >
              <BrandIcon name={MOMENT_ICONS[moment.value]} className="h-3.5 w-4" />
              {t("menu.menuMoment", { moment: t(`menu.moments.${moment.value}.label`) })}
              <X aria-hidden className="size-3.5" />
            </Link>
          )}
        </div>
      </div>

      <CategoryBanner
        image={realCategoryImage(category.slug) ?? getCategoryImage(category, index)}
        title={category.name}
        subtitle={category.description}
        as="h1"
        eyebrow={t("common.nav.menu")}
        size="hero"
        priority
        lang={contentLang}
      />

      <div className="container-site pt-8 pb-16 md:pt-14 md:pb-24">
        {outOfMoment && requestedMoment && (
          <p
            role="note"
            className="mb-8 rounded-2xl border border-olive/25 bg-card px-5 py-4 text-sm text-muted-foreground md:mb-12"
          >
            {t.rich("menu.notInMoment", {
              name: category.name,
              moment: t(`menu.moments.${requestedMoment.value}.of`),
              // El nombre de la sección viene de la base: queda en español.
              db: (chunks: ReactNode) => <span lang={contentLang}>{chunks}</span>,
            })}{" "}
            <Link
              href={cartaHref(undefined, requestedMoment)}
              className="font-semibold text-olive underline decoration-olive/40 underline-offset-4 hover:decoration-olive"
            >
              {t("menu.moments.viewMenuOf", {
                moment: t(`menu.moments.${requestedMoment.value}.of`),
              })}
            </Link>
          </p>
        )}
        <div>
          {category.products.length > 0 && <ProductGrid products={category.products} icon={icon} />}

          {category.subcategories.map((sub) => (
            <section
              key={sub.id}
              aria-labelledby={`sub-${sub.slug}`}
              className="mt-12 first:mt-0 md:mt-16"
            >
              <SubsectionHeading
                id={`sub-${sub.slug}`}
                name={sub.name}
                description={sub.description}
                count={sub.products.length}
                lang={contentLang}
              />
              <ProductGrid products={sub.products} icon={icon} />
            </section>
          ))}
        </div>
      </div>

      {/* Navegación entre secciones: anterior / siguiente. */}
      <nav aria-label={t("menu.otherSections")} className="container-site pb-20 md:pb-28">
        <div className="grid gap-3 border-t border-border pt-8 sm:grid-cols-2">
          {previous ? (
            <Link
              href={cartaHref(previous.slug, moment)}
              className="group -ml-4 flex flex-col rounded-2xl p-4 transition-colors hover:bg-secondary"
            >
              <span className="eyebrow flex items-center gap-2 text-olive">
                <ArrowLeft aria-hidden className="size-3.5" /> {t("common.previous")}
              </span>
              <span lang={contentLang} className="mt-1 font-serif text-h3">
                {previous.name}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={cartaHref(next.slug, moment)}
              className="group -mr-4 flex flex-col rounded-2xl p-4 text-right transition-colors hover:bg-secondary sm:col-start-2"
            >
              <span className="eyebrow flex items-center justify-end gap-2 text-olive">
                {t("common.next")} <ArrowRight aria-hidden className="size-3.5" />
              </span>
              <span lang={contentLang} className="mt-1 font-serif text-h3">
                {next.name}
              </span>
            </Link>
          )}
        </div>
      </nav>
    </>
  );
}
