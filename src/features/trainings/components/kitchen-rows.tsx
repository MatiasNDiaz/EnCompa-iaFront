"use client";

import { useEffect, useRef, useState } from "react";

import type { PicSource } from "@/components/editorial/pic";
import { RotatingPhoto } from "@/components/editorial/rotating-photo";
import { Reveal } from "@/components/motion/reveal";
import { BrandIcon } from "@/components/shared/brand-icon";
import { cn } from "@/lib/utils";

/** Cada cuánto cambia una foto (la de arriba, después la de abajo, y así). */
const STEP_MS = 2500;

type KitchenRow = {
  photos: PicSource[];
  icon: "taza" | "plato";
  title: string;
  /** Frase oficial ("Nuestra esencia"). */
  quote: string;
  text: string;
};

/**
 * "Cocina" en Formación: filas en zigzag, cada una una tarjeta blanca con la foto y, al
 * lado, título, frase y texto (nada encima de la foto). Las fotos cambian de a una, en
 * cadena (pedido de Mati): arriba → abajo → arriba… cada 2,5 s, solo mientras la sección
 * está en pantalla. Con prefers-reduced-motion quedan quietas.
 */
export function KitchenRows({ rows, className }: { rows: KitchenRow[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    const io = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) timer = window.setInterval(() => setStep((s) => s + 1), STEP_MS);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  return (
    <div ref={ref} className={cn("flex flex-col gap-10 md:gap-14", className)}>
      {rows.map((row, i) => {
        // Paso 1 cambia la fila 0, paso 2 la fila 1, paso 3 la 0… (con N filas, en cadena).
        const changes = Math.floor((step + rows.length - 1 - i) / rows.length);
        const reversed = i % 2 === 1;
        return (
          <Reveal
            key={row.title}
            variant={reversed ? "right" : "left"}
            className="grid overflow-hidden rounded-[6px] bg-white shadow-[0_26px_50px_-28px_rgb(30_22_16/0.45)] md:grid-cols-12"
          >
            <RotatingPhoto
              items={row.photos}
              active={changes}
              sizes="(min-width: 1200px) 640px, (min-width: 768px) 55vw, 100vw"
              className={cn(
                "aspect-[4/3] md:col-span-7 md:row-start-1 md:aspect-auto md:min-h-[26rem]",
                reversed ? "md:col-start-6" : "md:col-start-1",
              )}
            />
            <div
              className={cn(
                "flex flex-col items-start justify-center gap-4 px-7 py-9 md:col-span-5 md:row-start-1 md:px-10 md:py-12 lg:px-12",
                reversed ? "md:col-start-1" : "md:col-start-8",
              )}
            >
              <div className="flex items-center gap-4">
                <BrandIcon name={row.icon} className="h-9 w-12 shrink-0 text-terracotta" />
                <h3 className="font-serif text-[clamp(1.5rem,1.2rem+0.9vw,2rem)] leading-tight italic">
                  {row.title}
                </h3>
              </div>
              <span aria-hidden className="h-px w-12 bg-caramel" />
              <p className="font-serif text-[clamp(1.25rem,1.1rem+0.5vw,1.55rem)] leading-snug text-balance">
                {row.quote}
              </p>
              <p className="text-muted-foreground">{row.text}</p>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
