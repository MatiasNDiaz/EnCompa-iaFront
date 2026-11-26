import type { CSSProperties, ReactNode } from "react";

import { Pic, type PicSource } from "@/components/editorial/pic";
import { SplitBleed } from "@/components/editorial/split-bleed";
import type { Surface } from "@/components/editorial/section";
import { cn } from "@/lib/utils";

const delay = (ms: number) => ({ "--hero-delay": `${ms}ms` }) as CSSProperties;

/**
 * Banner de página (Prompt 14 · opción A): el formato cambia según la página para que no
 * sean todos iguales. Sin números ni antetítulos: la foto, el título en Cormorant y, si
 * existe, una bajada oficial corta.
 * - `full`: foto a todo el ancho con un velo mínimo abajo (solo lo necesario para leer el
 *   título). Galería, Recorrido, Ubicación. 62 svh en desktop, 50 en mobile.
 * - `low`: igual, más bajo (40 svh). Carta y Novedades.
 * - `split`: foto a sangre + panel de color (SplitBleed). Nosotros y Formación.
 * La foto es el LCP: prioridad y solo un zoom lento (CSS).
 */
export function PageBanner({
  photo,
  title,
  intro,
  format = "full",
  surface = "espresso",
  photoSide = "right",
  children,
}: {
  photo: PicSource;
  title: string;
  intro?: ReactNode;
  format?: "full" | "low" | "split";
  /** Color del panel (solo `split`). */
  surface?: Exclude<Surface, "photo">;
  photoSide?: "left" | "right";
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
          className="hero-rise mt-4 max-w-2xl font-serif text-xl italic opacity-90 md:text-2xl"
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

  if (format === "split") {
    return (
      <SplitBleed source={photo} surface={surface} photoSide={photoSide} banner>
        {text}
      </SplitBleed>
    );
  }

  return (
    <header
      data-surface="photo"
      data-banner
      className={cn(
        "relative isolate flex items-end overflow-hidden bg-espresso text-cream",
        format === "low"
          ? "min-h-[40svh] md:min-h-[min(40svh,26rem)]"
          : "min-h-[50svh] md:min-h-[min(62svh,46rem)]",
      )}
    >
      <div aria-hidden className="banner-media absolute inset-0 -z-20">
        <Pic source={photo} priority decorative sizes="100vw" />
      </div>
      {/* Velo apenas necesario: solo el tercio de abajo, donde va el título. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_38%,rgb(40_30_22/0.42)_66%,rgb(40_30_22/0.8)_100%)]"
      />
      <div className="container-site relative w-full pt-24 pb-9 [text-shadow:0_1px_18px_rgb(40_30_22/0.55)] md:pb-12">
        <div className="max-w-3xl">{text}</div>
      </div>
    </header>
  );
}
