import { expect, test } from "@playwright/test";

/**
 * Reglas de diseño (Prompts 13 y 14), en todas las páginas públicas:
 * - Como máximo un fondo fijo por página; ninguno en Ubicación, Galería ni
 *   Novedades (la carta volvió a su versión anterior, con su fondo fijo); nunca como
 *   última sección.
 * - Nunca dos secciones seguidas con la misma superficie (data-surface).
 * - Ningún banner con número ("04 · …").
 * - "Calidad en cada detalle" y "Nuestros valores" solo en /nosotros.
 * - Nada que diga "VERMÚ" (texto ni alt).
 */
const PAGES = [
  "/",
  "/carta",
  "/nosotros",
  "/capacitaciones",
  "/recorrido",
  "/galeria",
  "/contacto",
  "/novedades",
];
const NO_BACKDROP = ["/galeria", "/contacto", "/novedades"];

test.describe("Reglas de diseño", () => {
  for (const path of PAGES) {
    test(`${path}: fondos fijos, superficies, banner y textos`, async ({ page }) => {
      await page.goto(path);
      const main = page.locator("main");

      const backdrops = main.locator("[data-fixed-backdrop]");
      const count = await backdrops.count();
      expect(count).toBeLessThanOrEqual(1);
      if (NO_BACKDROP.includes(path)) expect(count).toBe(0);

      const surfaces = await main.evaluate((el) =>
        [...el.children]
          .filter((c) => c instanceof HTMLElement && c.dataset.surface)
          .map((c) => ({
            surface: (c as HTMLElement).dataset.surface!,
            fixed: c.hasAttribute("data-fixed-backdrop"),
          })),
      );
      // Nunca dos superficies iguales seguidas.
      for (let i = 1; i < surfaces.length; i++)
        expect(surfaces[i].surface, `secciones ${i - 1} y ${i} de ${path}`).not.toBe(
          surfaces[i - 1].surface,
        );
      // El fondo fijo nunca es la última sección (antes del footer).
      if (surfaces.length) expect(surfaces.at(-1)!.fixed).toBe(false);

      // Banners sin número.
      const banner = main.locator("[data-banner]");
      if (await banner.count()) await expect(banner).not.toContainText(/\d{2}\s*·/);

      // Textos que viven solo en Nosotros.
      if (path !== "/nosotros") {
        await expect(main.getByText("Calidad en cada detalle", { exact: true })).toHaveCount(0);
        await expect(main.getByText("Nuestros valores", { exact: true })).toHaveCount(0);
      }

      // Nada con la bajada vieja.
      expect(await page.locator("body").innerText()).not.toMatch(/vermú/i);
      const alts = await page
        .locator("img[alt]")
        .evaluateAll((imgs) => imgs.map((i) => i.getAttribute("alt") ?? ""));
      expect(alts.join(" ")).not.toMatch(/vermú/i);
    });
  }

  test("mobile: un solo 'Ver carta' a la vista en la primera pantalla del inicio", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "Solo mobile");
    await page.goto("/");
    await page.waitForTimeout(600);
    const visible = await page.getByRole("link", { name: /Ver carta/ }).evaluateAll(
      (links) =>
        links.filter((a) => {
          const r = a.getBoundingClientRect();
          const style = getComputedStyle(a.closest("[inert]") ?? a);
          return (
            r.width > 0 &&
            r.bottom > 0 &&
            r.top < window.innerHeight &&
            !a.closest("[inert]") &&
            style.visibility !== "hidden"
          );
        }).length,
    );
    expect(visible).toBe(1);
  });

  test("momentos: tarjetas con foto que llevan a la carta filtrada (también con teclado)", async ({
    page,
  }) => {
    await page.goto("/");
    const cards = page.locator('section[aria-labelledby="momentos"] a');
    await expect(cards).toHaveCount(3);
    for (const [i, param] of ["manana", "mediodia", "tarde-noche"].entries()) {
      await expect(cards.nth(i)).toHaveAttribute("href", `/carta?momento=${param}`);
      await expect(cards.nth(i).locator("img")).toHaveCount(1);
    }
    await cards.nth(0).focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/carta\?momento=manana$/);
  });
});
