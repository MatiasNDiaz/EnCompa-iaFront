"use client";

import { useSyncExternalStore } from "react";

import { barToday } from "@/lib/time";

/** Cada cuánto se vuelve a mirar la fecha (por si la pestaña queda abierta a medianoche). */
const CHECK_MS = 60_000;

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, CHECK_MS);
  return () => window.clearInterval(timer);
}

/**
 * "Hoy" en el bar (YYYY-MM-DD, America/Argentina/Cordoba), calculado en el navegador.
 *
 * Por qué: las páginas públicas son estáticas. Si "hoy" se calcula en el servidor, queda
 * congelado en el día en que se generó la página y después de las 00:00 resalta el día
 * anterior (auditoría H1). `serverDay` es lo que usa el HTML inicial (el día del servidor o
 * null); al hidratar, React lo reemplaza por el día real del navegador sin desajustes.
 */
export function useBarToday(serverDay: string | null = null): string | null {
  return useSyncExternalStore(
    subscribe,
    () => barToday(),
    () => serverDay,
  );
}
