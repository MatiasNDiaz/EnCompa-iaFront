"use client";

import { MapPin } from "lucide-react";
import { useState } from "react";

import { Photo } from "@/components/shared/photo";
import { cn } from "@/lib/utils";

/**
 * Mapa de Google que se carga recién al tocarlo. El iframe de Maps baja más de 1 MB de
 * JavaScript y cookies de terceros: no tiene sentido pagarlo en cada visita a Ubicación
 * (el botón «Cómo llegar» ya lleva a Google Maps).
 */
export function MapEmbed({
  src,
  title,
  address,
  className,
}: {
  src: string;
  title: string;
  address?: string | null;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  if (open) {
    return (
      <iframe
        src={src}
        title={title}
        referrerPolicy="no-referrer-when-downgrade"
        className={cn("w-full rounded-2xl border border-border", className)}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className={cn(
        "group relative isolate flex w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-2xl bg-espresso p-8 text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive",
        className,
      )}
    >
      {/* Póster: la fachada de frente, con un velo para leer el botón. */}
      <Photo
        id="fachada-frente"
        fill
        decorative
        sizes="(min-width: 768px) 55vw, 100vw"
        className="transition-transform duration-700 ease-soft group-hover:scale-[1.03]"
      />
      <span aria-hidden className="absolute inset-0 bg-espresso/45" />
      <span className="relative flex size-16 items-center justify-center rounded-full bg-cream shadow-[0_12px_30px_-18px_rgb(40_30_22/0.8)] transition-transform duration-300 group-hover:-translate-y-0.5">
        <MapPin aria-hidden className="size-7 text-terracotta" />
      </span>
      <span className="relative flex flex-col gap-1.5 text-cream [text-shadow:0_1px_12px_rgb(40_30_22/0.7)]">
        <span className="font-serif text-h3">Ver mapa</span>
        {address && <span className="text-sm">{address}</span>}
        <span className="text-xs opacity-90">Se abre Google Maps acá mismo.</span>
      </span>
    </button>
  );
}
