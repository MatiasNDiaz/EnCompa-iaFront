import { mkdirSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";

import { login } from "../support/db";
import { e2eUsers } from "../support/users";

/**
 * Capturas del manual del panel (docs/MANUAL-PANEL.md), en un celular de 390 px.
 * NO es un test: solo corre a pedido y NO GUARDA NADA (abre pantallas, menús y formularios,
 * saca la captura y los cierra sin guardar). Entra con el usuario admin de los tests, contra
 * Supabase LOCAL con la carta real. El email del admin no aparece en ninguna captura.
 *
 *   node scripts/capturas-manual.mjs      (corre esto, pasa las capturas a WebP y actualiza
 *                                           src/features/help/images.ts)
 *
 * Deja PNG en docs/manual/originales/ (ignorado por git).
 */
test.skip(!process.env.CAPTURE_MANUAL, "Solo a pedido (CAPTURE_MANUAL=1).");
test.describe.configure({ mode: "serial" });
// Como en un celular de Argentina: horas de 24 h y fechas dd/mm/aaaa.
// Los campos de hora y fecha de Chrome siguen el idioma con que arranca el navegador.
test.use({
  viewport: { width: 390, height: 844 },
  locale: "es-AR",
  timezoneId: "America/Argentina/Cordoba",
  launchOptions: { args: ["--lang=es-AR"] },
});

const OUT = "docs/manual/originales";

async function shot(page: Page, name: string) {
  // Que terminen de cargar las fotos A LA VISTA (las de más abajo cargan al acercarse)
  // y las animaciones de los paneles.
  await page.waitForFunction(() =>
    [...document.images]
      .filter((img) => {
        const r = img.getBoundingClientRect();
        return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
      })
      .every((img) => img.complete && img.naturalWidth > 0),
  );
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

/** Cierra el panel lateral, el menú o el diálogo abierto sin guardar (descarta si pregunta). */
async function close(page: Page) {
  await page.keyboard.press("Escape");
  const discard = page.getByRole("alertdialog").getByRole("button", { name: "Descartar" });
  if (await discard.isVisible().catch(() => false)) await discard.click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("menu")).toHaveCount(0);
}

async function openSection(page: Page, name: string) {
  await page.goto("/admin/carta");
  await page.getByRole("link", { name: new RegExp(`^${name}`) }).first().click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
}

/** Lleva un elemento arriba de la pantalla (debajo de la barra del panel). */
async function toTop(page: Page, selector: ReturnType<Page["locator"]>) {
  await selector.first().evaluate((el) => {
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: "instant" });
  });
}

