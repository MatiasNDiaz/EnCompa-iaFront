import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import { Photo } from "@/components/shared/photo";
import { BrandLogo } from "@/components/shared/brand-logo";
import { LinkButton } from "@/components/shared/link-button";
import { SITE } from "@/config/site";
import type { SiteContentBlock } from "@/features/institutional/queries";
import { getMediaUrl } from "@/lib/storage/media";

const isVideo = (path: string) => /\.(mp4|webm)$/i.test(path);

/** Retraso de cada elemento del texto en la entrada del hero (ver .hero-rise en globals.css). */
const delay = (ms: number) => ({ "--hero-delay": `${ms}ms` }) as CSSProperties;

/**
 * Hero: una única imagen y texto, con entrada animada al cargar (CSS puro, globals.css):
 * la foto se acomoda (escala) mientras se retira un velo espresso, y el texto sube en
 * cascada. La foto es el LCP: se pinta desde el primer cuadro (solo cambia la escala).
 * Con prefers-reduced-motion aparece todo quieto.
 * - Mobile: la foto arriba (entera, sin texto encima) y el texto debajo, sobre espresso.
 * - Desktop: composición editorial dividida (texto en columna espresso, imagen a la
 *   derecha).
 * - Foto del CMS (site_settings.hero_media_path) si existe; si no, la fachada de día
 *   (desktop y mobile, con su tamaño cada uno vía <picture>).
 */
export function HomeHero({
  heroPath,
  content,
}: {
  heroPath: string | null;
  content?: SiteContentBlock;
}) {
  const heroUrl = getMediaUrl(heroPath);
  const claim = content?.title ?? SITE.claim;

  return (
    <section
      aria-label="Bienvenida"
      data-hero
      data-surface="color"
      data-tone="espresso"
      className="relative isolate flex flex-col overflow-hidden bg-espresso md:grid md:min-h-[min(88svh,52rem)] md:grid-cols-12 md:items-stretch"
    >
      {/* Mobile: la foto arriba, ENTERA (la fachada con su cartel no se pisa con el texto) y el
          texto debajo, sobre el espresso. Desktop: foto en la columna derecha.
          overflow-hidden: durante la entrada la foto está ampliada y no debe salirse. */}
      <div className="relative aspect-[5/4] w-full overflow-hidden md:z-0 md:col-span-10 md:col-start-3 md:row-start-1 md:aspect-auto">
        <div className="hero-media absolute inset-0">
          <HeroMedia heroUrl={heroUrl} heroPath={heroPath} />
        </div>
        {/* Velo de entrada: se retira al cargar. */}
        <div aria-hidden className="hero-veil pointer-events-none absolute inset-0 bg-espresso" />
        {/* Mobile: fundido de abajo hacia arriba (≈ 38 % del alto de la foto). */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(0deg,rgb(72_54_41)_0%,rgb(72_54_41/0.9)_16%,rgb(72_54_41/0.62)_38%,rgb(72_54_41/0.3)_64%,rgb(72_54_41/0.08)_86%,rgb(72_54_41/0)_100%)] md:hidden"
        />
      </div>

      {/* Desktop: fundido en CURVA (pedido de Mati: translúcido, en forma de parábola que
          decrece hacia la foto). Atado a la columna del texto, para que el logo, el claim y
          los botones queden siempre sobre marrón pleno:
          1. espresso pleno hasta el borde del texto (inicio de la columna + 23 rem);
          2. a continuación (16 rem), un cuarto de elipse con centro arriba a la derecha:
             adentro se ve la foto, afuera el marrón. El borde cae rápido junto al texto y se
             estira en una cola fina hacia la foto (más lejos abajo que arriba), con una
             banda ancha translúcida. Nunca pasa la mitad del hero (1440 y 1900 px).
             La máscara desvanece el borde derecho de la caja (abajo la elipse llega justo
             hasta ahí y sin ella quedaba un corte vertical). */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-[26rem] bg-espresso md:block lg:w-[calc(max(3rem,(100vw-84rem)/2+3rem)+23rem)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-[calc(26rem-1px)] hidden w-[calc(16rem+1px)] bg-[radial-gradient(ellipse_100%_100%_at_100%_0%,rgb(72_54_41/0)_0%,rgb(72_54_41/0)_38%,rgb(72_54_41/0.12)_52%,rgb(72_54_41/0.3)_65%,rgb(72_54_41/0.52)_77%,rgb(72_54_41/0.75)_88%,rgb(72_54_41/0.92)_95%,rgb(72_54_41)_100%)] [mask-image:linear-gradient(90deg,black_50%,transparent_100%)] md:block lg:left-[calc(max(3rem,(100vw-84rem)/2+3rem)+23rem-1px)]"
      />

      <div className="relative w-full px-5 pt-6 pb-16 text-cream sm:px-8 md:col-span-5 md:col-start-1 md:row-start-1 md:flex md:items-center md:py-20 md:pr-6 md:pl-12 lg:pl-[max(3rem,calc((100vw-84rem)/2+3rem))]">
        {/* Desde md, angosto (≤ 22 rem): el texto queda siempre sobre el marrón pleno. */}
        <div className="max-w-xl md:max-w-[20rem] lg:max-w-[22rem]">
          {/* Logo 2026 crema (incluye la bajada). Solo desde md: en mobile el cartel iluminado
              de la fachada ya es el logo (y el encabezado lo muestra centrado). */}
          <div className="hero-rise hidden md:block" style={delay(60)}>
            <BrandLogo
              variant="light"
              priority
              sizes="(min-width: 1024px) 18rem, (min-width: 768px) 16rem, min(72vw, 20rem)"
              className="w-[min(72vw,20rem)] md:w-64 lg:w-72"
            />
          </div>
          {/* Sin la bajada "Café · Tapeo · Cocktails": ya está dentro del logo. */}
          <h1
            className="hero-rise font-serif text-display italic md:mt-8 md:text-[clamp(2.75rem,1rem+3.4vw,4.75rem)]"
            style={delay(180)}
          >
            {claim}
          </h1>

          {/* Mobile: un solo botón principal ("Ver carta") y el recorrido como link de
              texto. La píldora fija "Ver carta" aparece recién cuando el hero sale de
              pantalla (MobileMenuCta). Desde md, los dos botones. */}
          <div
            className="hero-rise mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center md:flex-col md:items-start lg:flex-row lg:items-center"
            style={delay(300)}
          >
            <LinkButton href="/carta" variant="accent" className="md:order-2">
              Ver carta
            </LinkButton>
            <LinkButton
              href="/recorrido"
              variant="light"
              arrow
              className="hidden md:order-1 md:inline-flex"
            >
              Recorré el espacio
            </LinkButton>
            <Link
              href="/recorrido"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold tracking-wide text-cream underline decoration-caramel/70 underline-offset-[6px] md:hidden"
            >
              Recorré el espacio
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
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
    // Decorativa (alt vacío): el texto del hero transmite el contenido.
    return (
      <Image
        src={heroUrl}
        alt=""
        fill
        sizes="(min-width: 768px) 58vw, 100vw"
        priority
        className="object-cover"
      />
    );
  }

  // La fachada real, de día, con los tamaños del catálogo (el optimizador de Vercel está
  // apagado): el celular baja la de 828 px. Si se carga una foto desde
  // site_settings.hero_media_path, se reemplaza sola.
  return (
    <Photo id="fachada-calle" fill priority decorative sizes="(min-width: 768px) 58vw, 100vw" />
  );
}
