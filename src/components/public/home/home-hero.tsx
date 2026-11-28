import Image from "next/image";
import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";

import { BrandLogo } from "@/components/shared/brand-logo";
import { LinkButton } from "@/components/shared/link-button";
import { Photo } from "@/components/shared/photo";
import type { SiteContentBlock } from "@/features/institutional/queries";
import { useContentLang } from "@/i18n/content-lang";
import { getMediaUrl } from "@/lib/storage/media";

const isVideo = (path: string) => /\.(mp4|webm)$/i.test(path);

/** Retraso de cada elemento del texto en la entrada del hero (ver .hero-rise en globals.css). */
const delay = (ms: number) => ({ "--hero-delay": `${ms}ms` }) as CSSProperties;

/**
 * Hero (pedido de Mati): la foto de la fachada a todo el ancho, oscurecida de forma pareja
 * (sin degradé), y encima, centrados, el logo, el claim y los botones "Ver carta" y
 * "Recorré el espacio".
 * - Entrada animada (CSS puro, globals.css): la foto se acomoda (escala) mientras se retira
 *   un velo espresso y el texto sube en cascada. Quieta con prefers-reduced-motion.
 * - Foto del CMS (site_settings.hero_media_path) si existe; si no, la fachada de día.
 */
export function HomeHero({
  heroPath,
  content,
}: {
  heroPath: string | null;
  content?: SiteContentBlock;
}) {
  const t = useTranslations("common");
  const contentLang = useContentLang();
  const heroUrl = getMediaUrl(heroPath);
  const claim = content?.title ?? t("brand.claim");
  // El claim del panel queda en español; el de respaldo (messages) sí está traducido.
  const claimLang = content?.title ? contentLang : undefined;

  return (
    <section
      aria-label={t("a11y.welcome")}
      data-hero
      data-surface="color"
      data-tone="photo"
      className="relative isolate flex min-h-[78svh] items-center justify-center overflow-hidden bg-espresso text-cream md:min-h-[min(88svh,52rem)]"
    >
      {/* La foto a todo el ancho, oscurecida de forma pareja (sin degradé). overflow-hidden:
          durante la entrada la foto está ampliada. */}
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <div className="hero-media absolute inset-0">
          <HeroMedia heroUrl={heroUrl} heroPath={heroPath} />
        </div>
        <div className="absolute inset-0 bg-[rgb(36_26_19/0.62)]" />
        {/* Velo de entrada: se retira al cargar. */}
        <div className="hero-veil pointer-events-none absolute inset-0 bg-espresso" />
      </div>

      <div className="container-site relative flex flex-col items-center py-16 text-center [text-shadow:0_2px_18px_rgb(30_20_14/0.6)]">
        {/* Logo 2026 crema. Solo desde md: en mobile el header ya lo muestra. */}
        <div className="hero-rise hidden md:block" style={delay(60)}>
          <BrandLogo
            variant="light"
            priority
            sizes="(min-width: 1024px) 20rem, 18rem"
            className="w-72 lg:w-80"
          />
        </div>
        <h1
          lang={claimLang}
          // Desde md, en un solo renglón (pedido de Mati); en el celular, en dos.
          className="hero-rise font-serif text-[clamp(1.85rem,1.3rem+2.4vw,2.6rem)] leading-tight text-balance italic md:mt-7 md:text-[clamp(2.4rem,0.6rem+3.4vw,4.4rem)] md:whitespace-nowrap"
          style={delay(180)}
        >
          {claim}
        </h1>

        {/* "Ver carta" (data-hero-cta: la píldora fija de mobile espera a que salga de
            pantalla) y el recorrido. */}
        <div
          className="hero-rise mt-10 flex flex-col items-center gap-4 sm:flex-row"
          style={delay(300)}
        >
          <LinkButton href="/recorrido" variant="light" arrow>
            {t("exploreSpace")}
          </LinkButton>
          <span data-hero-cta>
            <LinkButton href="/carta" variant="accent">
              {t("viewMenu")}
            </LinkButton>
          </span>
        </div>
      </div>
    </section>
  );
}

function HeroMedia({ heroUrl, heroPath }: { heroUrl: string | null; heroPath: string | null }) {
  if (heroUrl && heroPath && isVideo(heroPath)) {
    return (
      <video
        className="h-full w-full object-cover"
        src={heroUrl}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden
      />
    );
  }

  if (heroUrl) {
    // Decorativa (alt vacío): el h1 transmite el contenido.
    return <Image src={heroUrl} alt="" fill sizes="100vw" priority className="object-cover" />;
  }

  // La fachada real, de día, con los tamaños del catálogo (el optimizador de Vercel está
  // apagado). Desde md, encuadrada para que entren el segundo piso y la puerta.
  return (
    <Photo
      id="fachada-calle"
      fill
      priority
      decorative
      sizes="100vw"
      // Encuadre más abajo: entra un poco de la calle (pedido de Mati).
      className="!object-[50%_70%] md:!object-[50%_72%]"
    />
  );
}
