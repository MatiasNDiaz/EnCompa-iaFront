"use client";

import { useRef, type PointerEvent } from "react";

/** Cuánto se puede mover el dedo (px) y cuánto puede durar el toque (ms) para ser un tap. */
const SLOP = 10;
const MAX_TAP_MS = 800;
/** Ventana y distancia para reconocer el click que el navegador manda tras ese mismo tap. */
const GHOST_MS = 450;
const GHOST_PX = 24;

/**
 * Para los botones flotantes (fijos o sticky) en pantallas táctiles: ejecuta la acción al
 * levantar el dedo en vez de esperar el click.
 *
 * Por qué: si la página todavía viene deslizándose por la inercia del scroll (justo cuando
 * se busca "Volver arriba" o "Ver carta"), iOS y Android usan el primer toque para frenar
 * el scroll y no mandan click; el botón no queda debajo del dedo moviéndose porque es fijo,
 * pero había que tocarlo dos veces. pointerdown/pointerup sí llegan, así que un toque
 * quieto (menos de 10 px, menos de 0,8 s) ya cuenta.
 *
 * El click que llega después del mismo tap (cuando no hubo inercia) se descarta, para no
 * ejecutar dos veces. Con mouse y teclado no cambia nada: va por el click de siempre.
 */
export function useInstantTap<T extends HTMLElement>(action: (element: T) => void) {
  const start = useRef<{ x: number; y: number; time: number; id: number } | null>(null);

  return {
    onPointerDown(event: PointerEvent<T>) {
      start.current =
        event.pointerType === "touch" && event.isPrimary
          ? { x: event.clientX, y: event.clientY, time: event.timeStamp, id: event.pointerId }
          : null;
    },
    onPointerUp(event: PointerEvent<T>) {
      const s = start.current;
      start.current = null;
      if (!s || s.id !== event.pointerId) return;
      const moved = Math.hypot(event.clientX - s.x, event.clientY - s.y);
      if (moved > SLOP || event.timeStamp - s.time > MAX_TAP_MS) return;
      swallowNextClick(event.clientX, event.clientY);
      action(event.currentTarget);
    },
    onPointerCancel() {
      start.current = null;
    },
  };
}

/**
 * Descarta el click "fantasma" de un tap ya resuelto: el que llega enseguida (GHOST_MS) y en
 * el mismo lugar (GHOST_PX), antes de que lo vea React. Si el navegador no lo manda, no se
 * come ningún otro toque (otro lugar u otro momento pasa normal).
 */
export function swallowNextClick(x: number, y: number) {
  let timer = 0;
  const kill = (event: MouseEvent) => {
    if (Math.hypot(event.clientX - x, event.clientY - y) > GHOST_PX) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    cleanup();
  };
  const cleanup = () => {
    window.removeEventListener("click", kill, true);
    window.clearTimeout(timer);
  };
  window.addEventListener("click", kill, true);
  timer = window.setTimeout(cleanup, GHOST_MS);
}
