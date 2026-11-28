"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { Photo } from "@/components/shared/photo";
import type { PhotoId } from "@/content/photos";
import { cn } from "@/lib/utils";

/**
 * Fondo fijo: la foto queda quieta y la página pasa por encima, como una ventana.
 * Técnica de capa fija recortada (no background-attachment: fixed, que no anda en iOS):
 * la sección recorta con clip-path y adentro la foto va en `position: fixed`.
 * - NO ponerla dentro de un <Reveal> ni de nada con transform/filter/will-change: el
 *   `fixed` dejaría de ser relativo a la pantalla.
 * - La foto se monta recién a ~1 pantalla de distancia (una imagen fija siempre está "en
 *   pantalla" y el loading=lazy no la frenaría) y se oculta cuando la sección queda lejos.
 * - Con prefers-reduced-motion la foto queda quieta dentro de la sección (globals.css).
 * La foto es decorativa: el texto real va en el HTML, sobre un velo con contraste ≥ 4,5:1.
 *
 * REGLA DE USO (Prompts 13 a 15; lo verifica tests/e2e/layout-rules.spec.ts):
 * - Como MÁXIMO UNO por página, en el medio. Cuenta como "color": siempre entre dos
 *   secciones crema (nunca pegado al banner, a otra sección de color ni al footer).
 * - Nunca en Ubicación (/contacto), la Galería ni Novedades. (La carta conserva el suyo
 *   entre las secciones, a pedido de Mati.)
 * Hoy está en: Inicio (claim), Nosotros (cita de la historia), Recorré el espacio (entre
 * Nuestros rincones y Los detalles) y Formación (entre Café y Coctelería).
 */
export function FixedBackdrop({
  photo,
  children,
  tone = "espresso",
  short = false,
  wholeOnMobile = false,
  className,
}: {
  photo: PhotoId;
  /**
   * En mobile, la foto entera (contain) en vez de recortada a lo alto de la pantalla, que
   * la agrandaba mucho; arriba y abajo, la misma foto desenfocada. Desde md, igual que siempre.
   */
  wholeOnMobile?: boolean;
  children?: ReactNode;
  tone?: "espresso" | "olive";
  /** Más angosto (la carta). */
  short?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setNear(entry.isIntersecting);
        if (entry.isIntersecting) setMounted(true);
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      data-fixed-backdrop
      data-surface="color"
      data-tone="photo"
      className={cn(
        "fixed-backdrop relative isolate flex items-center justify-center overflow-clip bg-espresso text-cream",
        short ? "min-h-[45svh] md:min-h-[50svh]" : "min-h-[55svh] md:min-h-[64svh]",
        className,
      )}
    >
      <div
        aria-hidden
        className="fixed-backdrop-layer -z-20"
        style={{ visibility: near ? "visible" : "hidden" }}
      >
        {mounted && wholeOnMobile && (
          <div className="absolute -inset-8 opacity-80 blur-2xl md:hidden">
            <Photo id={photo} fill decorative sizes="40vw" />
          </div>
        )}
        {mounted && (
          <Photo
            id={photo}
            fill
            decorative
            sizes="100vw"
            className={wholeOnMobile ? "fixed-backdrop-whole" : undefined}
          />
        )}
      </div>
      <div
        aria-hidden
        className={cn(
          "absolute inset-0 -z-10",
          tone === "olive" ? "bg-[rgb(52_68_50/0.66)]" : "bg-[rgb(40_30_22/0.62)]",
        )}
      />
      {children && (
        <div className="container-site relative py-20 text-center md:py-28">{children}</div>
      )}
    </section>
  );
}

/** Frase grande para un fondo fijo (Cormorant). */
export function BackdropQuote({ children, cite }: { children: ReactNode; cite?: ReactNode }) {
  return (
    <figure className="mx-auto max-w-4xl">
      <blockquote className="font-serif text-[clamp(1.9rem,1.2rem+2.6vw,3.4rem)] leading-tight text-balance italic">
        {children}
      </blockquote>
      {cite && <figcaption className="eyebrow mt-6 text-caramel">{cite}</figcaption>}
    </figure>
  );
}
