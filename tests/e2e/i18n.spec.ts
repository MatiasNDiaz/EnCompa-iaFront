import { expect, type Page, test } from "@playwright/test";

/**
 * Sitio bilingüe (Prompt 16): español sin prefijo, inglés en /en, sin redirigir por el
 * idioma del navegador; la cookie NEXT_LOCALE (la guarda el selector) recuerda la elección.
 * El panel /admin queda siempre en español.
 */

// Ver public-site.spec.ts: sin smooth-scroll en los tests.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    document.documentElement.style.scrollBehavior = "auto";
  });
});

const switcher = (page: Page) =>
  page.getByRole("group", { name: /^(Cambiar idioma|Change language)$/ }).first();
const localeCookie = async (page: Page) =>
  (await page.context().cookies()).find((c) => c.name === "NEXT_LOCALE")?.value;

test.describe("Idiomas · selector ES | EN", () => {
  test("desktop: a la izquierda de 'Nuestra carta', con lang, hreflang y el activo marcado", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "en mobile va dentro del menú");
    await page.goto("/nosotros");
    const group = switcher(page);
    await expect(group).toBeVisible();
    await expect(group.locator('[aria-current="true"]')).toHaveAttribute("lang", "es-AR");
    const english = group.getByRole("link", { name: "English" });
    await expect(english).toHaveAttribute("lang", "en");
    await expect(english).toHaveAttribute("hreflang", "en");
    await expect(english).toHaveAttribute("href", "/en/nosotros");
    // A la izquierda del botón "Nuestra carta".
    const carta = page.getByRole("banner").getByRole("link", { name: "Nuestra carta" });
    expect((await group.boundingBox())!.x).toBeLessThan((await carta.boundingBox())!.x);
  });

  test("cambia en el acto, conserva la ruta y el ?momento=, y la cookie recuerda la elección", async ({
    page,
    isMobile,
  }) => {
    const open = async () => {
      if (isMobile) await page.getByRole("button", { name: /^(Abrir menú|Open menu)$/ }).click();
    };
    await page.goto("/carta?momento=manana");
    await open();
    await switcher(page).getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL(/\/en\/carta\?momento=manana$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("h1")).toHaveText("Menu · Morning");
    expect(await localeCookie(page)).toBe("en");
    if (isMobile) await expect(page.getByRole("dialog")).toBeHidden();

    // La próxima visita entra en inglés.
    await page.goto("/nosotros");
    await expect(page).toHaveURL(/\/en\/nosotros$/);

    await open();
    await switcher(page).getByRole("link", { name: "Español" }).click();
    await expect(page).toHaveURL(/\/nosotros$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es-AR");
    expect(await localeCookie(page)).toBe("es");
    await page.goto("/carta");
    await expect(page).toHaveURL(/\/carta$/);
  });

  test("conserva el ancla y la posición en la página", async ({ page, isMobile }) => {
    test.skip(isMobile, "misma lógica que en desktop");
    await page.goto("/recorrido#barra");
    await switcher(page).getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL(/\/en\/recorrido#barra$/);
    await expect(page.locator("#barra")).toBeInViewport();

    await page.goto("/en/nosotros");
    await page.evaluate(() => window.scrollTo(0, 2000));
    // Clic directo (el de Playwright desplaza la página antes de hacer clic).
    await switcher(page)
      .getByRole("link", { name: "Español" })
      .evaluate((el: HTMLElement) => el.click());
    await expect(page).toHaveURL(/\/nosotros$/);
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(2000);
  });

  test("mobile: dentro del menú, con áreas táctiles de 44 × 44 px", async ({ page, isMobile }) => {
    test.skip(!isMobile, "solo mobile");
    await page.goto("/galeria");
    await expect(switcher(page)).toBeHidden();
    await page.getByRole("button", { name: "Abrir menú" }).click();
    const english = page.getByRole("dialog").getByRole("link", { name: "English" });
    await expect(english).toBeVisible();
    const box = (await english.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  });
});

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
        // También lo que no se ve pero se lee: alt, aria-label, title, placeholder.
        for (const el of document.querySelectorAll("[alt], [aria-label], [title], [placeholder]")) {
          if (el.closest('[lang^="es"]')) continue;
          for (const attr of ["alt", "aria-label", "title", "placeholder"]) {
            const value = (el.getAttribute(attr) ?? "").replace(PROPER_NAMES, "");
            if (SPANISH.test(value)) hits.push(`${attr}="${value.slice(0, 70)}"`);
          }
        }
        return hits;
      });
      expect(found, `texto en español fuera de lang="es-AR" en ${path}`).toEqual([]);
    });
  }

  test("lo que no se edita desde el panel (textos institucionales, formaciones) sale en inglés", async ({
    page,
  }) => {
    await page.goto("/en");
    await expect(page.locator("h1")).toHaveText("Where gatherings taste better.");
    await expect(page.locator("h1")).not.toHaveAttribute("lang", /./);
    await expect(page.getByRole("heading", { name: "One place, different moments" })).toBeVisible();
    await page.goto("/en/nosotros");
    await expect(page.getByRole("heading", { name: "A story born around a table" })).toBeVisible();
    // En Nosotros todo es institucional: nada queda marcado en español.
    await expect(page.locator('main [lang="es-AR"]')).toHaveCount(0);
    await page.goto("/en/capacitaciones");
    await expect(page.getByRole("heading", { name: "Coffee is also knowledge" })).toBeVisible();
    await expect(page.locator('main [lang="es-AR"]')).toHaveCount(0);
    await page.goto("/en/carta?momento=manana");
    await expect(page.getByText("Coffee and pastries")).toBeVisible();
    await page.goto("/en/contacto");
    await expect(page.locator("#horarios")).toContainText("Monday");
  });

  test("el contenido de la base va marcado con lang=es-AR en /en, y sin marca en español", async ({
    page,
  }) => {
    await page.goto("/en/carta/cafeteria");
    await expect(page.locator("h1")).toHaveAttribute("lang", "es-AR");
    expect(await page.locator('article h3[lang="es-AR"]').count()).toBeGreaterThan(0);
    await page.goto("/carta/cafeteria");
    // (La opción "ES" del selector de idioma lleva su propio lang: no es contenido.)
    await expect(page.locator('main [lang="es-AR"], footer [lang="es-AR"]')).toHaveCount(0);
  });
});

