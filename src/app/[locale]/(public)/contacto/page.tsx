import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import type { ReactNode } from "react";

import { Section } from "@/components/editorial/section";
import { Reveal } from "@/components/motion/reveal";
import { MapEmbed } from "@/components/public/map-embed";
import { PageBanner } from "@/components/public/page-banner";
import { LinkButton } from "@/components/shared/link-button";
import { SocialIcon } from "@/components/shared/social-icon";
import { SITE } from "@/config/site";
import { OpeningHoursBlock } from "@/features/hours/components/opening-hours";
import { getOpeningExceptions } from "@/features/hours/queries";
import { getSocialLinks, mailHref, phoneHref, whatsappHref } from "@/features/settings/format";
import { getSiteSettings } from "@/features/settings/queries";
import { barToday } from "@/lib/time";
import { getContentLang } from "@/i18n/content-lang-server";
import { pageMetadata } from "@/i18n/metadata";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/contacto">): Promise<Metadata> {
  return pageMetadata((await params).locale, "/contacto", "location");
}

/**
 * Cada bloque aparece solo con datos reales de site_settings; si no hay, "Muy pronto…".
 * Se genera en cada visita (`connection()`): "hoy" y los días especiales de los próximos
 * 7 días dependen de la fecha. Los datos siguen en caché (tags `settings` y `hours`).
 */
export default async function ContactPage() {
  await connection();
  const [t, contentLang] = await Promise.all([getTranslations(), getContentLang()]);
  const [settings, exceptions] = await Promise.all([getSiteSettings(), getOpeningExceptions()]);
  const hours = settings?.opening_hours ?? null;
  const socials = getSocialLinks(settings);
  const hasAnyContact = Boolean(settings?.whatsapp || settings?.phone || settings?.email);

  return (
    <>
      {/* La fachada completa: el cartel se lee entero de 390 a 1440 px (con el cartel de
          cerca, en el celular quedaba cortado y en desktop el título lo pisaba). */}
      {/* `whole`: la foto entera, sin tanto zoom; el banner, del mismo tamaño (pedido de Mati). */}
      {/* Mobile: la fachada completa. Desktop: el cartel sobre los toldos (la fachada se
          cortaba demasiado en el banner apaisado; pedido de Mati). */}
      <PageBanner
        photo="fachada-frente"
        desktopPhoto="fachada-calle"
        title={t("common.brand.locality")}
      />

      <Section surface="cream" pad="none" untitled aria-label={t("location.label")}>
        <div className="container-site grid gap-10 pt-12 pb-20 md:grid-cols-12 md:gap-16 md:pt-16 md:pb-24">
          <div className="flex flex-col gap-10 md:col-span-5">
            <Block eager icon={<MapPin aria-hidden />} title={t("location.address")}>
              {settings?.address ? (
                <address lang={contentLang} className="not-italic">
                  {settings.address}
                </address>
              ) : (
                <Soon>{t("location.soonAddress")}</Soon>
              )}
              {settings?.google_maps_directions_url && (
                <LinkButton
                  href={settings.google_maps_directions_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  arrow
                  className="mt-5"
                >
                  {t("common.getDirections")}
                </LinkButton>
              )}
            </Block>

            {hours && (
              <Block eager id="horarios" icon={<Clock aria-hidden />} title={t("location.hours")}>
                <OpeningHoursBlock
                  hours={hours}
                  exceptions={exceptions}
                  renderedOn={barToday()}
                  fallback={null}
                />
              </Block>
            )}

            {hasAnyContact && (
              <Block icon={<MessageCircle aria-hidden />} title={t("location.contact")}>
                <ul className="flex flex-col gap-2">
                  {settings?.whatsapp && (
                    <li className="flex items-center gap-2">
                      <SocialIcon name="whatsapp" className="size-4 text-olive" />
                      <a
                        href={whatsappHref(settings.whatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {t("location.whatsapp")}
                      </a>
                    </li>
                  )}
                  {settings?.phone && (
                    <li className="flex items-center gap-2">
                      <Phone className="size-4 text-olive" aria-hidden />
                      <a
                        href={phoneHref(settings.phone)}
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {settings.phone}
                      </a>
                    </li>
                  )}
                  {settings?.email && (
                    <li className="flex items-center gap-2">
                      <Mail className="size-4 text-olive" aria-hidden />
                      <a
                        href={mailHref(settings.email)}
                        className="font-medium break-all underline-offset-4 hover:underline"
                      >
                        {settings.email}
                      </a>
                    </li>
                  )}
                </ul>
              </Block>
            )}

            {socials.length > 0 && (
              <Block icon={<ArrowUpRight aria-hidden />} title={t("location.social")}>
                <ul className="flex flex-wrap gap-x-6 gap-y-2">
                  {socials.map((social) => (
                    <li key={social.label}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 font-medium underline-offset-4 hover:underline"
                      >
                        <SocialIcon name={social.icon} className="size-[1.1rem] text-olive" />
                        {social.label}
                        <ArrowUpRight className="size-4" aria-hidden />
                      </a>
                    </li>
                  ))}
                </ul>
              </Block>
            )}
          </div>

          <Reveal variant="fade" className="md:col-span-7">
            {settings?.google_maps_embed_url ? (
              <MapEmbed
                src={settings.google_maps_embed_url}
                title={t("location.mapTitle", { name: SITE.name })}
                className="aspect-[4/3] md:aspect-auto md:h-full md:min-h-[28rem]"
              />
            ) : (
              <div className="flex aspect-[4/3] h-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-secondary/60 p-8 text-center md:min-h-[28rem]">
                <MapPin className="size-8 text-olive" aria-hidden />
                <p className="font-serif text-h3">{t("location.mapSoon")}</p>
                <p className="max-w-xs text-sm text-muted-foreground">
                  {t("location.mapSoonText")}
                </p>
              </div>
            )}
          </Reveal>
        </div>
      </Section>
    </>
  );
}

function Block({
  eager = false,
  id,
  icon,
  title,
  children,
}: {
  /** En la primera pantalla: visible sin esperar al JS (ver Reveal). */
  eager?: boolean;
  id?: string;
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <Reveal
      as="section"
      eager={eager}
      id={id}
      aria-label={title}
      className="scroll-mt-28 border-t border-border pt-6"
    >
      <h2 className="mb-4 flex items-center gap-3 font-sans text-sm font-semibold tracking-[0.14em] uppercase [&_svg]:size-5 [&_svg]:text-olive">
        {icon}
        {title}
      </h2>
      <div className="text-lead">{children}</div>
    </Reveal>
  );
}

function Soon({ children }: { children: ReactNode }) {
  return <p className="text-muted-foreground">{children}</p>;
}
