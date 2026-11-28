import type { Metadata } from "next";

import { ClaimScript } from "@/components/editorial/claim-script";
import { rhythm } from "@/components/editorial/rhythm";
import { FixedBackdrop } from "@/components/public/fixed-backdrop";
import { HomeBand } from "@/components/public/home/home-band";
import { HomeHero } from "@/components/public/home/home-hero";
import { HomeLocation } from "@/components/public/home/home-location";
import { HomeMoments } from "@/components/public/home/home-moments";
import { hasOffer, HomeOffer } from "@/components/public/home/home-offer";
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
 *   hoy en En Compañía (crema, si hay) · equipo (marrón o crema) · [banda de foto] ·
 *   ubicación (crema)
 *
 * "Hoy" solo aparece si hay plato del día o novedad. `rhythm()` calcula el resto: con
 * "Hoy", el equipo va en marrón; sin "Hoy", el equipo va en crema y entra la banda de foto
 * para que nunca queden dos secciones blancas seguidas.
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

  const surfaces = rhythm([
    { id: "welcome", kind: "cream", show: Boolean(content.home_hero?.content) },
    { id: "offer", kind: "color", show: hasOffer(content) },
    { id: "moments", kind: "cream", show: Boolean(content.moments?.items?.length) },
    { id: "claim", kind: "color" },
    { id: "today", kind: "cream", show: Boolean(special || latest) },
    { id: "team", kind: "flex", show: trainings.length > 0 },
    { id: "band", kind: "filler" },
    { id: "location", kind: "cream" },
  ]);

  return (
    <>
      <LocalBusinessJsonLd settings={settings} />
      <HomeHero heroPath={settings?.hero_media_path ?? null} content={content.home_hero} />
      <HomeWelcome text={content.home_hero?.content} lang={content.home_hero?.lang} />
      <HomeOffer content={content} />
      <HomeMoments block={content.moments} />
      <FixedBackdrop photo="cartel-hiedra">
        <ClaimScript write className="mx-auto max-w-3xl text-cream" />
      </FixedBackdrop>
      <HomeToday special={special} news={latest} />
      <HomeTeam trainings={trainings} surface={surfaces.team === "color" ? "espresso" : "cream"} />
      {surfaces.band && <HomeBand />}
      <HomeLocation settings={settings} exceptions={exceptions} />
    </>
  );
}
