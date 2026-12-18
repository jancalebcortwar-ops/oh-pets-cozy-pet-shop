import assert from "node:assert/strict";
import { preview } from "vite";
const server = await preview({ preview: { port: 4186, strictPort: true } });
import { chromium } from "playwright";
try {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader"],
  });
  const p = await b.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 960, height: 540 },
  });
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e);
    errors.push(e);
  });
  await p.goto("http://localhost:4186/oh-pets-cozy-pet-shop/");
  const shot = async (name) => {
    await p.waitForTimeout(800);
    await p.screenshot({ path: "test-results/" + name + ".jpg" });
  };
  await p.waitForSelector("#new", { timeout: 60000 });
  await shot("menu");
  const click = async (id) => {
    console.log(id);
    await p.tap("#" + id);
  };
  const state = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v5")));
  await click("new");
  await click("start");
  await click("back");
  await shot("empty");
  assert.equal((await state()).fixtures.length, 0);
  await click("edit");
  await click("buy0");
  await click("rotate");
  await click("cancel");
  assert.equal((await state()).cash, 1500000);
  await click("buy0");
  await shot("place");
  await click("place");
  await click("buy12");
  await click("place");
  await click("back");
  await p.waitForTimeout(600);
  await click("edit");
  await p.touchscreen.tap(480, 196);
  await click("rotate");
  await p.touchscreen.tap(592, 239);
  await click("place");
  assert.equal((await state()).cash, 1235000);
  assert.equal((await state()).fixtures[0].r, 1);
  await click("back");
  const cdp = await p.context().newCDPSession(p);
  const touch = (type, ...pts) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: pts.map(([x, y], id) => ({ x, y, id })),
    });
  await touch("touchStart", [350, 310]);
  await touch("touchMove", [425, 340]);
  await touch("touchEnd");
  await touch("touchStart", [350, 300], [550, 300]);
  await touch("touchMove", [335, 300], [565, 300]);
  await touch("touchEnd");
  await p.waitForFunction(
    () => JSON.parse(localStorage.getItem("ohpets.v5")).camera.z > 1,
  );
  const camera = (await state()).camera;
  assert.notEqual(camera.x, 0);
  await click("order");
  await click("plus0");
  await click("checkout");
  assert.equal((await state()).boxes.length, 0);
  await p.waitForSelector("#boxes", { timeout: 70000 });
  await shot("delivery");
  await click("boxes");
  await click("load0");
  await shot("stock");
  const hold = async (y, n) => {
    await touch("touchStart", [560, y]);
    await p.waitForFunction(
      (n) => JSON.parse(localStorage.getItem("ohpets.v5")).log.stocked >= n,
      n,
      { timeout: 30000 },
    );
    await touch("touchEnd");
  };
  assert.equal((await state()).cash, 1181000);
  await hold(370, 1);
  const partial = (await state()).boxes[0].n;
  await p.waitForTimeout(850);
  assert.equal((await state()).boxes[0].n, partial);
  assert.ok(partial > 0 && partial < 6);
  await hold(370, 3);
  await hold(250, 6);
  assert.equal((await state()).boxes.length, 0);
  assert.equal((await state()).cash, 1181000);
  await click("back");
  assert.deepEqual((await state()).camera, camera);
  await click("toggle");
  await click("till");
  const waitFor = async (s) =>
    p.waitForSelector(s, { state: "attached", timeout: 100000 });
  const serve = async () => {
    await waitFor("#combo");
    await shot("till");
    const q = (await state()).queue[0];
    console.log("basket", q.items.length, q.method, q.total, q.amount);
    for (let left = q.items.length; left > 0; left--) {
      const slot = left > 3 ? 0 : Math.min(3, q.items.length) - left;
      await p.touchscreen.tap([219, 308, 398][slot], 232);
    }
    await waitFor("#pay");
    await click("pay");
    let due = q.amount - q.total;
    if (due) {
      await click("give");
      await waitFor("#give");
      await shot("drawer");
      await click("keypad");
      const coins = [
        1, 5, 10, 25, 100, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000,
      ];
      for (let i = coins.length - 1; i >= 0; i--)
        while (due >= coins[i]) {
          await click("coin" + i);
          due -= coins[i];
        }
      await click("give");
    }
    assert.equal(await p.locator("#back").innerText(), "Exit Till");
  };
  await serve();
  await serve();
  assert.equal((await state()).log.served, 2);
  await click("back");
  assert.deepEqual((await state()).camera, camera);
  await click("toggle");
  const deadline = Date.now() + 180000;
  while (Date.now() < deadline) {
    await waitFor("#next, .guide");
    if (await p.locator("#next").count()) break;
    if ((await state()).queue.length) {
      await click("till");
      await serve();
      await click("back");
    } else await p.waitForTimeout(400);
  }
  await waitFor("#next");
  await shot("report");
  assert.equal((await state()).history.length, 1);
  await click("next");
  await click("back");
  const before = await state();
  await p.reload();
  await click("continue");
  await click("back");
  assert.equal((await state()).day, 2);
  assert.equal((await state()).cash, before.cash);
  // Exercise migration in a fresh origin storage state, then hand over to staff.
  const old = {
    name: "Mango",
    day: 4,
    phase: "Morning",
    cash: 12345,
    xp: 400,
    stock: [6, 0, 0],
    sold: [0, 0, 0],
    hand: 1,
  };
  await p.goto("about:blank");
  await p.addInitScript((old) => {
    localStorage.removeItem("ohpets.v5");
    localStorage.setItem("ohpets.v1", JSON.stringify(old));
  }, old);
  await p.goto("http://localhost:4186/oh-pets-cozy-pet-shop/");
  await click("continue");
  await click("back");
  assert.equal((await state()).day, 4);
  assert.equal((await state()).cash, 1234500);
  assert.equal((await state()).boxes[0].n, 6);
  assert.deepEqual(
    await p.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v1"))),
    old,
  );
  await click("staff");
  p.once("dialog", (d) => d.accept());
  await click("recruit0");
  await click("resume");
  await click("toggle");
  await click("till");
  await waitFor("#combo");
  await p.waitForTimeout(1200);
  assert.equal((await state()).log.served, 0);
  await click("back");
  await p.waitForFunction(
    () => JSON.parse(localStorage.getItem("ohpets.v5")).log.served > 0,
    null,
    { timeout: 60000 },
  );
  assert.deepEqual(errors, []);
  await b.close();
  console.log("Day and reload passed");
} finally {
  await server.close();
}
