import type messages from "../../messages/es.json";
import type { routing } from "../i18n/routing";

/**
 * Claves de mensajes tipadas (Prompt 16): una clave que no existe en messages/es.json
 * falla en el typecheck. `npm run i18n:check` verifica que en.json tenga las mismas.
 */
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
