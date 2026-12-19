import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const root = process.argv[2] || process.cwd();
const server = await preview({
  root,
  preview: { port: 4197, strictPort: true },
});
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 873, height: 393 },
    hasTouch: true,
    isMobile: true,
  });
  const c = await page.context().newCDPSession(page);
  await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await c.send("Performance.enable");
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 100));
  });
  await page.addInitScript(() => {
    window.gpu = 0;
    window.calls = 0;
    window.longest = 0;
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (k, ...a) {
      if (k.includes("webgl")) window.gpu++;
      return get.call(this, k, ...a);
    };
    new PerformanceObserver((l) => {
      for (const e of l.getEntries())
        window.longest = Math.max(window.longest, e.duration);
    }).observe({ type: "longtask" });
    new MutationObserver(() => {
      if (document.querySelector("#new") && !window.ready)
        window.ready = performance.now();
    }).observe(document, { subtree: true, childList: true });
    for (const gl of [WebGLRenderingContext, WebGL2RenderingContext])
      for (const key of [
        "drawArrays",
        "drawElements",
        "drawElementsInstanced",
      ]) {
        const draw = gl.prototype[key];
        if (draw)
          gl.prototype[key] = function (...a) {
            window.calls++;
            return draw.apply(this, a);
          };
      }
  });
  await page.goto("http://localhost:4197/oh-pets-cozy-pet-shop/");
  await page.waitForSelector("#new", { timeout: 90000 });
  const metrics = async () =>
    Object.fromEntries(
      (await c.send("Performance.getMetrics")).metrics.map((x) => [
        x.name,
        x.value,
      ]),
    );
  const a = await metrics();
  await page.waitForTimeout(1500);
  const b = await metrics();
  console.log(
    root,
    await page.evaluate(() => ({
      ready,
      gpu,
      calls,
      longest,
      js: performance
        .getEntriesByType("resource")
        .filter((e) => e.name.endsWith(".js"))
        .reduce((s, e) => s + e.encodedBodySize, 0),
    })),
    {
      heapMB: a.JSHeapUsedSize / 1e6,
      script: a.ScriptDuration,
      idleCPU: b.TaskDuration - a.TaskDuration,
    },
  );
  if (!process.argv[2]) {
    assert.equal(await page.evaluate(() => window.gpu), 0);
    assert.equal(
      await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .some((e) => e.name.includes("/runtime-")),
      ),
      false,
    );
    await page.screenshot({ path: "test-results/v091/menu.jpg", quality: 90 });
  }
  await page.evaluate(() =>
    document.addEventListener(
      "pointerdown",
      () => (window.touch = performance.now()),
      { once: true, capture: true },
    ),
  );
  await page.tap("#new");
  await page.waitForSelector("#name");
  console.log(
    "touch to form observed",
    await page.evaluate(() => performance.now() - touch),
  );
  if (!process.argv[2]) {
    const load = async (id) => {
      const start = Date.now();
      await page.tap(id);
      await page.waitForSelector("#back", { timeout: 90000 });
      console.log(
        id,
        "to exterior ms",
        Date.now() - start,
        "heap MB",
        (await metrics()).JSHeapUsedSize / 1e6,
      );
      await page.tap("#back");
      await page.waitForSelector("#toggle");
      assert.equal(
        await page.evaluate(
          () => JSON.parse(localStorage.getItem("ohpets.v9")).cash,
        ),
        200000,
      );
    };
    await load("#start");
    await page.reload();
    await page.waitForSelector("#continue");
    assert.equal(await page.evaluate(() => window.gpu), 0);
    await load("#continue");
    console.log(
      "throttled prep callbacks/s",
      await page.evaluate(async () => {
        const start = performance.now();
        for (let i = 0; i < 12; i++) await new Promise(requestAnimationFrame);
        return 12000 / (performance.now() - start);
      }),
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
