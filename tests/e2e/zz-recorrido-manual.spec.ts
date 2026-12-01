import { mkdirSync, writeFileSync } from "node:fs";

import { expect, test, type Locator, type Page } from "@playwright/test";

import { cleanupByPrefix, login, remove, select } from "../support/db";
import { openAdmin } from "../support/session";
import { e2eUsers } from "../support/users";

/**
 * Prompt 20 · Recorrido de las tareas del panel en 390 px SIGUIENDO EL MANUAL
 * (docs/MANUAL-PANEL.md): busca cada botón con el nombre que usa el manual y anota cada
 * comprobación (✓/✗) en perf-results/p20/hallazgos.md, sin frenar el resto.
 * NO es un test de la suite: solo a pedido.
 *
 *   RECORRIDO_MANUAL=1 npx playwright test zz-recorrido-manual --project=mobile --no-deps --workers=1
 *
 * Escribe SOLO en Supabase local y SOLO cosas de prueba con el prefijo "Recorrido" (las borra
 * al terminar). Plato del día, horario y contraseña se revisan sin guardar (datos reales).
 * Capturas en perf-results/p20/.
 */
test.skip(!process.env.RECORRIDO_MANUAL, "Solo a pedido (RECORRIDO_MANUAL=1).");
test.use({ viewport: { width: 390, height: 844 } });
test.describe.configure({ mode: "serial" });

const PREFIX = "Recorrido";
const PRODUCT = `${PREFIX} Tostado de prueba`;
const SECTION = `${PREFIX} Sección de prueba`;
const PHOTO = "tests/fixtures/foto-prueba.jpg";
const PHOTO_2 = "tests/fixtures/foto-grande.jpg";
const VIDEO = "tests/fixtures/video-prueba.mp4";
const OUT = "perf-results/p20";

let page: Page;
const findings: string[] = [];

/** Anota una comprobación: ✓ si `ok` no falla (ni devuelve false), ✗ si falla. */
async function check(label: string, ok: () => Promise<unknown>) {
  try {
    if ((await ok()) === false) throw new Error("false");
    findings.push(`- ✓ ${label}`);
  } catch {
    findings.push(`- ✗ ${label}`);
  }
}
const seen = (locator: Locator, timeout = 6000) => locator.first().waitFor({ state: "visible", timeout });

test.beforeAll(async ({ browser }, testInfo) => {
  mkdirSync(OUT, { recursive: true });
  await cleanupByPrefix(PREFIX);
  await remove("news_posts", `title=like.${encodeURIComponent(PREFIX)}*`);
  page = await openAdmin(browser, testInfo.project.use);
});

test.afterAll(async () => {
  writeFileSync(`${OUT}/hallazgos.md`, `${findings.join("\n")}\n`);
  await page?.context().close();
  await cleanupByPrefix(PREFIX);
  await remove("news_posts", `title=like.${encodeURIComponent(PREFIX)}*`);
});

const shot = (name: string) => page.screenshot({ path: `${OUT}/${name}.png` });
const toast = (text: string | RegExp) =>
  page.getByRole("region", { name: "Notifications" }).getByText(text);
const dialog = (name?: string | RegExp) =>
  name ? page.getByRole("dialog", { name }) : page.getByRole("dialog");
async function openSection(name: string) {
  await page.goto("/admin/carta");
  await page.getByRole("link", { name: new RegExp(`^${name}`) }).first().click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
}
async function productAction(name: string, option: string | RegExp) {
  await page.getByRole("button", { name: `Opciones de ${name}` }).click();
  await page.getByRole("menuitem", { name: option }).click();
}

test("1 · entrar y salir", async ({ browser }, testInfo) => {
  findings.push("\n### 1 · Entrar y salir");
  const fresh = await browser.newContext({ ...testInfo.project.use, viewport: { width: 390, height: 844 } });
  const p = await fresh.newPage();
  for (const path of ["/", "/en"]) {
    await p.goto(path);
    await check(`Manual §1: en ${path} hay un ícono o enlace para entrar al panel`, async () =>
      (await p.locator('a[href*="/admin"]').count()) > 0,
    );
  }
  const { admin } = e2eUsers();
  await login(p, admin.email, admin.password);
  findings.push("- ✓ /admin/login: Email, Contraseña, Ingresar → Inicio");
  await p.getByRole("navigation", { name: "Panel" }).getByRole("button", { name: "Más" }).click();
  for (const item of ["Novedades", "Mi cuenta", "Ayuda", "Ver la web", "Cerrar sesión"])
    await check(`Más → «${item}»`, () => seen(p.getByRole("dialog").getByText(item)));
  await p.screenshot({ path: `${OUT}/01-mas.png` });
  await fresh.close(); // sin tocar «Cerrar sesión»: cerraría también la sesión de las demás pruebas
});

