import { expect, test, type Page } from "@playwright/test";

import { cleanupByPrefix, select, storageHas } from "../support/db";
import { openAdmin } from "../support/session";

/**
 * Prompt 19 · Etapa 2: lo que el admin guarda como imagen se ve en la web.
 * Casos A (sección sin banner → subir), B (cambiar banner), C (producto sin foto → subir),
 * D (cambiar foto del producto), E (quitar la foto del producto), además: visita nueva en es y en, en vivo sin recargar,
 * un solo archivo por imagen en Storage (el anterior se borra) y "Quitar" vuelve al fallback.
 * Corre en los proyectos de escritura de la carta (admin-carta.*), nunca en paralelo.
 */
test.describe.configure({ mode: "serial" });

const PHOTO = "tests/fixtures/foto-prueba.jpg";
const PHOTO_2 = "tests/fixtures/foto-grande.jpg";

let admin: Page;
let prefix: string;
let sectionName: string;
let productName: string;
let slug: string;

const toast = (text: string | RegExp) =>
  admin.getByRole("region", { name: "Notifications" }).getByText(text).first();

/** El nombre único del archivo (uuid): aparece tal cual en el src de la web. */
const fileId = (path: string) =>
  path
    .split("/")
    .pop()!
    .replace(/\.\w+$/, "");

async function sectionRow() {
  const [row] = await select<{ id: string; slug: string; image_path: string | null }>(
    "categories",
    `select=id,slug,image_path&name=eq.${encodeURIComponent(sectionName)}`,
  );
  return row;
}
async function productRow() {
  const [row] = await select<{ image_path: string | null }>(
    "products",
    `select=image_path&name=eq.${encodeURIComponent(productName)}`,
  );
  return row;
}

async function openSection() {
  await admin.goto("/admin/carta");
  await admin.getByRole("link", { name: new RegExp(sectionName) }).click();
  await expect(admin.getByRole("heading", { level: 1, name: sectionName })).toBeVisible();
}

async function editBanner(file: string | null) {
  await openSection();
  await admin.getByRole("button", { name: "Editar sección" }).click();
  const form = admin.getByRole("dialog", { name: "Editar sección" });
  if (file) await form.getByLabel("Foto de la sección").setInputFiles(file);
  else await form.getByRole("button", { name: "Quitar" }).click();
  await form.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(toast("Sección guardada")).toBeVisible();
  await expect(form).toBeHidden();
}

async function editProductPhoto(file: string | null) {
  await openSection();
  await admin.getByRole("button", { name: `Opciones de ${productName}` }).click();
  await admin.getByRole("menuitem", { name: "Editar" }).click();
  const form = admin.getByRole("dialog", { name: "Editar producto" });
  if (file) await form.getByLabel("Foto del producto").setInputFiles(file);
  else await form.getByRole("button", { name: "Quitar" }).click();
  await form.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(toast("Producto guardado")).toBeVisible();
  await expect(form).toBeHidden();
}

/** ¿La página pública (visita nueva) muestra ese archivo? Compara el src, no a ojo. */
async function publicShows(browser: import("@playwright/test").Browser, path: string, id: string) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(path);
  await expect(page.getByRole("heading", { level: 1, name: sectionName })).toBeVisible();
  const count = await page.locator(`img[src*="${id}"]`).count();
  await ctx.close();
  return count > 0;
}

test.beforeAll(async ({ browser }, testInfo) => {
  prefix = `E2E ${testInfo.project.name} Fotos`;
  sectionName = `${prefix} Sección`;
  productName = `${prefix} Producto`;
  await cleanupByPrefix(prefix);
  admin = await openAdmin(browser, testInfo.project.use);

  // Sección SIN banner, con un producto SIN foto (una sección vacía no se ve en la web).
  await admin.goto("/admin/carta");
  await admin.getByRole("button", { name: "Nueva sección" }).click();
  const form = admin.getByRole("dialog", { name: "Nueva sección" });
  await form.getByLabel("Nombre de la sección", { exact: true }).fill(sectionName);
  await form.getByRole("button", { name: "Crear sección" }).click();
  await expect(toast("Sección creada")).toBeVisible();
  await openSection();
  await admin
    .getByRole("button", { name: /Agregar (producto|el primero)/ })
    .first()
    .click();
  const product = admin.getByRole("dialog", { name: "Nuevo producto" });
  await product.getByLabel("Nombre").fill(productName);
  await product.getByLabel("Precio").fill("1.000");
  await product.getByRole("button", { name: "Crear producto" }).click();
  await expect(toast("Producto creado")).toBeVisible();
  slug = (await sectionRow()).slug;
});

