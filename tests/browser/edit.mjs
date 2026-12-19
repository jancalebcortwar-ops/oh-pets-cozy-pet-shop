import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { fresh, threshold } from "../../src/game.ts";
const server = await preview({ preview: { port: 4219, strictPort: true } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 960, height: 540 },
  });
  p.setDefaultTimeout(60000);
  const g = fresh("Mango");
  g.xp = threshold(3);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e));
  p.on("dialog", (d) => d.accept());
  await p.addInitScript((g) => {
    if (!localStorage.getItem("ohpets.v9"))
      localStorage.setItem("ohpets.v9", JSON.stringify(g));
  }, g);
  const state = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v9")));
  const tap = async (id) => {
    console.log(id);
    await p.tap("#" + id);
  };
  await p.goto("http://localhost:4219/oh-pets-cozy-pet-shop/");
  for (const id of ["continue", "back", "edit", "buy19", "place", "undoMove"])
    await tap(id);
  assert.equal((await state()).cash, 200000);
  assert.equal((await state()).fixtures.length, 1);
  await tap("buy19");
  await tap("place");
  const shelf = (await state()).fixtures[1];
  await p.touchscreen.tap(480, 196);
  await tap("improve");
  assert.equal((await state()).cash, 160000);
  await p.touchscreen.tap(480, 196);
  await p.waitForSelector("#storeItem");
  await p.screenshot({ path: "test-results/alpha/upgrade.jpg", quality: 90 });
  await tap("storeItem");
  assert.equal((await state()).stored.length, 1);
  await tap("undoMove");
  await tap("back");
  await p.reload();
  await tap("continue");
  await p.waitForSelector("#boot", { state: "detached" });
  assert.deepEqual((await state()).fixtures[1], { ...shelf, tier: 2 });
  assert.equal((await state()).stored.length, 0);
  assert.equal((await state()).cash, 160000);
  assert.deepEqual(errors, []);
  console.log("Purchase undo, upgrade, storage undo and reload passed");
} finally {
  await browser.close();
  await server.close();
}