test("2 · cambiar un precio (y volverlo atrás)", async () => {
  findings.push("\n### 2 · Cambiar un precio");
  await openSection("Cafetería");
  const price = page.getByLabel("Precio de Espresso");
  const before = await price.inputValue();
  await price.fill("1234");
  await price.press("Tab");
  await check("Al salir del casillero: aviso «Precio actualizado»", () => seen(toast("Precio actualizado")));
  await price.fill(before);
  await price.press("Tab");
  await seen(toast(/Precio actualizado|quedó sin precio/));
});

test("3 · agregar un producto nuevo con foto", async () => {
  findings.push("\n### 3 · Agregar un producto");
  await openSection("Cafetería");
  await shot("03-seccion");
  await check("En la sección hay un botón «Agregar producto» (el manual no lo explica)", () =>
    seen(page.getByRole("button", { name: "Agregar producto" })),
  );
  await page.getByRole("button", { name: "Agregar producto" }).first().click();
  const form = dialog("Nuevo producto");
  await expect(form).toBeVisible();
  await form.getByLabel("Foto del producto").setInputFiles(PHOTO);
  await form.getByLabel("Nombre").fill(PRODUCT);
  await form.getByLabel("Precio").fill("4500");
  await form.getByLabel("Descripción").fill("Jamón y queso en pan de miga.");
  await shot("03-nuevo-producto");
  await form.getByRole("button", { name: "Crear producto" }).click();
  await check("Aviso «Producto creado»", () => seen(toast("Producto creado"), 15000));
  await expect(form).toBeHidden({ timeout: 15000 });
});

test("4–6 · cambiar la foto, editar textos y marcar «De la casa»", async () => {
  findings.push("\n### 4–6 · Foto, textos y «De la casa»");
  await openSection("Cafetería");
  await productAction(PRODUCT, "Editar");
  const form = dialog("Editar producto");
  await expect(form).toBeVisible();
  await shot("04-editar-producto");
  await check("Editar producto: botón «Reemplazar foto»", () => seen(form.getByRole("button", { name: "Reemplazar foto" })));
  await form.getByLabel("Foto del producto").setInputFiles(PHOTO_2);
  await form.getByLabel("Descripción").fill("Jamón, queso y tomate.");
  await form.getByLabel("Ingredientes").fill("jamón, queso, tomate");
  await check("Interruptor «De la casa»", () => form.getByRole("switch", { name: "De la casa" }).click());
  await shot("06-de-la-casa");
  await form.getByRole("button", { name: "Guardar cambios" }).click();
  await check("Aviso «Producto guardado»", () => seen(toast("Producto guardado"), 15000));
  await expect(form).toBeHidden({ timeout: 15000 });
  await check("La fila muestra «De la casa»", () =>
    seen(page.locator("[data-product-id]", { hasText: PRODUCT }).getByText("De la casa")),
  );
});

test("7–8 · sin stock por hoy, disponible otra vez, ocultar y mostrar", async () => {
  findings.push("\n### 7–8 · Sin stock / Ocultar");
  await openSection("Cafetería");
  for (const [option, message] of [
    ["Sin stock por hoy", "Sin stock por hoy"],
    ["Disponible otra vez", "Disponible otra vez"],
    ["Ocultar de la carta", "Producto oculto"],
    ["Mostrar en la carta", "Producto visible"],
  ]) {
    await productAction(PRODUCT, option);
    await check(`⋯ → «${option}» → aviso «${message}»`, () => seen(toast(message)));
    if (option === "Sin stock por hoy") await shot("07-sin-stock");
  }
});

