import assert from "node:assert/strict";
import { preview } from "vite";
import { chromium } from "playwright";
import { legacyShop, fixture } from "../../src/game.ts";
import { hire } from "../../src/team.ts";
const server = await preview({ preview: { port: 4208, strictPort: true } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 812, height: 375 },
    hasTouch: true,
    isMobile: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e));
  const g = legacyShop("Chai");
  g.dirtIn = 1; // Old save just before a scheduled spill.
  g.xp = 500;
  g.fixtures = [fixture(12, 2, -1, 2), fixture(0, 0, 2)];
  g.boxes = [{ sku: 22, n: 3, basement: true }];
  g.licenses.push(9);
  assert.ok(hire(g, 4));
  for (const k of [
    "revision",
    "debt",
    "wing",
    "departures",
    "dog",
    "claimed",
    "savedRewards",
    "mailRead",
    "dirt",
    "lifetime",
    "heritage",
  ])
    delete g[k];
  for (const f of g.fixtures) {
    delete f.legacy;
    delete f.free;
  }
  await p.addInitScript((old) => {
    if (!localStorage.getItem("ohpets.v5"))
      localStorage.setItem("ohpets.v5", JSON.stringify(old));
  }, g);
  const click = async (id) => {
    console.log(id);
    await p.tap("#" + id, { timeout: 60000 });
  };
  const state = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v9")));
  await p.goto("http://localhost:4208/oh-pets-cozy-pet-shop/");
  await click("continue");
  await p.waitForSelector("#boot", { state: "detached" });
  assert.equal((await state()).cash, g.cash);
  assert.ok((await state()).licenses.includes(11));
  await click("settings");
  await p.locator("#effects").fill("30");
  await click("opt-jobs");
  const dl = p.waitForEvent("download");
  await click("exportSave");
  const file = await (await dl).path();
  p.once("dialog", async (d) => {
    assert.equal(d.type(), "confirm");
    await d.dismiss();
  });
  await click("resetGame");
  assert.equal((await state()).name, "Chai");
  const chooser = p.waitForEvent("filechooser");
  await click("importSave");
  p.once("dialog", async (d) => {
    assert.equal(d.type(), "confirm");
    await d.accept();
  });
  await (await chooser).setFiles(file);
  await click("continue");
  await p.waitForSelector("#boot", { state: "detached" });
  const after = await state();
  assert.deepEqual(after.boxes, g.boxes);
  assert.deepEqual(
    await p.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v5"))),
    g,
  );
  const settings = await p.evaluate(() =>
    JSON.parse(localStorage.getItem("ohpets.options9")),
  );
  assert.equal(settings.jobs, "Off");
  assert.equal(settings.effects, 30);
  await click("back");
  await click("toggle");
  await p.waitForFunction(
    () => JSON.parse(localStorage.getItem("ohpets.v9")).log.cleaned > 0,
    null,
    { timeout: 70000 },
  );
  assert.ok((await state()).staff[0].xp > 0);
  assert.deepEqual(errors, []);
  console.log(
    "V0.6 migration, export, import, reset cancellation, settings and janitor passed",
  );
} finally {
  await browser.close();
  await server.close();
}
