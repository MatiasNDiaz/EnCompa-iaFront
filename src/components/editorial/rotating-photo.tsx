"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { Pic, type PicSource } from "./pic";

/**
 * Varias fotos en el mismo marco que se van intercambiando con un fundido (cada
 * `interval` ms). Solo corre mientras está en pantalla; con prefers-reduced-motion queda
 * la primera, quieta. Las fotos que no se ven son decorativas (alt="").
 */
export function RotatingPhoto({
  items,
  sizes,
  interval = 3000,
  active: controlled,
  className,
}: {
  items: PicSource[];
  sizes: string;
  interval?: number;
  /** Foto visible controlada desde afuera (sin timer propio): varias en sincronía. */
  active?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [own, setActive] = useState(0);
  const active = controlled === undefined ? own : controlled % items.length;

  useEffect(() => {
    const el = ref.current;
    if (!el || items.length < 2 || controlled !== undefined) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    const io = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting)
        timer = window.setInterval(() => setActive((i) => (i + 1) % items.length), interval);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [items.length, interval, controlled]);

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      {items.map((source, i) => (
        <div
          key={i}
          aria-hidden={i !== active}
          className={cn(
            "absolute inset-0 transition-opacity duration-1000 ease-soft",
            i === active ? "opacity-100" : "opacity-0",
          )}
        >
          <Pic source={source} sizes={sizes} decorative={i !== 0} />
        </div>
      ))}
    </div>
  );
}
