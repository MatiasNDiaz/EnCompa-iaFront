/**
 * Textos del panel que se repiten en varias pantallas o acciones (Prompt 20).
 * Un solo lugar para que digan siempre lo mismo. Glosario: docs/AUDITORIA-AYUDA-PANEL.md §4.
 * Lo usan el servidor (Server Actions) y el navegador: acá no va nada secreto.
 */
export const ADMIN_COPY = {
  sessionExpired: "Tu sesión terminó. Volvé a ingresar.",
  noPermission: "Esta cuenta no puede hacer cambios. Volvé a ingresar con la cuenta del panel.",
  fixOne: "Hay un dato para corregir. Está marcado en rojo.",
  fixMany: "Hay datos para corregir. Están marcados en rojo.",
  fixCount: (count: number) => `Hay ${count} datos para corregir. Están marcados en rojo.`,
  tryAgain: "Probá de nuevo.",
  reloadPage: "Recargá la página.",
} as const;
