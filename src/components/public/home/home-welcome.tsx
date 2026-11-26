import { SESSION_SPACE } from "@/assets/sesion";
import { PhotoDuo } from "@/components/editorial/photo-duo";
import { Section } from "@/components/editorial/section";
import { Reveal } from "@/components/motion/reveal";

/**
 * Bienvenida oficial ("Hay lugares a los que siempre dan ganas de volver…"): el texto a
 * la izquierda y dos fotos superpuestas a la derecha (un ambiente y la barra de café).
 * En mobile, las fotos arriba.
 */
export function HomeWelcome({ text }: { text?: string | null }) {
  if (!text) return null;
  const barraCafe = SESSION_SPACE.find((s) => s.id === "barra-cafe")!;

  return (
    <Section surface="cream" aria-label="Bienvenida a En Compañía" className="overflow-x-clip">
      <div className="container-site grid items-center gap-12 md:grid-cols-12 md:gap-16">
        <div className="md:order-2 md:col-span-5 md:col-start-8">
          <PhotoDuo main="copas-lampara" accent={{ image: barraCafe.image, alt: barraCafe.alt }} />
        </div>
        <Reveal variant="left" className="md:order-1 md:col-span-6">
          <p className="font-serif text-[clamp(1.6rem,1.2rem+1.6vw,2.5rem)] leading-[1.3] text-balance">
            {text}
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
