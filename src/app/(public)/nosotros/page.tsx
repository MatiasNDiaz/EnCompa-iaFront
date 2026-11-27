import type { Metadata } from "next";

import { LOCAL_PHOTOS } from "@/assets/local";
import { Pic, type PicSource } from "@/components/editorial/pic";
import { DetailStrip } from "@/components/editorial/detail-strip";
import { PhotoDuo } from "@/components/editorial/photo-duo";
import { PhotoTriptych } from "@/components/editorial/photo-triptych";
import { PolaroidStack } from "@/components/editorial/polaroid-stack";
import { PullQuote } from "@/components/editorial/pull-quote";
import { Section } from "@/components/editorial/section";
import { Reveal } from "@/components/motion/reveal";
import { BackdropQuote, FixedBackdrop } from "@/components/public/fixed-backdrop";
import { PageBanner } from "@/components/public/page-banner";
import { BrandLogo } from "@/components/shared/brand-logo";
import { staggerDelay } from "@/config/motion";
import { TEXTS } from "@/content/texts";
import { getSiteContent, type SiteContentBlock } from "@/features/institutional/queries";
import { toParagraphs } from "@/lib/text";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Nuestra historia",
  description:
    "Una familia que llegó desde Suiza y encontró en La Cumbre un lugar para echar raíces.",
  alternates: { canonical: "/nosotros" },
};

/**
 * Nosotros (Prompt 14): banner → historia en 3 capítulos → fondo fijo con la cita (el
 * único de la página) → qué significa En Compañía → esencia (su único lugar en el sitio)
 * → misión y visión → valores (su único lugar) → la experiencia → la diferencia.
 * Superficies alternadas: nunca dos iguales seguidas. Textos oficiales sin cambios.
 */
