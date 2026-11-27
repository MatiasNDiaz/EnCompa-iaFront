import type { Metadata } from "next";

import { FORMATION_PHOTOS, SESSION_SPACE } from "@/assets/sesion";
import { Pic, type PicSource } from "@/components/editorial/pic";
import { RotatingPhoto } from "@/components/editorial/rotating-photo";
import { Section, type Surface } from "@/components/editorial/section";
import { Reveal } from "@/components/motion/reveal";
import { FixedBackdrop } from "@/components/public/fixed-backdrop";
import { PageBanner } from "@/components/public/page-banner";
import { BrandIcon } from "@/components/shared/brand-icon";
import { LightboxGallery, type LightboxItem } from "@/components/shared/lightbox-gallery";
import { staggerDelay } from "@/config/motion";
import { SITE } from "@/config/site";
import { photo, src as photoSrc, type PhotoId } from "@/content/photos";
import { TEXTS } from "@/content/texts";
import { getSiteContent, type SiteContentMap } from "@/features/institutional/queries";
import { getTrainings, type Training } from "@/features/trainings/queries";
import { getMediaUrl } from "@/lib/storage/media";
import { toParagraphs } from "@/lib/text";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Formación y experiencia",
  description:
    "Detrás de cada experiencia, hay conocimiento: la formación de nuestro equipo en café y coctelería, y las personas detrás de cada encuentro.",
  alternates: { canonical: "/capacitaciones" },
};

const INTRO_FALLBACK =
  "Invertimos especialmente en la formación y capacitación de nuestro equipo. Creemos que el conocimiento se refleja en el resultado y que las personas son una parte esencial de la experiencia. Queremos que cada integrante conozca su oficio, perfeccione sus técnicas y pueda brindar una atención cálida, profesional y cercana.";

/** El párrafo de "Nuestra esencia" sobre el equipo, sin el "Por eso," que lo une al anterior. */
function introFrom(content: SiteContentMap) {
  const paragraph = toParagraphs(content.essence?.content).find((p) => p.includes("equipo"));
  if (!paragraph) return INTRO_FALLBACK;
  const text = paragraph.replace(/^Por eso,\s*/i, "");
  return text.charAt(0).toLocaleUpperCase("es") + text.slice(1);
}

const barraCafe = SESSION_SPACE.find((s) => s.id === "barra-cafe")!;

/** Fotos de cada capacitación (si el panel no cargó las suyas). */
const MODULE_PHOTOS: Record<string, { cover: PicSource; gallery: (PhotoId | LightboxItem)[] }> = {
  cafe: {
    cover: "cafe-filtrado",
    gallery: [
      {
        id: "cafe-sillon",
        type: "image",
        src: FORMATION_PHOTOS.cafe.image.src,
        alt: FORMATION_PHOTOS.cafe.alt,
      },
      {
        id: "cafe-cuadernos",
        type: "image",
        src: FORMATION_PHOTOS.conocimiento.image.src,
        alt: FORMATION_PHOTOS.conocimiento.alt,
      },
      { id: "cafe-barra", type: "image", src: barraCafe.image.src, alt: barraCafe.alt },
    ],
  },
  cocteleria: {
    cover: "bartender-patio",
    gallery: ["revolviendo-gin", "midiendo-gin", "bartender-tonica"],
  },
};

const toItem = (entry: PhotoId | LightboxItem): LightboxItem =>
  typeof entry === "string"
    ? { id: entry, type: "image", src: photoSrc(photo(entry)), alt: photo(entry).alt }
    : entry;

/**
 * Formación (Prompt 14): banner → intro + Café (crema) → fondo fijo (el único) →
 * Coctelería (espresso, espejado) → el equipo (crema). Los valores ya no se repiten acá
 * (viven en Nosotros). Textos oficiales: la intro sale de "Nuestra esencia", las
 * capacitaciones de `trainings`.
 */
export default async function TrainingsPage() {
  const [content, trainings] = await Promise.all([getSiteContent(), getTrainings()]);
  const cafe = trainings.find((t) => t.slug === "cafe") ?? trainings[0];
  const rest = trainings.filter((t) => t !== cafe);
  // Superficies de los módulos que siguen a coctelería: alternan para no repetir.
  const tail: Surface[] = ["espresso", "cream-deep"];

  return (
    <>
      <PageBanner photo="barra-en-accion" title="Detrás de cada experiencia, hay conocimiento" />

      {/* La intro abre la sección de Café (sin bloque de color pegado al banner). */}
      {cafe && (
        <TrainingModule
          training={cafe}
          surface="cream"
          reversed={false}
          intro={introFrom(content)}
        />
      )}

      {rest.length > 0 && <FixedBackdrop photo="preparando-copas" short />}

      {rest.map((training, i) => (
        <TrainingModule
          key={training.id}
          training={training}
          surface={tail[i % tail.length]}
          reversed={i % 2 === 0}
        />
      ))}

      <Team />
    </>
  );
}

/** El equipo: la foto grupal con el compromiso oficial como pie. (La tira de fotos del
 * servicio va solo en Nosotros, a pedido: no repetir la misma sección en dos páginas.) */
