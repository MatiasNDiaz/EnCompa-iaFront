import { FORMATION_PHOTOS } from "@/assets/sesion";
import { Pic } from "@/components/editorial/pic";
import { Section } from "@/components/editorial/section";
import { Reveal } from "@/components/motion/reveal";
import { BrandIcon } from "@/components/shared/brand-icon";
import { LinkButton } from "@/components/shared/link-button";
import type { Training } from "@/features/trainings/queries";

/**
 * Equipo y formación: la foto grupal del equipo y, al lado, los dos cursos con su ícono.
 * Solo datos publicados; nada inventado.
 */
export function HomeTeam({ trainings }: { trainings: Training[] }) {
  if (trainings.length === 0) return null;

  return (
    <Section surface="espresso" aria-labelledby="equipo" className="overflow-x-clip">
      <div className="container-site grid items-center gap-10 md:grid-cols-12 md:gap-16">
        <Reveal variant="left" className="md:col-span-6">
          <div className="parallax-inner relative aspect-[4/3] overflow-hidden rounded-[5px]">
            <Pic
              source={{
                image: FORMATION_PHOTOS.completo.image,
                alt: FORMATION_PHOTOS.completo.alt,
              }}
              sizes="(min-width: 768px) 46vw, 100vw"
            />
          </div>
        </Reveal>

        <div className="md:col-span-5 md:col-start-8">
          <Reveal variant="right">
            <h2 id="equipo" className="text-h2">
              Detrás de cada experiencia, hay conocimiento
            </h2>
          </Reveal>
          <ul className="mt-8 flex flex-col divide-y divide-border border-y border-border">
            {trainings.map((training, index) => (
              <Reveal
                as="li"
                key={training.id}
                variant="right"
                delay={120 + index * 120}
                className="flex items-center gap-5 py-5"
              >
                <BrandIcon
                  name={training.slug === "cocteleria" ? "copa" : "taza"}
                  className="h-11 w-11 shrink-0 text-caramel"
                />
                <div>
                  <h3 className="font-serif text-[1.45rem] leading-tight">{training.title}</h3>
                  {(training.organization || training.certificate_name) && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {[training.organization, training.certificate_name]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                </div>
              </Reveal>
            ))}
          </ul>
          <Reveal delay={360}>
            <LinkButton href="/capacitaciones" variant="light" arrow className="mt-8">
              Formación y experiencia
            </LinkButton>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
