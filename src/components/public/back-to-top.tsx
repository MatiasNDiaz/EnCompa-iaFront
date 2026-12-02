"use client";

import { MoveUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { useInstantTap } from "@/hooks/use-instant-tap";
import { cn } from "@/lib/utils";

/** A partir de cuántos píxeles de scroll aparece el botón. */
const SHOW_AFTER = 600;

/**
 * Botón "Volver arriba": un círculo con una flecha, fijo abajo a la derecha. Aparece
 * después de bajar un poco y lleva al principio de la página (deslizando, o de golpe con
 * prefers-reduced-motion). En mobile queda a la altura del botón "Ver carta", sin taparlo.
 * Mientras está oculto no se puede enfocar ni tocar.
 */
export function BackToTop() {
  const t = useTranslations("common");
  const [visible, setVisible] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  // Un marcador invisible ocupa los primeros SHOW_AFTER px de la página: cuando sale de la
  // pantalla, el botón aparece. Antes se leía window.scrollY en cada cuadro del scroll, y
  // esa lectura obliga al navegador a recalcular estilos ahí mismo (~4 ms por cuadro en
  // un celular medio, Prompt 21). El observer no hace nada mientras no cruza el límite.
  useEffect(() => {
    const marker = sentinel.current;
    if (!marker) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting));
    observer.observe(marker);
    return () => observer.disconnect();
  }, []);

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
  };
  // Un solo toque aunque la página siga deslizándose (ver useInstantTap).
  const tap = useInstantTap<HTMLButtonElement>(toTop);

  return (
    <>
      <div
        ref={sentinel}
        aria-hidden
        className="pointer-events-none invisible absolute top-0 left-0 w-px"
        style={{ height: SHOW_AFTER }}
      />
      <button
        type="button"
        onClick={toTop}
        {...tap}
        aria-label={t("a11y.backToTop")}
        title={t("a11y.backToTop")}
        aria-hidden={!visible || undefined}
        tabIndex={visible ? 0 : -1}
        className={cn(
          // Bordó vermut con borde caramelo y sombra cálida (Prompt 15).
          "group fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 inline-flex size-13 items-center justify-center rounded-full border border-caramel bg-vermouth text-cream shadow-[0_10px_24px_-10px_rgb(72_30_30/0.55),0_2px_6px_rgb(72_54_41/0.18)]",
          "transition-[opacity,transform,background-color,box-shadow] duration-[220ms] ease-soft",
          // Hover y foco: sube 3 px y la sombra crece.
          // Hover y foco: sigue en bordó, un tono más profundo (pedido de Mati).
          "hover:-translate-y-[3px] hover:bg-[color-mix(in_oklab,var(--color-vermouth),black_22%)] hover:shadow-[0_18px_34px_-12px_rgb(48_36_27/0.65),0_4px_10px_rgb(72_54_41/0.2)]",
          "focus-visible:-translate-y-[3px] focus-visible:bg-[color-mix(in_oklab,var(--color-vermouth),black_22%)] focus-visible:shadow-[0_18px_34px_-12px_rgb(48_36_27/0.65),0_4px_10px_rgb(72_54_41/0.2)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-vermouth",
          "active:translate-y-0 active:scale-95",
          "motion-reduce:transition-[opacity,background-color] motion-reduce:hover:translate-y-0 motion-reduce:focus-visible:translate-y-0",
          "md:right-8 md:bottom-8",
          visible ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0",
        )}
      >
        {/* Flecha larga de trazo fino, en el estilo de línea de la marca (Cormorant y Montserrat
          no traen el carácter de flecha). translate-y: la punta pesa más que el trazo; así se
          ve centrada a la vista. Con hover, un pequeño salto hacia arriba. */}
        <MoveUp
          aria-hidden
          strokeWidth={1.6}
          className="size-6 translate-y-[0.5px] transition-transform duration-[220ms] ease-soft group-hover:-translate-y-[3px] group-focus-visible:-translate-y-[3px] motion-reduce:transition-none motion-reduce:group-hover:translate-y-[0.5px] motion-reduce:group-focus-visible:translate-y-[0.5px]"
        />
      </button>
    </>
  );
}
