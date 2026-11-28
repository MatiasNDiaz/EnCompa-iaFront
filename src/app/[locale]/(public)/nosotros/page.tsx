import type { Metadata } from "next";

import { LOCAL_PHOTOS } from "@/assets/local";
import { FORMATION_PHOTOS } from "@/assets/sesion";
import { Pic, type PicSource } from "@/components/editorial/pic";
import { DetailStrip } from "@/components/editorial/detail-strip";
import { PhotoTriptych } from "@/components/editorial/photo-triptych";
import { PolaroidStack } from "@/components/editorial/polaroid-stack";
import { PullQuote } from "@/components/editorial/pull-quote";
import { Section } from "@/components/editorial/section";
import { SectionTitle } from "@/components/editorial/section-title";
import { Reveal } from "@/components/motion/reveal";
import { BackdropQuote, FixedBackdrop } from "@/components/public/fixed-backdrop";
import { PageBanner } from "@/components/public/page-banner";
import { BrandLogo } from "@/components/shared/brand-logo";
import { staggerDelay } from "@/config/motion";
import { getSiteContent, type SiteContentBlock } from "@/features/institutional/queries";
import { toParagraphs } from "@/lib/text";
import { pageMetadata } from "@/i18n/metadata";
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/nosotros">): Promise<Metadata> {
  return pageMetadata((await params).locale, "/nosotros", "about");
}

/**
 * Nosotros (Prompt 15). Patrón de fondos: banner → BLANCO → color → BLANCO → … → BLANCO:
 *
 *   historia (crema) · cita en el fondo fijo · qué significa En Compañía (crema) ·
 *   misión y visión (terracota) · esencia + la diferencia (crema, filas foto/texto
 *   alternadas) · valores (verde) · la experiencia (crema)
 *
 * Misión (terracota) y valores (verde) ya no van pegadas. Textos oficiales sin cambios.
 */
export default async function AboutPage() {
  const [t, content] = await Promise.all([getTranslations("about"), getSiteContent()]);
  const { history, essence, mission, vision, values, differentiation, name_meaning, experience } =
    content;

  return (
    <>
      {/* Los chicos riendo en el sillón (pedido de Mati: intercambiada con Formación). */}
      <PageBanner
        photo={{
          image: FORMATION_PHOTOS.banner.image,
          alt: FORMATION_PHOTOS.banner.alt,
          altKey: "formation.banner",
        }}
        title={t("bannerTitle")}
        intro={t("historyLead")}
      />

      {history && <History block={history} />}

      {history?.quote && (
        <FixedBackdrop photo="salon-lleno">
          <BackdropQuote>
            <span lang={history.lang}>«{history.quote}»</span>
          </BackdropQuote>
        </FixedBackdrop>
      )}

      {name_meaning && <NameMeaning block={name_meaning} />}

      {(mission || vision) && <MissionVision blocks={[mission, vision]} />}

      {(essence || differentiation) && (
        <EssenceAndDifference essence={essence} differentiation={differentiation} />
      )}

      {values?.items && values.items.length > 0 && (
        // Oliva liso con pocas tazas, copas y platos blancos de fondo (pedido de Mati).
        <Section surface="olive" aria-labelledby="valores" className="pattern-blanco">
          <div className="container-site">
            <SectionTitle id="valores" lang={values.lang}>
              {values.title}
            </SectionTitle>
            <ol className="mt-12 grid gap-x-12 gap-y-6 sm:grid-cols-2 md:mt-14 md:gap-y-8 lg:grid-cols-3">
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
                  <h3
                    lang={values.lang}
                    className="mt-2 font-sans text-sm font-semibold tracking-[0.14em]"
                  >
                    {item.title}
                  </h3>
                  <p lang={values.lang} className="mt-3">
                    {item.description}
                  </p>
                </Reveal>
              ))}
            </ol>
            <BrandLogo
              variant="seal"
              decorative
              className="mx-auto mt-14 w-24 opacity-70 md:mt-16 md:w-28"
            />
          </div>
        </Section>
      )}

      {experience && <Experience block={experience} />}
    </>
  );
}

/**
 * Misión y visión sobre terracota (referencia de Mati: foto · texto centrado · foto).
 * En mobile, el texto y debajo las dos fotos lado a lado.
 */
