import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";
import {
  legacyShop as fresh,
  fixture,
  ticket,
  order,
  goods,
} from "../../src/game.ts";
const server = await preview({ preview: { port: 4189, strictPort: true } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  let p;
  const errors = [];

  const click = async (i) => {
    console.log(i);
    await p.tap("#" + i);
  };
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v9")));
  const wait = async (fn) => p.waitForFunction(fn, null, { timeout: 90000 });
  const shot = async (name) => {
    await p.waitForTimeout(1400);
    await p.screenshot({ path: "test-results/" + name + ".jpg" });
  };
  async function load(g, key = "ohpets.v9") {
    if (p) await p.close();
    p = await browser.newPage({
      viewport: { width: 800, height: 450 },
      hasTouch: true,
      isMobile: true,
    });
    p.on("pageerror", (e) => {
      console.log(e);
      errors.push(e);
    });
    await p.addInitScript(
      ({ g, key }) => localStorage.setItem(key, JSON.stringify(g)),
      { g, key },
    );
    await p.goto("http://localhost:4189/oh-pets-cozy-pet-shop/");
    await click("continue");
  }
  const g = fresh("Mocha");
  g.fixtures = [fixture(0, 0, 2), fixture(12, 2, -1, 2)];
  g.phase = "Open";
  const legacy = structuredClone(g);
  delete legacy.trips;
  delete legacy.pending;
  delete legacy.lowerCamera;
  await load(legacy, "ohpets.v3");
  await click("order");
  await p.evaluate(() => {
    window.card = document.getElementById("plus0");
    window.panel = document.querySelector("article");
    window.panel.scrollTop = 114;
    for (let i = 0; i < 8; i++) window.card.click();
  });
  const paused = (await read()).minutes;
  await p.waitForTimeout(1200);
  assert.deepEqual(
    await p.evaluate(() => [
      card === document.querySelector("#plus0"),
      panel === document.querySelector("article"),
      panel.scrollTop,
      document.querySelector("#qty0").textContent,
    ]),
    [true, true, 114, "8"],
  );
  assert.equal((await read()).minutes, paused);
  await click("resume");
  await wait(() => JSON.parse(localStorage.getItem("ohpets.v9")).visits >= 2);
  await wait(
    () => JSON.parse(localStorage.getItem("ohpets.v9")).reviews.length > 0,
  );
  await shot("empty-arrivals");
  assert.equal((await read()).phone, null);
  assert.equal((await read()).reviews[0].bought, false);
  assert.equal(
    await p.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v3")).name),
    "Mocha",
  );
  const cash = fresh("Bills");
  cash.phase = "Open";
  cash.fixtures = g.fixtures;
  const q = ticket(cash, [0], 0, 0.55);
  q.scan = [true];
  q.drawer = true;
  cash.queue = [q];
  await load(cash);
  await click("till");
  await click("keypad");
  await p.waitForSelector("#coin4");
  const start = (await read()).minutes;
  await p.evaluate(() => {
    window.coin = document.querySelector("#coin4");
    window.drawer = document.querySelector(".drawer");
    for (let i = 0; i < 20; i++) coin.click();
  });
  await p.waitForTimeout(2200);
  await click("give");
  assert.ok(
    await p.evaluate(
      () =>
        window.coin === document.querySelector("#coin4") &&
        window.drawer === document.querySelector(".drawer"),
    ),
  );
  assert.equal((await read()).queue[0].change.length, 20);
  await p.evaluate(() => {
    for (let i = 0; i < 20; i++) coin.click();
  });
  assert.ok((await read()).minutes > start);
  await click("give");
  assert.equal((await read()).log.served, 1);
  assert.equal(await p.locator("#back").innerText(), "Exit Till");
  const depot = fresh("Mint");
  depot.fixtures = g.fixtures;
  depot.phase = "Open";
  order(
    depot,
    goods.map((_, i) => (i === 0 ? 3 : 0)),
  );
  await load(depot);
  await click("lift");
  await wait(
    () => JSON.parse(localStorage.getItem("ohpets.v9")).boxes.length === 3,
  );
  await shot("basement");
  assert.ok((await read()).visits > 0);
  await click("boxes");
  await click("transfer0");
  await click("transfer2");
  assert.deepEqual(
    (await read()).boxes.map((b) => b.basement),
    [true, false, false],
  );
  assert.equal((await read()).cash, depot.cash);
  await click("resume");
  const shop = fresh("Coconut");
  shop.fixtures = [fixture(0, 0, 2), fixture(12, 2, -1, 2), fixture(18, -1, 0)];
  shop.fixtures[0].bins[0] = { sku: 0, n: 3 };
  shop.xp = 5050;
  shop.phone = {
    customer: "Mika",
    accepted: false,
    items: [{ sku: 0, state: "wanted" }],
    value: 16000,
    tip: 3000,
    sealed: false,
    route: [],
    progress: 0,
  };
  await load(shop);
  await click("back");
  await click("book");
  await click("accept");
  await shot("collect");
  await p.touchscreen.tap(385, 192);
  await shot("collected");
  assert.equal((await read()).phone.items[0].state, "held");
  await p.touchscreen.tap(318, 222);
  await shot("bench");
  await p.touchscreen.tap(176, 205);
  await click("seal");
  await wait(
    () => JSON.parse(localStorage.getItem("ohpets.v9")).completed.length === 1,
  );
  assert.equal((await read()).cash, 1519000);
  assert.equal((await read()).fixtures[0].bins[0].n, 2);
  assert.deepEqual(errors, []);
  console.log("Update checks passed");
} finally {
  await browser.close();
  await server.close();
}