function Team() {
  return (
    <Section surface="cream" aria-labelledby="equipo" className="overflow-x-clip">
      <div className="container-site">
        <Reveal className="max-w-3xl">
          <h2 id="equipo" className="text-h2">
            {TEXTS.welcome}
          </h2>
        </Reveal>
        <Reveal variant="clip" className="mt-10">
          <figure>
            <div className="parallax-inner relative aspect-[4/3] overflow-hidden rounded-[5px] md:aspect-[21/9]">
              <Pic
                source={{
                  image: FORMATION_PHOTOS.completo.image,
                  alt: FORMATION_PHOTOS.completo.alt,
                }}
                sizes="(min-width: 1344px) 1248px, 100vw"
              />
            </div>
            <figcaption className="mt-6 max-w-3xl font-serif text-[clamp(1.35rem,1.1rem+0.9vw,1.85rem)] leading-snug italic">
              {TEXTS.commitment}
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </Section>
  );
}

function TrainingModule({
  training,
  surface,
  reversed,
  intro,
}: {
  training: Training;
  surface: Surface;
  reversed: boolean;
  /** Texto que abre la sección (la intro de la página, arriba de Café). */
  intro?: string;
}) {
  const details = [
    { label: "Institución", value: training.organization },
    { label: "Instructor/a", value: training.instructor },
    // Solo si está cargada (la de coctelería no está confirmada: no se muestra).
    { label: "Certificación", value: training.certificate_name },
  ].filter((d): d is { label: string; value: string } => Boolean(d.value));

  const own = MODULE_PHOTOS[training.slug];
  const cmsPhotos: LightboxItem[] = training.training_images.map((image) => ({
    id: image.id,
    type: "image",
    src: getMediaUrl(image.image_path)!,
    alt: image.alt_text,
  }));
  const gallery = cmsPhotos.length > 0 ? cmsPhotos : (own?.gallery ?? []).map(toItem);
  const certificateUrl = getMediaUrl(training.certificate_image_path);
  const coverUrl = getMediaUrl(training.cover_image_path);
  const cover: PicSource | null = coverUrl
    ? { url: coverUrl, alt: training.title }
    : (own?.cover ?? null);
  const learn =
    training.slug === "cafe"
      ? TEXTS.learn.cafe
      : training.slug === "cocteleria"
        ? TEXTS.learn.cocteleria
        : null;
  const dark = surface === "espresso";
  // Coctelería: la foto grande va rotando entre la portada y las de abajo (cada 3 s).
  const rotation: PicSource[] | null =
    training.slug === "cocteleria" && cover
      ? [
          cover,
          ...(cmsPhotos.length > 0
            ? cmsPhotos.map((p) => ({ url: p.src, alt: p.alt }))
            : (own?.gallery ?? []).map((g) =>
                typeof g === "string" ? g : { url: g.src, alt: g.alt },
              )),
        ]
      : null;

  return (
    <Section
      surface={surface}
      aria-labelledby={`${training.slug}-title`}
      className="overflow-x-clip"
    >
      {intro && (
        <Reveal
          as="p"
          className="container-site mx-auto mb-12 max-w-[60ch] text-center font-serif text-[clamp(1.3rem,1.1rem+0.7vw,1.7rem)] leading-snug md:mb-16"
        >
          {intro}
        </Reveal>
      )}
      <div className="container-site grid items-start gap-10 md:grid-cols-12 md:gap-16">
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
                label={`Fotos de ${training.title}`}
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
          <Reveal variant={reversed ? "left" : "right"}>
            <BrandIcon
              name={training.slug === "cocteleria" ? "copa" : "taza"}
              className={cn("mb-5 h-12 w-16", dark ? "text-caramel" : "text-terracotta")}
            />
            <h2 id={`${training.slug}-title`} className="text-h2">
              {training.title}
            </h2>
            {training.subtitle && (
              <p className={cn("mt-3 font-serif text-xl italic", !dark && "text-olive")}>
                {training.subtitle}
              </p>
            )}
          </Reveal>

          <div className="mt-6 flex flex-col gap-4 text-muted-foreground">
            {toParagraphs(training.description)
              // El claim ya está en el hero, el fondo fijo del inicio y el footer.
              .filter((paragraph) => !paragraph.includes(SITE.claim))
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
                  <dd className="mt-1">{detail.value}</dd>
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
                  label={`Certificado de ${training.title}`}
                  items={[
                    {
                      id: `${training.id}-cert`,
                      type: "image",
                      src: certificateUrl,
                      alt: `Certificado: ${training.certificate_name}`,
                    },
                  ]}
                  className="max-w-56"
                  thumbClassName="aspect-[4/3] border border-border"
                  sizes="14rem"
                />
              ) : (
                <p className="flex aspect-[4/3] max-w-56 items-center justify-center rounded-[5px] border border-dashed border-current/35 px-4 text-center text-sm opacity-80">
                  Certificado — foto pendiente
                </p>
              )}
            </Reveal>
          )}
        </div>
      </div>
    </Section>
  );
}