test("9 · cambiar un producto de sección", async () => {
  findings.push("\n### 9 · Cambiar de sección");
  await openSection("Cafetería");
  await productAction(PRODUCT, "Cambiar de sección");
  const sheet = dialog("Cambiar de sección");
  await expect(sheet).toBeVisible();
  await shot("09-cambiar-seccion");
  await sheet.getByRole("button", { name: /Pastelería/ }).first().click();
  await check("Aviso «Producto movido»", () => seen(toast("Producto movido")));
});

test("14 · ordenar productos", async () => {
  findings.push("\n### 14 · Ordenar productos");
  await openSection("Pastelería");
  await check("Hay flechas para subir o bajar un producto", async () =>
    (await page.getByRole("button", { name: `Subir ${PRODUCT}` }).count()) > 0,
  );
});

test("10 · eliminar un producto", async () => {
  findings.push("\n### 10 · Eliminar un producto");
  await openSection("Pastelería");
  await productAction(PRODUCT, "Eliminar");
  const confirm = page.getByRole("alertdialog");
  await shot("10-eliminar-producto");
  await check("La confirmación dice que se borra con su foto y no se puede deshacer", () =>
    seen(confirm.getByText(/junto con su foto\. No se puede deshacer/)),
  );
  await check("El botón de la confirmación dice «Eliminar producto»", () =>
    seen(confirm.getByRole("button", { name: "Eliminar producto" }), 1500),
  );
  await confirm.getByRole("button", { name: "Eliminar producto" }).click();
  await check("Aviso «Producto eliminado»", () => seen(toast("Producto eliminado")));
});

test("11 · crear una sección con banner y momentos", async () => {
  findings.push("\n### 11 · Crear una sección");
  await page.goto("/admin/carta");
  await page.getByRole("button", { name: "Nueva sección" }).click();
  const form = dialog("Nueva sección");
  await form.getByLabel("Foto de la sección").setInputFiles(PHOTO);
  await form.getByLabel("Nombre de la sección", { exact: true }).fill(SECTION);
  await form.getByLabel("Texto breve").fill("Para probar el manual.");
  await form.getByText("Mañana", { exact: true }).click();
  await shot("11-nueva-seccion");
  await form.getByRole("button", { name: "Crear sección" }).click();
  await check("Aviso «Sección creada»", () => seen(toast("Sección creada"), 15000));
  await expect(form).toBeHidden({ timeout: 15000 });
});

test("12 · cambiar el banner y el texto de una sección", async () => {
  findings.push("\n### 12 · Editar una sección");
  await openSection(SECTION);
  await shot("12-seccion-vacia");
  await page.getByRole("button", { name: "Editar sección" }).first().click();
  const form = dialog("Editar sección");
  await form.getByLabel("Foto de la sección").setInputFiles(PHOTO_2);
  await form.getByLabel("Texto breve").fill("Texto cambiado.");
  await shot("12-editar-seccion");
  await form.getByRole("button", { name: "Guardar cambios" }).click();
  await check("Aviso al guardar la sección", () => seen(toast(/Sección guardada/), 15000));
  await expect(form).toBeHidden({ timeout: 15000 });
});

test("13 · subsecciones: crear dos, ordenar, editar y eliminar", async () => {
  findings.push("\n### 13 · Subsecciones");
  await openSection(SECTION);
  for (const name of ["A", "B"]) {
    await page.getByRole("button", { name: "Nueva subsección" }).first().click();
    const form = dialog("Nueva subsección");
    await form.getByLabel(/Nombre de la subsección|Título/).first().fill(`${PREFIX} Sub ${name}`);
    if (name === "A") await shot("13-nueva-subseccion");
    await form.getByRole("button", { name: "Crear subsección" }).click();
    await expect(form).toBeHidden({ timeout: 15000 });
  }
  await check("Flecha «Subir» en la subsección B", () => page.getByRole("button", { name: `Subir ${PREFIX} Sub B` }).click());
  await check("Aviso al cambiar el orden", () => seen(toast(/orden/i), 3000));
  await shot("13-subsecciones");
  await page.getByRole("button", { name: `Opciones de la sección ${PREFIX} Sub A` }).click();
  await shot("13-menu-subseccion");
  await check("⋯ de la subsección: «Editar subsección»", () => seen(page.getByRole("menuitem", { name: "Editar subsección" })));
  await page.getByRole("menuitem", { name: "Eliminar subsección" }).click();
  await check("Confirmación: botón «Eliminar subsección»", () => page.getByRole("alertdialog").getByRole("button", { name: "Eliminar subsección" }).click());
  await check("Aviso «Subsección eliminada»", () => seen(toast("Subsección eliminada")));
});

