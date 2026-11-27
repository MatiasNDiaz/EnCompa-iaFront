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
      {/* La foto. Desktop: llega hasta el borde derecho y arranca 3 rem antes de donde empieza
          la curva del marrón (24 % del área de contenido): su borde izquierdo queda siempre
          bajo el marrón pleno (sin bordes rectos) y en pantallas anchas se recorta lo mínimo
          (entran el segundo piso y la casa azul). Alineada arriba.
          overflow-hidden: durante la entrada la foto está ampliada y no debe salirse. */}
      <div className="relative aspect-[5/4] w-full overflow-hidden md:absolute md:inset-y-0 md:right-0 md:left-[calc(max(0px,(100vw-84rem)/2)+min(84rem,100vw)*0.24-3rem)] md:z-0 md:aspect-auto md:w-auto">
        <div className="hero-media absolute inset-0">
          <HeroMedia heroUrl={heroUrl} heroPath={heroPath} />
        </div>
        {/* Velo de entrada: se retira al cargar. */}
        <div aria-hidden className="hero-veil pointer-events-none absolute inset-0 bg-espresso" />
        {/* Mobile: el marrón sube en curva desde abajo a la izquierda y se une con el bloque
            del texto (public/images/brand/hero-mascara-mobile.svg). */}
        <div
          aria-hidden
          className="hero-curve hero-curve-mobile absolute inset-0 bg-espresso md:hidden"
        />
      </div>

      {/* Desktop: el marrón con silueta CURVA (referencia de Mati en Paint): un triángulo
          rectángulo con la hipotenusa curva. Arriba llega al 24 % del ancho, a media altura
          a ~32 % y abajo al 50 %; el borde es corto y suave y sigue la curva. Máscara SVG con
          una Bézier (public/images/brand/hero-mascara.svg), medida sobre el área de
          contenido (ver .hero-curve-desktop en globals.css). La foto queda limpia a la
          derecha. */}
      <div
        aria-hidden
        className="hero-curve hero-curve-desktop pointer-events-none absolute inset-0 hidden md:block"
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
    // Desde md, alineada arriba: entra el segundo piso entero (se recorta la calle).
    <Photo
      id="fachada-calle"
      fill
      priority
      decorative
      sizes="(min-width: 768px) 80vw, 100vw"
      // Encuadre corrido a la izquierda: entra más la casa azul (y el segundo piso, arriba).
      className="md:!object-[18%_0%]"
    />
  );
}