test.afterAll(async () => {
  await admin?.context().close();
  await cleanupByPrefix(prefix);
});

test("A y B: el banner que guarda el admin es el que se ve (también en vivo y en /en)", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  // Sin banner: la web muestra la textura (ningún archivo de Storage en el banner).
  expect((await sectionRow()).image_path).toBeNull();

  // A · subir banner nuevo.
  await editBanner(PHOTO);
  const first = (await sectionRow()).image_path!;
  expect(first).toMatch(/^categories\/[0-9a-f-]{36}\.webp$/);
  expect(await storageHas(first)).toBe(true);
  expect(await publicShows(browser, `/carta/${slug}`, fileId(first))).toBe(true);
  expect(await publicShows(browser, `/en/carta/${slug}`, fileId(first))).toBe(true);

  // B · cambiar el banner con la página pública abierta: se ve sin recargar.
  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto(`/carta/${slug}`, { waitUntil: "networkidle" });
  await visitor.evaluate(() => ((window as unknown as { mark: number }).mark = 1));
  await editBanner(PHOTO_2);
  const second = (await sectionRow()).image_path!;
  expect(second).not.toBe(first);
  await expect(visitor.locator(`img[src*="${fileId(second)}"]`).first()).toBeAttached({
    timeout: 5_000,
  });
  expect(await visitor.evaluate(() => (window as unknown as { mark?: number }).mark)).toBe(1);
  await visitor.context().close();
  // Un solo archivo: el anterior se borró.
  expect(await storageHas(first)).toBe(false);
  expect(await storageHas(second)).toBe(true);

  // Cambiarlo otra vez seguido: la web muestra el último y queda un solo archivo.
  await editBanner(PHOTO);
  const third = (await sectionRow()).image_path!;
  expect(await storageHas(second)).toBe(false);
  expect(await publicShows(browser, `/carta/${slug}`, fileId(third))).toBe(true);

  // Quitar: vuelve al fallback y el archivo se borra.
  await editBanner(null);
  expect((await sectionRow()).image_path).toBeNull();
  expect(await storageHas(third)).toBe(false);
  expect(await publicShows(browser, `/carta/${slug}`, fileId(third))).toBe(false);
});

test("C, D y E: la foto del producto que guarda el admin se ve en la carta; al quitarla vuelve la tarjeta de texto", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  expect((await productRow()).image_path).toBeNull();

  // C · subir foto: se ve en su tarjeta de la carta (Prompt 23), en es y en en.
  await editProductPhoto(PHOTO);
  const first = (await productRow()).image_path!;
  expect(first).toMatch(/^products\/[0-9a-f-]{36}\.webp$/);
  expect(await publicShows(browser, `/carta/${slug}`, fileId(first))).toBe(true);
  expect(await publicShows(browser, `/en/carta/${slug}`, fileId(first))).toBe(true);

  // D · reemplazar: un solo archivo en Storage y la carta muestra la nueva.
  await editProductPhoto(PHOTO_2);
  const second = (await productRow()).image_path!;
  expect(second).not.toBe(first);
  expect(await storageHas(first)).toBe(false);
  expect(await publicShows(browser, `/carta/${slug}`, fileId(second))).toBe(true);

  // E · quitar: se borra el archivo y la tarjeta vuelve a ser solo texto (sin ninguna imagen).
  await editProductPhoto(null);
  expect((await productRow()).image_path).toBeNull();
  expect(await storageHas(second)).toBe(false);
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(`/carta/${slug}`);
  const card = page.locator("#contenido article").filter({ hasText: productName });
  await expect(card).toBeVisible();
  await expect(card.locator("img")).toHaveCount(0);
  await ctx.close();
});
