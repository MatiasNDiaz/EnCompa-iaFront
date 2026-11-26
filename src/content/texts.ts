/**
 * Textos oficiales del cliente que todavía no estaban en la web (aprobados en la Etapa 1).
 * Literales: fuente entre paréntesis. No inventar ni completar.
 * - assets-fuente/documentacion/En_Compania_Equipo_Capacitaciones_Breves 5 (1).pptx
 * - assets-fuente/documentacion/Estructura_Web_En_Compania_Definitiva.pdf
 */
export const TEXTS = {
  /** pptx, diapositiva 1. */
  welcome: "Más que un café o un bar, un lugar para encontrarnos.",
  /** Estructura web, «04 · Nuestra historia» (título sugerido). */
  historyLead: "Todo empieza con una idea. Y algunas ideas nacen para compartirse.",
  /** Estructura web, concepto creativo. */
  concept: "Entrá. Recorré. Descubrí.",
  /** pptx, diapositiva 9 ("Nuestro compromiso"). */
  commitment:
    "Cuidar los detalles. Ayudarnos. Comunicar. Hacer que cada persona sienta que pertenece.",
  /**
   * pptx, diapositivas 7 y 8 ("¿Qué vamos a ver?"), sin fechas, instructores ni
   * certificaciones. Adaptación: "cómo organizarnos en la barra" → "organización de la
   * barra"; "Nuestra carta" → "La carta" (voz de la web).
   */
  learn: {
    cafe: {
      title: "Del grano a la taza",
      items: ["Espresso", "Molinos y calibración", "Leche", "Recetas", "Organización de la barra"],
    },
    cocteleria: {
      title: "A preparar y servir",
      items: [
        "La carta",
        "Ingredientes",
        "Técnicas",
        "Herramientas y cristalería",
        "Práctica de servicio",
      ],
    },
  },
} as const;
