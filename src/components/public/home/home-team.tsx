import { useTranslations } from "next-intl";

import { FORMATION_PHOTOS } from "@/assets/sesion";
import { Pic } from "@/components/editorial/pic";
import { Section } from "@/components/editorial/section";
import { SectionTitle } from "@/components/editorial/section-title";
import { Reveal } from "@/components/motion/reveal";
import { BrandIcon } from "@/components/shared/brand-icon";
import { LinkButton } from "@/components/shared/link-button";
import type { Training } from "@/features/trainings/queries";
import { useContentLang } from "@/i18n/content-lang";
import { cn } from "@/lib/utils";

/**
 * Equipo y formación: la foto grupal grande y, montada encima, una tarjeta con el título y
 * los dos cursos (referencia de Mati: foto amplia + tarjeta superpuesta).
 * Tiene dos versiones según el ritmo de la página (Prompt 15): `espresso` (si "Hoy en En
 * Compañía" se muestra antes) con la tarjeta crema, o `cream` con la tarjeta espresso.
 * Solo datos publicados; nada inventado.
 */
export function HomeTeam({
  trainings,
  surface,
}: {
  trainings: Training[];
  surface: "cream" | "espresso";
}) {
  const t = useTranslations("home.team");
  const contentLang = useContentLang();
  if (trainings.length === 0) return null;
  const card = surface === "espresso" ? "surface-cream" : "surface-espresso";

  return (
    <Section
      surface={surface}
      pad="lg"
      aria-labelledby="equipo"
      className={cn("overflow-x-clip", surface === "espresso" && "pattern-cafe")}
    >
      <div className="container-site grid items-center md:grid-cols-12">
        <Reveal variant="left" className="md:col-span-8 md:col-start-1 md:row-start-1">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[5px] md:aspect-[3/2]">
            <Pic
              source={{
                image: FORMATION_PHOTOS.completo.image,
                alt: FORMATION_PHOTOS.completo.alt,
              }}
              sizes="(min-width: 1344px) 860px, (min-width: 768px) 64vw, 100vw"
            />
          </div>
        </Reveal>

        <Reveal
          variant="right"
          delay={160}
          className={cn(
            card,
            "relative z-10 mx-4 -mt-16 rounded-[5px] px-6 py-9 shadow-[0_30px_60px_-30px_rgb(30_22_16/0.65)] sm:mx-10 sm:px-10 md:col-span-6 md:col-start-7 md:row-start-1 md:mx-0 md:mt-0 md:px-8 md:py-14 lg:px-12",
          )}
        >
          <SectionTitle id="equipo" className="max-w-md">
            {t("title")}
          </SectionTitle>
          <ul className="mt-8 flex flex-col divide-y divide-current/15 border-y border-current/15">
            {trainings.map((training) => (
              <li key={training.id} className="flex items-center gap-5 py-5">
                <BrandIcon
                  name={training.slug === "cocteleria" ? "copa" : "taza"}
                  className="h-10 w-10 shrink-0 text-(--title-icon)"
                />
                <div lang={contentLang}>
                  {/* Las dos en mayúsculas (pedido de Mati), sin tocar el dato cargado. */}
                  <h3 className="font-serif text-[1.3rem] leading-tight tracking-[0.03em] uppercase">
                    {training.title}
                  </h3>
                  {(training.organization || training.certificate_name) && (
                    <p className="mt-1 text-sm opacity-85">
                      {[training.organization, training.certificate_name]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex justify-center">
            <LinkButton
              href="/capacitaciones"
              variant={surface === "espresso" ? "outline" : "light"}
              arrow
            >
              {t("cta")}
            </LinkButton>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
