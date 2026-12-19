import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  legacyShop,
  upgrade8,
  level,
  threshold,
  required,
  place,
  fixture,
  transfer,
  closeDay,
  tomorrow,
  pay,
  scan,
  ticket,
} from "../src/game.ts";
test("legacy progress remains at the same level through repeated loads", () => {
  for (let l = 1; l <= 40; l++) {
    const g = legacyShop("Peach");
    g.xp = 100 * (l - 1) + 73;
    const v = upgrade8(g);
    assert.equal(level(v), l);
    assert.equal(v.xp, threshold(l) + Math.floor(0.73 * required(l)));
    assert.deepEqual(upgrade8(structuredClone(v)), v);
    assert.equal(g.revision, 7);
  }
});
test("only fresh stock earns XP; ten days of ten sales give gradual progression", () => {
  const g = fresh("Daybreak"),
    f = fixture(19, 0, 2);
  assert.ok(place(g, f));
  g.boxes = [{ sku: 0, n: 6, credits: 6 }];
  transfer(g, f, 0, 0);
  for (let i = 0; i < 10; i++) {
    transfer(g, f, 0, 0, true);
    transfer(g, f, 0, 0);
  }
  assert.equal(g.xp, 2);
  for (let d = 0; d < 10; d++) {
    g.phase = "Open";
    for (let i = 0; i < 10; i++) {
      const q = ticket(g, [0], 0, 0.9);
      g.queue.push(q);
      scan(q, 0, 1);
      assert.ok(pay(g, q));
    }
    g.phase = "Closing";
    closeDay(g);
    tomorrow(g);
  }
  assert.equal(g.xp, 652);
  assert.equal(level(g), 4);
});
import { adjust, band, newMarket } from "../src/pricing.ts";
import { goods, reserve } from "../src/game.ts";
import { inspect, enter } from "../src/demand.ts";
test("market moves preserve manual labels and captured prices", () => {
  const g = fresh("Blue");
  assert.equal(g.prices[0], 17600);
  reserve(g, [0], 0);
  adjust(g, 0, 1, 9000);
  adjust(g, 0, 1, 9000);
  assert.equal(band(g, 0), 2);
  newMarket(
    g,
    goods.map((a) => a.price),
    () => 0,
  );
  assert.equal(g.prices[0], 20800);
  assert.equal(g.prices[3], 20482);
  assert.equal(g.queue[0].total, 17600);
  adjust(g, 0, 0, 9000);
  assert.equal(g.prices[0], 17248);
});
test("140 percent is refused and cheap stock can sell", () => {
  const g = fresh("Mint"),
    f = fixture(19, 0, 2);
  place(g, f);
  f.bins[0] = { sku: 0, n: 2 };
  for (const price of [22400, 14400]) {
    g.prices[0] = price;
    const v = enter(g, 0);
    v.list = [{ sku: 0, n: 1, limit: 25000, picked: [], alternatives: [] }];
    assert.equal(inspect(g, v, f).length, price === 22400 ? 0 : 1);
  }
});
import {
  improve,
  capacity,
  rowCapacity,
  stow,
  thirdSlot,
  checkoutAnchor,
} from "../src/game.ts";
test("Live move, upgrades, inventory and storage survive reload", () => {
  const g = fresh("Fern"),
    f = fixture(19, 0, 2);
  g.phase = "Open";
  assert.ok(place(g, f));
  assert.ok(!improve(g, f));
  g.boxes = [{ sku: 0, n: 4 }];
  assert.ok(transfer(g, f, 0, 0));
  assert.ok(!stow(g, 1));
  g.cash = 500000;
  g.xp = threshold(18);
  for (const n of [12, 20, 30, 40]) {
    assert.ok(improve(g, f));
    assert.equal(capacity(f), n);
  }
  assert.equal(rowCapacity(f, 0), 14);
  assert.ok(place(g, { ...f, x: 1 }, 1));
  const s = upgrade8(g);
  assert.deepEqual(s.fixtures[1], { ...f, x: 1 });
  assert.ok(transfer(s, s.fixtures[1], 0, 0, true));
  assert.ok(stow(s, 1));
  const cash = s.cash;
  assert.ok(place(s, s.stored[0]));
  assert.equal(s.cash, cash);
  assert.equal(s.fixtures[1].tier, 5);
});
test("Starter till has room for three and anchors turn behind desk", () => {
  const g = fresh("Fern"),
    f = g.fixtures[0];
  assert.ok(thirdSlot(g));
  for (let r = 0; r < 4; r++) {
    const a = checkoutAnchor({ ...f, x: 0, z: 0, r });
    assert.deepEqual(
      [a.x, a.z],
      [
        [0, 1.04],
        [1.04, 0],
        [0, -1.04],
        [-1.04, 0],
      ][r],
    );
  }
});
import { applyDesign, appeal, accents } from "../src/design.ts";
test("Decor ownership survives storage, save and reapplication, with capped attraction", () => {
  const g = fresh("Berry");
  assert.equal(appeal(g), 0);
  assert.ok(!applyDesign(g, 27, 1));
  assert.ok(applyDesign(g, 21, 1));
  assert.ok(applyDesign(g, 20, 1));
  assert.ok(applyDesign(g, 21, 1));
  assert.equal(g.cash, 192500);
  assert.ok(place(g, fixture(29, 0, 2)));
  assert.ok(place(g, fixture(29, 1, 2)));
  assert.equal(appeal(g), 3);
  assert.ok(stow(g, 1));
  assert.equal(appeal(g), 2);
  const h = upgrade8(JSON.parse(JSON.stringify(g)));
  assert.ok(applyDesign(h, 31, 1));
  assert.equal(appeal(h), 7);
  accents.forEach((_, i) => h.fixtures.push(fixture(i + 29, 0, 0)));
  assert.equal(appeal(h), 30);
});
test("V0.7 migration keeps manual prices and does not mutate legacy fixtures", () => {
  const old = legacyShop("Pines");
  old.fixtures.push(fixture(0, 0, 2));
  old.prices[0] = 18275;
  delete old.market;
  delete old.auto;
  delete old.stored;
  delete old.design;
  delete old.fixtures[0].tier;
  delete old.fixtures[0].id;
  const before = structuredClone(old),
    next = upgrade8(old);
  assert.deepEqual(old, before);
  assert.equal(next.prices[0], 18275);
  assert.equal(next.auto[0], false);
  assert.equal(next.fixtures[0].tier, 1);
  assert.ok(next.fixtures[0].id);
  assert.deepEqual(next, upgrade8(next));
  next.stored.push(next.fixtures[0]);
  assert.equal(upgrade8(next), null);
});
test("Cashier work area stays free and stored fixtures can only be placed once", () => {
  const g = fresh("Corners");
  for (const z of [-2, 0, 1]) assert.ok(!place(g, fixture(29, 2, z)));
  const f = fixture(29, 0, 2);
  assert.ok(place(g, f));
  assert.ok(stow(g, 1));
  const cash = g.cash;
  assert.ok(place(g, f));
  assert.ok(!place(g, { ...f, x: 1 }));
  assert.equal(g.cash, cash);
  assert.equal(g.stored.length, 0);
});
test("Two lanes settle 600 tickets once, including mid-scan reloads", () => {
  let g = fresh("Corner");
  g.xp = threshold(5);
  g.cash = 500000;
  assert.ok(place(g, fixture(20, -1, -2, 2)));
  g.phase = "Open";
  const start = g.cash;
  for (let round = 0; round < 100; round++) {
    for (let i = 0; i < 6; i++) reserve(g, [0, 0], i);
    assert.equal(g.queue.filter((q) => q.lane === 1).length, 3);
    for (const q of g.queue) scan(q, 0, 0);
    g = upgrade8(JSON.parse(JSON.stringify(g)));
    for (const lane of [1, 0]) {
      const line = g.queue.filter((q) => q.lane === lane);
      for (const q of line) scan(q, 1, 0.1);
      assert.ok(!pay(g, line[1], false, true, 1));
      for (const q of line) {
        assert.ok(pay(g, q, false, true, 1));
        assert.ok(!pay(g, q, false, true, 1));
      }
    }
  }
  assert.equal(g.log.served, 600);
  assert.equal(g.log.sales, 1200 * 17600);
  assert.equal(g.cash, start + g.log.sales);
  assert.equal(g.log.cost, 1200 * goods[0].cost);
});
import { order, deliveryStep, net, totals, clockStep } from "../src/game.ts";
import { finishSearch, review } from "../src/demand.ts";
test("Thirty days of starter stock at Auto prices fund the next order without rewards", () => {
  const g = fresh("Sunshine"),
    f = fixture(19, 0, 2);
  assert.ok(place(g, f));
  for (let day = 1; day <= 30; day++) {
    assert.ok(
      order(
        g,
        goods.map((_, i) => Number(i === 0)),
      ),
    );
    for (let j = 0; j < 220; j++) deliveryStep(g, 0.1, () => {});
    assert.equal(g.boxes.length, 1);
    for (let n = 0; n < 6; n++) assert.ok(transfer(g, f, Math.floor(n / 3), 0));
    g.phase = "Open";
    for (let who = 0; who < 6; who++) {
      const v = enter(g, who);
      v.list = [
        { sku: 0, n: 1, limit: g.prices[0], picked: [], alternatives: [] },
      ];
      assert.deepEqual(inspect(g, v, f), [0]);
      finishSearch(g, v);
      const q = g.queue[0];
      scan(q, 0, 0);
      q.change = q.amount > q.total ? [q.amount - q.total] : [];
      assert.ok(pay(g, q, false, false, 1));
      review(g, v, q);
    }
    for (let i = 0; i < 1000 && g.phase === "Open"; i++) clockStep(g, 1);
    assert.equal(g.phase, "Closing");
    closeDay(g);
    assert.equal(g.phase, "Report");
    assert.ok(net(g.log) > 0);
    const { received, spent } = totals(g.log);
    assert.equal(g.cash, g.log.opening + received - spent);
    assert.ok(g.cash >= 54000);
    tomorrow(g);
  }
  assert.equal(g.lifetime.sold, 180);
  assert.equal(g.xp, 1710);
  assert.equal(level(g), 6);
});
import { frontage, designCost } from "../src/design.ts";
test("Legacy theme ownership covers parts and one override survives reload", () => {
  const g = fresh("Peach");
  assert.ok(applyDesign(g, 31, 1));
  g.design.active.length = g.design.previous.length = 4;
  const h = upgrade8(g);
  assert.equal(designCost(h, 42), 0);
  const balance = h.cash;
  assert.ok(applyDesign(h, 42, 1));
  assert.ok(applyDesign(h, 63, 1));
  assert.equal(h.cash, balance - 10000);
  assert.deepEqual(frontage(upgrade8(h).design.active), [1, 1, 2, 1, 1, 1, 1]);
  assert.equal(appeal(h), 5);
  assert.ok(applyDesign(h, 60, 1));
  assert.deepEqual(frontage(h.design.active), Array(7).fill(1));
});
import { editPlacement } from "../src/game.ts";
test("Edit rollback reverses only the placement and cannot duplicate a refund", () => {
  const g = fresh("Pebble");
  g.phase = "Open";
  const a = fixture(19, 0, 2);
  const purchase = editPlacement(g, a, -1);
  g.cash += 1234;
  assert.ok(purchase.run());
  assert.ok(!purchase.run());
  assert.equal(g.cash, 201234);
  assert.equal(g.log.furniture, 0);
  assert.ok(place(g, a));
  const stored = editPlacement(g, a, 1, true);
  assert.ok(stored.run());
  assert.ok(!stored.run());
  const money = g.cash;
  const hidden = editPlacement(g, g.fixtures[1], 1, true);
  const restored = editPlacement(g, g.stored[0], -1);
  assert.ok(restored.run());
  assert.equal(g.stored.length, 1);
  assert.equal(g.cash, money);
  assert.ok(!hidden.run());
  const again = editPlacement(g, g.stored[0], -1);
  g.fixtures[1].bins[0] = { sku: 0, n: 1 };
  assert.ok(!again.run());
  const move = editPlacement(g, { ...g.fixtures[1], x: 1 }, 1);
  g.fixtures[1].bins[0].n++;
  assert.ok(move.run());
  assert.equal(g.fixtures[1].bins[0].n, 2);
  assert.equal(g.fixtures[1].x, 0);
  assert.equal(g.cash, money);
});
