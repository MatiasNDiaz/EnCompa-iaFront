/**
 * Catálogo ÚNICO de las fotos reales de la inauguración (fuente de verdad para banners,
 * fondos fijos, bloques y galería). Los archivos y medidas los genera
 * `npm run fotos` (scripts/optimize-photos.mjs → photos.generated.ts).
 * Mapa y motivos: docs/MAPA-IMAGENES.md.
 */
import { PHOTO_FILES } from "./photos.generated";

export type PhotoId = keyof typeof PHOTO_FILES;
export type PhotoTheme =
  | "fachada"
  | "espacio"
  | "cafe"
  | "tapeo"
  | "platos"
  | "pasteleria"
  | "cocktails"
  | "equipo"
  | "momentos";

export type Photo = {
  id: PhotoId;
  alt: string;
  /** Solo descripción de lo que se ve (nunca hechos del negocio). */
  caption?: string;
  theme: PhotoTheme;
  /** object-position del punto de interés. */
  focal: string;
  /** Recorte distinto en mobile, si hace falta. */
  focalMobile?: string;
  hasPeople?: boolean;
  /** Editada con IA por el cliente (se borró una moto de la calle). */
  edited?: boolean;
  /** false: queda en el catálogo pero no se publica (casi duplicada de otra). */
  published?: false;
};

const P = (photo: Photo) => photo;

