import { expect, test } from "@playwright/test";

/**
 * Reglas de diseño (Prompts 13 a 15), en las páginas públicas menos la Galería (queda
 * como está):
 * - Patrón de fondos: banner → crema → color → crema → … → crema → footer. Cada sección
 *   escribe data-surface="cream" | "color" (banner, hero y fondo fijo cuentan como color).
 * - Como máximo un fondo fijo por página; ninguno en la Carta, Ubicación ni Novedades.
 * - Títulos de sección: <SectionTitle> (data-section-title), centrados, con dos íconos.
 *   Solo las secciones marcadas data-untitled van sin título.
 * - Ningún banner con número, nada que diga "VERMÚ", "Calidad en cada detalle" y
 *   "Nuestros valores" solo en /nosotros.
 */
const PAGES = ["/", "/carta", "/nosotros", "/capacitaciones", "/contacto", "/novedades"];
const NO_BACKDROP = ["/carta", "/contacto", "/novedades"];

test.describe("Reglas de diseño", () => {
  for (const path of PAGES) {
    test(`${path}: patrón blanco/color/blanco, títulos centrados y textos`, async ({ page }) => {
      await page.goto(path);
      const main = page.locator("main");

      const backdrops = main.locator("[data-fixed-backdrop]");
      const count = await backdrops.count();
      expect(count).toBeLessThanOrEqual(1);
      if (NO_BACKDROP.includes(path)) expect(count).toBe(0);

      // Secuencia de fondos (hijos directos de <main> con data-surface).
      const surfaces = await main.evaluate((el) =>
        [...el.children]
          .filter((c) => c instanceof HTMLElement && c.dataset.surface)
          .map((c) => (c as HTMLElement).dataset.surface!),
      );
      // Arriba de todo, el banner (o el hero del inicio): imagen = color.
      expect(surfaces[0], `${path}: arranca con el banner`).toBe("color");
      const body = surfaces.slice(1);
      expect(body.length).toBeGreaterThan(0);
      // Crema, color, crema, color… y termina en crema (antes del footer verde).
      body.forEach((surface, i) =>
        expect(surface, `${path}: sección ${i + 1} de ${body.length}`).toBe(
          i % 2 === 0 ? "cream" : "color",
        ),
      );
      expect(body.at(-1), `${path}: la última antes del footer`).toBe("cream");

      // Títulos de sección: cada sección con título usa <SectionTitle>, centrado y con
      // sus dos íconos.
      const sections = await main.evaluate((el) =>
        [...el.querySelectorAll<HTMLElement>("[data-surface]")]
          .filter((s) => !s.hasAttribute("data-banner") && !s.hasAttribute("data-fixed-backdrop"))
          .filter((s) => !s.hasAttribute("data-hero"))
          .map((s) => {
            const titles = [...s.querySelectorAll<HTMLElement>("[data-section-title]")];
            return {
              label: s.getAttribute("aria-label") ?? s.getAttribute("aria-labelledby") ?? "",
              untitled: s.hasAttribute("data-untitled"),
              titles: titles.map((t) => ({
                justify: getComputedStyle(t).justifyContent,
                align: getComputedStyle(t.querySelector("h2,h3")!).textAlign,
                icons: t.querySelectorAll("[aria-hidden]").length,
              })),
            };
          }),
      );
      for (const section of sections) {
        if (section.untitled) continue;
        expect(section.titles.length, `${path}: ${section.label} sin SectionTitle`).toBeGreaterThan(
          0,
        );
        for (const title of section.titles) {
          expect(title.justify).toBe("center");
          expect(title.align).toBe("center");
          expect(title.icons).toBe(2);
        }
      }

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

  test("inicio: el equipo siempre en marrón con tazas y copas, y sin la banda del recorrido", async ({
    page,
  }) => {
    // Pedido de Mati (28-11): con o sin "Hoy en En Compañía", la sección del equipo va en
    // marrón con el patrón de íconos y la tarjeta crema; la banda "Entrá. Recorré.
    // Descubrí." con "Recorré el espacio" ya no va.
    await page.goto("/");
    const team = page.locator('section[aria-labelledby="equipo"]');
    await expect(team).toHaveAttribute("data-tone", "espresso");
    await expect(team).toHaveClass(/pattern-cafe/);
    await expect(page.getByText("Entrá. Recorré. Descubrí.")).toHaveCount(0);
  });

  test("carta: los banners salen de la base (lo que carga el panel) y cinta lenta", async ({
    page,
  }) => {
    await page.goto("/carta");
    const nav = page.getByRole("navigation", { name: "Secciones de la carta" });
    const srcs = await nav
      .locator("img")
      .evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).getAttribute("src") ?? ""));
    // Prompt 19: ninguna sección usa una foto fija del catálogo; las fotos son las de Storage
    // (categories.image_path). Sin banner en la base: textura de marca.
    expect(srcs.some((s) => s.includes("/images/fotos/"))).toBe(false);
    expect(srcs.filter((s) => s.includes("site-media")).length).toBeGreaterThanOrEqual(7);
    // Banner: el botellero.
    expect(await page.locator("[data-banner] img").getAttribute("src")).toContain("botellero");
    // Cinta: 100 s por vuelta.
    const duration = await page
      .locator(".marquee-track")
      .evaluate((el) => getComputedStyle(el).animationDuration);
    expect(duration).toBe("100s");
  });

  test("ubicación: el mapa se ve al cargar, sin clic", async ({ page }) => {
    await page.goto("/contacto");
    const main = page.locator("main");
    await expect(main.getByRole("button", { name: /Ver mapa/ })).toHaveCount(0);
    // Si hay mapa cargado en el panel, el iframe está desde el principio.
    const placeholder = main.getByText("Mapa muy pronto");
    if (!(await placeholder.count())) {
      await expect(main.locator("iframe[title^='Mapa de ubicación']")).toHaveCount(1);
    }
  });

  test("header sin acceso al panel; /admin sigue respondiendo y no se indexa", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    await expect(page.locator("header a[href^='/admin']")).toHaveCount(0);
    const login = await request.get("/admin/login");
    expect(login.status()).toBe(200);
    expect(await login.text()).toMatch(/<meta name="robots" content="noindex/);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).not.toContain("/admin");
  });

  test("footer: crédito con link al portfolio", async ({ page }) => {
    await page.goto("/");
    const link = page.locator("footer").getByRole("link", { name: "Matias Diaz" });
    await expect(link).toHaveAttribute("href", "https://matias-diaz-portfolio.vercel.app/es");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(page.locator("footer")).toContainText("Página realizada por Matias Diaz");
  });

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
