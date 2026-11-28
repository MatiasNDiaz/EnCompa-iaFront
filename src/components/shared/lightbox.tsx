"use client";

import { useTranslations } from "next-intl";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";

import { swallowNextClick } from "@/hooks/use-instant-tap";

/** Una foto (o un video) del visor. */
export type LightboxSlide = {
  id: string;
  /** La foto, o el póster si es un video. */
  src: string;
  srcSet?: string;
  alt: string;
  caption?: string | null;
  /** URL del video: el visor lo reproduce (con `src` de póster). */
  video?: string;
};

/** Cuánto hay que deslizar (px) para pasar de foto, y cuánto se considera "arrastre". */
const SWIPE = 50;
const DRAG = 10;

/**
 * El visor de fotos a pantalla completa de toda la web (galería, recorrido, formación,
 * nosotros): uno solo, para que todas se comporten igual.
 * - Se abre con `index` (número) y se cierra con `onIndexChange(null)`.
 * - Cierra con la X, con Escape y tocando o haciendo click fuera de la foto.
 * - Con más de una foto: deslizar con el dedo (mobile), flechas en pantalla (desde sm) y
 *   flechas del teclado. Contador "2 / 8" anunciado a lectores de pantalla.
 * - <dialog> nativo: foco atrapado adentro, Esc, y el foco vuelve a la miniatura.
 * - Mientras está abierto la página de atrás no se desplaza, y se precargan la anterior y
 *   la siguiente.
 */
export function Lightbox({
  slides,
  index,
  onIndexChange,
  label,
}: {
  slides: LightboxSlide[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
  /** Nombre del visor para lectores de pantalla si no hay foto abierta. */
  label: string;
}) {
  const t = useTranslations("common");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  /** El último gesto fue un arrastre: el click que lo sigue no cierra. */
  const dragged = useRef(false);

  const isOpen = index !== null;
  const many = slides.length > 1;
  const current = index === null ? null : slides[index];

  // Abrir / cerrar el <dialog> según `index`.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      closeRef.current?.focus();
    }
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  // La página de atrás quieta (rueda, dedo) mientras se ve la foto, sin saltos de ancho.
  useEffect(() => {
    if (!isOpen) return;
    const html = document.documentElement;
    const before = {
      overflow: html.style.overflow,
      gutter: html.style.scrollbarGutter,
      background: html.style.backgroundColor,
    };
    html.style.scrollbarGutter = "stable";
    html.style.overflow = "hidden";
    // El hueco de la barra de scroll que queda reservado, del mismo oscuro que el visor.
    html.style.backgroundColor = "var(--color-espresso)";
    return () => {
      html.style.overflow = before.overflow;
      html.style.scrollbarGutter = before.gutter;
      html.style.backgroundColor = before.background;
    };
  }, [isOpen]);

  const go = (delta: number) => {
    if (index === null || !many) return;
    onIndexChange((index + delta + slides.length) % slides.length);
  };
  const goRef = useRef(go);
  useEffect(() => {
    goRef.current = go;
  });

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") goRef.current(1);
      if (event.key === "ArrowLeft") goRef.current(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const close = () => dialogRef.current?.close();

  const onPointerDown = (event: PointerEvent) => {
    dragged.current = false;
    const target = event.target as Element;
    // Sobre la barra de controles del video, arrastrar es adelantar/atrasar, no cambiar.
    const onVideoControls =
      target instanceof HTMLVideoElement &&
      event.clientY > target.getBoundingClientRect().bottom - 64;
    start.current = onVideoControls
      ? null
      : { x: event.clientX, y: event.clientY, id: event.pointerId };
  };
  const onPointerUp = (event: PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s || s.id !== event.pointerId) return;
    const dx = event.clientX - s.x;
    const dy = event.clientY - s.y;
    if (Math.hypot(dx, dy) > DRAG) {
      dragged.current = true;
      // Con la foto ampliada con dos dedos, deslizar es moverse por la foto.
      const zoomed = (window.visualViewport?.scale ?? 1) > 1.01;
      if (!zoomed && Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      return;
    }
    // Toque con el dedo: se resuelve acá y no en el click, porque después de deslizar
    // Chrome (Android) usa el toque siguiente para frenar el gesto y no manda click: la X,
    // las flechas o tocar afuera pedían dos toques. El click que sí llegue se descarta.
    if (event.pointerType !== "touch") return;
    const target = event.target as Element;
    const button = target.closest("button");
    if (button) button.click();
    else if (!target.closest("img, video, figcaption, a")) close();
    else return;
    swallowNextClick(event.clientX, event.clientY);
  };

  // Click (mouse o teclado) fuera de la foto (fondo, márgenes, contador): cierra.
  const onClick = (event: MouseEvent) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    const target = event.target as Element;
    if (target.closest("img, video, figcaption, button, a")) return;
    close();
  };

  const neighbours =
    index === null || !many
      ? []
      : [slides[(index + 1) % slides.length], slides[(index - 1 + slides.length) % slides.length]];

  return (
    // El click del fondo es un atajo: Escape y la X hacen lo mismo desde el teclado.
    <dialog
      ref={dialogRef}
      aria-label={current ? current.alt : label}
      onClose={() => onIndexChange(null)}
      onClick={onClick}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none [touch-action:pan-y_pinch-zoom] overflow-hidden overscroll-contain bg-espresso/95 p-0 text-cream backdrop:bg-espresso/80"
    >
      {current && (
        <div
          className="relative flex h-full flex-col"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (start.current = null)}
        >
          <div className="flex items-center justify-between px-4 py-3 sm:px-6">
            <p className="text-sm tabular-nums" aria-live="polite">
              {many && `${index! + 1} / ${slides.length}`}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label={t("a11y.close")}
              className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-cream/10"
            >
              <X className="size-6" aria-hidden />
            </button>
          </div>

          <figure className="flex min-h-0 flex-1 flex-col items-center px-2 pb-4 sm:px-20">
            {/* La foto ocupa solo su tamaño real (centrada, sin pasarse de la pantalla), así
                todo lo que queda alrededor es "afuera" y cierra. */}
            <div className="relative min-h-0 w-full flex-1">
              {current.video ? (
                <video
                  key={current.id}
                  src={current.video}
                  poster={current.src || undefined}
                  controls
                  playsInline
                  preload="none"
                  aria-label={current.alt}
                  className="absolute inset-0 size-full object-contain"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- srcset propio
                <img
                  key={current.id}
                  src={current.src}
                  srcSet={current.srcSet}
                  sizes="100vw"
                  alt={current.alt}
                  draggable={false}
                  className="absolute inset-0 m-auto max-h-full max-w-full select-none"
                />
              )}
            </div>
            {current.caption && (
              <figcaption className="px-4 pt-3 text-center text-sm text-cream/85">
                {current.caption}
              </figcaption>
            )}
          </figure>

          {many && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={t("previous")}
                className="absolute top-1/2 left-3 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream/10 transition-colors hover:bg-cream/20 sm:inline-flex"
              >
                <ChevronLeft className="size-6" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={t("next")}
                className="absolute top-1/2 right-3 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream/10 transition-colors hover:bg-cream/20 sm:inline-flex"
              >
                <ChevronRight className="size-6" aria-hidden />
              </button>
            </>
          )}

          {/* Precarga la anterior y la siguiente: el cambio es instantáneo. */}
          <div hidden>
            {neighbours.map((n) =>
              n.video ? null : (
                // eslint-disable-next-line @next/next/no-img-element -- precarga
                <img key={n.id} src={n.src} srcSet={n.srcSet} sizes="100vw" alt="" />
              ),
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
