import "server-only";

import type { createClient } from "@/lib/supabase/server";

import type { SiteScope } from "./scopes";

type AdminClient = Awaited<ReturnType<typeof createClient>>;

/**
 * Avisa a las páginas públicas abiertas que cambió algo (Realtime Broadcast, canal privado
 * site-updates). Va con la sesión del admin: la función de la base solo deja avisar al
 * admin y no hace falta ninguna clave secreta.
 *
 * Se llama DESPUÉS de updateTag(): cuando la página abierta se refresca, la caché ya está
 * vencida y trae el dato nuevo. Si el aviso falla, queda en el log y el guardado sigue
 * bien (la próxima visita igual ve el cambio).
 */
export async function notifySiteUpdate(supabase: AdminClient, scope: SiteScope) {
  const { error } = await supabase.rpc("notify_site_update", { scope });
  if (error)
    console.error("[en vivo] No se pudo avisar el cambio", scope, error.code, error.message);
}
