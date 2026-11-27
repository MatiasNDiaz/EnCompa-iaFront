"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * Chips fijos bajo el header que llevan a cada parte de la página y marcan en cuál
 * estás (aria-current="location"). Con scroll horizontal en mobile.
 */
export function AnchorChips({
  items,
  label,
}: {
  items: { id: string; label: string }[];
  label: string;
}) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    for (const { id } of items) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [items]);

  return (
    <nav
      aria-label={label}
      className="sticky top-(--header-height) z-20 border-b border-border/60 bg-background/92 backdrop-blur-md"
    >
      <ul className="snap-row container-site flex gap-2 overflow-x-auto py-2.5">
        {items.map((item) => (
          <li key={item.id} className="shrink-0">
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? "location" : undefined}
              className={cn(
                "inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-semibold tracking-wide transition-colors duration-300",
                active === item.id
                  ? "border-olive bg-olive text-cream"
                  : "border-border text-foreground hover:border-olive/60",
              )}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
