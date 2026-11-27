import { expect, test } from "@playwright/test";

import { rhythm } from "../../src/components/editorial/rhythm";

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
const PAGES = [
  "/",
  "/carta",
  "/nosotros",
  "/capacitaciones",
  "/recorrido",
  "/contacto",
  "/novedades",
];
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

  test("inicio: el patrón se cumple con y sin 'Hoy en En Compañía'", () => {
    // Las mismas secciones que declara src/app/(public)/page.tsx.
    const home = (today: boolean) =>
      rhythm([
        { id: "welcome", kind: "cream" },
        { id: "offer", kind: "color" },
        { id: "moments", kind: "cream" },
        { id: "claim", kind: "color" },
        { id: "today", kind: "cream", show: today },
        { id: "team", kind: "flex" },
        { id: "band", kind: "filler" },
        { id: "location", kind: "cream" },
      ]);
    const order = ["welcome", "offer", "moments", "claim", "today", "team", "band", "location"];
    for (const today of [true, false]) {
      const result = home(today);
      const sequence = order.map((id) => result[id]).filter(Boolean);
      // Alterna crema/color empezando y terminando en crema.
      sequence.forEach((kind, i) => expect(kind).toBe(i % 2 === 0 ? "cream" : "color"));
      expect(sequence.at(-1)).toBe("cream");
    }
    // Con "Hoy", el equipo va en marrón y no hace falta la banda; sin "Hoy", al revés.
    expect(home(true).team).toBe("color");
    expect(home(true).band).toBeUndefined();
    expect(home(false).team).toBe("cream");
    expect(home(false).band).toBe("color");
  });

  test("carta: fotos reales por sección (solo Sandwiches ilustrativa) y cinta lenta", async ({
    page,
  }) => {
    await page.goto("/carta");
    const nav = page.getByRole("navigation", { name: "Secciones de la carta" });
    const srcs = await nav
      .locator("img")
      .evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).getAttribute("src") ?? ""));
    // 7 de las 8 secciones usan fotos del catálogo propio (/images/fotos/…).
    expect(srcs.filter((s) => s.startsWith("/images/fotos/")).length).toBeGreaterThanOrEqual(7);
    expect(srcs.some((s) => s.includes("brindis-foto"))).toBe(true);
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
