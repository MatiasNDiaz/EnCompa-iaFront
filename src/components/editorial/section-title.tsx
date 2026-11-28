import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { BrandIcon, type BrandIconName } from "@/components/shared/brand-icon";
import { cn } from "@/lib/utils";

/**
 * Título de sección (Prompt 15, regla 1.2), igual en todo el sitio:
 *
 *     [ícono]   Título de la sección   [ícono]
 *                ─────────────────
 *
 * - Centrado, con dos íconos lineales del manual: tazas (café, mañana), copas
 *   (coctelería, tarde/noche, barra) o platos (el resto).
 * - Los íconos van en caramelo sobre crema y espresso; en crema translúcido sobre oliva y
 *   terracota (globals.css → --title-icon).
 * - La línea fina toma el color del texto: espresso sobre blanco, crema sobre color.
 * - La bajada (si hay) también centrada. Los textos largos de abajo pueden ir a la
 *   izquierda en su columna; el título, siempre centrado.
 */
export function SectionTitle({
  id,
  icon = "plato",
  children,
  intro,
  as: Heading = "h2",
  large = false,
  size,
  lang,
  introLang,
  className,
}: {
  id?: string;
  icon?: Exclude<BrandIconName, "monograma-ec">;
  children: ReactNode;
  intro?: ReactNode;
  as?: "h2" | "h3";
  /** Más grande y con la bajada sin atenuar (sobre una foto de fondo). */
  large?: boolean;
  /** Tamaño visual si no coincide con la etiqueta (p. ej. un h3 con tamaño de h2). */
  size?: "h2" | "h3";
  /** Idioma del título / de la bajada cuando vienen de la base (ver i18n/content-lang). */
  lang?: string;
  introLang?: string;
  className?: string;
}) {
  return (
    <Reveal className={cn("mx-auto max-w-3xl text-center", className)}>
      <div data-section-title className="flex items-center justify-center gap-3 sm:gap-5">
        <TitleIcon name={icon} />
        <Heading
          id={id}
          lang={lang}
          className={cn(
            "min-w-0 text-balance",
            large
              ? "font-serif text-[clamp(2.6rem,1.5rem+3.4vw,4.6rem)] leading-[1.05]"
              : (size ?? Heading) === "h2"
                ? "text-h2"
                : "font-serif text-h3",
          )}
          style={{ maxWidth: twoLineWidth(children) }}
        >
          {children}
        </Heading>
        <TitleIcon name={icon} />
      </div>
      <span aria-hidden className="mx-auto mt-5 block h-px w-16 bg-current opacity-55 md:w-24" />
      {intro && (
        <div
          lang={introLang}
          className={cn(
            "mx-auto mt-5 max-w-2xl text-lead text-balance",
            large ? "opacity-100" : "opacity-85",
          )}
        >
          {intro}
        </div>
      )}
    </Reveal>
  );
}

/**
 * Un título largo se parte en dos líneas parejas, pero su caja seguiría ocupando todo el
 * ancho y los íconos quedarían lejos del texto. Se limita la caja a ~la mitad del texto
 * (en `ch`), así los íconos quedan pegados a las líneas.
 */
function twoLineWidth(children: ReactNode) {
  if (typeof children !== "string" || children.length <= 24) return undefined;
  // El "ch" de Cormorant es más ancho que una minúscula promedio (~0,45 ch por carácter);
  // las mayúsculas son bastante más anchas (~0,66).
  const perChar = children === children.toLocaleUpperCase("es") ? 0.66 : 0.45;
  return `${Math.ceil(children.length * perChar) + 1}ch`;
}

function TitleIcon({ name }: { name: BrandIconName }) {
  return <BrandIcon name={name} className="h-6 w-7 shrink-0 text-(--title-icon) sm:h-8 sm:w-10" />;
}