test.describe("Idiomas · SEO", () => {
  const href = (page: Page, selector: string) =>
    page.locator(selector).first().getAttribute("href");

  for (const [es, en] of [
    ["/", "/en"],
    ["/nosotros", "/en/nosotros"],
    ["/carta", "/en/carta"],
    ["/carta/cafeteria", "/en/carta/cafeteria"],
  ]) {
    test(`${en}: canónica, hreflang es-AR / en / x-default y og:locale`, async ({ page }) => {
      for (const [path, ogLocale] of [
        [es, "es_AR"],
        [en, "en_US"],
      ]) {
        await page.goto(path);
        expect(new URL((await href(page, 'link[rel="canonical"]'))!).pathname).toBe(path);
        for (const [lang, target] of [
          ["es-AR", es],
          ["en", en],
          ["x-default", es],
        ])
          expect(
            new URL((await href(page, `link[rel="alternate"][hreflang="${lang}"]`))!).pathname,
          ).toBe(target);
        await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
          "content",
          ogLocale,
        );
      }
    });
  }

  test("el sitemap tiene las dos versiones de cada página, con sus hreflang, y no /admin", async ({
    request,
  }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const path of ["", "/nosotros", "/carta", "/carta/cafeteria", "/recorrido"]) {
      expect(xml).toContain(`<loc>http://localhost:3000${path}</loc>`);
      expect(xml).toContain(`<loc>http://localhost:3000/en${path}</loc>`);
    }
    expect(xml).toContain('hreflang="x-default"');
    expect(xml).toContain('hreflang="en" href="http://localhost:3000/en/nosotros"');
    expect(xml).not.toContain("/admin");
  });

  test("JSON-LD del local en el idioma de la página (la dirección no cambia)", async ({ page }) => {
    const jsonLd = async () =>
      JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    await page.goto("/");
    const es = await jsonLd();
    await page.goto("/en");
    const en = await jsonLd();
    expect(es.description).toContain("Donde los encuentros saben mejor");
    expect(en.description).toContain("Where gatherings taste better");
    expect(new URL(en.url).pathname).toBe("/en");
    expect(en.address).toEqual(es.address);
  });

  test("el panel no entra a buscadores", async ({ page }) => {
    await page.goto("/admin/login");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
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
