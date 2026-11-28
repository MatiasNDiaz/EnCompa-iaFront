import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/**
 * El claim manuscrito del logo con la copita.
 * - Español: el SVG original del logo ("Donde los encuentros saben mejor."), solo
 *   recortado (public/images/brand/claim-*.svg), usado como máscara y pintado con
 *   currentColor.
 * - Inglés: "Where gatherings taste better." en dos líneas con una manuscrita parecida
 *   (Meddon, fonts.ts), porque el dibujo del logo solo existe en español.
 * `write`: se escribe solo al entrar en pantalla (línea 1, línea 2 y la copa; una vez).
 * El texto real va oculto para lectores de pantalla y buscadores.
 */
export function ClaimScript({ write = false, className }: { write?: boolean; className?: string }) {
  const t = useTranslations("common");
  const locale = useLocale();
  return (
    <p
      className={cn("flex items-end gap-[3%]", className)}
      {...(write ? { "data-reveal": "fade", "data-claim": "" } : {})}
    >
      <span className="sr-only">{t("brand.claim")}</span>
      {locale === "es" ? (
        <span aria-hidden className="claim-script block flex-1">
          <span />
          <span />
        </span>
      ) : (
        <span aria-hidden className="claim-text block flex-1">
          {(t.raw("brand.claimLines") as string[]).map((line) => (
            <span key={line}>{line}</span>
          ))}
        </span>
      )}
      <span aria-hidden className="claim-copa mb-[1%] block w-[9%] shrink-0" />
    </p>
  );
}
