"use client";

import { useLocale, useTranslations } from "next-intl";
import { Fragment, useEffect, type MouseEvent } from "react";

import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { HTML_LANG, routing, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/** Cada idioma con su nombre en ese mismo idioma (no se traduce). */
const NAMES: Record<AppLocale, string> = { es: "Español", en: "English" };

/** Posición y ancla al cambiar de idioma, para retomarlas en la página nueva. */
const PENDING_SCROLL = "locale-switch-scroll";

/**
 * Selector "ES | EN" (Prompt 16, Etapa 4). Sin banderas: el idioma activo en negrita con
 * un subrayado fino caramelo; el otro es un link común.
 *
 * Al tocar el otro idioma, se queda en la misma página: misma ruta, mismos parámetros
 * (?momento=, ?filtro=), misma ancla (#la-barra) y misma posición. next-intl guarda la
 * elección en la cookie NEXT_LOCALE, así la próxima visita entra en ese idioma.
 * Sin JavaScript, el link lleva a la misma página en el otro idioma.
 *
 * `variant`: "nav" (header, mismo tamaño que los links del menú) o "menu" (menú mobile,
 * áreas táctiles de 44 × 44 px).
 */
export function LocaleSwitcher({
  variant = "nav",
  onSwitch,
  className,
}: {
  variant?: "nav" | "menu";
  /** Al cambiar (el menú mobile se cierra). */
  onSwitch?: () => void;
  className?: string;
}) {
  const t = useTranslations("common.a11y");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const switchTo = (event: MouseEvent<HTMLAnchorElement>, target: AppLocale) => {
    // Abrir en otra pestaña (Ctrl/⌘ + clic, clic del medio) sigue funcionando como link.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
      return;
    event.preventDefault();
    const { search, hash } = window.location;
    try {
      sessionStorage.setItem(PENDING_SCROLL, JSON.stringify({ y: window.scrollY, hash }));
    } catch {
      // Sin almacenamiento (modo privado estricto): cambia igual, arrancando arriba.
    }
    router.replace(`${pathname}${search}${hash}`, { locale: target, scroll: false });
    onSwitch?.();
  };

  // Ya en el otro idioma: vuelve al ancla (#la-barra) o a la misma altura de la página.
  // (Al cambiar el segmento de idioma, Next arranca la página nueva desde arriba.)
  useEffect(() => {
    let pending: { y: number; hash: string } | null = null;
    try {
      pending = JSON.parse(sessionStorage.getItem(PENDING_SCROLL) ?? "null");
    } catch {
      return;
    }
    if (!pending) return;
    const { y, hash } = pending;
    const id = hash ? decodeURIComponent(hash.slice(1)) : null;
    const done = () => {
      try {
        sessionStorage.removeItem(PENDING_SCROLL);
      } catch {}
    };
    // La página nueva puede terminar de armarse unos cuadros después: se espera a que
    // exista el ancla o a que la página sea lo bastante alta (a lo sumo ~1 s). La marca
    // se borra recién al restaurar (en desarrollo, React corre este efecto dos veces).
    let frame = 0;
    let raf = 0;
    const restore = () => {
      const anchor = id ? document.getElementById(id) : null;
      const tallEnough = document.documentElement.scrollHeight - window.innerHeight >= y;
      if (anchor) {
        anchor.scrollIntoView({ block: "start", behavior: "instant" });
        done();
      } else if (!id && (tallEnough || frame >= 60)) {
        window.scrollTo({ top: y, behavior: "instant" });
        done();
      } else if (frame++ < 60) raf = requestAnimationFrame(restore);
      else done();
    };
    raf = requestAnimationFrame(restore);
    return () => cancelAnimationFrame(raf);
  }, [locale]);

  const option = cn(
    "inline-flex min-h-11 items-center justify-center uppercase transition-colors duration-300",
    variant === "nav"
      ? "px-1.5 text-[0.8rem] tracking-[0.08em]"
      : "min-w-11 px-2 text-sm tracking-[0.1em]",
  );

  return (
    <div
      role="group"
      aria-label={t("changeLanguage")}
      className={cn("flex items-center", className)}
    >
      {routing.locales.map((l, i) => (
        <Fragment key={l}>
          {i > 0 && (
            <span aria-hidden className="text-muted-foreground/50">
              |
            </span>
          )}
          {l === locale ? (
            <span
              aria-current="true"
              lang={HTML_LANG[l]}
              className={cn(
                option,
                "font-bold text-foreground underline decoration-caramel decoration-[1.5px] underline-offset-[6px]",
              )}
            >
              <span aria-hidden>{l}</span>
              <span className="sr-only">{NAMES[l]}</span>
            </span>
          ) : (
            <Link
              href={pathname}
              locale={l}
              hrefLang={HTML_LANG[l]}
              lang={HTML_LANG[l]}
              onClick={(event) => switchTo(event, l)}
              className={cn(
                option,
                "rounded-full font-medium text-muted-foreground hover:text-foreground",
              )}
            >
              <span aria-hidden>{l}</span>
              <span className="sr-only">{NAMES[l]}</span>
            </Link>
          )}
        </Fragment>
      ))}
    </div>
  );
}