export const PHOTOS = {
  "fachada-calle": P({
    id: "fachada-calle",
    alt: "La fachada de En Compañía desde la calle",
    theme: "fachada",
    focal: "50% 45%",
    edited: true,
  }),
  "fachada-frente": P({
    id: "fachada-frente",
    alt: "La fachada completa de En Compañía, vista de frente",
    theme: "fachada",
    focal: "50% 50%",
    edited: true,
  }),
  "cartel-toldos": P({
    id: "cartel-toldos",
    alt: "El cartel iluminado de En Compañía sobre los toldos",
    theme: "fachada",
    focal: "40% 40%",
  }),
  "cartel-noche": P({
    id: "cartel-noche",
    alt: "El cartel iluminado entre la hiedra, de noche",
    theme: "fachada",
    focal: "62% 45%",
  }),
  "patio-botellas": P({
    id: "patio-botellas",
    alt: "Botellas y vasos sobre la barra de piedra del patio",
    theme: "espacio",
    focal: "30% 55%",
  }),
  "patio-barra-hiedra": P({
    id: "patio-barra-hiedra",
    alt: "La barra del patio bajo la hiedra y el cartel iluminado",
    caption: "La barra del patio",
    theme: "espacio",
    focal: "50% 42%",
  }),
  "barra-ventana": P({
    id: "barra-ventana",
    alt: "Gente conversando en la barra junto a la ventana",
    theme: "espacio",
    focal: "40% 55%",
    hasPeople: true,
  }),
  botellero: P({
    id: "botellero",
    alt: "El botellero iluminado de la barra",
    caption: "El botellero de la barra",
    theme: "espacio",
    focal: "55% 50%",
  }),
  "copas-lampara": P({
    id: "copas-lampara",
    alt: "Copas y una lámpara encendida sobre la barra del patio, de noche",
    theme: "espacio",
    focal: "45% 55%",
  }),
  "barra-noche": P({
    id: "barra-noche",
    alt: "La barra con el botellero iluminado y gente conversando",
    theme: "espacio",
    focal: "50% 30%",
    hasPeople: true,
  }),
  "cafe-filtrado": P({
    id: "cafe-filtrado",
    alt: "Café filtrado sirviéndose entre cafeteras y prensas",
    caption: "Café filtrado",
    theme: "cafe",
    focal: "60% 45%",
  }),
  "cafe-medialunas": P({
    id: "cafe-medialunas",
    alt: "Café con latte art y dos medialunas sobre la mesa de madera",
    theme: "cafe",
    focal: "50% 60%",
  }),
  "bocados-bandeja": P({
    id: "bocados-bandeja",
    alt: "Manos tomando bocados de una bandeja",
    theme: "tapeo",
    focal: "45% 65%",
  }),
  "moza-mesa": P({
    id: "moza-mesa",
    alt: "Un invitado toma un bocado de la bandeja que ofrece la moza",
    theme: "tapeo",
    // La cara de la moza, la bandeja y la mano del invitado (también en 4:5).
    focal: "58% 40%",
    hasPeople: true,
  }),
  "mozo-bandeja": P({
    id: "mozo-bandeja",
    alt: "Mozo de espaldas, con la camisa de En Compañía, llevando una bandeja",
    theme: "tapeo",
    focal: "65% 40%",
    hasPeople: true,
  }),
  macarons: P({
    id: "macarons",
    alt: "Bandeja de macarons de colores",
    theme: "pasteleria",
    focal: "55% 60%",
  }),
  "macarons-invitada": P({
    id: "macarons-invitada",
    alt: "Una invitada elige un macaron de la bandeja",
    theme: "pasteleria",
    focal: "40% 45%",
    hasPeople: true,
  }),
  limones: P({
    id: "limones",
    alt: "Bandeja de rodajas de limón sobre la barra",
    theme: "cocktails",
    focal: "55% 50%",
  }),
  "vasos-fila": P({
    id: "vasos-fila",
    alt: "Fila de vasos servidos sobre la barra de madera",
    theme: "cocktails",
    focal: "55% 60%",
  }),
  "espumante-copas": P({
    id: "espumante-copas",
    alt: "Espumante sirviéndose en una fila de copas",
    theme: "cocktails",
    focal: "62% 45%",
  }),
  "copas-bandeja": P({
    id: "copas-bandeja",
    alt: "Copas de espumante sobre una bandeja en la barra",
    theme: "cocktails",
    focal: "40% 55%",
  }),
  "bandeja-aperitivos": P({
    id: "bandeja-aperitivos",
    alt: "Mozo llevando una bandeja con cuatro aperitivos",
    theme: "cocktails",
    focal: "62% 50%",
    hasPeople: true,
  }),
  "dos-copas": P({
    id: "dos-copas",
    alt: "Dos copas servidas sobre la barra de madera",
    theme: "cocktails",
    focal: "35% 50%",
  }),
  "aperitivo-barra": P({
    id: "aperitivo-barra",
    alt: "Un aperitivo naranja apoyado sobre la barra",
    theme: "cocktails",
    focal: "45% 55%",
  }),
  "aperitivo-entrega": P({
    id: "aperitivo-entrega",
    alt: "Una mano recibe el aperitivo en la barra",
    theme: "cocktails",
    focal: "65% 50%",
  }),
  "coctel-citrico": P({
    id: "coctel-citrico",
    alt: "Manos exprimiendo un cítrico sobre un cóctel",
    theme: "cocktails",
    focal: "55% 55%",
  }),
  "coctel-mano": P({
    id: "coctel-mano",
    alt: "Mano sosteniendo un cóctel sobre la barra",
    theme: "cocktails",
    focal: "40% 60%",
  }),
  "coctel-twist": P({
    id: "coctel-twist",
    alt: "Una pinza coloca un twist de limón en un cóctel",
    caption: "El último detalle",
    theme: "cocktails",
    focal: "52% 55%",
  }),
  "coctel-rojo": P({
    id: "coctel-rojo",
    alt: "Cóctel rojo con hielo sobre la barra",
    theme: "cocktails",
    focal: "55% 60%",
  }),
  "spritz-barra": P({
    id: "spritz-barra",
    alt: "Un spritz naranja con hielo en copa, sobre la barra",
    theme: "cocktails",
    focal: "48% 45%",
  }),
  "sirviendo-aperitivo": P({
    id: "sirviendo-aperitivo",
    alt: "Integrante del equipo sirviendo un aperitivo en la barra",
    theme: "equipo",
    focal: "55% 30%",
    hasPeople: true,
  }),
  "preparando-copas": P({
    id: "preparando-copas",
    alt: "Integrante del equipo preparando copas detrás de la barra",
    theme: "equipo",
    focal: "60% 35%",
    hasPeople: true,
  }),
  "barra-en-accion": P({
    id: "barra-en-accion",
    alt: "El equipo sirviendo en la barra",
    theme: "equipo",
    focal: "62% 6%",
    hasPeople: true,
  }),
  "revolviendo-gin": P({
    id: "revolviendo-gin",
    alt: "Bartender revolviendo un gin en el patio",
    theme: "equipo",
    focal: "55% 45%",
    hasPeople: true,
  }),
  "bartender-tonica": P({
    id: "bartender-tonica",
    alt: "Bartender sirviendo tónica en una copa, con hiedra de fondo",
    theme: "equipo",
    focal: "65% 35%",
    hasPeople: true,
  }),
  "charla-patio": P({
    id: "charla-patio",
    alt: "Un invitado con su copa conversa con la bartender en el patio",
    theme: "equipo",
    focal: "45% 40%",
    hasPeople: true,
  }),
  "bartender-patio": P({
    id: "bartender-patio",
    alt: "Bartender sonriendo mientras sirve hielo en la barra del patio",
    theme: "equipo",
    focal: "45% 35%",
    hasPeople: true,
  }),
  "midiendo-gin": P({
    id: "midiendo-gin",
    alt: "Bartender midiendo gin en un jigger",
    theme: "equipo",
    focal: "50% 40%",
    hasPeople: true,
  }),
  "cuchara-bartender": P({
    id: "cuchara-bartender",
    alt: "Bartender revolviendo el trago con una cuchara larga",
    theme: "equipo",
    focal: "50% 40%",
    hasPeople: true,
  }),
  "dos-en-la-barra": P({
    id: "dos-en-la-barra",
    alt: "Dos integrantes del equipo sonriendo detrás de la barra",
    theme: "equipo",
    focal: "50% 40%",
    hasPeople: true,
  }),
  "moza-perfil": P({
    id: "moza-perfil",
    alt: "Una moza de perfil en el salón",
    theme: "equipo",
    published: false,
    focal: "45% 35%",
    hasPeople: true,
  }),
  "mozo-ventanas": P({
    id: "mozo-ventanas",
    alt: "Mozo sirviendo entre los invitados, junto a las ventanas",
    theme: "equipo",
    focal: "70% 45%",
    hasPeople: true,
  }),
  "ofreciendo-bocados": P({
    id: "ofreciendo-bocados",
    alt: "El equipo ofreciendo bocados en el salón",
    theme: "equipo",
    focal: "50% 40%",
    hasPeople: true,
  }),
  "camisa-salon": P({
    id: "camisa-salon",
    alt: "Mozo de espaldas, con el logo en la camisa, entre las mesas",
    theme: "equipo",
    focal: "55% 50%",
    hasPeople: true,
  }),
  "moza-ofreciendo": P({
    id: "moza-ofreciendo",
    alt: "Moza ofreciendo bocados a una mesa",
    theme: "equipo",
    focal: "65% 45%",
    hasPeople: true,
  }),
  "bartender-noche": P({
    id: "bartender-noche",
    alt: "Bartender de perfil preparando tragos de noche",
    theme: "equipo",
    published: false,
    focal: "55% 35%",
    hasPeople: true,
  }),
  "sonrisa-barra": P({
    id: "sonrisa-barra",
    alt: "Integrante del equipo sonriendo detrás de la barra",
    theme: "equipo",
    focal: "55% 30%",
    hasPeople: true,
  }),
  "cocina-retrato": P({
    id: "cocina-retrato",
    alt: "Integrante del equipo con chaqueta de cocina",
    theme: "equipo",
    focal: "50% 30%",
    hasPeople: true,
  }),
  // Sesión profesional del 16-11.
  "latte-taza": P({
    id: "latte-taza",
    alt: "Café con latte art en una taza de cerámica artesanal",
    theme: "cafe",
    focal: "50% 50%",
  }),
  "latte-cerca": P({
    id: "latte-cerca",
    alt: "El latte art de un café, de cerca",
    theme: "cafe",
    focal: "45% 45%",
  }),
  "salon-dia": P({
    id: "salon-dia",
    alt: "El salón con la banqueta verde, las mesas de madera y la ventana, de día",
    theme: "espacio",
    focal: "45% 50%",
  }),
  "cartel-hiedra": P({
    id: "cartel-hiedra",
    alt: "El cartel iluminado de En Compañía entre la hiedra del patio",
    theme: "fachada",
    focal: "50% 50%",
  }),
  "french-toast-frutas": P({
    id: "french-toast-frutas",
    alt: "French toast con crema, frutas de estación y flores",
    theme: "pasteleria",
    focal: "52% 52%",
  }),
  croissant: P({
    id: "croissant",
    alt: "Croissants recién horneados sobre platos de cerámica, al sol",
    theme: "pasteleria",
    focal: "55% 60%",
  }),
  "plato-mediodia": P({
    id: "plato-mediodia",
    alt: "Plato del mediodía con puré, cebolla encurtida y hojas verdes, visto desde arriba",
    theme: "platos",
    focal: "50% 50%",
  }),
  alitas: P({
    id: "alitas",
    alt: "Alitas glaseadas con sésamo y verdeo, para compartir",
    theme: "tapeo",
    focal: "50% 55%",
  }),
  croquetas: P({
    id: "croquetas",
    alt: "Tres croquetas con flores comestibles sobre una tabla",
    theme: "tapeo",
    focal: "50% 60%",
  }),
  flores: P({
    id: "flores",
    alt: "Los dueños de En Compañía, sonriendo con un ramo de flores el día de la inauguración",
    theme: "momentos",
    focal: "50% 35%",
    hasPeople: true,
  }),
  "familia-brindis": P({
    id: "familia-brindis",
    alt: "Los dueños de En Compañía y su hijo brindando bajo el cartel iluminado del patio",
    theme: "momentos",
    focal: "45% 40%",
    hasPeople: true,
  }),
  "brindis-foto": P({
    id: "brindis-foto",
    alt: "Una mano levanta un aperitivo mientras otra persona le saca una foto",
    theme: "momentos",
    focal: "58% 40%",
  }),
  "patio-gente": P({
    id: "patio-gente",
    alt: "Gente reunida en el patio bajo el cartel iluminado",
    theme: "momentos",
    focal: "55% 30%",
    hasPeople: true,
  }),
  "grupo-barra": P({
    id: "grupo-barra",
    alt: "Un grupo conversando y riendo delante de la barra",
    theme: "momentos",
    focal: "50% 40%",
    hasPeople: true,
  }),
  "salon-lleno": P({
    id: "salon-lleno",
    alt: "El salón lleno, con el cuadro de montañas y la banqueta verde",
    theme: "momentos",
    focal: "50% 45%",
    hasPeople: true,
  }),
} satisfies Record<PhotoId, Photo>;

export const photo = (id: PhotoId) => ({ ...PHOTOS[id], ...PHOTO_FILES[id] });
export type ResolvedPhoto = ReturnType<typeof photo>;

/** srcset con los anchos generados. */
export const srcSet = (p: ResolvedPhoto) =>
  p.widths.map((w) => `${p.path}-${w}.webp ${w}w`).join(", ");
export const src = (p: ResolvedPhoto) => `${p.path}-${p.widths.at(-1)}.webp`;
/** Para next/image (StaticImageData-like). */
export const staticImage = (p: ResolvedPhoto) => ({
  src: src(p),
  width: p.width,
  height: p.height,
  blurDataURL: p.blur,
});
