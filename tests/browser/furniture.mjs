import assert from "node:assert/strict";
import { preview } from "vite";
import { chromium } from "playwright";
import { savedShop } from "../tools/loading-shop.mjs";
const server = await preview({ preview: { port: 4292, strictPort: true } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader", "--enable-precise-memory-info"],
});
const url = "http://localhost:4292/oh-pets-cozy-pet-shop/";
try {
  for (const scenario of [
    "new",
    "empty",
    "saved",
    "expanded",
    "recovery",
    "safe-new",
  ]) {
    const p = await browser.newPage({
      viewport: { width: 873, height: 393 },
      hasTouch: true,
      isMobile: true,
    });
    const c = await p.context().newCDPSession(p);
    await c.send("Emulation.setCPUThrottlingRate", { rate: 6 });
    p.setDefaultTimeout(90000);
    const errors = [],
      records = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.text().startsWith("Shop load "))
        records.push(JSON.parse(m.text().slice(10)));
    });
    await p.addInitScript(() => {
      window.percentages = [];
      new MutationObserver(() => {
        const text = document.getElementById("stage")?.textContent;
        const match = text?.match(/(\d+)%$/);
        if (match && window.percentages.at(-1) !== Number(match[1]))
          window.percentages.push(Number(match[1]));
      }).observe(document, { childList: true, subtree: true });
    });
    await p.goto(url);
    const saved = !scenario.endsWith("new");
    const game = saved ? savedShop(scenario) : null;
    const safe = ["recovery", "safe-new"].includes(scenario);
    if (saved) {
      await p.evaluate(
        (g) => localStorage.setItem("ohpets.v9", JSON.stringify(g)),
        game,
      );
      await p.reload();
    }
    if (scenario === "recovery") {
      await p.evaluate(() => {
        const observer = new MutationObserver(() => {
          if (
            !document
              .querySelector("#stage")
              ?.textContent.includes("Floor texture")
          )
            return;
          observer.disconnect();
          const canvas = document.querySelector("canvas");
          const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
          gl.getExtension("WEBGL_lose_context").loseContext();
        });
        observer.observe(document.body, { subtree: true, childList: true });
      });
      await p.tap("#continue");
      await p.waitForSelector("#retry");
      assert.match(await p.innerText("#stage"), /context lost/);
      assert.deepEqual(
        await p.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v9"))),
        JSON.parse(JSON.stringify(game)),
      );
      await p.screenshot({ path: "test-results/v092/retry.jpg" });
      await p.tap("#retry");
      records.length = 0;
    }
    if (scenario === "new")
      await p.screenshot({ path: "test-results/v092/menu.jpg" });
    if (safe) await p.tap("#safeMode");
    if (!saved) await p.tap("#new");
    const start = Date.now();
    await p.tap(saved ? "#continue" : "#start");
    if (scenario === "expanded") {
      await p.waitForFunction(() =>
        document.querySelector("#stage")?.textContent.includes(" · row "),
      );
      await p.screenshot({ path: "test-results/v092/loading.jpg" });
    }
    await p.waitForSelector("#boot", { state: "detached" });
    const loadMs = Date.now() - start;
    const percentages = await p.evaluate(() => window.percentages);
    assert.equal(percentages[0], 0);
    assert.equal(percentages.at(-1), 100);
    assert.ok(percentages.every((n, i) => i === 0 || n > percentages[i - 1]));
    const heap = await c.send("Runtime.getHeapUsage");
    if (!saved || game.phase === "Morning") await p.tap("#back");
    await p.waitForSelector("#toggle");
    const state = await p.evaluate(() =>
      JSON.parse(localStorage.getItem("ohpets.v9")),
    );
    assert.equal(state.cash, saved ? game.cash : 200000);
    if (saved) {
      assert.deepEqual(
        state.fixtures,
        JSON.parse(JSON.stringify(game.fixtures)),
      );
      assert.deepEqual(state.licenses, game.licenses);
      assert.equal(state.wing, game.wing);
      assert.equal(state.xp, game.xp);
      assert.deepEqual(
        state.queue.map((q) => q.who),
        game.queue.map((q) => q.who),
      );
    } else assert.ok(state.fixtures.length === 1 && state.fixtures[0].free);
    assert.equal(records.at(-1).safeMode, safe);
    if (saved && scenario !== "empty")
      assert.equal(
        records.filter((r) => r.operation.includes(" · row ")).length,
        15,
      );
    if (scenario === "expanded") {
      assert.equal(
        records.filter((r) => r.operation.startsWith("Customer ")).length,
        4,
      );
      assert.equal(
        records.filter((r) => r.operation.startsWith("Expansion ")).length,
        4,
      );
    }
    assert.deepEqual(errors, []);
    console.log(
      scenario,
      JSON.stringify({
        loadMs,
        heapMB: Math.round(heap.usedSize / 1e6),
        end: records.at(-1),
        peakMeshes: Math.max(...records.map((r) => r.meshes)),
        totalBatches: records.length,
      }),
    );
    console.log(JSON.stringify(records));
    await p.screenshot({ path: "test-results/v092/" + scenario + ".jpg" });
    await p.close();
  }
} finally {
  await browser.close();
  await server.close();
}
