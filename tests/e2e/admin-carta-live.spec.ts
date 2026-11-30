import { expect, test, type Page } from "@playwright/test";

import { select } from "../support/db";
import { openAdmin } from "../support/session";

/**
 * Actualización en vivo (Prompt 17): el admin cambia algo en el panel y la página pública
 * que un visitante tiene abierta lo muestra sola, sin recargar, conservando el scroll.
 * Corre en los proyectos de escritura de la carta (admin-carta.*), nunca en paralelo.
 */
test.describe.configure({ mode: "serial" });

const PRODUCT = { name: "Americano", slug: "americano", section: "/carta/cafeteria" };
/** Precio de prueba: distinto de cualquier precio real de la carta. */
const LIVE_PRICE = "7.777";

let admin: Page;
let original: number;

test.beforeAll(async ({ browser }, testInfo) => {
  const [row] = await select<{ price: number }>("products", `select=price&slug=eq.${PRODUCT.slug}`);
  original = Number(row.price);
  admin = await openAdmin(browser, testInfo.project.use);
});

test.afterAll(async () => {
  // Vuelve al precio original desde el panel (así también se invalida la caché).
  if (admin) {
    await setPrice(String(original));
    await admin.context().close();
  }
});

async function setPrice(value: string) {
  await admin.goto("/admin/carta");
  await admin.getByRole("searchbox", { name: "Buscar en la carta" }).fill(PRODUCT.name);
  const price = admin.getByLabel(`Precio de ${PRODUCT.name}`);
  await price.fill(value);
  await price.press("Enter");
  await expect(
    admin.getByRole("region", { name: "Notifications" }).getByText("Precio actualizado").first(),
  ).toBeVisible();
}

test("en vivo: el visitante ve el precio nuevo sin recargar y sin perder el scroll", async ({
  browser,
}, testInfo) => {
  const visitor = await (await browser.newContext(testInfo.project.use)).newPage();
  await visitor.goto(PRODUCT.section, { waitUntil: "networkidle" });
  // Marca en la ventana: si la página se recargara, se perdería.
  await visitor.evaluate(() => ((window as unknown as { liveMark: number }).liveMark = 1));

  const card = visitor.getByText(PRODUCT.name, { exact: true }).first();
  await card.scrollIntoViewIfNeeded();
  const scrollBefore = await visitor.evaluate(() => Math.round(window.scrollY));
  await expect(visitor.getByText(LIVE_PRICE)).toHaveCount(0);

  await setPrice(LIVE_PRICE.replace(".", ""));

  // Sin reload: el precio nuevo aparece solo en menos de 5 s.
  await expect(visitor.getByText(LIVE_PRICE).first()).toBeVisible({ timeout: 5_000 });
  expect(
    await visitor.evaluate(() => (window as unknown as { liveMark?: number }).liveMark),
    "la página no se recargó",
  ).toBe(1);
  const scrollAfter = await visitor.evaluate(() => Math.round(window.scrollY));
  expect(Math.abs(scrollAfter - scrollBefore), "conserva el scroll").toBeLessThan(5);

  // Visita nueva: ve el precio nuevo en la primera carga, en español y en inglés.
  for (const path of [PRODUCT.section, `/en${PRODUCT.section}`]) {
    const fresh = await (await browser.newContext(testInfo.project.use)).newPage();
    await fresh.goto(path);
    await expect(fresh.getByText(LIVE_PRICE).first()).toBeVisible();
    await fresh.context().close();
  }
  await visitor.context().close();
});
