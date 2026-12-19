import { preview } from "vite";
import { chromium } from "playwright";
import { legacyShop as fresh, fixture, ticket } from "../../src/game.ts";
import { hire } from "../../src/team.ts";
import assert from "node:assert/strict";
const before = process.argv.includes("--before"),
  dir = "test-results/visual/";
const server = await preview({ preview: { port: 4199, strictPort: true } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 960, height: 540 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  page.on("pageerror", (e) => {
    console.error(e);
    errors.push(e);
  });
  const g = fresh("Honey Lane");
  g.xp = 900;
  g.racks = 3;
  hire(g, 0);
  g.fixtures = [
    fixture(0, 0, 2),
    fixture(2, 1, 2),
    fixture(5, -2, 0),
    fixture(13, 2, -1, 2),
    fixture(16, 3, 2),
    fixture(17, 0, 0),
    fixture(3, 2, 2),
  ];
  for (const [i, skus] of [
    [0, [0, 1, 2]],
    [1, [5, 6, 4]],
    [2, [7, 8, 9]],
    [6, [0, 3, 26]],
  ])
    g.fixtures[i].bins.forEach((b, k) =>
      Object.assign(b, { sku: skus[k], n: i === 1 ? 5 : 3 }),
    );
  g.boxes = Array.from({ length: 17 }, (_, i) => ({
    sku: i,
    n: 6 - (i % 4),
    basement: i >= 2,
  }));
  const url = "http://localhost:4199/oh-pets-cozy-pet-shop/";
  await page.addInitScript((g) => {
    if (!localStorage.getItem("ohpets.v9"))
      localStorage.setItem("ohpets.v9", JSON.stringify(g));
  }, g);
  const click = async (id) => {
    await page.waitForSelector("#" + id);
    await page.evaluate((id) => document.getElementById(id).click(), id);
  };
  const shot = async (id) => {
    await page.waitForTimeout(1450);
    await page.screenshot({ path: dir + id + ".jpg", quality: 92 });
    console.log(id);
  };
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  if (!before)
    await page.route("**/main-*.js", async (route) => {
      await gate;
      await route.continue();
    });
  await page.goto(url, { waitUntil: "commit" });
  if (!before) {
    await page.waitForSelector("#boot");
    assert.equal(await page.locator("#new").count(), 0);
    await page.screenshot({ path: dir + "loading.jpg", quality: 95 });
  }
  release();
  await page.waitForSelector("#continue", { timeout: 60000 });
  await shot("menu");
  await click("continue");
  await page.waitForSelector("#boot", { state: "detached" });
  await click("back");
  const frames = await page.evaluate(async () => {
    let times = [];
    for (let i = 0; i < 66; i++)
      times.push(await new Promise(requestAnimationFrame));
    return 60000 / (times[65] - times[5]);
  });
  console.log("Shop rAF/s", frames);
  await shot("interior");
  await click("staff");
  await click("dress0");
  await shot("employee");
  await click("staff");
  await click("resume");
  await click("order");
  await shot("wholesaler");
  await click("resume");
  await click("lift");
  await shot("basement");
  await click("boxes");
  await click("load0");
  await shot("shelves");
  g.phase = "Closing";
  g.staff = [];
  g.queue = [ticket(g, [0, 1, 12], 1, 0.5)];
  await page.evaluate((g) => {
    localStorage.setItem("ohpets.v9", JSON.stringify(g));
  }, g);
  await page.addInitScript(
    (g) => localStorage.setItem("ohpets.v9", JSON.stringify(g)),
    g,
  );
  await page.reload();
  await click("continue");
  await page.waitForSelector("#boot", { state: "detached" });
  await click("till");
  await shot("cashier");
  for (const x of [219, 308, 398]) await page.touchscreen.tap(x, 232);
  await click("pay");
  await shot("drawer");
  if (!before) {
    const state = () =>
      page.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v9")));
    await page.touchscreen.tap(246, 203);
    await page.touchscreen.tap(743, 317);
    await click("undo");
    assert.deepEqual((await state()).queue[0].change, [5000]);
    await click("reset");
    assert.deepEqual((await state()).queue[0].change, []);
    await page.touchscreen.tap(246, 203);
    await page.touchscreen.tap(743, 317);
    assert.deepEqual((await state()).queue[0].change, [5000, 2000]);
    await click("give");
    assert.equal((await state()).log.served, 1);
    assert.equal(await page.locator("#back").innerText(), "Exit Till");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
