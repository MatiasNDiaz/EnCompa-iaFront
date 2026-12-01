import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { openAdmin } from "../support/session";

/**
 * Accesibilidad del panel con axe-core (WCAG 2.1 A y AA), en compu y celular.
 * Solo LEE: abre pantallas y diálogos y los cierra sin guardar.
 */
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function expectNoViolations(page: Page, where: string) {
  // Que terminen las animaciones de entrada (los colores a mitad de transición confunden a axe).
  await page.waitForTimeout(400);
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  // Una línea por elemento: regla, HTML recortado y el detalle de axe (p. ej. el contraste medido).
  const summary = violations.flatMap((v) =>
    v.nodes.map(
      (n) =>
        `${v.id} (${v.impact}): ${n.html.slice(0, 120)}\n    ${(n.failureSummary ?? "").split("\n").slice(1).join(" ").trim()}`,
    ),
  );
  expect(summary, `${where}\n${summary.join("\n")}`).toEqual([]);
}

test("ingreso al panel", async ({ page }) => {
  await page.goto("/admin/login");
  await expect(page.getByRole("button", { name: "Ingresar" })).toBeVisible();
  await expectNoViolations(page, "/admin/login");
});

test.describe("panel (con sesión)", () => {
  let page: Page;

  test.beforeAll(async ({ browser }, testInfo) => {
    page = await openAdmin(browser, testInfo.project.use);
  });
  test.afterAll(async () => {
    await page?.context().close();
  });

  for (const [path, heading] of [
    ["/admin/dashboard", /./],
    ["/admin/carta", "Carta"],
    ["/admin/plato-del-dia", /Plato del día/],
    ["/admin/horarios", "Horarios"],
    ["/admin/novedades", "Novedades"],
    ["/admin/cuenta", /./],
    ["/admin/ayuda", /./],
  ] as const) {
    test(`pantalla ${path}`, async () => {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
      await expectNoViolations(page, path);
    });
  }

  test("sección de la carta y el diálogo «Editar producto»", async () => {
    await page.goto("/admin/carta");
    await page.getByRole("link", { name: /^Bebidas/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Bebidas" })).toBeVisible();
    await expectNoViolations(page, "/admin/carta/<Bebidas>");

    await page.goto("/admin/carta");
    await page.getByRole("link", { name: /^Cafetería/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Cafetería" })).toBeVisible();
    await page.getByRole("button", { name: "Opciones de Espresso" }).click();
    await page.getByRole("menuitem", { name: "Editar" }).click();
    await expect(page.getByRole("dialog", { name: "Editar producto" })).toBeVisible();
    await expectNoViolations(page, "diálogo Editar producto");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("confirmación «Copiar a todos los días» (se cancela)", async () => {
    await page.goto("/admin/horarios");
    await page
      .getByRole("region", { name: "Lunes", exact: true })
      .getByRole("button", { name: /Copiar a todos los días/ })
      .click();
    const confirm = page.getByRole("alertdialog");
    await expect(confirm).toBeVisible();
    await expectNoViolations(page, "confirmación Copiar a todos");
    await confirm.getByRole("button", { name: "Cancelar" }).click();
    await expect(confirm).toHaveCount(0);
  });
});
