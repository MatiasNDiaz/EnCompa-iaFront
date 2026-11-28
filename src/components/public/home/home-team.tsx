import { useTranslations } from "next-intl";

import { FORMATION_PHOTOS } from "@/assets/sesion";
import { Pic } from "@/components/editorial/pic";
import { Section } from "@/components/editorial/section";
import { SectionTitle } from "@/components/editorial/section-title";
import { Reveal } from "@/components/motion/reveal";
import { BrandIcon } from "@/components/shared/brand-icon";
import { LinkButton } from "@/components/shared/link-button";
import type { Training } from "@/features/trainings/queries";
import { cn } from "@/lib/utils";

/**
 * Equipo y formación: una tarjeta con la foto grupal y, al lado, el título y los dos cursos
 * (la foto entera a la vista; ya no hay tarjeta montada encima, pedido de Mati).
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
  const tp = useTranslations("photos");
  if (trainings.length === 0) return null;
  const card = surface === "espresso" ? "surface-cream" : "surface-espresso";

  return (
    <Section
      surface={surface}
      pad="lg"
      aria-labelledby="equipo"
      className={cn("overflow-x-clip", surface === "espresso" && "pattern-cafe")}
    >
      <div className="container-site">
        {/* Una sola tarjeta: la foto y el texto lado a lado (arriba/abajo en mobile), sin
            nada encima de la foto (pedido de Mati: la tarjeta superpuesta la tapaba). */}
        <Reveal
          variant="up"
          className={cn(
            card,
            "grid overflow-hidden rounded-[6px] shadow-[0_30px_60px_-30px_rgb(30_22_16/0.65)] md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]",
          )}
        >
          <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[30rem]">
            <Pic
              source={{
                image: FORMATION_PHOTOS.completo.image,
                alt: tp("formation.completo"),
              }}
              sizes="(min-width: 1344px) 700px, (min-width: 768px) 54vw, 100vw"
            />
          </div>
          <div className="flex flex-col justify-center px-6 py-10 sm:px-10 md:px-10 md:py-14 lg:px-14">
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
                  <div lang={training.lang}>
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
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
