"use client";

import { Menu, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { usePathname } from "@/i18n/navigation";
import { useEffect, useRef, useState } from "react";

import { useTranslations } from "next-intl";

import { ALL_NAV, withExtras, type NavExtras } from "@/config/site";
import { useInstantTap } from "@/hooks/use-instant-tap";
import { cn } from "@/lib/utils";

import { LocaleSwitcher } from "./locale-switcher";
import { isActivePath } from "./nav-link";

/**
 * Menú mobile con <dialog> nativo + showModal(): foco atrapado, Esc cierra y el
 * resto de la página queda inerte, sin librerías. Se cierra al navegar.
 */
export function MobileMenu({ extras }: { extras: NavExtras }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const t = useTranslations("common");

  const close = () => dialogRef.current?.close();
  const openMenu = () => {
    dialogRef.current?.showModal();
    setOpen(true);
  };
  // El botón está en la barra sticky: un solo toque aunque la página siga deslizándose.
  const tap = useInstantTap<HTMLButtonElement>(openMenu);

  // Al cambiar de página, cerrar el menú.
  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        aria-label={t("a11y.openMenu")}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={openMenu}
        {...tap}
        className="-mr-2 inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-foreground/5 xl:hidden"
      >
        <Menu className="size-6" aria-hidden />
      </button>

      <dialog
        id="mobile-menu"
        ref={dialogRef}
        aria-label={t("a11y.menu")}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          // Clic en el fondo (fuera del panel) cierra.
          if (event.target === dialogRef.current) close();
        }}
        className={cn(
          "fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-espresso/40 backdrop:backdrop-blur-[2px]",
          "open:flex open:justify-end",
        )}
      >
        <div className="flex h-full w-[min(22rem,88vw)] flex-col bg-background px-6 pt-5 pb-8 shadow-2xl motion-safe:animate-in motion-safe:duration-300 motion-safe:slide-in-from-right">
          {/* ES | EN arriba a la izquierda, a la altura de la X (áreas de 44 × 44 px). */}
          <div className="flex items-center justify-between">
            <LocaleSwitcher variant="menu" onSwitch={close} className="-ml-2" />
            <button
              type="button"
              onClick={close}
              aria-label={t("a11y.closeMenu")}
              className="-mr-2 inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-foreground/5"
            >
              <X className="size-6" aria-hidden />
            </button>
          </div>

          {/* "Ver carta" arriba de todo, grande: es lo que más se busca. */}
          <Link
            href="/carta"
            onClick={close}
            className="mt-4 inline-flex min-h-14 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold tracking-wide text-accent-foreground"
          >
            {t("viewMenu")}
          </Link>

          <nav aria-label={t("a11y.mainNav")} className="mt-4 flex flex-col">
            {withExtras(ALL_NAV, extras)
              .filter((item) => item.href !== "/carta")
              .map((item) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "border-b border-border py-4 font-serif text-[1.75rem] leading-tight transition-colors",
                      active ? "text-olive" : "text-foreground hover:text-olive",
                    )}
                  >
                    {t(`nav.${item.key}`)}
                  </Link>
                );
              })}
          </nav>
        </div>
      </dialog>
    </>
  );
}
