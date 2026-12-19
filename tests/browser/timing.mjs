import assert from "node:assert/strict";
import { preview } from "vite";
import { chromium } from "playwright";
import { fixture, fresh, order, goods } from "../../src/game.ts";
const server = await preview({ preview: { port: 4272, strictPort: true } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 960, height: 540 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e));
  const g = fresh("Honey Lane");
  g.fixtures.push(fixture(19, 0, 2));
  order(
    g,
    goods.map((_, i) => Number(i === 0)),
  );
  await page.addInitScript((g) => {
    localStorage.setItem("ohpets.v9", JSON.stringify(g));
    window.tones = [];
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      tones.push(this.frequency.value);
      return start.apply(this, args);
    };
  }, g);
  await page.goto("http://localhost:4272/oh-pets-cozy-pet-shop/");
  const click = async (id) => {
    await page.waitForSelector("#" + id);
    await page.evaluate((id) => document.getElementById(id).click(), id);
  };
  const state = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v9")));
  await click("continue");
  await click("back");
  await page.waitForFunction(
    () => document.querySelector("#eta")?.textContent.includes("At the door!"),
    null,
    { timeout: 45000 },
  );
  await page.waitForTimeout(1500);
  assert.equal(
    await page.evaluate(() => tones.filter((t) => t === 660).length),
    1,
  );
  assert.equal((await state()).minutes, 480);
  console.log("One arrival bell during preparation");
  console.log(
    "rAF per second at 960x540",
    await page.evaluate(async () => {
      const start = performance.now();
      for (let i = 0; i < 12; i++) await new Promise(requestAnimationFrame);
      return 12000 / (performance.now() - start);
    }),
  );
  for (const [width, height] of [
    [960, 540],
    [873, 393],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => {
      document.querySelector("#toggle").click();
      document.querySelector("#settings").click();
    });
    await page.waitForTimeout(1400);
    await page.evaluate(() => {
      document.querySelector("#resume").click();
      const now = performance.now.bind(performance);
      performance.now = () => now() + 390000;
    });
    await page.waitForSelector("#finishJobs", { timeout: 30000 });
    const s = await state();
    assert.equal(s.minutes, 1260);
    assert.equal(s.phase, "Closing");
    assert.equal(s.visits, 0);
    await click("finishJobs");
    await page.waitForSelector("#next");
    assert.ok(
      await page.evaluate(() => {
        const r = document.querySelector("#next").getBoundingClientRect();
        return r.top >= 0 && r.bottom <= innerHeight;
      }),
    );
    await click("next");
    assert.equal((await state()).day, s.day + 1);
    await click("back");
    console.log(width, height, "accelerated day passed");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
