"use client";

import { BookOpen } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * "Ver carta" siempre visible en mobile (CLAUDE.md §3.1): botón fijo inferior.
 * El layout reserva espacio abajo para que no tape contenido. En /carta no hace falta.
 * En el inicio aparece recién cuando el hero (que ya tiene su "Ver carta") sale de
 * pantalla: así nunca hay dos "Ver carta" a la vista a la vez.
 */
export function MobileMenuCta() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [heroVisible, setHeroVisible] = useState(true);

  useEffect(() => {
    if (!onHome) return;
    const hero = document.querySelector("[data-hero]");
    if (!hero) return;
    const io = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting), {
      // El hero "sale" cuando su botón ya no se ve (último tercio).
      rootMargin: "0px 0px -15% 0px",
      threshold: 0.12,
    });
    io.observe(hero);
    return () => io.disconnect();
  }, [onHome]);

  if (pathname.startsWith("/carta")) return null;
  const hidden = onHome && heroVisible;

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] transition-[opacity,transform] duration-300 ease-soft md:hidden",
        hidden && "translate-y-4 opacity-0",
      )}
      // Oculta: fuera del orden de tabulación y de los lectores de pantalla.
      inert={hidden}
    >
      <Link
        href="/carta"
        className={cn(
          "inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-7 text-sm font-semibold tracking-wide text-accent-foreground shadow-[0_10px_30px_-10px_rgb(72_54_41/0.55)] transition-transform active:scale-[0.97]",
          !hidden && "pointer-events-auto",
        )}
      >
        <BookOpen className="size-4" aria-hidden />
        Ver carta
      </Link>
    </div>
  );
}
