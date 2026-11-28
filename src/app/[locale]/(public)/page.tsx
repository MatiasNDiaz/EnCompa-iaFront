import type { Metadata } from "next";

import { ClaimScript } from "@/components/editorial/claim-script";
import { FixedBackdrop } from "@/components/public/fixed-backdrop";
import { HomeExperience } from "@/components/public/home/home-experience";
import { HomeHero } from "@/components/public/home/home-hero";
import { HomeLocation } from "@/components/public/home/home-location";
import { HomeMoments } from "@/components/public/home/home-moments";
import { HomeOffer } from "@/components/public/home/home-offer";
import { HomeTeam } from "@/components/public/home/home-team";
import { HomeToday } from "@/components/public/home/home-today";
import { HomeWelcome } from "@/components/public/home/home-welcome";
import { LocalBusinessJsonLd } from "@/components/public/local-business-jsonld";
import { getOpeningExceptions } from "@/features/hours/queries";
import { getSiteContent } from "@/features/institutional/queries";
import { getPublishedNews } from "@/features/news/queries";
import { getSiteSettings } from "@/features/settings/queries";
import { getPublishedSpecials } from "@/features/specials/queries";
import { getTrainings } from "@/features/trainings/queries";
import { alternatesFor, toLocale } from "@/i18n/metadata";

/** Título y descripción por defecto (layout); acá, la canónica y el hreflang del inicio. */
export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  return { alternates: alternatesFor("/", toLocale((await params).locale)) };
}

/**
 * Inicio (Prompt 15). Patrón de fondos: hero → BLANCO → color → BLANCO → … → BLANCO:
 *
 *   bienvenida (crema) · propuesta (verde) · momentos (crema) · foto fija con el claim ·
 *   hoy en En Compañía (crema, si hay) o, si no, la experiencia (crema) · equipo (marrón con tazas y copas) · ubicación
 *   (crema)
 *
 * "Hoy" solo aparece si hay plato del día o novedad. El equipo va SIEMPRE en marrón con el
 * patrón de íconos y la tarjeta crema (pedido de Mati, 28-11); sin "Hoy", queda pegado a la
 * foto del claim. La banda "Entrá. Recorré. Descubrí." se sacó (pedido de Mati, 28-11).
 */
export default async function HomePage() {
  const [settings, content, trainings, specials, news, exceptions] = await Promise.all([
    getSiteSettings(),
    getSiteContent(),
    getTrainings(),
    getPublishedSpecials(),
    getPublishedNews(),
    getOpeningExceptions(),
  ]);
  const special = specials[0];
  const latest = news[0];

  return (
    <>
      <LocalBusinessJsonLd settings={settings} />
      <HomeHero heroPath={settings?.hero_media_path ?? null} content={content.home_hero} />
      <HomeWelcome text={content.home_hero?.content} lang={content.home_hero?.lang} />
      <HomeOffer content={content} />
      <HomeMoments block={content.moments} />
      <FixedBackdrop photo="cartel-hiedra" wholeOnMobile>
        <ClaimScript write className="mx-auto max-w-3xl text-cream" />
      </FixedBackdrop>
      {/* Entre la foto del claim y el equipo, una sección blanca: "Hoy en En Compañía" si
          hay plato del día o novedad; si no, "La experiencia" (pedido de Mati). */}
      {special || latest ? (
        <HomeToday special={special} news={latest} />
      ) : (
        <HomeExperience block={content.experience} />
      )}
      <HomeTeam trainings={trainings} surface="espresso" />
      <HomeLocation settings={settings} exceptions={exceptions} />
    </>
  );
}