test("15 · ocultar y eliminar una sección con contenido", async () => {
  findings.push("\n### 15 · Ocultar / eliminar sección");
  await page.goto("/admin/carta");
  await page.getByRole("button", { name: `Opciones de la sección ${SECTION}` }).click();
  await shot("15-menu-seccion");
  await page.getByRole("menuitem", { name: "Ocultar de la carta" }).click();
  await check("Aviso «Sección oculta»", () => seen(toast("Sección oculta")));
  await page.getByRole("button", { name: `Opciones de la sección ${SECTION}` }).click();
  await page.getByRole("menuitem", { name: "Eliminar sección" }).click();
  await check("Con contenido: aviso «No se puede eliminar…» (es un aviso, no una confirmación)", () =>
    seen(page.getByText(/No se puede eliminar/)),
  );
  await shot("15-no-se-puede-eliminar");
  await page.keyboard.press("Escape");
});

test("16 · plato del día (sin guardar)", async () => {
  findings.push("\n### 16 · Plato del día");
  await page.goto("/admin/plato-del-dia");
  await shot("16-plato-del-dia");
  await page.getByRole("button", { name: /^(Cargar plato|Editar)$/ }).first().click();
  const form = dialog();
  await expect(form.getByLabel("Foto del plato")).toBeAttached({ timeout: 15000 });
  await shot("16-formulario");
  for (const name of ["Vista previa", "Publicar", "Guardar sin publicar", "Quitar de la web", "Guardar cambios"])
    await check(`Formulario del plato: «${name}»`, () =>
      seen(form.getByRole("button", { name, exact: true }).or(form.getByRole("tab", { name, exact: true })), 1500),
    );
  await page.keyboard.press("Escape");
  const discard = page.getByRole("alertdialog").getByRole("button", { name: "Descartar" });
  if (await discard.isVisible().catch(() => false)) await discard.click();
  const empty = page.getByRole("button", { name: "Vaciar" }).first();
  if (await empty.isVisible().catch(() => false)) {
    await empty.click();
    await shot("16-vaciar");
    await page.getByRole("alertdialog").getByRole("button", { name: "Cancelar" }).click();
  }
});

test("17 · horarios (sin guardar)", async () => {
  findings.push("\n### 17 · Horarios");
  await page.goto("/admin/horarios");
  const monday = page.getByRole("region", { name: "Lunes", exact: true });
  await check("Interruptor Abierto/Cerrado", () => seen(monday.getByRole("switch", { name: "Lunes: abierto" })));
  await check("«Abre» y «Cierra»", () => seen(monday.getByLabel("Cierra", { exact: true })));
  await check("«Cierra al día siguiente»", () => seen(monday.getByLabel(/Cierra al día siguiente/)));
  await monday.getByRole("button", { name: /Copiar a todos los días/ }).click();
  await shot("17-copiar");
  await page.getByRole("alertdialog").getByRole("button", { name: "Cancelar" }).click();
  await check("«Guardar horario»", () => seen(page.getByRole("button", { name: "Guardar horario" })));
});