test("capturas del manual (celular, 390 px)", async ({ page }) => {
  test.setTimeout(300_000);
  mkdirSync(OUT, { recursive: true });
  await page.emulateMedia({ reducedMotion: "reduce" });

  // Entrar
  await page.goto("/admin/login");
  await shot(page, "01-ingresar");
  const { admin } = e2eUsers();
  await login(page, admin.email, admin.password);
  await shot(page, "02-inicio");
  await toTop(page, page.getByRole("heading", { name: "Para revisar" }));
  await shot(page, "03-para-revisar");
  await page.getByRole("navigation", { name: "Panel" }).getByRole("button", { name: "Más" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await shot(page, "04-mas");
  await close(page);

  // La carta
  await page.goto("/admin/carta");
  await shot(page, "05-carta");
  await openSection(page, "Cafetería");
  await toTop(page, page.getByLabel("Precio de Americano"));
  await shot(page, "06-seccion");
  await page.getByRole("button", { name: "Opciones de Espresso" }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await shot(page, "07-menu-producto");
  await close(page);

  await page.getByRole("button", { name: "Agregar producto" }).first().click();
  await expect(page.getByRole("dialog", { name: "Nuevo producto" })).toBeVisible();
  await shot(page, "08-nuevo-producto");
  await close(page);

  await page.getByRole("button", { name: "Opciones de Espresso" }).click();
  await page.getByRole("menuitem", { name: "Editar" }).click();
  const edit = page.getByRole("dialog", { name: "Editar producto" });
  await expect(edit).toBeVisible();
  await shot(page, "09-editar-producto");
  await edit.getByRole("switch", { name: "De la casa" }).scrollIntoViewIfNeeded();
  await shot(page, "10-de-la-casa");
  await close(page);

  await page.getByRole("button", { name: "Opciones de Espresso" }).click();
  await page.getByRole("menuitem", { name: "Cambiar de sección" }).click();
  await expect(page.getByRole("dialog", { name: "Cambiar de sección" })).toBeVisible();
  await shot(page, "11-cambiar-seccion");
  await close(page);

  await page.getByRole("button", { name: "Opciones de Espresso" }).click();
  await page.getByRole("menuitem", { name: "Eliminar" }).click();
  const confirmDelete = page.getByRole("alertdialog");
  await expect(confirmDelete).toBeVisible();
  await shot(page, "12-eliminar-producto");
  await confirmDelete.getByRole("button", { name: "Cancelar" }).click();

  await page.goto("/admin/carta");
  await page.getByRole("button", { name: "Nueva sección" }).click();
  await expect(page.getByRole("dialog", { name: "Nueva sección" })).toBeVisible();
  await shot(page, "13-nueva-seccion");
  await close(page);

  await openSection(page, "Cafetería");
  await page.getByRole("button", { name: "Editar sección" }).first().click();
  await expect(page.getByRole("dialog", { name: "Editar sección" })).toBeVisible();
  await shot(page, "14-editar-seccion");
  await close(page);

  await page.goto("/admin/carta");
  await page.getByRole("button", { name: "Opciones de la sección Cafetería" }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await shot(page, "15-menu-seccion");
  await close(page);

  await openSection(page, "Bebidas");
  await toTop(page, page.getByRole("heading", { name: "Sin alcohol" }));
  await shot(page, "16-subsecciones");
  await page.getByRole("button", { name: "Opciones de la sección Sin alcohol" }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await shot(page, "17-menu-subseccion");
  await close(page);

  // Plato del día
  await page.goto("/admin/plato-del-dia");
  await shot(page, "18-plato-del-dia");
  await page.getByRole("button", { name: /^(Cargar plato|Editar)$/ }).first().click();
  await expect(page.getByRole("dialog").getByLabel("Foto del plato")).toBeAttached();
  await shot(page, "19-plato-formulario");
  await close(page);
  await page.getByRole("button", { name: "Vaciar" }).first().click();
  const confirmEmpty = page.getByRole("alertdialog");
  await expect(confirmEmpty).toBeVisible();
  await shot(page, "20-vaciar-plato");
  await confirmEmpty.getByRole("button", { name: "Cancelar" }).click();

  // Horarios
  await page.goto("/admin/horarios");
  await shot(page, "21-horarios");
  await page
    .getByRole("region", { name: "Lunes", exact: true })
    .getByRole("button", { name: /Copiar a todos los días/ })
    .click();
  const confirmCopy = page.getByRole("alertdialog");
  await expect(confirmCopy).toBeVisible();
  await shot(page, "22-copiar-horario");
  await confirmCopy.getByRole("button", { name: "Cancelar" }).click();

  // Novedades
  await page.goto("/admin/novedades");
  await shot(page, "23-novedades");
  await page.getByRole("button", { name: "Nueva novedad" }).click();
  await expect(page.getByRole("dialog", { name: "Nueva novedad" })).toBeVisible();
  await shot(page, "24-novedad-formulario");
  await close(page);
  await page.getByRole("button", { name: /^Opciones de / }).first().click();
  await expect(page.getByRole("menu")).toBeVisible();
  await shot(page, "25-menu-novedad");
  await close(page);

  // Mi cuenta (sin el email del admin en la captura)
  await page.goto("/admin/cuenta");
  await page.getByText(admin.email).evaluate((el) => {
    el.textContent = "tu email";
  });
  await shot(page, "26-cuenta");
});
