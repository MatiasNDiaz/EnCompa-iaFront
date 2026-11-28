import { expect, test } from "@playwright/test";

/**
 * Sitio bilingüe (Prompt 16): español sin prefijo, inglés en /en, sin redirigir por el
 * idioma del navegador; la cookie NEXT_LOCALE (la guarda el selector) recuerda la elección.
 * El panel /admin queda siempre en español.
 */
test.describe("Idiomas · rutas", () => {
  test("el español va sin prefijo y el inglés en /en, cada uno con su <html lang>", async ({
    page,
  }) => {
    await page.goto("/nosotros");
    await expect(page.locator("html")).toHaveAttribute("lang", "es-AR");
    await expect(page.locator("h1")).toHaveText("Nosotros");

    await page.goto("/en/nosotros");
    await expect(page).toHaveURL(/\/en\/nosotros$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("h1")).toHaveText("About us");
  });

  test("/es/... redirige a la URL sin prefijo (una sola URL por página)", async ({ request }) => {
    for (const [from, to] of [
      ["/es", "/"],
      ["/es/nosotros", "/nosotros"],
    ]) {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(new URL(response.headers().location, "http://x").pathname).toBe(to);
    }
  });

  test("un navegador en inglés NO se redirige: sin cookie, la web abre en español", async ({
    browser,
  }) => {
    const context = await browser.newContext({ locale: "en-US" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es-AR");
    await context.close();
  });

  test("con la cookie NEXT_LOCALE=en vuelve a entrar en inglés (y conserva el ?momento=)", async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([{ name: "NEXT_LOCALE", value: "en", url: baseURL! }]);
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
    await page.goto("/carta?momento=manana");
    await expect(page).toHaveURL(/\/en\/carta\?momento=manana$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("visitar /en no guarda la cookie: solo la guarda el selector de idioma", async ({
    page,
    context,
  }) => {
    await page.goto("/en/nosotros");
    expect((await context.cookies()).some((c) => c.name === "NEXT_LOCALE")).toBe(false);
  });

  test("404 en el idioma de la página", async ({ page }) => {
    expect((await page.goto("/no-existe"))?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "Esta página no está en la carta" }),
    ).toBeVisible();
    expect((await page.goto("/en/no-existe"))?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "This page is not on the menu" })).toBeVisible();
  });

  test("el panel sigue en español aunque se haya elegido inglés", async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([{ name: "NEXT_LOCALE", value: "en", url: baseURL! }]);
    await page.goto("/admin/login");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es-AR");
  });
});

/**
 * Detector de español en /en (Prompt 16, Etapa 3): ningún texto fijo del código puede
 * quedar en español. El contenido que se carga desde el panel (carta, plato del día,
 * novedades, horarios, textos institucionales, formaciones) se muestra en español a
 * propósito y va marcado con lang="es-AR": el detector lo ignora.
 */
const EN_PAGES = [
  "/en",
  "/en/carta",
  "/en/carta/cafeteria",
  "/en/carta/cocteleria",
  "/en/carta?momento=manana",
  "/en/carta/cocteleria?momento=manana",
  "/en/carta?ver=platos-del-dia",
  "/en/nosotros",
  "/en/capacitaciones",
  "/en/galeria",
  "/en/recorrido",
  "/en/contacto",
  "/en/novedades",
  "/en/no-existe",
];

test.describe("Idiomas · sin español en /en", () => {
  for (const path of EN_PAGES) {
    test(`${path}: ningún texto fijo en español`, async ({ page }) => {
      await page.goto(path);
      // Sin animaciones pendientes: todo el texto visible.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      const found = await page.evaluate(() => {
        const SPANISH =
          /\b(el|la|los|las|del|de|para|con|nuestro|nuestra|nuestros|nuestras|ver|carta|hoy|una|por|sin|más|también|desde|hasta|cerrado|horarios?|que|es|y|al|tu|sus?)\b/i;
        // Nombres propios y la dirección: no son "texto sin traducir".
        const PROPER_NAMES = /En Compañía|La Cumbre|Córdoba|Sarmiento/g;
        const hits: string[] = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const el = walker.currentNode.parentElement;
          if (!el || el.closest('[lang^="es"], script, style, noscript')) continue;
          if (!el.checkVisibility({ visibilityProperty: true })) continue;
          const text = (walker.currentNode.textContent ?? "").replace(PROPER_NAMES, "").trim();
          if (SPANISH.test(text)) hits.push(text.slice(0, 80));
        }
        return hits;
      });
      expect(found, `texto en español fuera de lang="es-AR" en ${path}`).toEqual([]);
    });
  }

  test("el contenido de la base va marcado con lang=es-AR en /en, y sin marca en español", async ({
    page,
  }) => {
    await page.goto("/en/carta/cafeteria");
    await expect(page.locator("h1")).toHaveAttribute("lang", "es-AR");
    expect(await page.locator('article h3[lang="es-AR"]').count()).toBeGreaterThan(0);
    await page.goto("/carta/cafeteria");
    await expect(page.locator('[lang="es-AR"]:not(html)')).toHaveCount(0);
  });
});

test.describe("Idiomas · textos fijos en inglés", () => {
  test("navegación, claim y carta en inglés; 24 h en los horarios", async ({ page, isMobile }) => {
    await page.goto("/en");
    if (!isMobile) {
      const nav = page.getByRole("navigation", { name: "Main", exact: true });
      for (const label of ["Home", "About us", "Training", "Gallery", "Location"])
        await expect(nav.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    await page.goto("/en/carta");
    await expect(page.locator("h1")).toHaveText("Our menu");
    await page.goto("/en/carta?momento=tarde-noche");
    await expect(page.locator("h1")).toHaveText("Menu · Afternoon / Evening");
    await page.goto("/en/contacto");
    await expect(page.locator("#horarios")).toContainText(
      /Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday/,
    );
    await expect(page.locator("#horarios")).not.toContainText(/\d a \d|Cerrado|Lunes|Domingo/);
    await expect(page.locator("#horarios")).not.toContainText(/\b(am|pm)\b/i);
  });

  test("atrás / adelante en el filtro de la carta, con y sin prefijo", async ({ page }) => {
    for (const [prefix, all, morning] of [
      ["", "Nuestra carta", "Carta · Mañana"],
      ["/en", "Our menu", "Menu · Morning"],
    ]) {
      await page.goto(`${prefix}/carta`);
      const filter = page.locator("nav").filter({ has: page.locator('a[href*="momento=manana"]') });
      await filter.locator('a[href*="momento=manana"]').first().click();
      await expect(page.locator("h1")).toHaveText(morning);
      await page.goBack();
      await expect(page).toHaveURL(new RegExp(`${prefix}/carta$`));
      await expect(page.locator("h1")).toHaveText(all);
    }
  });
});
