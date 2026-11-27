import { Suspense } from "react";

import { CategoryBar } from "@/features/menu/components/category-bar";
import { getMenu } from "@/features/menu/queries";

/** Toda la carta (/carta y /carta/[categoria]) comparte la barra fija de secciones. */
export default async function MenuLayout({ children }: LayoutProps<"/carta">) {
  const menu = await getMenu();
  const items = menu.map((category) => ({ slug: category.slug, name: category.name }));

  return (
    <>
      {/* Suspense: la barra lee ?momento= en el cliente. */}
      <Suspense fallback={<div className="h-14 bg-espresso" />}>
        <CategoryBar items={items} />
      </Suspense>
      {children}
    </>
  );
}
