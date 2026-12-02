#!/usr/bin/env node
/**
 * Mide qué tan fluido es el scroll de la web pública (Prompt 21). No cambia nada.
 *
 *   npm run build && npx next start -p 3200      (en otra terminal, con Supabase LOCAL)
 *   node scripts/medir-scroll.mjs --label antes
 *   node scripts/medir-scroll.mjs --label antes --lighthouse
 *
 * Opciones:
 *   --url http://localhost:3200   servidor a medir (nunca producción)
 *   --label antes                 nombre del archivo de resultados (perf-results/p21/<label>.*)
 *   --runs 3                      repeticiones por caso (se informa la mediana)
 *   --pages /,/carta,categoria    "categoria" = la primera sección que enlaza /carta
 *   --devices escritorio,celular  escritorio 1440×900 · celular = Pixel 7 emulado
 *   --cpu 1,4                     freno de CPU (4 = celular medio)
 *   --css "<reglas>"              inyecta CSS en cada página (pruebas A/B sin tocar el código)
 *   --headless                    sin ventana (por defecto abre una: el compositor real de
 *                                 la placa de video da números más parecidos a la realidad)
 *   --lighthouse                  además, Lighthouse móvil (3 corridas) en / y /carta
 *   --trace                       además, trace de Performance del 1º recorrido (celular 4x)
 *                                 de / y /carta: ms de Scripting, Recalc Style, Layout, Paint…
 *   --solo-trace / --solo-lighthouse   solo eso, sin la medición de FPS
 *
 * Cada caso: contexto nuevo (sin caché), carga la página, espera 1,5 s (lo que tarda una
 * persona en empezar a scrollear) y hace un scroll continuo de arriba a abajo a 1500 px/s
 * ("primer recorrido"). Después vuelve arriba y repite ("segundo recorrido").
 * Los cuadros se cuentan con requestAnimationFrame durante el scroll. No se graba video.
 *
 * FPS = cuadros por segundo promedio · p5 = FPS del 5 % de cuadros más lentos ·
 * >50 ms = cuadros que tardaron más de 50 ms (tirones visibles) · peor = el cuadro más largo.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { chromium, devices } from "@playwright/test";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
const flag = (name) => args.includes(`--${name}`);

const BASE = opt("url", "http://localhost:3200").replace(/\/$/, "");
if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE)) {
  console.error("Solo se mide contra un servidor local (next start).");
  process.exit(1);
}
const LABEL = opt("label", "medicion");
const RUNS = Number(opt("runs", "3"));
const PAGES = opt("pages", "/,/carta,categoria").split(",");
const DEVICES = opt("devices", "escritorio,celular").split(",");
const CPUS = opt("cpu", "1,4").split(",").map(Number);
const HEADLESS = flag("headless");
/** CSS extra para pruebas A/B (p. ej. desactivar una animación) sin tocar el código. */
const EXTRA_CSS = opt("css", "");
const SPEED = 1500; // px/s
const WAIT_BEFORE_SCROLL = 1500;
const OUT_DIR = "perf-results/p21";

const DEVICE_OPTIONS = {
  escritorio: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  celular: { ...devices["Pixel 7"] },
};

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};
const round = (n, d = 0) => Math.round(n * 10 ** d) / 10 ** d;

function summarize(frames) {
  const intervals = frames.slice(1).map((t, i) => t - frames[i]);
  if (intervals.length === 0) return { fps: 0, p5: 0, over50: 0, over100: 0, worst: 0 };
  const total = frames.at(-1) - frames[0];
  const sorted = [...intervals].sort((a, b) => a - b);
  const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
  return {
    fps: (intervals.length * 1000) / total,
    p5: 1000 / p95,
    over50: intervals.filter((ms) => ms > 50).length,
    over100: intervals.filter((ms) => ms > 100).length,
    worst: sorted.at(-1),
  };
}

