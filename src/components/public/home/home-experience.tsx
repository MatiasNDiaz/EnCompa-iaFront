import { Pic } from "@/components/editorial/pic";
import { Section } from "@/components/editorial/section";
import { SectionTitle } from "@/components/editorial/section-title";
import { Reveal } from "@/components/motion/reveal";
import { BrandIcon, type BrandIconName } from "@/components/shared/brand-icon";
import { staggerDelay } from "@/config/motion";
import type { SiteContentBlock } from "@/features/institutional/queries";

/** Un ícono del manual por momento de la visita: llegar, quedarse, volver. */
const ICONS: BrandIconName[] = ["taza", "plato", "copa"];

/**
 * "La experiencia" en el inicio (pedido de Mati, 28-11): entre la foto del claim y el
 * equipo, cuando no hay "Hoy en En Compañía" (así nunca quedan dos secciones blancas ni
 * dos de color seguidas). A la izquierda, el mozo con la bandeja de tragos; a la derecha,
 * el texto oficial de site_content (`experience`): Bienvenido · A gusto · Con ganas de
 * volver, con los íconos del manual. En mobile, la foto arriba.
 */
export function HomeExperience({ block }: { block?: SiteContentBlock }) {
  if (!block?.items?.length) return null;

  return (
    <Section
      surface="cream"
      pad="lg"
      aria-labelledby="experiencia-inicio"
      className="overflow-x-clip"
    >
      <div className="container-site grid items-center gap-12 md:grid-cols-12 md:gap-16">
        <Reveal variant="left" className="md:col-span-5">
          <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-[6px] shadow-[0_28px_56px_-32px_rgb(40_30_22/0.6)] md:max-w-none">
            <Pic
              source="bandeja-aperitivos"
              sizes="(min-width: 1344px) 520px, (min-width: 768px) 40vw, 90vw"
            />
          </div>
        </Reveal>

        <div className="md:col-span-7">
          <SectionTitle
            id="experiencia-inicio"
            intro={block.content}
            lang={block.lang}
            introLang={block.lang}
          >
            {block.title}
          </SectionTitle>
          <ol
            lang={block.lang}
            className="mx-auto mt-10 flex max-w-xl flex-col divide-y divide-caramel/40 border-y border-caramel/40"
          >
            {block.items.slice(0, 3).map((item, i) => (
              <Reveal
                as="li"
                key={item.title}
                delay={staggerDelay(i)}
                className="flex items-start gap-5 py-5"
              >
                <BrandIcon
                  name={ICONS[i] ?? "taza"}
                  className="mt-1 h-10 w-13 shrink-0 text-terracotta"
                />
                <div>
                  <h3 className="font-serif text-[clamp(1.5rem,1.25rem+0.8vw,2rem)] leading-tight italic">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-muted-foreground">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}
