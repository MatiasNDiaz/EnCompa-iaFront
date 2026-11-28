import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

import { BrandLogo } from "@/components/shared/brand-logo";
import { linkButtonVariants } from "@/components/shared/link-button";
import { MAIN_NAV, withExtras, type NavExtras } from "@/config/site";
import { cn } from "@/lib/utils";

import { LocaleSwitcher } from "./locale-switcher";
import { MobileMenu } from "./mobile-menu";
import { NavLink } from "./nav-link";

/**
 * Barra minimalista. Mobile: logo centrado y menú (con el selector de idioma adentro).
 * Desde md: logo a la izquierda, navegación, ES | EN y "Nuestra carta" destacado.
 * `extras`: suma "Novedades" solo si hay alguna publicada.
 */
export function SiteHeader({ extras }: { extras: NavExtras }) {
  const t = useTranslations("common");
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/80">
      {/* Mobile: grilla de 3 columnas (cuenta · logo centrado · menú). Desde md: fila con el
          logo a la izquierda. */}
      <div className="container-site grid h-(--header-height) grid-cols-[1fr_auto_1fr] items-center gap-4 md:flex md:justify-between md:gap-6">
        <Link
          href="/"
          aria-label={t("a11y.homeLink")}
          className="col-start-2 row-start-1 shrink-0 justify-self-center"
        >
          <BrandLogo variant="dark" priority className="w-[7.5rem] sm:w-[8.5rem]" />
        </Link>

        {/* Completa recién desde xl: con "Novedades" no entra en 1024 px. */}
        <nav aria-label={t("a11y.mainNav")} className="hidden items-center gap-6 xl:flex 2xl:gap-9">
          {withExtras(MAIN_NAV, extras)
            .filter((item) => item.href !== "/carta")
            .map((item) => (
              <NavLink key={item.href} href={item.href} label={t(`nav.${item.key}`)} />
            ))}
        </nav>

        {/* contents en mobile: la cuenta y el menú pasan a ser columnas de la grilla. */}
        <div className="contents md:flex md:items-center md:gap-2">
          {/* ES | EN a la izquierda de "Nuestra carta" (en mobile va dentro del menú). */}
          <LocaleSwitcher className="hidden md:mr-3 md:flex" />
          <Link
            href="/carta"
            className={cn(
              linkButtonVariants({ variant: "accent" }),
              "hidden min-h-11 md:inline-flex",
            )}
          >
            {t("nav.menu")}
          </Link>
          {/* Sin acceso visible al panel (Prompt 15): /admin y el login siguen funcionando
              igual, se entra escribiendo la dirección. */}
          <div className="col-start-3 row-start-1 justify-self-end md:contents">
            <MobileMenu extras={extras} />
          </div>
        </div>
      </div>
    </header>
  );
}
