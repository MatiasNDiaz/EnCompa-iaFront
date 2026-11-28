import type { Metadata } from "next";
import { Fragment } from "react";

import { ABOUT_BANNER, FORMATION_PHOTOS, KITCHEN_PHOTOS, SESSION_SPACE } from "@/assets/sesion";
import { Pic, type PicSource } from "@/components/editorial/pic";
import { RotatingPhoto } from "@/components/editorial/rotating-photo";
import { Section } from "@/components/editorial/section";
import { SectionTitle } from "@/components/editorial/section-title";
import { Reveal } from "@/components/motion/reveal";
import { FixedBackdrop } from "@/components/public/fixed-backdrop";
import { PageBanner } from "@/components/public/page-banner";
import { BrandIcon } from "@/components/shared/brand-icon";
import { LightboxGallery, type LightboxItem } from "@/components/shared/lightbox-gallery";
import { staggerDelay } from "@/config/motion";
import { SITE } from "@/config/site";
import { photo, src as photoSrc, type PhotoId } from "@/content/photos";
import { getSiteContent, type SiteContentMap } from "@/features/institutional/queries";
import { getTrainings, type Training } from "@/features/trainings/queries";
import { getMediaUrl } from "@/lib/storage/media";
import { toParagraphs } from "@/lib/text";
import { pageMetadata } from "@/i18n/metadata";
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/capacitaciones">): Promise<Metadata> {
  return pageMetadata((await params).locale, "/capacitaciones", "training");
}

/**
 * El párrafo de "Nuestra esencia" sobre el equipo, sin el "Por eso," que lo une al anterior.
 * null si no está cargado (se usa el texto de respaldo de messages).
 */
