import assert from "node:assert/strict";
import { preview } from "vite";
import { chromium } from "playwright";
import { fresh, fixture, storeBox } from "../../src/game.ts";
const server = await preview({ preview: { port: 4297, strictPort: true } });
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
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e);
    console.error(e);
  });
  const wait = (n) => p.waitForTimeout(n);
  const shot = async (name) => {
    await wait(500);
    await p.screenshot({ path: "test-results/v091/" + name + ".jpg", quality: 88 });
    console.log(name);
  };
  const click = async (id) => {
    await p.waitForSelector("#" + id);
    await p.evaluate((id) => document.getElementById(id).click(), id);
  };
  const state = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v9")));
  if (!process.env.STOCK) {
    await p.goto("http://localhost:4297/oh-pets-cozy-pet-shop/");
    await p.waitForSelector("#new");
    await click("new");
    await click("start");
    await click("back");
    assert.equal((await state()).cash, 200000);
    assert.equal(await p.locator("#fold .alert9").innerText(), "2");
    assert.equal(await p.locator("#prices").count(), 0);
    await click("fold");
    assert.equal(await p.locator("#mail .alert9").innerText(), "2");
    await shot("hud");
    await click("daily");
    await shot("daily");
    await click("claim");
    const paid = await state();
    assert.equal(paid.cash, 205000);
    await p.reload();
    await click("continue");
    await click("daily");
    assert.equal(await p.locator("#claim").count(), 0);
    await click("resume");
    await click("back");
    await click("stars");
    await shot("reputation");
    await click("resume");
    await click("levelInfo");
    await click("resume");
    await click("book");
    await click("page0");
    await shot("album");
    for (let i = 1; i < 6; i++) {
      await click("page" + i);
      assert.ok(await p.locator("article").isVisible());
    }
    await click("resume");
    await p.setViewportSize({ width: 873, height: 393 });
    await click("settings");
    await shot("settings");
    await p.locator("#sensitivity").fill("75");
    await click("opt-alerts");
    assert.deepEqual(
      await p.evaluate(() => {
        const o = JSON.parse(localStorage.getItem("ohpets.options9"));
        return [o.sensitivity, o.alerts];
      }),
      [75, "Off"],
    );
    await click("opt-alerts");
    await click("resume");
  }
  const g = fresh("Pawberry");
  g.cash = 82355;
  g.fixtures.push(fixture(19, 0, 2), fixture(19, 1, 2));
  storeBox(g, { sku: 0, n: 2, credits: 2 });
  g.dirt = [{ x: 0, z: 0, bits: 65535, style: 2 }];
  g.dirt.push({ x: -1, z: 0, bits: 65535, style: 0 });
  g.clean = false;
  delete g.dirtIn;
  delete g.arrival;
  await p.addInitScript((g) => {
    if (sessionStorage.seed) return;
    sessionStorage.seed = 1;
    localStorage.removeItem("ohpets.v9");
    localStorage.setItem("ohpets.v8", JSON.stringify(g));
  }, g);
  await p.setViewportSize({ width: 960, height: 540 });
  await p.goto("http://localhost:4297/oh-pets-cozy-pet-shop/");
  await click("continue");
  await click("back");
  await wait(2200);
  await shot("shop");
  assert.equal((await state()).cash, 82355);
  await p.touchscreen.tap(480, 196);
  await wait(1300);
  await shot("stock");
  await click("tray0");
  const cdp = await p.context().newCDPSession(p);
  const touch = (type, x, y) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: x ? [{ x, y, id: 1 }] : [],
    });
  await p.evaluate(() => {
    const original = Storage.prototype.setItem;
    window.stockTimes = [];
    Storage.prototype.setItem = function (k, v) {
      if (k === "ohpets.v9") {
        const n = JSON.parse(v).log.stocked;
        if (n > stockTimes.length) stockTimes.push(performance.now());
      }
      return original.call(this, k, v);
    };
  });
  await touch("touchStart", 480, 258);
  await p.waitForFunction(
    () => !JSON.parse(localStorage.getItem("ohpets.v9")).boxes.length,
  );
  await touch("touchEnd");
  await shot("stocked");
  assert.equal((await state()).fixtures[1].bins[1].n, 2);
  console.log(
    "Observed hold interval (ms)",
    await p.evaluate(() => stockTimes[1] - stockTimes[0]),
  );
  assert.equal((await state()).boxes.length, 0);
  const before = await state();
  await p.touchscreen.tap(480, 347);
  await shot("price");
  await click("raise0");
  await click("confirmPrice");
  assert.ok((await state()).prices[0] > before.prices[0]);
  await touch("touchStart", 600, 260);
  await touch("touchMove", 400, 260);
  await touch("touchEnd");
  await shot("swiped");
  assert.match(await p.locator("header").innerText(), /Row 1/);
  await p.touchscreen.tap(896, 310);
  await p.waitForSelector("#toggle", { timeout: 16000 });
  await wait(1800);
  await touch("touchStart", 337, 315);
  await touch("touchMove", 560, 315);
  await touch("touchEnd");
  await shot("clean");
  assert.equal((await state()).log.cleaned, 2);
  assert.deepEqual((await state()).camera, g.camera);
  assert.equal((await state()).dirt.length, 0);
  await p.setViewportSize({ width: 1280, height: 720 });
  await p.evaluate(() => {
    document.getElementById("toggle").click();
    const now = performance.now.bind(performance);
    performance.now = () => now() + 390000;
  });
  await p.waitForSelector("#closing", { timeout: 10000 });
  await shot("jobs");
  await click("lightsJob");
  assert.equal((await state()).lamps[0], false);
  await click("finishJobs");
  await p.waitForSelector("#next", { timeout: 90000 });
  await shot("loss");
  assert.equal((await state()).minutes, 1260);
  await click("openNotes");
  await click("page5");
  await p.locator("summary").first().click();
  assert.ok(
    (await p.locator("article").innerText()).includes("Cash transactions"),
  );
  await click("resume");
  await click("next");
  assert.equal((await state()).day, 2);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
