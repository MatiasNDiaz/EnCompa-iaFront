import type { CSSProperties, ReactNode } from "react";

import { Pic, type PicSource } from "@/components/editorial/pic";
import { cn } from "@/lib/utils";

const delay = (ms: number) => ({ "--hero-delay": `${ms}ms` }) as CSSProperties;

/**
 * Banner de página: foto a todo el ancho con el título encima, centrado, sobre un velo
 * oscuro suave y parejo (pedido de Mati: que las letras se lean bien en cualquier foto). Sin números ni
 * antetítulos: la foto, el título en Cormorant y, si existe, una bajada oficial corta.
 * - `full`: 62 svh en desktop, 50 en mobile.
 * - `low`: igual, más bajo (40 svh). Carta y Novedades.
 * (El formato dividido —panel de color + foto— se sacó a pedido de Mati: no va.)
 * La foto es el LCP: prioridad y solo un zoom lento (CSS).
 *
 * `whole` (desde md): la foto entera, sin el recorte del banner ancho, a todo el alto y
 * centrada; a los costados, la misma foto desenfocada y fundida. Ubicación: la fachada
 * completa sin tanto zoom (pedido de Mati), con el banner del mismo tamaño que los demás.
 * Recibe la proporción de la foto (p. ej. "3/2"). En mobile, igual que el resto.
 *
 * `desktopPhoto` (desde md): otra foto para pantallas anchas, cuando la de mobile se corta
 * demasiado en el formato apaisado (Ubicación: la fachada en mobile, el cartel en desktop).
 */
export function PageBanner({
  photo,
  title,
  intro,
  format = "full",
  whole,
  desktopPhoto,
  children,
}: {
  photo: PicSource;
  /** Otra foto desde md (ver arriba). */
  desktopPhoto?: PicSource;
  title: string;
  intro?: ReactNode;
  format?: "full" | "low";
  /** Proporción de la foto para mostrarla entera desde md (ver arriba). */
  whole?: `${number}/${number}`;
  children?: ReactNode;
}) {
  const text = (
    <>
      <h1
        className="hero-rise font-serif text-[clamp(2.4rem,1.4rem+4vw,4.5rem)] leading-[1.05] text-balance"
        style={delay(120)}
      >
        {title}
      </h1>
      {intro && (
        <div
          className="hero-rise mx-auto mt-4 max-w-2xl font-serif text-xl italic opacity-90 md:text-2xl"
          style={delay(240)}
        >
          {intro}
        </div>
      )}
      {children && (
        <div className="hero-rise mt-6" style={delay(340)}>
          {children}
        </div>
      )}
    </>
  );

  return (
    <header
      data-surface="color"
      data-tone="photo"
      data-banner
      className={cn(
        "relative isolate flex items-center justify-center overflow-hidden bg-espresso text-center text-cream",
        format === "low"
          ? "min-h-[40svh] md:min-h-[min(40svh,26rem)]"
          : "min-h-[50svh] md:min-h-[min(62svh,46rem)]",
      )}
    >
      <div aria-hidden className="banner-media absolute inset-0 -z-20">
        {desktopPhoto ? (
          <>
            <div className="absolute inset-0 md:hidden">
              <Pic source={photo} priority decorative sizes="100vw" />
            </div>
            <div className="absolute inset-0 hidden md:block">
              <Pic source={desktopPhoto} decorative sizes="100vw" />
            </div>
          </>
        ) : whole ? (
          <>
            {/* Costados: la misma foto, desenfocada (solo desde md). */}
            <div className="absolute inset-0 hidden scale-110 opacity-90 blur-2xl md:block">
              <Pic source={photo} decorative sizes="30vw" />
            </div>
            {/* La foto entera, a todo el alto, con los bordes fundidos. */}
            <div
              style={{ "--whole": whole } as CSSProperties}
              className="absolute inset-0 md:relative md:mx-auto md:[aspect-ratio:var(--whole)] md:h-full md:max-w-full md:[mask-image:linear-gradient(90deg,transparent,black_9%,black_91%,transparent)]"
            >
              <Pic source={photo} priority decorative sizes="(min-width: 768px) 70vw, 100vw" />
            </div>
          </>
        ) : (
          <Pic source={photo} priority decorative sizes="100vw" />
        )}
      </div>
      {/* Velo oscuro parejo y suave sobre toda la foto: el título, centrado, se lee bien
          sobre cualquier imagen (pedido de Mati). */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[rgb(36_26_19/0.42)]" />
      <div className="container-site relative w-full py-16 [text-shadow:0_2px_18px_rgb(30_20_14/0.6)] md:py-20">
        <div className="mx-auto max-w-3xl">{text}</div>
      </div>
    </header>
  );
}
