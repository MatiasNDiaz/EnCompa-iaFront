import type { CSSProperties, ReactNode } from "react";

import { Photo } from "@/components/shared/photo";
import type { PhotoId } from "@/content/photos";
import { cn } from "@/lib/utils";

const delay = (ms: number) => ({ "--hero-delay": `${ms}ms` }) as CSSProperties;

/**
 * Banner de página: foto a todo el ancho con el h1 abajo a la izquierda, sobre un degradé
 * de espresso (más denso abajo: contraste ≥ 4,5:1 para el texto chico). La foto es el LCP:
 * se pide con prioridad y la animación (zoom lento, CSS) solo cambia la escala.
 * `low`: más bajo (la carta, para llegar rápido a los productos).
 */
export function PageBanner({
  photo,
  eyebrow,
  title,
  intro,
  low = false,
  children,
}: {
  photo: PhotoId;
  /** Número y nombre de la sección del cliente: "06 · Galería". */
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  low?: boolean;
  children?: ReactNode;
}) {
  return (
    <header
      className={cn(
        "relative isolate flex items-end overflow-hidden bg-espresso text-cream",
        low
          ? "min-h-[40svh] md:min-h-[min(48svh,30rem)]"
          : "min-h-[55svh] md:min-h-[min(66svh,44rem)]",
      )}
    >
      <div aria-hidden className="banner-media absolute inset-0 -z-20">
        <Photo id={photo} fill priority decorative sizes="100vw" />
      </div>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(72_54_41/0.15)_0%,rgb(72_54_41/0.35)_45%,rgb(40_30_22/0.9)_100%)]"
      />
      <div className="container-site relative w-full pt-24 pb-10 md:pb-14">
        <div className="max-w-3xl">
          <p className="hero-rise eyebrow flex items-center gap-3 text-caramel" style={delay(80)}>
            <span aria-hidden className="h-px w-8 bg-caramel" />
            {eyebrow}
          </p>
          <h1
            className="hero-rise mt-4 font-serif text-[clamp(2.4rem,1.4rem+4vw,4.5rem)] leading-[1.05] text-balance"
            style={delay(180)}
          >
            {title}
          </h1>
          {intro && (
            <div
              className="hero-rise mt-4 max-w-2xl font-serif text-xl text-cream/90 italic md:text-2xl"
              style={delay(280)}
            >
              {intro}
            </div>
          )}
          {children && (
            <div className="hero-rise mt-6" style={delay(360)}>
              {children}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
