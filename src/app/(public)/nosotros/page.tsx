import type { Metadata } from "next";

import { Reveal } from "@/components/motion/reveal";
import { BackdropQuote, FixedBackdrop } from "@/components/public/fixed-backdrop";
import { PageBanner } from "@/components/public/page-banner";
import { Photo } from "@/components/shared/photo";
import { BrandLogo } from "@/components/shared/brand-logo";
import { BRAND_IMAGES } from "@/assets/brand";
import { MediaImage } from "@/components/shared/media-image";
import { staggerDelay } from "@/config/motion";
import { getSiteContent, type SiteContentBlock } from "@/features/institutional/queries";
import type { PhotoId } from "@/content/photos";
import { TEXTS } from "@/content/texts";
import { toParagraphs } from "@/lib/text";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Nuestra historia",
  description:
    "Una familia que llegó desde Suiza y encontró en La Cumbre un lugar para echar raíces.",
  alternates: { canonical: "/nosotros" },
};

export default async function AboutPage() {
  const content = await getSiteContent();
  const { history, essence, mission, vision, values, differentiation, name_meaning, experience } =
    content;

  return (
    <>
      <PageBanner
        photo="grupo-barra"
        eyebrow="04 · Nuestra historia"
        title={history?.title ?? "Nuestra historia"}
        intro={TEXTS.historyLead}
      />

      {history && <History block={history} />}

      {history?.quote && (
        <FixedBackdrop photo="salon-lleno">
          <BackdropQuote>«{history.quote}»</BackdropQuote>
        </FixedBackdrop>
      )}

      {name_meaning && (
        <ItemsTrio block={name_meaning} eyebrow="Nuestra identidad" photo="barra-ventana" />
      )}

      {essence && (
        <section aria-labelledby="esencia" className="bg-secondary/60 py-20 md:py-28">
          <div className="container-site grid gap-10 md:grid-cols-12">
            <Reveal className="md:col-span-4">
              <p className="eyebrow mb-4 text-olive">Nuestra esencia</p>
              <h2 id="esencia" className="text-h2">
                {essence.title}
              </h2>
            </Reveal>
            <div className="flex flex-col gap-5 text-lead text-muted-foreground md:col-span-7 md:col-start-6">
              {toParagraphs(essence.content).map((paragraph, i) => (
                <Reveal as="p" key={i} delay={staggerDelay(i)}>
                  {paragraph}
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {(mission || vision) && (
        <section aria-label="Misión y visión" className="py-20 md:py-28">
          <div className="container-site grid gap-12 md:grid-cols-2 md:gap-20">
            {[mission, vision].filter(Boolean).map((block, i) => (
              <Reveal
                key={block!.section}
                delay={i * 120}
                className="border-t-2 border-olive/40 pt-8"
              >
                <h2 className="text-h3 text-olive">{block!.title}</h2>
                <p className="mt-5 font-serif text-[1.5rem] leading-snug md:text-[1.75rem]">
                  {block!.content}
                </p>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {values?.items && values.items.length > 0 && (
        <section aria-labelledby="valores" className="bg-olive py-20 text-cream md:py-28">
          <div className="container-site">
            <Reveal className="flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
              <h2 id="valores" className="text-h2">
                {values.title}
              </h2>
              <BrandLogo variant="seal" decorative className="w-28 opacity-80 md:w-36" />
            </Reveal>
            <ol className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
              {values.items.map((item, i) => (
                <Reveal
                  as="li"
                  key={item.title}
                  delay={staggerDelay(i)}
                  className="border-t border-cream/30 pt-6"
                >
                  <p className="font-serif text-lg text-cream tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-2 font-sans text-sm font-semibold tracking-[0.14em]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-cream">{item.description}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {experience && (
        <ItemsTrio block={experience} eyebrow="Cómo atendemos" photo="moza-ofreciendo" />
      )}

      <ServicePhotos />

      {differentiation && <EditorialText block={differentiation} />}

      {differentiation?.quote && (
        <FixedBackdrop photo="coctel-citrico" tone="olive">
          <BackdropQuote>«{differentiation.quote}»</BackdropQuote>
        </FixedBackdrop>
      )}
    </>
  );
}

/** El servicio en fotos reales: cada una entra desde su costado. */
function ServicePhotos() {
  return (
    <div className="container-site grid gap-4 overflow-x-clip pb-8 md:grid-cols-2 md:gap-6">
      {(["moza-mesa", "dos-en-la-barra"] as const).map((id, i) => (
        <Reveal key={id} variant={i === 0 ? "left" : "right"}>
          <div className="parallax-inner relative aspect-[3/2] overflow-hidden rounded-2xl">
            <Photo id={id} fill sizes="(min-width: 768px) 45vw, 100vw" />
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/** Bloque de 3 ítems numerados (identidad del nombre, experiencia del cliente). */
function ItemsTrio({
  block,
  eyebrow,
  photo,
}: {
  block: SiteContentBlock;
  eyebrow: string;
  photo?: PhotoId;
}) {
  if (!block.items?.length) return null;
  return (
    <section aria-label={block.title ?? eyebrow} className="py-16 md:py-24">
      <div className="container-site">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow rule-ornament mb-4 text-olive">{eyebrow}</p>
          <h2 className="text-h2">{block.title}</h2>
          {block.content && <p className="mt-5 text-lead text-muted-foreground">{block.content}</p>}
        </Reveal>
        {photo && (
          <Reveal variant="clip" className="mt-12">
            <div className="parallax-inner relative aspect-[4/3] overflow-hidden rounded-2xl sm:aspect-[21/9]">
              <Photo id={photo} fill sizes="(min-width: 1344px) 1248px, 100vw" />
            </div>
          </Reveal>
        )}
        <ol className="mt-6 grid gap-4 md:mt-8 md:grid-cols-3 md:gap-6">
          {block.items.map((item, i) => (
            <Reveal
              as="li"
              key={item.title}
              delay={staggerDelay(i)}
              className="rounded-2xl bg-[color-mix(in_oklab,var(--color-olive)_9%,var(--color-cream))] p-7 md:p-8"
            >
              <p className="font-serif text-2xl text-olive tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-3 font-serif text-h3">{item.title}</h3>
              <p className="mt-3 text-muted-foreground">{item.description}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * La historia: el texto en una columna y, en la otra, fotos del lugar que entran desde el
 * costado mientras se lee (en mobile, una columna). Abajo, el merchandising de la marca
 * (a pedido del cliente, aunque la bajada diga "Vermú"). La cita va en un fondo fijo.
 */
function History({ block }: { block: SiteContentBlock }) {
  const paragraphs = toParagraphs(block.content);
  const photos: PhotoId[] = ["patio-barra-hiedra", "flores", "macarons-invitada"];
  return (
    <section aria-label={block.title ?? "Nuestra historia"} className="py-16 md:py-24">
      <div className="container-site grid gap-12 md:grid-cols-12 md:gap-16">
        <div className="flex flex-col gap-6 text-lead md:col-span-6">
          {paragraphs.map((paragraph, i) => (
            <Reveal
              as="p"
              key={i}
              delay={staggerDelay(i)}
              className={i === 0 ? "text-foreground" : "text-muted-foreground"}
            >
              {paragraph}
            </Reveal>
          ))}
        </div>
        <div className="flex flex-col gap-6 overflow-x-clip md:col-span-5 md:col-start-8 md:gap-10 md:pt-24">
          {photos.map((id, i) => (
            <Reveal key={id} variant={i % 2 ? "left" : "right"}>
              <div
                className={cn(
                  "parallax-inner relative overflow-hidden rounded-2xl",
                  i === 1 ? "aspect-[4/5] md:ml-[18%]" : "aspect-[4/3]",
                )}
              >
                <Photo id={id} fill sizes="(min-width: 768px) 38vw, 100vw" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
      <div className="container-site">
        <Reveal variant="scale" className="mt-14 md:mt-20">
          {block.image_path ? (
            <MediaImage
              path={block.image_path}
              alt={block.title ?? "Nuestra historia"}
              placeholderLabel={block.title ?? "Nuestra historia"}
              sizes="(min-width: 1344px) 1248px, 100vw"
              className="aspect-[4/3] rounded-2xl sm:aspect-[1580/672]"
            />
          ) : (
            <MediaImage
              fallback={BRAND_IMAGES.merchandising}
              alt="Merchandising de En Compañía: delantal, taza, carta, tarjeta, vaso, bolsa y café para llevar"
              placeholderLabel="Nuestra marca"
              sizes="(min-width: 1344px) 1248px, 100vw"
              className="aspect-[1580/672] rounded-2xl"
            />
          )}
        </Reveal>
      </div>
    </section>
  );
}

/** Texto editorial largo (la cita va aparte, en un fondo fijo). */
function EditorialText({ block }: { block: SiteContentBlock }) {
  const paragraphs = toParagraphs(block.content);
  return (
    <section aria-label={block.title ?? undefined} className="py-16 md:py-24">
      <div className="container-site">
        {block.title && (
          <Reveal className="mx-auto mb-10 max-w-3xl">
            <h2 className="text-h2">{block.title}</h2>
          </Reveal>
        )}
        <div className="mx-auto flex max-w-3xl flex-col gap-6 text-lead">
          {paragraphs.map((paragraph, i) => (
            <Reveal
              as="p"
              key={i}
              delay={staggerDelay(i)}
              className={i === 0 ? "text-foreground" : "text-muted-foreground"}
            >
              {paragraph}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
