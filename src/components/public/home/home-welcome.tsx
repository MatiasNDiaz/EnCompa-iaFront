import { useTranslations } from "next-intl";

import { PhotoDuo } from "@/components/editorial/photo-duo";
import { Section } from "@/components/editorial/section";
import { Reveal } from "@/components/motion/reveal";
import { useContentLang } from "@/i18n/content-lang";

/**
 * Bienvenida oficial ("Hay lugares a los que siempre dan ganas de volver…"): el texto a
 * la izquierda y dos fotos superpuestas a la derecha (el café con medialunas, entera).
 * En mobile, las fotos arriba.
 */
export function HomeWelcome({ text }: { text?: string | null }) {
  const t = useTranslations("home");
  const contentLang = useContentLang();
  if (!text) return null;

  return (
    <Section
      surface="cream"
      pad="lg"
      untitled
      aria-label={t("welcomeLabel")}
      className="overflow-x-clip"
    >
      <div className="container-site grid items-center gap-12 md:grid-cols-12 md:gap-16">
        <div className="md:order-2 md:col-span-6 md:col-start-7">
          <PhotoDuo main="cafe-medialunas" landscape />
        </div>
        <Reveal variant="left" className="md:order-1 md:col-span-6">
          <p
            lang={contentLang}
            className="font-serif text-[clamp(1.6rem,1.2rem+1.6vw,2.5rem)] leading-[1.3] text-balance"
          >
            {text}
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
