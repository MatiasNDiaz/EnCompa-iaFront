"use client";

import { BookOpen } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { useInstantTap } from "@/hooks/use-instant-tap";
import { cn } from "@/lib/utils";

/**
 * "Ver carta" siempre visible en mobile (CLAUDE.md §3.1): botón fijo inferior.
 * El layout reserva espacio abajo para que no tape contenido. En /carta no hace falta.
 * En el inicio el hero es solo la foto (sin botones), así que se ve desde el principio.
 * Si en algún momento un hero vuelve a tener su propio "Ver carta" (marcado con
 * data-hero-cta), la píldora espera a que salga de pantalla: nunca dos a la vez.
 */
export function MobileMenuCta() {
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("common");
  const onHome = pathname === "/";
  const [heroCtaVisible, setHeroCtaVisible] = useState(false);
  // Un solo toque aunque la página siga deslizándose (ver useInstantTap); con mouse o
  // teclado navega el Link de siempre.
  const tap = useInstantTap<HTMLAnchorElement>(() => router.push("/carta"));

  useEffect(() => {
    if (!onHome) return;
    const heroCta = document.querySelector("[data-hero-cta]");
    if (!heroCta) return;
    const io = new IntersectionObserver(([entry]) => setHeroCtaVisible(entry.isIntersecting));
    io.observe(heroCta);
    return () => io.disconnect();
  }, [onHome]);

  if (pathname.startsWith("/carta")) return null;
  const hidden = onHome && heroCtaVisible;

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
        {...tap}
        className={cn(
          "inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-7 text-sm font-semibold tracking-wide text-accent-foreground shadow-[0_10px_30px_-10px_rgb(72_54_41/0.55)] transition-transform active:scale-[0.97]",
          !hidden && "pointer-events-auto",
        )}
      >
        <BookOpen className="size-4" aria-hidden />
        {t("viewMenu")}
      </Link>
    </div>
  );
}
