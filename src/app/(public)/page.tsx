import { ClaimScript } from "@/components/editorial/claim-script";
import { FixedBackdrop } from "@/components/public/fixed-backdrop";
import { HomeHero } from "@/components/public/home/home-hero";
import { HomeLocation } from "@/components/public/home/home-location";
import { HomeMoments } from "@/components/public/home/home-moments";
import { HomeOffer } from "@/components/public/home/home-offer";
import { HomeStory } from "@/components/public/home/home-story";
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

/**
 * Inicio (Prompt 14): hero → bienvenida → propuesta → momentos → fondo fijo con el claim
 * → hoy en En Compañía (si hay) → adelanto de la historia → equipo → ubicación.
 * Superficies alternadas (nunca dos iguales seguidas) y un solo fondo fijo.
 * Sin "Calidad en cada detalle" (vive en Nosotros) ni la galería (sacada a pedido).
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

  return (
    <>
      <LocalBusinessJsonLd settings={settings} />
      <HomeHero heroPath={settings?.hero_media_path ?? null} content={content.home_hero} />
      <HomeWelcome text={content.home_hero?.content} />
      <HomeOffer content={content} />
      <HomeMoments block={content.moments} />
      <FixedBackdrop photo="cartel-hiedra">
        <ClaimScript write className="mx-auto max-w-3xl text-cream" />
      </FixedBackdrop>
      <HomeToday special={specials[0]} news={news[0]} />
      <HomeStory history={content.history} />
      <HomeTeam trainings={trainings} />
      <HomeLocation settings={settings} exceptions={exceptions} />
    </>
  );
}