async function scrollPass(page, cdp) {
  const distance = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  );
  await page.evaluate(() => {
    window.__frames = [];
    window.__recording = true;
    const tick = (t) => {
      if (!window.__recording) return;
      window.__frames.push(t);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const viewport = page.viewportSize();
  await cdp.send("Input.synthesizeScrollGesture", {
    x: Math.round(viewport.width / 2),
    y: Math.round(viewport.height / 2),
    yDistance: -distance,
    speed: SPEED,
    // Rueda también en el celular emulado: el gesto táctil sintético de Chromium no mueve
    // la página, y el costo de pintar al scrollear es el mismo.
    gestureSourceType: "mouse",
    preventFling: true,
    repeatCount: 1,
  });
  const frames = await page.evaluate(() => {
    window.__recording = false;
    return window.__frames;
  });
  const reachedBottom = await page.evaluate(
    () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4,
  );
  return { ...summarize(frames), reachedBottom };
}

async function newContext(browser, options) {
  const context = await browser.newContext(options);
  if (EXTRA_CSS) {
    await context.addInitScript((css) => {
      document.addEventListener("DOMContentLoaded", () => {
        const style = document.createElement("style");
        style.textContent = css;
        document.head.append(style);
      });
    }, EXTRA_CSS);
  }
  return context;
}

async function resolvePages(browser) {
  const resolved = [];
  for (const path of PAGES) {
    if (path !== "categoria") {
      resolved.push(path);
      continue;
    }
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${BASE}/carta`);
    const href = await page.locator('main a[href^="/carta/"]').first().getAttribute("href");
    await context.close();
    resolved.push(href ?? "/carta");
  }
  return resolved;
}

async function measureScroll() {
  const browser = await chromium.launch({ headless: HEADLESS });
  const pages = await resolvePages(browser);
  const results = [];
  for (const path of pages) {
    for (const device of DEVICES) {
      for (const cpu of CPUS) {
        const runs = [];
        for (let run = 0; run < RUNS; run++) {
          const context = await newContext(browser, {
            ...DEVICE_OPTIONS[device],
            locale: "es-AR",
            timezoneId: "America/Argentina/Cordoba",
          });
          const page = await context.newPage();
          const cdp = await context.newCDPSession(page);
          await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
          await page.goto(`${BASE}${path}`, { waitUntil: "load" });
          await page.waitForTimeout(WAIT_BEFORE_SCROLL);
          const first = await scrollPass(page, cdp);
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
          await page.waitForTimeout(1000);
          const second = await scrollPass(page, cdp);
          runs.push({ first, second });
          await context.close();
        }
        const pick = (pass, key) => median(runs.map((r) => r[pass][key]));
        const row = { path, device, cpu };
        for (const pass of ["first", "second"]) {
          row[pass] = {
            fps: round(pick(pass, "fps"), 1),
            p5: round(pick(pass, "p5"), 1),
            over50: pick(pass, "over50"),
            over100: pick(pass, "over100"),
            worst: round(pick(pass, "worst")),
            range: `${round(Math.min(...runs.map((r) => r[pass].fps)))}-${round(Math.max(...runs.map((r) => r[pass].fps)))}`,
            reachedBottom: runs.every((r) => r[pass].reachedBottom),
          };
        }
        results.push(row);
        console.log(
          `${path} · ${device} · CPU ${cpu}x → 1º ${row.first.fps} fps (p5 ${row.first.p5}, >50ms ${row.first.over50}) · 2º ${row.second.fps} fps`,
        );
      }
    }
  }
  await browser.close();
  return results;
}

/* ---------------------------------------------------------------------------------------
   Trace de Performance del primer recorrido (celular, CPU 4x): qué pesa en el hilo
   principal. Se suma el tiempo PROPIO de cada evento (sin contar los que tiene adentro).
   --------------------------------------------------------------------------------------- */
const TRACE_GROUPS = {
  Scripting: [
    "FunctionCall",
    "EvaluateScript",
    "v8.compile",
    "v8.compileModule",
    "v8.evaluateModule",
    "v8.run",
    "TimerFire",
    "EventDispatch",
    "FireAnimationFrame",
    "RunMicrotasks",
    "MinorGC",
    "MajorGC",
    "V8.GC_SCAVENGER",
    "V8.GC_MC_BACKGROUND_MARKING",
    "ParseHTML",
    "FireIdleCallback",
    "XHRReadyStateChange",
    "v8.callFunction",
  ],
  "Recalc Style": ["UpdateLayoutTree", "RecalculateStyles"],
  Layout: ["Layout"],
  Paint: ["Paint", "PaintImage", "Decode Image", "ImageDecodeTask"],
  "PrePaint/Layerize/Composite": [
    "PrePaint",
    "Layerize",
    "UpdateLayer",
    "UpdateLayerTree",
    "CompositeLayers",
    "Commit",
  ],
};
const GROUP_OF = Object.fromEntries(
  Object.entries(TRACE_GROUPS).flatMap(([group, names]) => names.map((n) => [n, group])),
);

function summarizeTrace(trace, viewport) {
  const events = trace.traceEvents;
  const main = events.find((e) => e.name === "thread_name" && e.args?.name === "CrRendererMain");
  const onMain = events
    .filter((e) => e.ph === "X" && e.pid === main.pid && e.tid === main.tid && e.dur)
    .sort((a, b) => a.ts - b.ts || b.dur - a.dur);
  const totals = Object.fromEntries(Object.keys(TRACE_GROUPS).map((g) => [g, 0]));
  const stack = [];
  const self = new Map();
  for (const e of onMain) {
    while (stack.length && stack.at(-1).ts + stack.at(-1).dur <= e.ts) stack.pop();
    const parent = stack.at(-1);
    if (parent) self.set(parent, (self.get(parent) ?? parent.dur) - e.dur);
    self.set(e, self.get(e) ?? e.dur);
    stack.push(e);
  }
  for (const [e, us] of self) {
    const group = GROUP_OF[e.name];
    if (group) totals[group] += Math.max(0, us) / 1000;
  }
  // Pintadas enormes (más de 3 pantallas): capa raíz o contenedores enteros.
  const screen = viewport.width * viewport.height;
  const paints = onMain.filter((e) => e.name === "Paint" && e.args?.data?.clip);
  const big = paints
    .map((e) => {
      const q = e.args.data.clip;
      const w = Math.max(q[0], q[2], q[4], q[6]) - Math.min(q[0], q[2], q[4], q[6]);
      const h = Math.max(q[1], q[3], q[5], q[7]) - Math.min(q[1], q[3], q[5], q[7]);
      return { w: Math.round(w), h: Math.round(h) };
    })
    .filter((p) => p.w * p.h > screen * 3);
  const longTasks = onMain.filter((e) => e.name === "RunTask" && e.dur > 50_000).length;
  return {
    ms: Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, round(v)])),
    paints: paints.length,
    bigPaints: big.length,
    biggestPaint: big.sort((a, b) => b.w * b.h - a.w * a.h)[0] ?? null,
    longTasks,
  };
}

async function traceFirstPass() {
  const browser = await chromium.launch({ headless: HEADLESS });
  const results = [];
  for (const path of ["/", "/carta"]) {
    const context = await newContext(browser, {
      ...DEVICE_OPTIONS.celular,
      locale: "es-AR",
      timezoneId: "America/Argentina/Cordoba",
    });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.goto(`${BASE}${path}`, { waitUntil: "load" });
    await page.waitForTimeout(WAIT_BEFORE_SCROLL);
    await browser.startTracing(page, {
      categories: ["devtools.timeline", "disabled-by-default-devtools.timeline"],
    });
    const pass = await scrollPass(page, cdp);
    const buffer = await browser.stopTracing();
    const name = `trace-${LABEL}-${path === "/" ? "inicio" : "carta"}.json`;
    writeFileSync(join(OUT_DIR, name), buffer);
    const summary = summarizeTrace(JSON.parse(buffer.toString()), page.viewportSize());
    results.push({ path, fps: round(pass.fps, 1), ...summary, file: name });
    console.log(
      `Trace ${path}: ${JSON.stringify(summary.ms)} · pintadas grandes ${summary.bigPaints}`,
    );
    await context.close();
  }
  await browser.close();
  return results;
}

function lighthouse() {
  const chrome = chromium.executablePath();
  const results = [];
  for (const path of ["/", "/carta"]) {
    const runs = [];
    for (let run = 0; run < 3; run++) {
      const out = join(OUT_DIR, `lh-${LABEL}-${path === "/" ? "inicio" : "carta"}-${run}.json`);
      // Lighthouse a veces falla al grabar la carga (NO_NAVSTART): hasta 3 intentos.
      for (let attempt = 1; ; attempt++) {
        try {
          execFileSync(
            process.platform === "win32" ? "npx.cmd" : "npx",
            [
              "--yes",
              "lighthouse@12",
              `${BASE}${path}`,
              "--only-categories=performance",
              "--output=json",
              `--output-path=${out}`,
              "--chrome-flags=--headless=new",
              "--quiet",
            ],
            { stdio: "inherit", env: { ...process.env, CHROME_PATH: chrome }, shell: true },
          );
          break;
        } catch (error) {
          if (attempt === 3) throw error;
        }
      }
      const report = JSON.parse(readFileSync(out, "utf8"));
      const audit = (id) => report.audits[id].numericValue;
      const requests = report.audits["network-requests"].details.items;
      runs.push({
        score: Math.round(report.categories.performance.score * 100),
        lcp: audit("largest-contentful-paint"),
        tbt: audit("total-blocking-time"),
        cls: audit("cumulative-layout-shift"),
        kb: audit("total-byte-weight") / 1024,
        imageKb:
          requests
            .filter((r) => r.resourceType === "Image")
            .reduce((sum, r) => sum + (r.transferSize ?? 0), 0) / 1024,
      });
    }
    const pick = (key) => median(runs.map((r) => r[key]));
    const row = {
      path,
      score: pick("score"),
      lcp: round(pick("lcp") / 1000, 1),
      tbt: round(pick("tbt")),
      cls: round(pick("cls"), 3),
      kb: round(pick("kb")),
      imageKb: round(pick("imageKb")),
    };
    results.push(row);
    console.log(
      `Lighthouse móvil ${path}: ${row.score} · LCP ${row.lcp} s · TBT ${row.tbt} ms · ${row.kb} KB`,
    );
  }
  return results;
}

function toMarkdown(scroll, lh, traces) {
  const lines = [
    `# Medición de scroll · ${LABEL}`,
    "",
    `${new Date().toISOString()} · ${BASE} · ${RUNS} corridas por caso (mediana; rango de FPS entre corridas) · ${HEADLESS ? "sin ventana" : "con ventana"}`,
    "",
    "| Página | Dispositivo | CPU | 1º FPS | 1º p5 | 1º >50 ms | 1º peor | 2º FPS | 2º p5 | 2º >50 ms | 2º peor |",
    "|---|---|---|---|---|---|---|---|---|---|---|",
    ...scroll.map(
      (r) =>
        `| ${r.path} | ${r.device} | ${r.cpu}x | ${r.first.fps} (${r.first.range}) | ${r.first.p5} | ${r.first.over50} | ${r.first.worst} ms | ${r.second.fps} (${r.second.range}) | ${r.second.p5} | ${r.second.over50} | ${r.second.worst} ms |`,
    ),
  ];
  if (traces) {
    lines.push(
      "",
      "## Trace del primer recorrido (celular, CPU 4x): ms de hilo principal",
      "",
      `| Página | FPS | ${Object.keys(TRACE_GROUPS).join(" | ")} | Pintadas | Pintadas > 3 pantallas | Mayor | Tareas > 50 ms |`,
      `|---|---|${Object.keys(TRACE_GROUPS)
        .map(() => "---|")
        .join("")}---|---|---|---|`,
      ...traces.map(
        (t) =>
          `| ${t.path} | ${t.fps} | ${Object.values(t.ms).join(" | ")} | ${t.paints} | ${t.bigPaints} | ${t.biggestPaint ? `${t.biggestPaint.w}×${t.biggestPaint.h}` : "-"} | ${t.longTasks} |`,
      ),
    );
  }
  if (lh) {
    lines.push(
      "",
      "## Lighthouse móvil (mediana de 3)",
      "",
      "| Página | Puntaje | LCP | TBT | CLS | KB totales | KB imágenes |",
      "|---|---|---|---|---|---|---|",
      ...lh.map(
        (r) =>
          `| ${r.path} | ${r.score} | ${r.lcp} s | ${r.tbt} ms | ${r.cls} | ${r.kb} | ${r.imageKb} |`,
      ),
    );
  }
  return lines.join("\n") + "\n";
}

mkdirSync(OUT_DIR, { recursive: true });
const only = flag("solo-lighthouse") || flag("solo-trace");
const scroll = only ? [] : await measureScroll();
const traces = flag("trace") || flag("solo-trace") ? await traceFirstPass() : null;
const lh = flag("lighthouse") || flag("solo-lighthouse") ? lighthouse() : null;
writeFileSync(
  join(OUT_DIR, `${LABEL}.json`),
  JSON.stringify({ scroll, traces, lighthouse: lh }, null, 2),
);
writeFileSync(join(OUT_DIR, `${LABEL}.md`), toMarkdown(scroll, lh, traces));
console.log(`\n✓ ${OUT_DIR}/${LABEL}.md`);
