import { expect, test, type Page } from "@playwright/test";

import { insert, remove, select, update } from "../support/db";
import { acquireLock } from "../support/lock";
import { openAdmin } from "../support/session";

/**
 * Horarios (Prompt 19): un solo horario por día y sin días especiales. Escriben
 * site_settings.opening_hours (fila única), así que corren en los proyectos *-hours, uno
 * después del otro (ver playwright.config.ts). Guardan el horario previo y lo restauran.
 */
test.describe.configure({ mode: "serial" });

const TZ = "America/Argentina/Cordoba";
const LABELS: Record<string, string> = {
  monday: "Lunes",
  tuesday: "Martes",
  wednesday: "Miércoles",
  thursday: "Jueves",
  friday: "Viernes",
  saturday: "Sábado",
  sunday: "Domingo",
};

/** Fecha del local (YYYY-MM-DD). */
const barToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
const weekdayOf = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long" })
    .format(new Date(`${iso}T12:00:00Z`))
    .toLowerCase();

const NINE_TO_ELEVEN = Object.keys(LABELS).map((d) => ({
  day: d,
  ranges: [{ open: "09:00", close: "23:00" }],
}));

let page: Page;
let snapshot: unknown;
let note: string;
let releaseLock: (() => void) | undefined;

test.beforeAll(async ({ browser }, testInfo) => {
  note = `E2E ${testInfo.project.name} no se ve`;
  releaseLock = acquireLock("opening_hours");
  const [settings] = await select<{ opening_hours: unknown }>(
    "site_settings",
    "select=opening_hours",
  );
  snapshot = settings.opening_hours;
  page = await openAdmin(browser, testInfo.project.use);
});

test.afterAll(async () => {
  if (!releaseLock) return; // otra corrida tiene el candado: no se toca nada
  if (snapshot !== undefined) {
    await update("site_settings", "singleton=is.true", { opening_hours: snapshot });
  }
  await remove("opening_exceptions", `note=eq.${encodeURIComponent(note)}`);
  await page?.context().close();
  releaseLock();
});

const day = (name: string) => page.getByRole("region", { name, exact: true });

test("el panel no tiene «Día especial» ni «Agregar otro horario»", async () => {
  await page.goto("/admin/horarios");
  await expect(page.getByRole("heading", { level: 1, name: "Horarios" })).toBeVisible();
  await expect(page.getByText(/d[ií]as? especial/i)).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Agregar otro horario/ })).toHaveCount(0);
  // Cada día: Abierto/Cerrado, Abre, Cierra, «Cierra al día siguiente» y «Copiar a todos».
  const wednesday = day("Miércoles");
  await expect(wednesday.getByRole("switch", { name: "Miércoles: abierto" })).toBeVisible();
  await expect(wednesday.getByLabel("Abre", { exact: true })).toHaveCount(1);
  await expect(wednesday.getByLabel("Cierra", { exact: true })).toHaveCount(1);
  await expect(wednesday.getByLabel(/Cierra al día siguiente/)).toHaveCount(1);
  await expect(wednesday.getByRole("button", { name: /Copiar a todos los días/ })).toBeVisible();
});

test("cambiar el miércoles, cerrar al día siguiente, copiar a todos y cerrar un día: se ve en Ubicación y en el footer", async () => {
  test.setTimeout(60_000);
  await update("site_settings", "singleton=is.true", { opening_hours: NINE_TO_ELEVEN });

  await page.goto("/admin/horarios");
  const wednesday = day("Miércoles");
  await wednesday.getByLabel("Abre", { exact: true }).fill("10:00");
  await wednesday.getByLabel("Cierra", { exact: true }).fill("02:00");

  // Sin «Cierra al día siguiente»: no deja guardar y explica por qué.
  await page.getByRole("button", { name: "Guardar horario" }).click();
  await expect(wednesday.getByText(/Termina antes de empezar/)).toBeVisible();
  await wednesday.getByLabel(/Cierra al día siguiente/).check();
  await expect(wednesday.getByText(/Termina antes de empezar/)).toHaveCount(0);

  // Copiar el miércoles a todos y después cerrar el lunes.
  await wednesday.getByRole("button", { name: /Copiar a todos los días/ }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Copiar" }).click();
  await day("Lunes").getByRole("switch", { name: "Lunes: abierto" }).click();
  await expect(day("Lunes").getByText("Cerrado todo el día.")).toBeVisible();

  await page.getByRole("button", { name: "Guardar horario" }).click();
  await expect(page.getByRole("region", { name: "Notifications" })).toContainText(
    "Horario guardado",
  );

  const [settings] = await select<{ opening_hours: { day: string; ranges: unknown[] }[] }>(
    "site_settings",
    "select=opening_hours",
  );
  const stored = Object.fromEntries(settings.opening_hours.map((d) => [d.day, d.ranges]));
  expect(stored.monday).toEqual([]);
  for (const name of ["tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"])
    expect(stored[name]).toEqual([{ open: "10:00", close: "02:00" }]);

  // Visita nueva, en español y en inglés.
  for (const [path, closed, wed] of [
    ["/contacto", /^Cerrado/, /^10:00 a 2:00/],
    ["/en/contacto", /^Closed/, /^10:00 – 2:00/],
  ] as const) {
    await page.goto(path);
    const rows = page.locator("#horarios dl > div");
    await expect(rows).toHaveCount(7);
    await expect(
      rows.filter({ hasText: path.startsWith("/en") ? "Monday" : "Lunes" }).locator("dd"),
    ).toHaveText(closed);
    await expect(
      rows.filter({ hasText: path.startsWith("/en") ? "Wednesday" : "Miércoles" }).locator("dd"),
    ).toHaveText(wed);
    // Hoy (hora de Córdoba) resaltado y el footer con el horario de hoy.
    await expect(page.locator('#horarios [aria-current="date"]')).toHaveCount(1);
    await expect(page.locator("footer").getByRole("link", { name: /^(Hoy|Today):/ })).toBeVisible();
  }
});

test("con un día especial cargado en la base, la web y el panel no muestran nada de eso", async () => {
  test.setTimeout(60_000);
  // Una fila vieja para HOY, cerrado: antes cambiaba el horario de hoy sin verse en el panel.
  await remove("opening_exceptions", `date=eq.${barToday()}`);
  await insert("opening_exceptions", { date: barToday(), type: "closed", note });

  // Todos los días de 9 a 23, guardado desde el panel (así la web se actualiza).
  await update("site_settings", "singleton=is.true", { opening_hours: NINE_TO_ELEVEN });
  await page.goto("/admin/horarios");
  await expect(page.getByText(note)).toHaveCount(0);
  await day("Lunes").getByLabel("Cierra", { exact: true }).fill("22:30");
  await page.getByRole("button", { name: "Guardar horario" }).click();
  await expect(page.getByRole("region", { name: "Notifications" })).toContainText(
    "Horario guardado",
  );
  // Hoy se ve con el horario semanal (no "Cerrado" por el día especial).
  const expected = weekdayOf(barToday()) === "monday" ? "9:00 a 22:30" : "9:00 a 23:00";

  await page.goto("/contacto");
  await expect(page.getByText(note)).toHaveCount(0);
  const today = page.locator('#horarios [aria-current="date"]');
  await expect(today).toContainText(LABELS[weekdayOf(barToday())]);
  await expect(today.locator("dd")).toHaveText(new RegExp(`^${expected}`));
  await expect(page.locator("footer").getByRole("link", { name: /^Hoy:/ })).toContainText(expected);
});
