import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { legacyShop, fixture } from "../../src/game.ts";
const server = await preview({ preview: { port: 4220, strictPort: true } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });
  page.setDefaultTimeout(60000);
  const old = legacyShop("Apple");
  old.xp = 425;
  old.fixtures.push(fixture(12, 2, -1, 2), fixture(19, 0, 2));
  old.fixtures[1].bins[0] = { sku: 0, n: 2 };
  for (const f of old.fixtures) {
    delete f.tier;
    delete f.id;
  }
  for (const k of ["design", "stored", "auto", "market"]) delete old[k];
  await page.addInitScript((g) => {
    if (!localStorage.getItem("ohpets.v7"))
      localStorage.setItem("ohpets.v7", JSON.stringify(g));
    window.AudioContext = class extends AudioContext {
      constructor() {
        super();
        window.ctx = this;
        window.buses = [];
      }
      createGain() {
        const gain = super.createGain();
        window.buses.push(gain);
        return gain;
      }
    };
  }, old);
  await page.goto("http://localhost:4220/oh-pets-cozy-pet-shop/");
  await page.tap("#continue");
  await page.waitForSelector("#boot", { state: "detached" });
  await page.tap("#back");
  await page.tap("#settings");
  for (const [k, v] of Object.entries({
    master: 80,
    music: 50,
    effects: 72,
    brightness: 85,
  }))
    await page.locator("#" + k).fill(String(v));
  const mix = () =>
    page.evaluate(() =>
      buses.slice(0, 3).map((b) => Math.round(b.gain.value * 100)),
    );
  await page.waitForTimeout(500);
  assert.deepEqual(await mix(), [80, 50, 72]);
  await page.evaluate(() => ctx.suspend());
  await page.tap("#resume");
  await page.waitForFunction(() => ctx.state === "running");
  await page.tap("#toggle");
  await page.tap("#edit");
  await page.tap("#buy19");
  await page.tap("#cancel");
  await page.waitForFunction(
    () => JSON.parse(localStorage.getItem("ohpets.v9")).visits > 0,
  );
  await page.reload();
  await page.tap("#continue");
  await page.waitForSelector("#boot", { state: "detached" });
  const [g, legacy, opts] = await page.evaluate(() =>
    ["ohpets.v9", "ohpets.v7", "ohpets.options9"].map((k) =>
      JSON.parse(localStorage.getItem(k)),
    ),
  );
  assert.deepEqual(legacy, old);
  assert.equal(g.cash, old.cash);
  assert.equal(opts.brightness, 85);
  assert.equal(g.auto[0], false);
  assert.equal(g.fixtures[1].tier, 1);
  await page.waitForTimeout(500);
  assert.deepEqual(await mix(), [80, 50, 72]);
  console.log(
    "Audio buses, gesture resume, settings, V0.7 migration and arrivals in Edit passed",
  );
} finally {
  await browser.close();
  await server.close();
}
