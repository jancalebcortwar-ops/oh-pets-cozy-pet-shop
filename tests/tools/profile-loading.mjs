// Usage: node tests/tools/profile-loading.mjs /path/to/v091
// Build both revisions with the same test-only hook. Never expose the scene in production.
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { build, preview } from "vite";
import { chromium } from "playwright";
import { savedShop } from "./loading-shop.mjs";
if (!process.argv[2]) throw Error("Supply the V0.9.1 project root");
const fixtures = {
  new: null,
  empty: savedShop("empty"),
  saved: savedShop("saved"),
  expanded: savedShop("expanded"),
};
for (const [version, root] of [
  ["091", resolve(process.argv[2])],
  ["092", process.cwd()],
]) {
  const outDir = resolve("test-results", "profile-" + version);
  await build({
    root,
    logLevel: "error",
    plugins: [
      {
        name: "scene-counter",
        enforce: "pre",
        transform(code, id) {
          if (id.endsWith("/src/art.ts"))
            return code + "\nwindow.__measuredScene=scene;\n";
        },
      },
    ],
    build: { outDir },
  });
  const server = await preview({
    root,
    build: { outDir },
    preview: { port: 4293, strictPort: true },
  });
  try {
    for (const [name, game] of Object.entries(fixtures)) {
      const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
        args: ["--enable-unsafe-swiftshader", "--enable-precise-memory-info"],
      });
      try {
        const p = await browser.newPage({
          viewport: { width: 873, height: 393 },
          hasTouch: true,
          isMobile: true,
        });
        const c = await p.context().newCDPSession(p);
        await c.send("Emulation.setCPUThrottlingRate", { rate: 6 });
        const errors = [];
        p.on("pageerror", (e) => errors.push(e.message));
        await p.addInitScript((game) => {
          if (game) localStorage.setItem("ohpets.v9", JSON.stringify(game));
          const tasks = [];
          new PerformanceObserver((list) =>
            tasks.push(...list.getEntries()),
          ).observe({ type: "longtask" });
          document.addEventListener(
            "click",
            (event) => {
              if (!event.target.closest("#continue,#start")) return;
              const begin = performance.now();
              const observer = new MutationObserver(() => {
                if (document.getElementById("boot")) return;
                observer.disconnect();
                const scene = window.__measuredScene;
                const end = performance.now();
                const record = {
                  ms: Math.round(end - begin),
                  meshes: scene.meshes.length,
                  materials: scene.materials.length,
                  textures: scene.textures.length,
                };
                setTimeout(() => {
                  window.result = {
                    ...record,
                    longest: Math.max(
                      0,
                      ...tasks
                        .filter(
                          (t) => t.startTime >= begin && t.startTime < end,
                        )
                        .map((t) => Math.round(t.duration)),
                    ),
                  };
                }, 250);
              });
              observer.observe(document.body, { childList: true });
            },
            true,
          );
        }, game);
        await p.goto("http://localhost:4293/oh-pets-cozy-pet-shop/");
        if (!game) await p.tap("#new");
        await p.tap(game ? "#continue" : "#start");
        await p.waitForFunction(() => window.result, null, { timeout: 90000 });
        await c.send("HeapProfiler.collectGarbage");
        const heap = await c.send("Runtime.getHeapUsage");
        const record = await p.evaluate(() => window.result);
        assert.ok(record.meshes > 0);
        assert.deepEqual(errors, []);
        console.log(
          JSON.stringify({
            version,
            name,
            ...record,
            heapMB: +(heap.usedSize / 1e6).toFixed(2),
          }),
        );
      } finally {
        await browser.close();
      }
    }
  } finally {
    await server.close();
  }
}
