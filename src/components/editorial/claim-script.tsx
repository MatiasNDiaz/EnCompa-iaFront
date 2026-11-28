import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/**
 * El claim manuscrito del logo ("Donde los encuentros saben mejor.") con la copita. Es
 * el SVG original del logo, solo recortado (public/images/brand/claim-*.svg: sin la
 * bajada vieja), usado como máscara y pintado con currentColor.
 * `write`: se escribe solo al entrar en pantalla (línea 1, línea 2 y la copa; una vez).
 * El texto real va oculto para lectores de pantalla y buscadores.
 */
export function ClaimScript({ write = false, className }: { write?: boolean; className?: string }) {
  const t = useTranslations("common");
  return (
    <p
      className={cn("flex items-end gap-[3%]", className)}
      {...(write ? { "data-reveal": "fade", "data-claim": "" } : {})}
    >
      <span className="sr-only">{t("brand.claim")}</span>
      <span aria-hidden className="claim-script block flex-1">
        <span />
        <span />
      </span>
      <span aria-hidden className="claim-copa mb-[1%] block w-[9%] shrink-0" />
    </p>
  );
}
