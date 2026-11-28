import { MapPin } from "lucide-react";
import { useTranslations } from "next-intl";

import { Pic } from "@/components/editorial/pic";
import { Section } from "@/components/editorial/section";
import { SectionTitle } from "@/components/editorial/section-title";
import { Reveal } from "@/components/motion/reveal";
import { LinkButton } from "@/components/shared/link-button";
import { SocialIcon } from "@/components/shared/social-icon";
import { SITE } from "@/config/site";
import { TodayHours } from "@/features/hours/components/today-hours";
import type { OpeningException } from "@/features/hours/schemas";
import { getSocialLinks } from "@/features/settings/format";
import type { SiteSettings } from "@/features/settings/queries";
import { useContentLang } from "@/i18n/content-lang";

/**
 * Ubicación: dirección, horario de hoy, "Cómo llegar" y redes, con la fachada de frente.
 * Todo sale de site_settings; sin datos, "Muy pronto".
 */
export function HomeLocation({
  settings,
  exceptions,
}: {
  settings: SiteSettings | null;
  exceptions: OpeningException[];
}) {
  const t = useTranslations("common");
  const contentLang = useContentLang();
  const directions = settings?.google_maps_directions_url;
  const socials = settings ? getSocialLinks(settings) : [];

  return (
    <Section surface="cream" pad="lg" aria-labelledby="ubicacion" className="overflow-x-clip">
      <SectionTitle id="ubicacion" className="container-site mb-12 md:mb-16">
        {t("brand.locality")}
      </SectionTitle>
      <div className="container-site grid items-center gap-10 md:grid-cols-12 md:gap-16">
        <Reveal variant="left" className="md:col-span-5">
          <p className="flex items-start gap-2 text-lead">
            <MapPin className="mt-1.5 size-5 shrink-0 text-olive" aria-hidden />
            {settings?.address ? (
              <span lang={contentLang}>{settings.address}</span>
            ) : (
              t("soon.address")
            )}
          </p>
          {settings?.opening_hours && (
            <p className="mt-3 pl-7 text-muted-foreground">
              <TodayHours hours={settings.opening_hours} exceptions={exceptions} />
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            {directions ? (
              <LinkButton href={directions} target="_blank" rel="noopener noreferrer" arrow>
                {t("getDirections")}
              </LinkButton>
            ) : (
              <LinkButton href="/contacto" variant="outline" arrow>
                {t("locationAndContact")}
              </LinkButton>
            )}
            {socials.length > 0 && (
              <ul className="flex gap-1" aria-label={t("a11y.socialNetworks")}>
                {socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t("a11y.socialLink", { network: social.label, name: SITE.name })}
                      title={social.label}
                      className="inline-flex size-11 items-center justify-center rounded-full text-olive transition-colors hover:bg-olive hover:text-cream"
                    >
                      <SocialIcon name={social.icon} className="size-[1.1rem]" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Reveal>

        <Reveal variant="right" className="md:col-span-7">
          <div className="relative aspect-[3/2] overflow-hidden rounded-[5px]">
            <Pic source="fachada-frente" sizes="(min-width: 768px) 55vw, 100vw" />
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
