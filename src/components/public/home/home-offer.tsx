import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { Pic, type PicSource } from "@/components/editorial/pic";
import { Section } from "@/components/editorial/section";
import { SectionTitle } from "@/components/editorial/section-title";
import { BrandIcon, type BrandIconName } from "@/components/shared/brand-icon";
import { SITE } from "@/config/site";
import type { SiteContentBlock, SiteContentMap } from "@/features/institutional/queries";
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
  { key: "offer_cocktails", icon: "copa", anchor: "cocteleria", photo: "coctel-twist" },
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
  const blocks = offerBlocks(content);
  if (blocks.length === 0) return null;

  return (
    // Más baja que el resto del inicio y lisa, con platos y copas blancos (pedido de Mati).
    <Section
      surface="olive"
      pad="md"
      aria-labelledby="propuesta"
      className="pattern-platos overflow-x-clip"
    >
      <div className="container-site">
        <SectionTitle
          id="propuesta"
          intro={<span className="font-serif text-2xl italic">{SITE.descriptor}</span>}
          className="mb-10 md:mb-12"
        >
          Nuestra propuesta
        </SectionTitle>

        <ul className="snap-row -mx-5 flex gap-4 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0 md:pb-0">
          {blocks.map(({ key, icon, anchor, photo, block }, i) => {
            const custom = getMediaUrl(block.image_path);
            return (
              <li
                key={key}
                data-reveal="up"
                style={{ "--reveal-delay": `${i * 140}ms` } as CSSProperties}
                className="w-[80%] shrink-0 sm:w-[46%] md:w-auto"
              >
                <Link
                  href={`/carta/${anchor}`}
                  className="group flex h-full flex-col rounded-2xl focus-visible:outline-offset-4"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[5px]">
                    <Pic
                      source={custom ? { url: custom, alt: block.title ?? "" } : photo}
                      sizes="(min-width: 768px) 30vw, 80vw"
                      className="transition-transform duration-700 ease-soft group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col pt-6">
                    <BrandIcon name={icon} className="mb-4 h-10 w-14 text-caramel" />
                    <h3 className="font-serif text-h3">{block.title}</h3>
                    {block.subtitle && (
                      <p className="mt-2 font-serif text-lg italic">{block.subtitle}</p>
                    )}
                    {block.content && <p className="mt-3 text-muted-foreground">{block.content}</p>}
                    <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold tracking-wide">
                      Ver en la carta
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
