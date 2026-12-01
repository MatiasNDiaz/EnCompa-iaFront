import { mkdirSync, writeFileSync } from "node:fs";

import { test, type Browser, type BrowserContext, type Page } from "@playwright/test";

import { ADMIN_STATE } from "../../support/session";

/**
 * Medición de la navegación del panel (Prompt 18, Etapa 1). No es un test de regresión:
 * corre solo con `PERF=1` y escribe los números en perf-results/.
 *
 *   PERF=1 PLAYWRIGHT_BASE_URL=http://localhost:3100 \
 *     npx playwright test tests/e2e/perf --project=desktop --no-deps --workers=1
 *
 * Para cada par de secciones mide, con clics reales en la navegación del panel:
 * - visual: del clic hasta el primer cambio en pantalla (ítem activo, skeleton o URL).
 * - contenido: del clic hasta que se ve el título de la sección de destino.
 * - rsc: cuánto tardó el request RSC de la navegación (servidor + red).
 * La 1.ª repetición es la "primera navegación"; las 4 siguientes, con lo que el router
 * ya tenga en caché o prefetcheado.
 */
test.skip(!process.env.PERF, "Solo con PERF=1 (medición, no regresión).");
test.describe.configure({ mode: "serial" });

const ROUTES = {
  inicio: { path: "/admin/dashboard", label: "Inicio", title: /^Buen/ },
  carta: { path: "/admin/carta", label: "Carta", title: /^La carta$/ },
  plato: { path: "/admin/plato-del-dia", label: "Plato del día", title: /^Plato del día$/ },
  horarios: { path: "/admin/horarios", label: "Horarios", title: /^Horarios$/ },
  novedades: { path: "/admin/novedades", label: "Novedades", title: /^Novedades$/ },
} as const;
type Key = keyof typeof ROUTES;

const PAIRS: [Key, Key][] = [
  ["plato", "horarios"],
  ["horarios", "carta"],
  ["carta", "novedades"],
  ["novedades", "inicio"],
  ["inicio", "plato"],
];
const REPS = 5;

type Profile = { name: string; mobile: boolean };
const PROFILES: Profile[] = [
  { name: "desktop", mobile: false },
  { name: "mobile 390 · Fast 4G · CPU 4×", mobile: true },
];

type Sample = { visual: number; content: number; rsc: number | null };

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.floor((s.length - 1) / 2)] : NaN;
};
const p75 = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.ceil(s.length * 0.75) - 1] : NaN;
};

async function openProfile(browser: Browser, profile: Profile) {
  const context: BrowserContext = await browser.newContext({
    storageState: ADMIN_STATE,
    viewport: profile.mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    isMobile: profile.mobile,
    hasTouch: profile.mobile,
    deviceScaleFactor: profile.mobile ? 3 : 1,
  });
  const page = await context.newPage();
  if (profile.mobile) {
    const cdp = await context.newCDPSession(page);
    // Fast 4G (parámetros fijos, los mismos antes y después): 9 Mbps / 1,5 Mbps / 60 ms.
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 60,
      downloadThroughput: (9 * 1024 * 1024) / 8,
      uploadThroughput: (1.5 * 1024 * 1024) / 8,
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }
  return { context, page };
}

/** Clic en el ítem de la navegación del panel (en mobile, "Más" abre el resto). */
async function clickNav(page: Page, profile: Profile, to: Key) {
  const route = ROUTES[to];
  const nav = page.getByRole("navigation", { name: "Panel" }).filter({ visible: true }).first();
  let link = nav.getByRole("link", { name: route.label, exact: true });
  if (profile.mobile && (await link.count()) === 0) {
    await page.getByRole("button", { name: "Más" }).click();
    link = page.getByRole("dialog").getByRole("link", { name: route.label, exact: true });
    await link.waitFor();
  }
  // El cronómetro arranca adentro de la página, en el mismo tick del clic.
  return page.evaluate(
    ({ path, title }) =>
      new Promise<{ visual: number; content: number }>((resolve, reject) => {
        const titleRe = new RegExp(title);
        const prevTitle = document.querySelector("main h1")?.textContent ?? "";
        let visual: number | null = null;
        let t0 = 0;
        const check = () => {
          const now = performance.now() - t0;
          const active = document.querySelector(`a[href="${path}"][aria-current="page"]`);
          const skeleton = document.querySelector("[data-admin-skeleton]");
          if (visual === null && (active || skeleton || location.pathname === path)) visual = now;
          const h1 = document.querySelector("main h1")?.textContent?.trim() ?? "";
          if (location.pathname === path && titleRe.test(h1) && h1 !== prevTitle) {
            resolve({ visual: visual ?? now, content: now });
            return;
          }
          if (now > 30_000) return reject(new Error(`timeout ${path}`));
          requestAnimationFrame(check);
        };
        const links = [...document.querySelectorAll<HTMLAnchorElement>(`a[href="${path}"]`)];
        const target = links.find((a) => a.offsetParent !== null);
        if (!target) return reject(new Error(`sin link visible a ${path}`));
        t0 = performance.now();
        target.click();
        requestAnimationFrame(check);
      }),
    { path: route.path, title: route.title.source },
  );
}

