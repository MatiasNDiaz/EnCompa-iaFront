"use client";

import { useEffect } from "react";

/**
 * Precarga código en un momento libre del navegador, después de que la pantalla ya se
 * mostró (Prompt 18, auditoría P6). Los formularios del panel se cargan con dynamic() y no
 * pesan en la primera carga; esto los deja listos para cuando el admin toca "Editar".
 */
export function useIdlePreload(load: () => Promise<unknown>) {
  useEffect(() => {
    const run = () => void load().catch(() => {});
    // Safari no tiene requestIdleCallback: ahí espera 1,5 s.
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(run, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(run, 1500);
    return () => clearTimeout(id);
    // Una sola vez por pantalla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
