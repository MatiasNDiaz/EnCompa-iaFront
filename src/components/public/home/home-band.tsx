import { useTranslations } from "next-intl";

import { Pic } from "@/components/editorial/pic";
import { Section } from "@/components/editorial/section";
import { Reveal } from "@/components/motion/reveal";
import { LinkButton } from "@/components/shared/link-button";

/**
 * Banda de foto quieta (no fija) con una frase oficial ("Entrá. Recorré. Descubrí.") y el
 * acceso al recorrido. Es la sección de color que separa dos blancas cuando "Hoy en En
 * Compañía" no se muestra (ver rhythm() en el inicio): el patrón se cumple siempre.
 */
export function HomeBand() {
  const t = useTranslations("common");
  return (
    <Section
      surface="photo"
      pad="none"
      untitled
      aria-label={t("exploreSpace")}
      className="flex min-h-[46svh] items-center overflow-hidden md:min-h-[54svh]"
    >
      <div aria-hidden className="absolute inset-0 -z-20">
        <Pic source="patio-gente" decorative sizes="100vw" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[rgb(40_30_22/0.6)]" />
      <Reveal className="container-site py-20 text-center md:py-24">
        <p className="font-serif text-[clamp(2.2rem,1.4rem+3vw,4rem)] leading-tight text-balance italic">
          {t("brand.concept")}
        </p>
        <LinkButton href="/recorrido" variant="light" arrow className="mt-8">
          {t("exploreSpace")}
        </LinkButton>
      </Reveal>
    </Section>
  );
}
