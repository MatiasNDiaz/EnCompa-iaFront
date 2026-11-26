/**
 * Fotos REALES de la inauguración (public/images/inauguracion/, generadas con
 * `npm run fotos:inauguracion` desde assets-fuente/). Van sin rótulo. Las del CMS tienen
 * prioridad. Selección: docs/CREDITOS-IMAGENES.md → "Inauguración".
 */
import barra from "../../../public/images/inauguracion/barra-inauguracion.webp";
import patio from "../../../public/images/inauguracion/barra-patio-cartel.webp";
import bartender from "../../../public/images/inauguracion/bartender-sirviendo-gin.webp";
import brindis from "../../../public/images/inauguracion/brindis-patio.webp";
import cafe from "../../../public/images/inauguracion/cafe-filtrado.webp";
import coctelBarra from "../../../public/images/inauguracion/coctel-en-la-barra.webp";
import coctelTwist from "../../../public/images/inauguracion/coctel-twist-de-limon.webp";
import equipo from "../../../public/images/inauguracion/equipo-barra.webp";
import fachada from "../../../public/images/inauguracion/fachada-dia.webp";
import fachadaFrente from "../../../public/images/inauguracion/fachada-frente.webp";
import macarons from "../../../public/images/inauguracion/macarons.webp";
import moza from "../../../public/images/inauguracion/moza-sirviendo-mesa.webp";
import salon from "../../../public/images/inauguracion/salon-inauguracion.webp";

export const OPENING = {
  /** 1536×1024 · la fachada desde la calle · hero. */
  fachada: { image: fachada, alt: "La fachada de En Compañía desde la calle" },
  /** 1536×1024 · la fachada completa, de frente · Ubicación (inicio). */
  fachadaFrente: { image: fachadaFrente, alt: "La fachada de En Compañía, vista de frente" },
  coctelTwist: {
    image: coctelTwist,
    alt: "Terminando un cóctel con un twist de limón sobre la barra",
  },
  bartender: { image: bartender, alt: "Bartender de En Compañía preparando un gin en el patio" },
  cafe: { image: cafe, alt: "Café filtrado preparándose en la barra" },
  moza: { image: moza, alt: "Moza de En Compañía ofreciendo bocados en una mesa" },
  salon: { image: salon, alt: "El salón lleno durante la inauguración" },
  barra: { image: barra, alt: "La barra con su botellero iluminado, en plena noche" },
  patio: { image: patio, alt: "Barra del patio bajo la hiedra y el cartel de En Compañía" },
  coctelBarra: { image: coctelBarra, alt: "Cóctel recién servido en la barra" },
  brindis: { image: brindis, alt: "Un brindis en el patio" },
  macarons: { image: macarons, alt: "Bandeja de macarons de colores" },
  equipo: { image: equipo, alt: "Dos integrantes del equipo sonriendo detrás de la barra" },
} as const;
