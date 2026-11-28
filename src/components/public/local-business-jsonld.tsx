import { useLocale, useTranslations } from "next-intl";

import { SITE } from "@/config/site";
import { getSocialLinks } from "@/features/settings/format";
import type { SiteSettings } from "@/features/settings/queries";
import { localizedPath, toLocale } from "@/i18n/metadata";

/**
 * Datos estructurados schema.org SOLO con datos reales cargados: hoy nombre, url y
 * logo; dirección, teléfono y redes se agregan solos cuando el admin los cargue.
 * En el idioma de la página: la url y la descripción cambian con el idioma; la dirección,
 * el teléfono y los nombres quedan iguales.
 */
export function LocalBusinessJsonLd({ settings }: { settings: SiteSettings | null }) {
  const locale = toLocale(useLocale());
  const t = useTranslations("meta");
  const sameAs = getSocialLinks(settings).map((s) => s.href);

  const data = {
    "@context": "https://schema.org",
    "@type": ["CafeOrCoffeeShop", "BarOrPub"],
    name: settings?.business_name ?? SITE.name,
    description: t("defaultDescription"),
    url: new URL(localizedPath("/", locale), SITE.url).toString(),
    // Logo 2026 (PNG: los buscadores no siempre aceptan SVG).
    logo: new URL(
      "/images/imagenes-actualizadas/logos-2026-actualizados/horizontal-verde_1976x784.png",
      SITE.url,
    ).toString(),
    image: new URL("/opengraph-image.jpg", SITE.url).toString(),
    ...(settings?.address && { address: settings.address }),
    ...(settings?.phone && { telephone: settings.phone }),
    ...(settings?.google_maps_directions_url && { hasMap: settings.google_maps_directions_url }),
    ...(sameAs.length > 0 && { sameAs }),
  };

  return (
    <script
      type="application/ld+json"
      // JSON serializado del lado del servidor; se escapa "<" para evitar inyección.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
