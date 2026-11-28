import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";

import { Pic, type PicSource } from "@/components/editorial/pic";
import { Section } from "@/components/editorial/section";
import { SectionTitle } from "@/components/editorial/section-title";
import { BrandIcon, type BrandIconName } from "@/components/shared/brand-icon";
import type { SiteContentBlock, SiteContentMap } from "@/features/institutional/queries";
import { useContentLang } from "@/i18n/content-lang";
import { getMediaUrl } from "@/lib/storage/media";

const OFFERS: {
  key: "offer_coffee" | "offer_tapas" | "offer_cocktails";
  icon: BrandIconName;
  anchor: string;
  /** Foto real de cada propuesta (si el panel no cargó otra). */
  photo: PicSource;
}[] = [
  {
    key: "offer_coffee",
    icon: "taza",
    anchor: "cafeteria",
    photo: "latte-taza",
  },
  { key: "offer_tapas", icon: "plato", anchor: "tapeo-y-para-compartir", photo: "croquetas" },
  // El spritz en la barra (elegida por Mati).
  { key: "offer_cocktails", icon: "copa", anchor: "cocteleria", photo: "spritz-barra" },
];

/**
 * "Nuestra propuesta": Café · Tapeo · Cocktails en 3 tarjetas verticales de foto alta
 * (3:4), en una fila. Va ANTES de los momentos (primero qué ofrecemos, después cuándo).
 * Mobile: carrusel con imán. Hover/foco: zoom leve de la foto.
 */
const offerBlocks = (content: SiteContentMap) =>
  OFFERS.map((offer) => ({ ...offer, block: content[offer.key] })).filter(
    (o): o is typeof o & { block: SiteContentBlock } => Boolean(o.block),
  );

/** Si la sección se muestra (para el ritmo de fondos del inicio). */
export const hasOffer = (content: SiteContentMap) => offerBlocks(content).length > 0;

export function HomeOffer({ content }: { content: SiteContentMap }) {
  const t = useTranslations();
  const contentLang = useContentLang();
  const blocks = offerBlocks(content);
  if (blocks.length === 0) return null;

  return (
    // Foto grande de fondo (la barra de noche: café, botellero y gente) con un velo, y las
    // tres propuestas en tarjetas blancas (pedido de Mati). Cuenta como "color" en el ritmo.
    <Section surface="photo" pad="lg" aria-labelledby="propuesta" className="overflow-x-clip">
      <div aria-hidden className="absolute inset-0 -z-20">
        <Pic source="barra-noche" decorative sizes="100vw" />
      </div>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(40_30_22/0.72)_0%,rgb(40_30_22/0.5)_45%,rgb(40_30_22/0.62)_100%)]"
      />
      <div className="container-site">
        {/* Letras en blanco pleno y grandes, con una sombra suave (pedido de Mati). */}
        <SectionTitle
          id="propuesta"
          large
          intro={
            <span className="font-serif text-[clamp(1.6rem,1.2rem+1.2vw,2.3rem)] italic">
              {t("common.brand.descriptor")}
            </span>
          }
          className="mb-10 text-white [--title-icon:#fff] [text-shadow:0_2px_18px_rgb(30_20_14/0.75)] md:mb-14"
        >
          {t("home.offer.title")}
        </SectionTitle>

        <ul className="snap-row -mx-5 flex gap-4 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-3 md:gap-7 md:overflow-visible md:px-0 md:pb-0">
          {blocks.map(({ key, icon, anchor, photo, block }, i) => {
            const custom = getMediaUrl(block.image_path);
            return (
              <li
                key={key}
                data-reveal="up"
                style={{ "--reveal-delay": `${i * 140}ms` } as CSSProperties}
                className="w-[80%] shrink-0 sm:w-[46%] md:w-auto"
              >
                {/* Tarjeta blanca: la foto arriba y la información abajo. */}
                <Link
                  href={`/carta/${anchor}`}
                  // Blanca (inline: la clase de superficie le pondría el crema).
                  style={{ backgroundColor: "#ffffff" }}
                  className="surface-cream group flex h-full flex-col overflow-hidden rounded-[6px] shadow-[0_24px_48px_-24px_rgb(20_12_8/0.7)] transition-[transform,box-shadow] duration-500 ease-soft hover:-translate-y-1 hover:shadow-[0_32px_60px_-24px_rgb(20_12_8/0.8)] focus-visible:-translate-y-1 focus-visible:outline-offset-4 motion-reduce:hover:translate-y-0"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Pic
                      source={custom ? { url: custom, alt: block.title ?? "" } : photo}
                      sizes="(min-width: 1344px) 400px, (min-width: 768px) 30vw, 80vw"
                      className="transition-transform duration-700 ease-soft group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col px-6 pt-5 pb-6 md:px-7 md:pb-7">
                    <BrandIcon name={icon} className="mb-3 h-9 w-12 text-terracotta" />
                    <h3 lang={contentLang} className="font-serif text-h3">
                      {block.title}
                    </h3>
                    {block.subtitle && (
                      <p lang={contentLang} className="mt-1.5 font-serif text-lg text-olive italic">
                        {block.subtitle}
                      </p>
                    )}
                    {block.content && (
                      <p lang={contentLang} className="mt-3 text-muted-foreground">
                        {block.content}
                      </p>
                    )}
                    <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold tracking-wide text-olive">
                      {t("home.offer.seeInMenu")}
                      <ArrowRight
                        aria-hidden
                        className="size-4 transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1"
                      />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