export default async function AboutPage() {
  const content = await getSiteContent();
  const { history, essence, mission, vision, values, differentiation, name_meaning, experience } =
    content;

  return (
    <>
      <PageBanner photo="grupo-barra" title="Nosotros" intro={TEXTS.historyLead} />

      {history && <History block={history} />}

      {history?.quote && (
        <FixedBackdrop photo="salon-lleno">
          <BackdropQuote>«{history.quote}»</BackdropQuote>
        </FixedBackdrop>
      )}

      {name_meaning && <NameMeaning block={name_meaning} />}

      {essence && (
        <Section surface="cream" aria-labelledby="esencia" className="overflow-x-clip">
          <div className="container-site grid items-center gap-12 md:grid-cols-12 md:gap-16">
            <div className="mx-auto w-full max-w-sm md:col-span-4 md:max-w-none">
              <PhotoDuo
                main={{
                  image: LOCAL_PHOTOS.platoHuevosBenedictinos,
                  alt: "Huevos benedictinos sobre pan tostado, con flores y brotes",
                }}
                accent="cafe-filtrado"
              />
            </div>
            <div className="md:col-span-7 md:col-start-6">
              <Reveal variant="right">
                <h2 id="esencia" className="text-h2">
                  {essence.title}
                </h2>
              </Reveal>
              <div className="mt-6 flex flex-col gap-4 text-muted-foreground">
                {toParagraphs(essence.content).map((paragraph, i) => (
                  <Reveal as="p" key={i} variant="right" delay={staggerDelay(i)}>
                    {paragraph}
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </Section>
      )}

      {(mission || vision) && (
        <Section surface="terracotta" aria-label="Misión y visión">
          <div className="container-site grid gap-10 md:grid-cols-2 md:gap-20">
            {[mission, vision].filter(Boolean).map((block, i) => (
              <Reveal
                key={block!.section}
                variant={i ? "right" : "left"}
                className="border-t border-cream/40 pt-6"
              >
                <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">
                  {block!.title}
                </h2>
                <p className="mt-4 font-serif text-[1.35rem] leading-snug md:text-[1.9rem]">
                  {block!.content}
                </p>
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      {values?.items && values.items.length > 0 && (
        <Section surface="olive" aria-labelledby="valores">
          <div className="container-site">
            <Reveal className="flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
              <h2 id="valores" className="text-h2">
                {values.title}
              </h2>
              <BrandLogo variant="seal" decorative className="w-28 opacity-80 md:w-36" />
            </Reveal>
            <ol className="mt-8 grid gap-x-12 gap-y-6 sm:grid-cols-2 md:mt-10 md:gap-y-8 lg:grid-cols-3">
              {values.items.map((item, i) => (
                <Reveal
                  as="li"
                  key={item.title}
                  delay={staggerDelay(i)}
                  className="border-t border-cream/30 pt-6"
                >
                  <p className="font-serif text-lg tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-2 font-sans text-sm font-semibold tracking-[0.14em]">
                    {item.title}
                  </h3>
                  <p className="mt-3">{item.description}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </Section>
      )}

      {experience && <Experience block={experience} />}

      {differentiation && <Differentiation block={differentiation} />}
    </>
  );
}

/**
 * La historia en 3 capítulos (los 5 párrafos oficiales, sin cambiar una palabra):
 * I. el comienzo (polaroids) · II. Suiza y La Cumbre · III. el lugar (los dueños).
 * Letra capital en el primer párrafo; un número romano fino acompaña cada capítulo.
 */
function History({ block }: { block: SiteContentBlock }) {
  const p = toParagraphs(block.content);
  type Chapter = { paragraphs: string[]; photo: PicSource | PicSource[] };
  const chapters = (
    [
      { paragraphs: p.slice(0, 1), photo: ["patio-barra-hiedra", "macarons-invitada"] },
      { paragraphs: p.slice(1, 3), photo: "cartel-toldos" },
      { paragraphs: p.slice(3), photo: "flores" },
    ] satisfies Chapter[]
  ).filter((c) => c.paragraphs.length > 0) as Chapter[];

  return (
    <Section surface="cream" aria-labelledby="historia" className="overflow-x-clip">
      <div className="container-site">
        <Reveal className="max-w-3xl">
          <h2 id="historia" className="text-h2">
            {block.title}
          </h2>
        </Reveal>

        <div className="mt-10 flex flex-col gap-12 md:mt-12 md:gap-14">
          {chapters.map((chapter, i) => {
            const photoRight = i % 2 === 0;
            return (
              <div key={i} className="grid items-center gap-10 md:grid-cols-12 md:gap-16">
                <div
                  className={cn(
                    "relative md:col-span-6",
                    photoRight ? "md:col-start-1" : "md:order-2 md:col-start-7",
                  )}
                >
                  {/* Contador del capítulo, solo decorativo. */}
                  <span
                    aria-hidden
                    className="absolute -top-2 left-0 font-serif text-sm tracking-[0.3em] text-caramel md:top-1 md:-left-10"
                  >
                    {["I", "II", "III"][i]}
                  </span>
                  <div className="flex flex-col gap-4 pt-6 md:gap-5 md:pt-0 md:text-lead">
                    {chapter.paragraphs.map((paragraph, j) => (
                      <Reveal
                        as="p"
                        key={j}
                        variant={photoRight ? "left" : "right"}
                        delay={staggerDelay(j)}
                        className={cn(
                          i === 0 && j === 0 ? "drop-cap text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {paragraph}
                      </Reveal>
                    ))}
                  </div>
                </div>
                <div
                  className={cn(
                    "md:col-span-5",
                    photoRight ? "md:col-start-8" : "md:order-1 md:col-start-1",
                  )}
                >
                  {Array.isArray(chapter.photo) ? (
                    <PolaroidStack
                      items={chapter.photo}
                      className="mx-auto max-w-[19rem] md:max-w-sm"
                    />
                  ) : (
                    <Reveal variant={photoRight ? "right" : "left"}>
                      <div
                        className={cn(
                          "parallax-inner relative overflow-hidden rounded-[5px]",
                          chapter.photo === "flores"
                            ? "aspect-[3/2] md:aspect-[5/4]"
                            : "aspect-[3/2] md:aspect-[4/3]",
                        )}
                      >
                        <Pic source={chapter.photo} sizes="(min-width: 768px) 38vw, 100vw" />
                      </div>
                    </Reveal>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}

/** ¿Qué significa En Compañía?: 3 palabras grandes, sin tarjetas (crema profundo: el fondo fijo de arriba ya es oscuro). */
function NameMeaning({ block }: { block: SiteContentBlock }) {
  if (!block.items?.length) return null;
  return (
    <Section surface="cream-deep" aria-labelledby="significado" className="overflow-x-clip">
      <div className="container-site">
        <div className="grid items-center gap-10 md:grid-cols-12 md:gap-16">
          <Reveal variant="left" className="md:col-span-5">
            <div className="parallax-inner relative aspect-[3/2] overflow-hidden rounded-[5px] md:aspect-[4/3]">
              <Pic source="barra-ventana" sizes="(min-width: 768px) 38vw, 100vw" />
            </div>
          </Reveal>
          <Reveal variant="right" className="md:col-span-6 md:col-start-7">
            <h2 id="significado" className="text-h2">
              {block.title}
            </h2>
            {block.content && (
              <p className="mt-5 text-lead text-muted-foreground">{block.content}</p>
            )}
          </Reveal>
        </div>
        <ol className="mt-12 grid gap-8 md:mt-16 md:grid-cols-3 md:gap-0 md:divide-x md:divide-caramel/70">
          {block.items.map((item, i) => (
            <Reveal
              as="li"
              key={item.title}
              delay={staggerDelay(i)}
              className="border-t border-caramel/70 pt-6 md:border-t-0 md:px-8 md:pt-0 md:first:pl-0 md:last:pr-0"
            >
              <h3 className="font-serif text-[clamp(2rem,1.5rem+1.6vw,2.9rem)] leading-none italic">
                {item.title}
              </h3>
              <p className="mt-4 text-muted-foreground">{item.description}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </Section>
  );
}

/** La experiencia: cada momento (Bienvenido · A gusto · Con ganas de volver) con su foto. */
function Experience({ block }: { block: SiteContentBlock }) {
  if (!block.items?.length) return null;
  const photos: PicSource[] = ["moza-ofreciendo", "ofreciendo-bocados", "dos-en-la-barra"];
  return (
    <Section surface="cream" aria-labelledby="experiencia" className="overflow-x-clip">
      <div className="container-site">
        <Reveal className="max-w-2xl">
          <h2 id="experiencia" className="text-h2">
            {block.title}
          </h2>
          {block.content && <p className="mt-4 text-lead text-muted-foreground">{block.content}</p>}
        </Reveal>
        <div className="mt-10 md:mt-14">
          <PhotoTriptych
            label={block.title ?? "La experiencia"}
            items={block.items.slice(0, 3).map((item, i) => ({
              source: photos[i],
              content: (
                <>
                  <h3 className="font-serif text-h3">{item.title}</h3>
                  <p className="mt-2 text-muted-foreground">{item.description}</p>
                </>
              ),
            }))}
          />
        </div>
        {/* Más del servicio en el salón: mozos y mozas trabajando. */}
        <div className="mt-10 md:mt-14">
          <DetailStrip
            label="El servicio en el salón"
            items={[
              "mozo-bandeja",
              "bandeja-aperitivos",
              "sirviendo-aperitivo",
              "mozo-ventanas",
              "camisa-salon",
            ]}
          />
        </div>
      </div>
    </Section>
  );
}

/** La diferencia está en los detalles: texto + foto, con la cita oficial adentro. */
function Differentiation({ block }: { block: SiteContentBlock }) {
  const paragraphs = toParagraphs(block.content);
  return (
    <Section surface="cream-deep" aria-labelledby="diferencia" className="overflow-x-clip">
      <div className="container-site grid gap-12 md:grid-cols-12 md:gap-16">
        <div className="md:col-span-7">
          <Reveal variant="left">
            <h2 id="diferencia" className="text-h2">
              {block.title}
            </h2>
          </Reveal>
          <div className="mt-6 flex flex-col gap-4 text-muted-foreground">
            {paragraphs.map((paragraph, i) => (
              <Reveal as="p" key={i} variant="left" delay={staggerDelay(i)}>
                {paragraph}
              </Reveal>
            ))}
          </div>
          {block.quote && (
            <PullQuote size="md" className="mt-10">
              {block.quote}
            </PullQuote>
          )}
        </div>
        <Reveal variant="right" className="md:col-span-4 md:col-start-9 md:pt-16">
          <div className="parallax-inner relative aspect-[3/2] overflow-hidden rounded-[5px] md:aspect-[4/5]">
            <Pic source="coctel-citrico" sizes="(min-width: 768px) 30vw, 100vw" />
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
