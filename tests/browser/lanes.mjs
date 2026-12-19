import { preview } from "vite";
import { chromium } from "playwright";
import { fixture, fresh, ticket } from "../../src/game.ts";
import assert from "node:assert/strict";

const server = await preview({ preview: { port: 4271, strictPort: true } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 873, height: 393 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e));
  const g = fresh("Pawberry");
  g.phase = "Closing";
  g.minutes = 1260;
  g.fixtures.push(fixture(20, -1, -2, 2));
  g.queue = [0, 1, 2, 3].map((who) => ({
    ...ticket(g, [0], who, 0.9),
    lane: who >> 1,
    scan: [true],
  }));
  await page.addInitScript((g) => {
    localStorage.setItem("ohpets.v9", JSON.stringify(g));
  }, g);
  await page.goto("http://localhost:4271/oh-pets-cozy-pet-shop/");
  const click = async (id) => {
    await page.waitForSelector("#" + id);
    await page.evaluate((id) => document.getElementById(id).click(), id);
  };
  const state = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v9")));
  const shot = async (name) => {
    await page.waitForTimeout(1200);
    await page.screenshot({ path: "test-results/v091/" + name + ".jpg", quality: 88 });
    console.log(name);
  };
  await click("continue");
  await click("till");
  await shot("queue");
  for (let i = 0; i < 4; i++) {
    if (i === 2) {
      await click("lane");
      await shot("express");
    }
    await click("pay");
    const s = await state();
    assert.deepEqual(
      s.queue.map((q) => q.who),
      [0, 1, 2, 3].slice(i + 1),
    );
    assert.equal(s.log.served, i + 1);
    if (!i) await shot("advance");
  }
  await click("back");
  await page.waitForSelector("#next", { timeout: 100000 });
  await shot("receipt");
  await click("next");
  assert.equal((await state()).day, 2);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
