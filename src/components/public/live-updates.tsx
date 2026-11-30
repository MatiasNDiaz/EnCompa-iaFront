"use client";

import { createClient, type RealtimeChannel, type SupabaseClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { usePathname } from "@/i18n/navigation";
import {
  SITE_UPDATE_EVENT,
  SITE_UPDATES_CHANNEL,
  isSiteScope,
  scopeAffects,
} from "@/lib/live/scopes";
import { supabaseEnv } from "@/lib/supabase/env";

/** Espera antes de refrescar, para juntar varios cambios seguidos en uno solo. */
const DEBOUNCE_MS = 800;
/** Como máximo un refresco cada 3 s. */
const MIN_GAP_MS = 3000;

// Un solo cliente para todo el sitio, sin sesión (visitante = anon).
let client: SupabaseClient | null = null;
const realtimeClient = () =>
  (client ??= createClient(supabaseEnv.url, supabaseEnv.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  }));

/**
 * Actualización en vivo (Prompt 17): cuando el admin guarda algo en el panel, la página
 * pública abierta se refresca sola, sin recargar.
 *
 * - Una sola suscripción al canal privado `site-updates` (Realtime Broadcast). La base solo
 *   deja recibir; los avisos los manda el admin desde las Server Actions, después de
 *   invalidar la caché (así el refresco trae el dato nuevo).
 * - Solo refresca si el cambio afecta a esta página (scopeAffects). Junta ráfagas: espera
 *   800 ms y como máximo un refresco cada 3 s.
 * - router.refresh() vuelve a pedir los datos del servidor sin perder el scroll ni el estado
 *   de la página (filtros, pestañas, el visor de fotos abierto).
 * - Ahorra conexiones: se conecta cuando la página terminó de cargar, se desconecta con la
 *   pestaña oculta y al volver refresca por si hubo cambios mientras tanto.
 * - Si Realtime no está disponible no pasa nada: la web sigue igual que siempre.
 */
export function LiveUpdates() {
  const router = useRouter();
  const pathname = usePathname();
  const path = useRef(pathname);

  useEffect(() => {
    path.current = pathname;
  }, [pathname]);

  useEffect(() => {
    let channel: RealtimeChannel | null = null;
    let timer: number | undefined;
    let lastRefresh = 0;

    const scheduleRefresh = () => {
      window.clearTimeout(timer);
      const wait = Math.max(DEBOUNCE_MS, lastRefresh + MIN_GAP_MS - Date.now());
      timer = window.setTimeout(() => {
        lastRefresh = Date.now();
        router.refresh();
      }, wait);
    };

    const connect = () => {
      if (channel || document.hidden) return;
      channel = realtimeClient()
        .channel(SITE_UPDATES_CHANNEL, { config: { private: true } })
        .on("broadcast", { event: SITE_UPDATE_EVENT }, ({ payload }) => {
          const scope: unknown = payload?.scope;
          if (isSiteScope(scope) && scopeAffects(scope, path.current)) scheduleRefresh();
        })
        .subscribe();
    };

    const disconnect = () => {
      if (!channel) return;
      void realtimeClient().removeChannel(channel);
      channel = null;
    };

    const onVisibility = () => {
      if (document.hidden) {
        disconnect();
      } else {
        connect();
        scheduleRefresh();
      }
    };

    // Recién cuando la página terminó de cargar: no compite con lo importante.
    const onLoad = () => connect();
    if (document.readyState === "complete") connect();
    else window.addEventListener("load", onLoad, { once: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("load", onLoad);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearTimeout(timer);
      disconnect();
    };
  }, [router]);

  return null;
}