test("panel: JS e imágenes de la primera carga de cada ruta", async ({ browser }) => {
  const routes = [...Object.values(ROUTES).map((r) => r.path), "/admin/cuenta", "/admin/ayuda"];
  const rows: string[] = [];
  for (const path of routes) {
    const context = await browser.newContext({
      storageState: ADMIN_STATE,
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    await page.goto(path, { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    const title = ((await page.locator("main h1").first().textContent()) ?? "").trim();
    const m = await page.evaluate(() => {
      const res = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
      const js = res.filter((e) => /\.js(\?|$)/.test(e.name));
      const img = res.filter(
        (e) => e.initiatorType === "img" || /\.(webp|jpe?g|png|avif)/.test(e.name),
      );
      const kb = (xs: PerformanceResourceTiming[], k: "transferSize" | "decodedBodySize") =>
        Math.round(xs.reduce((a, e) => a + e[k], 0) / 1024);
      return {
        jsT: kb(js, "transferSize"),
        jsD: kb(js, "decodedBodySize"),
        jsN: js.length,
        imgT: kb(img, "transferSize"),
        imgN: img.length,
      };
    });
    rows.push(
      `${path} (${title.slice(0, 22)}) | ${m.jsT} KB | ${m.jsD} KB | ${m.jsN} | ${m.imgN} · ${m.imgT} KB`,
    );
    await context.close();
  }
  console.log("\n## First Load JS (desktop, sin caché)");
  console.log("ruta | JS transferido | JS sin comprimir | archivos JS | imágenes");
  rows.forEach((r) => console.log(r));
  mkdirSync("perf-results", { recursive: true });
  writeFileSync("perf-results/admin-first-load.txt", rows.join("\n"));
});

test("panel: tiempos de navegación entre secciones", async ({ browser }) => {
  test.setTimeout(15 * 60_000);
  const results: Record<string, Record<string, { first: Sample; next: Sample[] }>> = {};

  for (const profile of PROFILES) {
    const { context, page } = await openProfile(browser, profile);
    results[profile.name] = {};
    let rscStart = 0;
    let rscTime: number | null = null;
    page.on("request", (r) => {
      if (r.headers()["rsc"] === "1" && !r.headers()["next-router-prefetch"]) rscStart = Date.now();
    });
    page.on("requestfinished", (r) => {
      if (r.headers()["rsc"] === "1" && !r.headers()["next-router-prefetch"])
        rscTime = Date.now() - rscStart;
    });

    for (const [from, to] of PAIRS) {
      const samples: Sample[] = [];
      for (let i = 0; i < REPS; i++) {
        // Cada repetición arranca en la sección de origen.
        if (i === 0) await page.goto(ROUTES[from].path, { waitUntil: "networkidle" });
        else await clickNav(page, profile, from);
        await page.waitForTimeout(600); // deja que termine cualquier prefetch
        rscTime = null;
        const { visual, content } = await clickNav(page, profile, to);
        await page.waitForTimeout(150);
        samples.push({ visual: Math.round(visual), content: Math.round(content), rsc: rscTime });
      }
      results[profile.name][`${ROUTES[from].label} → ${ROUTES[to].label}`] = {
        first: samples[0],
        next: samples.slice(1),
      };
    }
    await context.close();
  }

  mkdirSync("perf-results", { recursive: true });
  writeFileSync("perf-results/admin-navigation.json", JSON.stringify(results, null, 2));

  for (const [profile, pairs] of Object.entries(results)) {
    console.log(`\n## ${profile}`);
    console.log(
      "par | 1.ª visual | 1.ª contenido | sig. visual (med/p75) | sig. contenido (med/p75) | rsc (med)",
    );
    for (const [pair, { first, next }] of Object.entries(pairs)) {
      const all = [first, ...next];
      const v = next.map((s) => s.visual);
      const c = next.map((s) => s.content);
      const rsc = all.map((s) => s.rsc).filter((x): x is number => x !== null);
      console.log(
        `${pair} | ${first.visual} | ${first.content} | ${median(v)} / ${p75(v)} | ${median(c)} / ${p75(c)} | ${rsc.length ? median(rsc) : "—"}`,
      );
    }
  }
});
