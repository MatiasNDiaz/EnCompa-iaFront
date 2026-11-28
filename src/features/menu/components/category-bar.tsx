"use client";

import { Link } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { usePathname } from "@/i18n/navigation";
import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import { MOMENT_PARAM } from "../moments";

/**
 * Barra de secciones de la carta, fija bajo el header: reemplaza a la marquesina
 * decorativa. Scroll horizontal; la sección abierta queda resaltada y a la vista.
 * Conserva el momento elegido (?momento=).
 */
export function CategoryBar({ items }: { items: { slug: string; name: string }[] }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const moment = params.get(MOMENT_PARAM);
  const activeRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);

  if (items.length === 0) return null;
  const query = moment ? `?${MOMENT_PARAM}=${moment}` : "";

  return (
    <nav
      aria-label="Secciones de la carta"
      className="surface-espresso sticky top-(--header-height) z-20 border-b border-cream/10"
    >
      <ul className="snap-row container-site flex gap-1.5 overflow-x-auto py-2">
        <li className="shrink-0">
          <Link
            href={`/carta${query}`}
            aria-current={pathname === "/carta" ? "page" : undefined}
            className={chip(pathname === "/carta")}
          >
            Toda la carta
          </Link>
        </li>
        {items.map((item) => {
          const active = pathname === `/carta/${item.slug}`;
          return (
            <li key={item.slug} className="shrink-0">
              <Link
                ref={active ? activeRef : undefined}
                href={`/carta/${item.slug}${query}`}
                aria-current={active ? "page" : undefined}
                className={chip(active)}
              >
                {item.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

const chip = (active: boolean) =>
  cn(
    "inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold tracking-wide whitespace-nowrap transition-colors duration-300",
    active ? "bg-cream text-espresso" : "text-cream/90 hover:bg-cream/10",
  );