function introFrom(content: SiteContentMap) {
  const paragraph = toParagraphs(content.essence?.content).find((p) => /\b(equipo|team)\b/.test(p));
  if (!paragraph) return null;
  const text = paragraph.replace(/^(Por eso,|That's why,?)\s*/i, "");
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

const barraCafe = SESSION_SPACE.find((s) => s.id === "barra-cafe")!;

/** Fotos de cada capacitación (si el panel no cargó las suyas). */
type ModuleItem = LightboxItem & { altKey?: string };
const MODULE_PHOTOS: Record<string, { cover: PicSource; gallery: (PhotoId | ModuleItem)[] }> = {
  cafe: {
    cover: "cafe-filtrado",
    gallery: [
      {
        id: "cafe-sillon",
        type: "image",
        src: FORMATION_PHOTOS.cafe.image.src,
        alt: FORMATION_PHOTOS.cafe.alt,
        altKey: "formation.cafe",
      },
      {
        id: "cafe-cuadernos",
        type: "image",
        src: FORMATION_PHOTOS.conocimiento.image.src,
        alt: FORMATION_PHOTOS.conocimiento.alt,
        altKey: "formation.conocimiento",
      },
      {
        id: "cafe-barra",
        type: "image",
        src: barraCafe.image.src,
        alt: barraCafe.alt,
        altKey: "sesion.barra-cafe",
      },
    ],
  },
  cocteleria: {
    cover: "bartender-patio",
    gallery: ["revolviendo-gin", "midiendo-gin", "bartender-tonica"],
  },
};

type PhotoT = (key: string) => string;

/** Una foto de la tira, con el alt en el idioma de la página (`tp` = traductor de "photos"). */
const toItem = (entry: PhotoId | ModuleItem, tp: PhotoT): LightboxItem =>
  typeof entry === "string"
    ? { id: entry, type: "image", src: photoSrc(photo(entry)), alt: tp(entry) }
    : { ...entry, alt: entry.altKey ? tp(entry.altKey) : entry.alt };

/**
 * Formación (Prompt 15). Patrón de fondos: banner → BLANCO → color → BLANCO → … → BLANCO:
 *
 *   intro + Café (crema) · fondo fijo (el único) · Coctelería: título y tira de fotos
 *   (crema) · Coctelería: foto que rota y texto (espresso) · La cocina y, debajo, el equipo
 *   (crema)
 *
 * Textos oficiales: la intro sale de "Nuestra esencia", las capacitaciones de `trainings`.
 */
export default async function TrainingsPage() {
  const [t, content, trainings] = await Promise.all([
    getTranslations("training"),
    getSiteContent(),
    getTrainings(),
  ]);
  const intro = introFrom(content);
  const cafe = trainings.find((t) => t.slug === "cafe") ?? trainings[0];
  const rest = trainings.filter((t) => t !== cafe);

  return (
    <>
      {/* Todos reunidos en el patio, uno de espaldas con el logo (pedido de Mati:
          intercambiada con Nosotros). */}
      <PageBanner
        photo={{ image: ABOUT_BANNER.image, alt: ABOUT_BANNER.alt, altKey: "sesion.equipo-patio" }}
        title={t("bannerTitle")}
      />

      {/* La intro abre la sección de Café (sin bloque de color pegado al banner). */}
      {cafe && (
        <TrainingModule
          training={cafe}
          surface="cream"
          intro={intro ?? t("introFallback")}
          introLang={intro ? content.essence?.lang : undefined}
        />
      )}

      {rest.length > 0 && <FixedBackdrop photo="preparando-copas" short />}

      {/* Cada capacitación siguiente: su apertura en crema (título + tira de fotos) y el
          contenido en espresso. Así entre el fondo fijo y el marrón siempre hay blanco. */}
      {rest.map((training) => (
        <Fragment key={training.id}>
          <TrainingOpening training={training} />
          <TrainingModule training={training} surface="espresso" reversed titled={false} />
        </Fragment>
      ))}

      <KitchenAndTeam />
    </>
  );
}

/** Apertura de una capacitación en crema: título centrado (dos copas) y la tira de fotos. */
function TrainingOpening({ training }: { training: Training }) {
  const t = useTranslations("training");
  const tp = useTranslations("photos");
  const contentLang = training.lang;
  const gallery = galleryOf(training, tp as PhotoT);
  return (
    <Section surface="cream" aria-labelledby={`${training.slug}-title`} className="overflow-x-clip">
      <div className="container-site">
        <SectionTitle
          id={`${training.slug}-title`}
          icon={iconOf(training)}
          lang={contentLang}
          introLang={contentLang}
          intro={
            training.subtitle && (
              <span className="font-serif text-2xl text-olive italic">{training.subtitle}</span>
            )
          }
        >
          {training.title}
        </SectionTitle>
        {gallery.length > 0 && (
          <Reveal className="mx-auto mt-12 max-w-5xl md:mt-14">
            <LightboxGallery
              label={t("photosOf", { title: training.title })}
              items={gallery}
              className="grid grid-cols-3 gap-2 md:gap-4"
              thumbClassName="aspect-[4/5] rounded-[5px] md:aspect-[4/3]"
              sizes="(min-width: 1100px) 340px, 33vw"
            />
          </Reveal>
        )}
      </div>
    </Section>
  );
}

/** "COCTELERÍA | TÉCNICA, CREATIVIDAD Y PERSONALIDAD" → "Técnica, creatividad y personalidad". */
function smallTitle(title: string) {
  const part = (title.split("|")[1] ?? title).trim();
  const lower = part.toLocaleLowerCase("es");
  return lower.charAt(0).toLocaleUpperCase("es") + lower.slice(1);
}

const iconOf = (training: Training) => (training.slug === "cocteleria" ? "copa" : "taza");

/** Fotos de una capacitación: las del panel o, si no hay, las de la sesión. */
function galleryOf(training: Training, tp: PhotoT): LightboxItem[] {
  const cms: LightboxItem[] = training.training_images.map((image) => ({
    id: image.id,
    type: "image",
    src: getMediaUrl(image.image_path)!,
    alt: image.alt_text,
  }));
  return cms.length > 0
    ? cms
    : (MODULE_PHOTOS[training.slug]?.gallery ?? []).map((g) => toItem(g, tp));
}

/**
 * Después de Coctelería (pedido de Mati): primero "La cocina", con un título del mismo peso
 * que Café y Coctelería, y abajo el equipo ("Más que un café o un bar…") con la foto grupal y
 * el compromiso oficial. Van en la misma banda crema: entre dos cremas no puede haber una
 * seguida de otra (patrón blanco/color/blanco). La tira de fotos del servicio va solo en
 * Nosotros, a pedido: no repetir la misma sección en dos páginas.
 */
function KitchenAndTeam() {
  const t = useTranslations("training");
  const tp = useTranslations("photos");
  return (
    <Section surface="cream" aria-labelledby="cocina" className="overflow-x-clip">
      <div className="container-site">
        {/* La cocina: en zigzag, la foto y la frase en una misma tarjeta blanca. Cada foto
            alterna entre dos de la cocina. Los textos son del oficial "Nuestra esencia". */}
        <div className="mx-auto max-w-5xl">
          <SectionTitle id="cocina" icon="plato">
            {t("kitchen.title")}
          </SectionTitle>
          <div className="mt-12 flex flex-col gap-14 md:mt-14 md:gap-16">
            <KitchenRow
              photos={[kitchenPhoto("cocina-equipo"), kitchenPhoto("cocina-bandejas")]}
              icon="taza"
            >
              {t("kitchen.before")}
            </KitchenRow>
            <KitchenRow
              photos={[kitchenPhoto("cocina-salsa"), kitchenPhoto("cocina-mesada")]}
              icon="plato"
              reversed
            >
              {t("kitchen.starts")}
            </KitchenRow>
          </div>
        </div>

        <div className="mt-24 md:mt-32">
          <SectionTitle id="equipo">{t("team.title")}</SectionTitle>
          <Reveal variant="clip" className="mt-12 md:mt-14">
            <figure>
              <div className="parallax-inner relative aspect-[4/3] overflow-hidden rounded-[5px] md:aspect-[21/9]">
                <Pic
                  source={{
                    image: FORMATION_PHOTOS.completo.image,
                    alt: tp("formation.completo"),
                  }}
                  sizes="(min-width: 1344px) 1248px, 100vw"
                />
              </div>
              <figcaption className="mx-auto mt-6 max-w-3xl text-center font-serif text-[clamp(1.35rem,1.1rem+0.9vw,1.85rem)] leading-snug text-balance italic">
                {t("team.commitment")}
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}

/** Una foto de la cocina, con su alt en el idioma de la página. */
function kitchenPhoto(id: (typeof KITCHEN_PHOTOS)[number]["id"]): PicSource {
  const photo = KITCHEN_PHOTOS.find((p) => p.id === id)!;
  return { image: photo.image, alt: photo.alt, altKey: `sesion.${photo.id}` };
}

/**
 * Una fila de "En la cocina": una tarjeta blanca con la foto (que alterna entre dos) y la
 * frase al lado, sin nada encima de la foto (pedido de Mati). `reversed`: la foto a la
 * derecha (zigzag). En mobile, la foto arriba y la frase abajo, en la misma tarjeta.
 */
function KitchenRow({
  photos,
  icon,
  reversed = false,
  children,
}: {
  photos: PicSource[];
  icon: "taza" | "plato";
  reversed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Reveal
      variant={reversed ? "right" : "left"}
      className="grid overflow-hidden rounded-[6px] bg-white shadow-[0_26px_50px_-28px_rgb(30_22_16/0.45)] md:grid-cols-12"
    >
      <RotatingPhoto
        items={photos}
        interval={3600}
        sizes="(min-width: 1024px) 600px, 100vw"
        className={cn(
          "aspect-[4/3] md:col-span-7 md:row-start-1",
          reversed ? "md:col-start-6" : "md:col-start-1",
        )}
      />
      <div
        className={cn(
          "flex flex-col items-start justify-center gap-4 px-7 py-8 md:col-span-5 md:row-start-1 md:px-10 md:py-11",
          reversed ? "md:col-start-1" : "md:col-start-8",
        )}
      >
        <BrandIcon name={icon} className="h-9 w-12 shrink-0 text-terracotta" />
        <span aria-hidden className="h-px w-12 bg-caramel" />
        <p className="font-serif text-[clamp(1.3rem,1.1rem+0.7vw,1.7rem)] leading-snug text-balance">
          {children}
        </p>
      </div>
    </Reveal>
  );
}

function TrainingModule({
  training,
  surface,
  reversed = false,
  titled = true,
  intro,
  introLang,
}: {
  training: Training;
  surface: "cream" | "espresso";
  reversed?: boolean;
  /**
   * true: el título centrado abre la sección y la tira de fotos va bajo la foto.
   * false: la apertura (título + tira) ya está en la sección crema de arriba.
   */
  titled?: boolean;
  /** Texto que abre la sección (la intro de la página, arriba de Café). */
  intro?: string;
  /** Idioma de la intro: es-AR si viene de la base. */
  introLang?: string;
}) {
  const t = useTranslations("training");
  const tp = useTranslations("photos") as PhotoT;
  const claim = useTranslations("common.brand")("claim");
  const contentLang = training.lang;
  const details = [
    { label: t("details.organization"), value: training.organization },
    { label: t("details.instructor"), value: training.instructor },
    // Solo si está cargada (la de coctelería no está confirmada: no se muestra).
    { label: t("details.certificate"), value: training.certificate_name },
  ].filter((d): d is { label: string; value: string } => Boolean(d.value));

  const own = MODULE_PHOTOS[training.slug];
  const gallery = titled ? galleryOf(training, tp) : [];
  const certificateUrl = getMediaUrl(training.certificate_image_path);
  const coverUrl = getMediaUrl(training.cover_image_path);
  const cover: PicSource | null = coverUrl
    ? { url: coverUrl, alt: training.title }
    : (own?.cover ?? null);
  // "Del grano a la taza" queda en Café; "A preparar y servir" se sacó de Coctelería
  // (Prompt 15).
  // "Del grano a la taza" (solo Café; "A preparar y servir" se sacó en el Prompt 15).
  const learn =
    training.slug === "cafe"
      ? { title: t("learn.cafe.title"), items: t.raw("learn.cafe.items") as string[] }
      : null;
  const dark = surface === "espresso";
  // Coctelería: la foto grande va rotando entre la portada y las de la tira (cada 3 s).
  const rotation: PicSource[] | null =
    training.slug === "cocteleria" && cover
      ? [cover, ...galleryOf(training, tp).map((p) => ({ url: p.src, alt: p.alt }))]
      : null;

  return (
    <Section
      surface={surface}
      untitled={!titled}
      aria-labelledby={`${training.slug}-title`}
      className="overflow-x-clip"
    >
      {intro && (
        <Reveal
          as="p"
          lang={introLang}
          className="container-site mx-auto mb-12 max-w-[60ch] text-center font-serif text-[clamp(1.3rem,1.1rem+0.7vw,1.7rem)] leading-snug md:mb-16"
        >
          {intro}
        </Reveal>
      )}
      {titled && (
        <SectionTitle
          id={`${training.slug}-title`}
          icon={iconOf(training)}
          lang={contentLang}
          introLang={contentLang}
          intro={
            training.subtitle && (
              <span className={cn("font-serif text-2xl italic", !dark && "text-olive")}>
                {training.subtitle}
              </span>
            )
          }
          className="container-site mb-12 md:mb-16"
        >
          {training.title}
        </SectionTitle>
      )}
      <div className="container-site grid items-center gap-10 md:grid-cols-12 md:gap-16">
        {cover && (
          <Reveal
            variant={reversed ? "right" : "left"}
            className={cn("md:col-span-5", reversed && "md:order-2 md:col-start-8")}
          >
            {rotation ? (
              <RotatingPhoto
                items={rotation}
                sizes="(min-width: 768px) 40vw, 100vw"
                className="aspect-[4/3] rounded-[5px] md:aspect-square"
              />
            ) : (
              <div className="parallax-inner relative aspect-[4/3] overflow-hidden rounded-[5px] md:aspect-square">
                <Pic source={cover} sizes="(min-width: 768px) 40vw, 100vw" />
              </div>
            )}
            {gallery.length > 0 && (
              <LightboxGallery
                label={t("photosOf", { title: training.title })}
                items={gallery}
                className="mt-2 grid grid-cols-3 gap-2 md:mt-3 md:gap-3"
                thumbClassName="aspect-[4/3] rounded-[4px]"
                sizes="(min-width: 768px) 13vw, 33vw"
              />
            )}
          </Reveal>
        )}

        <div
          className={cn("md:col-span-6", reversed ? "md:order-1 md:col-start-1" : "md:col-start-7")}
        >
          {/* Sin el título grande (va en la apertura crema de arriba): un título chico para
              que el bloque no quede vacío (pedido de Mati). Texto oficial: la parte del
              nombre de la capacitación después de "|" ("Técnica, creatividad y
              personalidad"); si no tiene, el nombre entero. */}
          {!titled && (
            <Reveal className="mb-7 flex items-center gap-4">
              <BrandIcon name={iconOf(training)} className="h-9 w-12 shrink-0 text-caramel" />
              <h3
                lang={contentLang}
                className="font-serif text-[clamp(1.6rem,1.2rem+1.2vw,2.2rem)] leading-tight italic"
              >
                {smallTitle(training.title)}
              </h3>
            </Reveal>
          )}
          <div lang={contentLang} className="flex flex-col gap-4 text-muted-foreground">
            {toParagraphs(training.description)
              // El claim ya está en el hero, el fondo fijo del inicio y el footer.
              .filter((paragraph) => !paragraph.includes(SITE.claim) && !paragraph.includes(claim))
              .map((paragraph, i) => (
                <Reveal
                  as="p"
                  key={i}
                  variant={reversed ? "left" : "right"}
                  delay={staggerDelay(i)}
                >
                  {paragraph}
                </Reveal>
              ))}
          </div>

          {learn && (
            <Reveal className="mt-7">
              <p className={cn("text-sm font-semibold tracking-wide", !dark && "text-olive")}>
                {learn.title}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {learn.items.map((item) => (
                  <li
                    key={item}
                    className={cn(
                      "rounded-full border px-3 py-1 text-sm",
                      dark ? "border-cream/35" : "border-olive/30",
                    )}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          {details.length > 0 && (
            <Reveal as="dl" className="mt-7 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
              {details.map((detail) => (
                <div key={detail.label}>
                  <dt className={cn("text-sm font-semibold tracking-wide", !dark && "text-olive")}>
                    {detail.label}
                  </dt>
                  <dd lang={contentLang} className="mt-1">
                    {detail.value}
                  </dd>
                </div>
              ))}
            </Reveal>
          )}

          {/* Certificado ampliable. Solo en el módulo que tiene certificación cargada; si
              todavía no hay foto, un lugar prolijo (sin inventar datos). */}
          {training.certificate_name && (
            <Reveal className="mt-7">
              {certificateUrl ? (
                <LightboxGallery
                  label={t("certificateOf", { title: training.title })}
                  items={[
                    {
                      id: `${training.id}-cert`,
                      type: "image",
                      src: certificateUrl,
                      alt: t("certificateAlt", { name: training.certificate_name }),
                    },
                  ]}
                  className="max-w-56"
                  thumbClassName="aspect-[4/3] border border-border"
                  sizes="14rem"
                />
              ) : (
                <p className="flex aspect-[4/3] max-w-56 items-center justify-center rounded-[5px] border border-dashed border-current/35 px-4 text-center text-sm opacity-80">
                  {t("certificatePending")}
                </p>
              )}
            </Reveal>
          )}
        </div>
      </div>
    </Section>
  );
}