test("18–19 · novedades: feriado con foto (publicar, ocultar, eliminar) y una con video", async () => {
  test.setTimeout(120_000);
  findings.push("\n### 18–19 · Novedades");
  await page.goto("/admin/dashboard");
  await page.getByRole("navigation", { name: "Panel" }).getByRole("button", { name: "Más" }).click();
  await page.getByRole("dialog").getByRole("link", { name: /Novedades/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Novedades" })).toBeVisible();

  const title = `${PREFIX} El lunes cerramos por feriado`;
  await page.getByRole("button", { name: "Nueva novedad" }).click();
  let form = dialog("Nueva novedad");
  await form.getByRole("radio", { name: "Foto", exact: true }).dispatchEvent("click");
  await form.locator('input[type="file"]').first().setInputFiles(PHOTO);
  await form.getByLabel("Título").fill(title);
  await form.getByLabel("Descripción").fill("Volvemos el martes a las 9.");
  await shot("19-novedad-formulario");
  await form.getByRole("button", { name: "Publicar", exact: true }).click();
  await check("Aviso «Novedad publicada»", () => seen(toast("Novedad publicada"), 15000));
  await expect(form).toBeHidden({ timeout: 15000 });

  await page.getByRole("button", { name: `Opciones de ${title}` }).click();
  await shot("19-menu-novedad");
  await page.getByRole("menuitem", { name: "Quitar de la web" }).click();
  await check("⋯ → «Quitar de la web» → aviso «Novedad quitada de la web»", () => seen(toast("Novedad quitada de la web")));
  await page.getByRole("button", { name: `Opciones de ${title}` }).click();
  await page.getByRole("menuitem", { name: "Eliminar" }).click();
  await shot("19-eliminar-novedad");
  await page.getByRole("alertdialog").getByRole("button", { name: "Eliminar novedad" }).click();
  await check("Aviso «Novedad eliminada»", () => seen(toast("Novedad eliminada")));

  const videoTitle = `${PREFIX} Video de prueba`;
  await page.getByRole("button", { name: "Nueva novedad" }).click();
  form = dialog("Nueva novedad");
  await form.getByRole("radio", { name: "Video", exact: true }).dispatchEvent("click");
  const files = form.locator('input[type="file"]');
  await files.nth(0).setInputFiles(VIDEO);
  await files.nth(1).setInputFiles(PHOTO);
  await form.getByLabel("Título").fill(videoTitle);
  await form.getByLabel("Descripción").fill("Probando el video.");
  await shot("19-novedad-video");
  await form.getByRole("button", { name: "Guardar sin publicar" }).click();
  await check("Video: aviso «Guardada sin publicar»", () => seen(toast("Guardada sin publicar"), 20000));
  await check("Video: quedó guardada", async () =>
    (await select<{ id: string }>("news_posts", `select=id&title=eq.${encodeURIComponent(videoTitle)}`)).length === 1,
  );
});

test("20 · Mi cuenta: contraseña actual equivocada (no cambia nada)", async () => {
  findings.push("\n### 20 · Mi cuenta");
  await page.goto("/admin/cuenta");
  await shot("20-cuenta");
  await page.getByLabel("Contraseña actual").fill("NoEsLaActual123");
  await page.getByLabel("Nueva contraseña", { exact: true }).fill("OtraClaveSegura123");
  await page.getByLabel("Repetí la nueva contraseña").fill("OtraClaveSegura123");
  await page.getByRole("button", { name: "Cambiar contraseña" }).click();
  await check("Error «La contraseña actual no es correcta.»", () =>
    seen(page.getByText("La contraseña actual no es correcta."), 10000),
  );
  await shot("20-error");
});

test("21 · errores comunes: foto pesada, archivo que no es foto, sin nombre", async () => {
  findings.push("\n### 21 · Errores");
  await openSection("Cafetería");
  await page.getByRole("button", { name: "Agregar producto" }).first().click();
  const form = dialog("Nuevo producto");
  await form.getByLabel("Foto del producto").setInputFiles({
    name: "foto-del-celular.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.alloc(9 * 1024 * 1024, 1),
  });
  // Prompt 20: la foto se achica antes de controlar el peso, así que una de 9 MB se acepta.
  await check("Foto de 9 MB: se acepta al elegirla (se achica antes de subir)", async () =>
    (await form.getByText(/pesa más de 8 MB/).count()) === 0,
  );
  await shot("21-foto-pesada");
  await form.getByLabel("Foto del producto").setInputFiles("tests/fixtures/no-es-imagen.txt");
  await check("Archivo .txt: «Ese archivo no es una foto…»", () => seen(form.getByText(/Ese archivo no es una foto/)));
  await shot("21-no-es-foto");
  await form.getByRole("button", { name: "Crear producto" }).click();
  await check("Sin nombre: «Poné el nombre del producto.»", () => seen(form.getByText("Poné el nombre del producto.")));
  await shot("21-sin-nombre");
  await page.keyboard.press("Escape");
  const discard = page.getByRole("alertdialog").getByRole("button", { name: "Descartar" });
  if (await discard.isVisible().catch(() => false)) await discard.click();
});

test("Inicio · «Para revisar»", async () => {
  await page.goto("/admin/dashboard");
  await shot("00-inicio");
  await page.getByText("Para revisar").scrollIntoViewIfNeeded();
  await shot("00-para-revisar");
});