function MissionVision({ blocks }: { blocks: (SiteContentBlock | undefined)[] }) {
  const t = useTranslations("about");
  const items = blocks.filter((b): b is SiteContentBlock => Boolean(b));
  return (
    <Section surface="terracotta" aria-label={t("missionVisionLabel")} className="overflow-x-clip">
      <div className="container-site grid items-center gap-10 md:grid-cols-12 md:gap-10">
        <Reveal variant="left" className="hidden md:col-span-3 md:block">
          <div className="relative aspect-[3/4] overflow-hidden rounded-[5px]">
            <Pic source="latte-cerca" sizes="(min-width: 1344px) 300px, 24vw" />
          </div>
        </Reveal>
        <div className="flex flex-col gap-12 md:col-span-6 md:gap-14">
          {items.map((block) => (
            <div key={block.section}>
              <SectionTitle id={block.section} lang={block.lang}>
                {block.title}
              </SectionTitle>
              <Reveal
                as="p"
                lang={block.lang}
                className="mx-auto mt-6 max-w-xl text-center font-serif text-[1.35rem] leading-snug md:text-[1.7rem]"
              >
                {block.content}
              </Reveal>
            </div>
          ))}
        </div>
        <Reveal variant="right" className="hidden md:col-span-3 md:block">
          <div className="relative aspect-[3/4] overflow-hidden rounded-[5px]">
            <Pic source="copas-lampara" sizes="(min-width: 1344px) 300px, 24vw" />
          </div>
        </Reveal>
        <div className="grid grid-cols-2 gap-3 md:hidden">
          {(["latte-cerca", "copas-lampara"] as const).map((id) => (
            <div key={id} className="relative aspect-[3/4] overflow-hidden rounded-[5px]">
              <Pic source={id} sizes="48vw" />
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

/**
 * La esencia ("Calidad en cada detalle") y "La diferencia está en los detalles", en filas
 * alternadas (referencia de Mati): texto con el título centrado | foto a sangre, y
 * después foto | texto. Las dos hablan del cuidado en los detalles.
 */
function EssenceAndDifference({
  essence,
  differentiation,
}: {
  essence?: SiteContentBlock;
  differentiation?: SiteContentBlock;
}) {
  const t = useTranslations("about");
  const tp = useTranslations("photos");
  const rows = [
    essence && {
      id: "esencia",
      block: essence,
      photo: {
        image: LOCAL_PHOTOS.platoHuevosBenedictinos,
        alt: tp("local.platoHuevosBenedictinos"),
      } as PicSource,
      icon: "taza" as const,
    },
    differentiation && {
      id: "diferencia",
      block: differentiation,
      photo: "coctel-citrico" as PicSource,
      icon: "copa" as const,
    },
  ].filter((r): r is NonNullable<typeof r> => Boolean(r));

  return (
    // Compacto (pedido de Mati: cada fila tiene que entrar en una pantalla): foto dentro
    // del contenedor, a lo sumo 30 rem de alto, y el texto un punto más chico.
    <Section surface="cream" aria-label={t("essenceLabel")} className="overflow-x-clip">
      <div className="container-site flex flex-col gap-16 md:gap-20">
        {rows.map((row, i) => {
          const photoLeft = i % 2 === 1;
          return (
            <div
              key={row.id}
              className="grid items-center gap-8 md:grid-cols-12 md:gap-12 lg:gap-16"
              aria-labelledby={row.id}
              role="group"
            >
              <Reveal
                variant={photoLeft ? "left" : "right"}
                className={cn(
                  "md:col-span-5",
                  photoLeft ? "md:order-1" : "md:order-2 md:col-start-8",
                )}
              >
                <div className="relative aspect-[4/3] max-h-[30rem] overflow-hidden rounded-[5px] md:aspect-[4/5]">
                  <Pic
                    source={row.photo}
                    sizes="(min-width: 1344px) 520px, (min-width: 768px) 40vw, 100vw"
                  />
                </div>
              </Reveal>
              <div
                className={cn(
                  "md:col-span-7",
                  photoLeft ? "md:order-2" : "md:order-1 md:col-start-1",
                )}
              >
                <SectionTitle id={row.id} icon={row.icon} lang={row.block.lang}>
                  {row.block.title}
                </SectionTitle>
                <div
                  lang={row.block.lang}
                  className="mx-auto mt-6 flex max-w-[62ch] flex-col gap-3 text-[0.95rem] leading-relaxed text-muted-foreground"
                >
                  {toParagraphs(row.block.content).map((paragraph, j) => (
                    <Reveal as="p" key={j} delay={staggerDelay(j)}>
                      {paragraph}
                    </Reveal>
                  ))}
                </div>
                {row.block.quote && (
                  <PullQuote size="md" lang={row.block.lang} className="mx-auto mt-8 max-w-[62ch]">
                    {row.block.quote}
                  </PullQuote>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

/**
 * La historia en 3 capítulos (los 5 párrafos oficiales, sin cambiar una palabra):
 * I. el comienzo (polaroids) · II. Suiza y La Cumbre · III. el lugar (los dueños).
 * Letra capital en el primer párrafo; un número romano fino acompaña cada capítulo.
 */
function History({ block }: { block: SiteContentBlock }) {
  const contentLang = block.lang;
  const p = toParagraphs(block.content);
  // photo: una foto · [varias]: polaroids.
  type Chapter = { paragraphs: string[]; photo: PicSource | PicSource[] };
  const chapters = (
    [
      { paragraphs: p.slice(0, 1), photo: ["patio-barra-hiedra", "macarons-invitada"] },
      // "Somos una familia que llegó desde Suiza…": los dueños y su hijo brindando.
      { paragraphs: p.slice(1, 3), photo: "familia-brindis" },
      { paragraphs: p.slice(3), photo: "flores" },
    ] satisfies Chapter[]
  ).filter((c) => c.paragraphs.length > 0) as Chapter[];

  return (
    <Section surface="cream" aria-labelledby="historia" className="overflow-x-clip">
      <div className="container-site">
        <SectionTitle id="historia" lang={contentLang}>
          {block.title}
        </SectionTitle>

        <div className="mt-12 flex flex-col gap-12 md:mt-16 md:gap-14">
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
                  <div
                    lang={contentLang}
                    className="flex flex-col gap-4 pt-6 md:gap-5 md:pt-0 md:text-lead"
                  >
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
                    // La familia, más grande: ocupa toda su mitad, hasta el texto (pedido de Mati).
                    chapter.photo === "familia-brindis" ? "md:col-span-6" : "md:col-span-5",
                    photoRight ? "md:col-start-8" : "md:order-1 md:col-start-1",
                  )}
                >
                  {Array.isArray(chapter.photo) ? (
                    <PolaroidStack
                      items={chapter.photo}
                      className="mx-auto max-w-[21rem] md:max-w-[27rem] lg:max-w-[30rem]"
                    />
                  ) : (
                    <Reveal variant={photoRight ? "right" : "left"}>
                      <div
                        className={cn(
                          "parallax-inner relative overflow-hidden rounded-[5px]",
                          chapter.photo === "flores"
                            ? "aspect-[3/2] md:aspect-[5/4]"
                            : chapter.photo === "familia-brindis"
                              ? "aspect-[3/2] md:aspect-[4/3]"
                              : "aspect-[3/2]",
                        )}
                      >
                        <Pic source={chapter.photo} sizes="(min-width: 768px) 50vw, 100vw" />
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

/** ¿Qué significa En Compañía?: título centrado, la foto de la barra y 3 palabras grandes. */
function NameMeaning({ block }: { block: SiteContentBlock }) {
  const contentLang = block.lang;
  if (!block.items?.length) return null;
  return (
    <Section surface="cream" aria-labelledby="significado" className="overflow-x-clip">
      <div className="container-site">
        <SectionTitle
          id="significado"
          intro={block.content}
          lang={contentLang}
          introLang={contentLang}
        >
          {block.title}
        </SectionTitle>
        <Reveal variant="clip" className="mx-auto mt-12 max-w-5xl md:mt-16">
          <div className="parallax-inner relative aspect-[3/2] overflow-hidden rounded-[5px] md:aspect-[21/9]">
            <Pic source="barra-ventana" sizes="(min-width: 1100px) 1024px, 100vw" />
          </div>
        </Reveal>
        <ol className="mx-auto mt-12 grid max-w-5xl gap-8 text-center md:mt-14 md:grid-cols-3 md:gap-0 md:divide-x md:divide-caramel/70">
          {block.items.map((item, i) => (
            <Reveal
              as="li"
              key={item.title}
              delay={staggerDelay(i)}
              className="border-t border-caramel/70 pt-6 md:border-t-0 md:px-8 md:pt-0"
            >
              <h3
                lang={contentLang}
                className="font-serif text-[clamp(2rem,1.5rem+1.6vw,2.9rem)] leading-none italic"
              >
                {item.title}
              </h3>
              <p lang={contentLang} className="mt-4 text-muted-foreground">
                {item.description}
              </p>
            </Reveal>
          ))}
        </ol>
      </div>
    </Section>
  );
}

/** La experiencia: cada momento (Bienvenido · A gusto · Con ganas de volver) con su foto. */
function Experience({ block }: { block: SiteContentBlock }) {
  const t = useTranslations("about");
  const contentLang = block.lang;
  if (!block.items?.length) return null;
  // Bienvenido: los dos chicos en la barra · A gusto: la moza sirviendo a la mesa · Con
  // ganas de volver: la gente en el patio, bajo el cartel.
  const photos: PicSource[] = ["dos-en-la-barra", "moza-mesa", "patio-gente"];
  return (
    <Section surface="cream" aria-labelledby="experiencia" className="overflow-x-clip">
      <div className="container-site">
        <SectionTitle
          id="experiencia"
          intro={block.content}
          lang={contentLang}
          introLang={contentLang}
        >
          {block.title}
        </SectionTitle>
        <div className="mt-12 md:mt-16">
          <PhotoTriptych
            equal
            label={block.title ?? t("experienceLabel")}
            items={block.items.slice(0, 3).map((item, i) => ({
              source: photos[i],
              content: (
                <div lang={contentLang}>
                  <h3 className="font-serif text-h3">{item.title}</h3>
                  <p className="mt-2 text-muted-foreground">{item.description}</p>
                </div>
              ),
            }))}
          />
        </div>
        {/* Más del servicio en el salón: mozos y mozas trabajando. */}
        <div className="mt-10 md:mt-14">
          <DetailStrip
            label={t("serviceLabel")}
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
