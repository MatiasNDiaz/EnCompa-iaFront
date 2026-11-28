import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

import { BrandIcon } from "@/components/shared/brand-icon";
import { BrandLogo } from "@/components/shared/brand-logo";
import { LinkButton } from "@/components/shared/link-button";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("notFound");
  return { title: t("metaTitle") };
}

export default function NotFound() {
  const t = useTranslations();
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 px-5 py-16 text-center">
      <Link href="/" aria-label={t("common.a11y.homeLink")}>
        <BrandLogo variant="dark" className="w-36" />
      </Link>
      <BrandIcon name="taza" className="h-16 w-24 text-terracotta" />
      <div>
        <h1 className="text-h2">{t("notFound.title")}</h1>
        <p className="mt-4 text-muted-foreground">
          {t("notFound.text")}
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <LinkButton href="/">{t("common.backHome")}</LinkButton>
        <LinkButton href="/carta" variant="outline">
          {t("common.viewMenu")}
        </LinkButton>
      </div>
    </main>
  );
}
