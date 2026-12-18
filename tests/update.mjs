import assert from "node:assert/strict";
import test from "node:test";
import {
  legacyShop as fresh,
  fixture,
  goods,
  order,
  deliveryStep,
  relocate,
  available,
  pay,
  scan,
  transfer,
} from "../src/game.ts";
import {
  demand,
  reason,
  destination,
  inspect,
  finishSearch,
  review,
  enter,
} from "../src/demand.ts";
import {
  upgrade,
  incoming,
  collect,
  packItem,
  seal,
  courierStep,
  cancel,
} from "../src/orders.ts";
const setup = () => {
  const g = fresh("Coco");
  g.phase = "Open";
  g.fixtures = [fixture(0, 0, 2), fixture(0, 1, 2), fixture(12, 2, -1, 2)];
  return g;
};
const request = (sku, n = 1) => ({
  sku,
  n,
  limit: 18000,
  alternatives: sku === 0 ? [3] : [],
  picked: [],
});
test("empty displays support visits and demand, with distinct causes and no double logging", () => {
  const g = setup(),
    a = g.fixtures[0],
    v = enter(g, 0);
  v.list = [request(0), request(1), request(2), request(20)];
  a.bins = [
    { sku: 0, n: 0 },
    { sku: 2, n: 1 },
  ];
  g.prices[2] = 30000;
  assert.deepEqual(
    v.list.map((w) => reason(g, w)),
    ["sold out", "not offered", "over budget", "locked"],
  );
  assert.equal(destination(g, v), a);
  inspect(g, v, a);
  inspect(g, v, a);
  finishSearch(g, v);
  review(g, v);
  review(g, v);
  assert.equal(g.reviews.length, 1);
  assert.equal(g.reviews[0].bought, false);
  const stats = demand(g.reviews);
  assert.equal(
    stats.reduce((s, r) => s + r.requested, 0),
    4,
  );
  assert.equal(
    stats.reduce((s, r) => s + r.lost, 0),
    29000,
  );
  assert.equal(g.log.sales, 0);
});
test("multi-shelf pickup prefers exact matches and logs paid substitutions after reload", () => {
  let g = setup(),
    v = enter(g, 0);
  v.list = [request(0, 3)];
  g.fixtures[0].bins[0] = { sku: 3, n: 2 };
  g.fixtures[1].bins[0] = { sku: 0, n: 1 };
  g.prices[3] = 17500;
  assert.equal(destination(g, v), g.fixtures[1]);
  inspect(g, v, destination(g, v));
  g = structuredClone(g);
  v = g.trips[0];
  assert.equal(destination(g, v), g.fixtures[0]);
  inspect(g, v, destination(g, v));
  finishSearch(g, v);
  const q = g.queue[0];
  assert.deepEqual(q.items, [0, 3, 3]);
  q.items.forEach((_, i) => scan(q, i, i));
  pay(g, q, false, true);
  review(g, v, q);
  const stats = demand(g.reviews);
  assert.equal(stats[0].substituted, 2);
  assert.equal(stats[0].lost, 0);
  assert.equal(stats.find((a) => a.sku === 3).sold, 2);
  assert.ok(g.reviews[0].complete);
});
test("parallel countdowns and individual deposits survive serialization without early access", () => {
  let g = setup();
  const cart = goods.map((_, i) => (i === 0 ? 2 : 0));
  assert.ok(order(g, cart));
  assert.ok(order(g, cart));
  const tick = (dt) => deliveryStep(g, dt, () => {});
  tick(14);
  assert.equal(g.pending[1].remaining, 1);
  tick(1);
  assert.equal(available(g, 0), 0);
  assert.equal(transfer(g, g.fixtures[0], 0, 0), false);
  for (let i = 0; i < 33; i++) tick(0.1);
  assert.equal(available(g, 0), 6);
  g = structuredClone(g);
  for (let i = 0; i < 400; i++) tick(0.1);
  assert.equal(g.pending.length, 0);
  assert.equal(g.boxes.length, 4);
  assert.equal(g.boxes.filter((b) => b.basement).length, 2);
  assert.equal(relocate(g, 2), false);
  assert.ok(relocate(g, 0));
  assert.ok(relocate(g, 2));
  assert.equal(available(g, 0), 24);
  assert.equal(g.cash, 1500000 - 216000);
});
test("legacy accepted order is retained without unlocking early; cancellation releases packed units once", () => {
  const old = setup();
  old.phone = { sku: 1, n: 2, accepted: true, value: 26000, packed: 1 };
  const g = upgrade(old);
  assert.equal(old.phone.packed, 1);
  assert.equal(g.phone.items[0].state, "packed");
  assert.ok(cancel(g));
  assert.equal(cancel(g), false);
  assert.equal(available(g, 1), 1);
  g.xp = 899;
  assert.equal(incoming(g, 300), false);
  assert.equal(g.phone, null);
  g.xp = 900;
  assert.ok(incoming(g, 300));
  assert.equal(g.phone.accepted, false);
});
test("orders use actual shelf units, individual packing and a single courier reward", () => {
  let g = setup();
  g.xp = 900;
  const f = g.fixtures[0],
    bench = fixture(18, -1, 0);
  g.fixtures.push(bench);
  f.bins = [
    { sku: 0, n: 2 },
    { sku: 1, n: 2 },
  ];
  assert.ok(incoming(g, 14));
  g.phone.accepted = true;
  assert.equal(seal(g, bench), false);
  for (const [i, item] of g.phone.items.entries()) {
    assert.equal(packItem(g, i), false);
    assert.ok(collect(g, f, item.sku));
    assert.ok(packItem(g, i));
    assert.equal(packItem(g, i), false);
  }
  assert.equal(available(g, 0) + available(g, 1), 1);
  assert.ok(seal(g, bench));
  assert.equal(cancel(g), false);
  assert.equal(seal(g, bench), false);
  assert.equal(courierStep(g, 0.3), false);
  assert.equal(g.log.orders, 0);
  g = structuredClone(g);
  const value = g.phone.value;
  assert.ok(courierStep(g, 50));
  assert.equal(courierStep(g, 50), false);
  assert.equal(g.cash, 1500000 + value + 3000);
  assert.equal(g.completed.length, 1);
});

test("locked wishes never create a price complaint or lost sales", () => {
  const g = setup(),
    v = enter(g, 1);
  v.list = [request(0), request(26)];
  g.fixtures[0].bins[0] = { sku: 0, n: 1 };
  inspect(g, v, g.fixtures[0]);
  finishSearch(g, v);
  const q = g.queue[0];
  scan(q, 0, 0);
  pay(g, q, false, true);
  review(g, v, q);
  const stats = demand(g.reviews);
  assert.equal(stats.find((a) => a.sku === 26).locked, 1);
  assert.equal(g.reviews[0].issue, "");
  assert.equal(g.reviews[0].stars, 5);
  assert.equal(g.reviews[0].complete, true);
  assert.ok(stats.every((a) => a.lost === 0));
});
test("restocking after walkouts restores normal pickup and feedback history survives serialization", () => {
  const g = setup();
  const v = enter(g, 1);
  v.list = [request(0)];
  const f = destination(g, v);
  assert.deepEqual(inspect(g, v, f), []);
  finishSearch(g, v);
  review(g, v);
  g.boxes.push({ sku: 0, n: 6 });
  assert.ok(transfer(g, f, 0, 0));
  const next = enter(g, 2);
  next.list = [request(0)];
  assert.deepEqual(inspect(g, next, destination(g, next)), [0]);
  finishSearch(g, next);
  const q = g.queue[0];
  scan(q, 0, 0);
  pay(g, q, false, true);
  review(g, next, q);
  const before = g.cash;
  const log = { day: g.day, reviews: g.reviews, log: g.log, cash: g.cash };
  g.history.push(log);
  const restored = JSON.parse(JSON.stringify(g));
  const stats = demand(restored.history[0].reviews);
  assert.equal(stats[0].requested, 2);
  assert.equal(stats[0].sold, 1);
  assert.equal(stats[0]["not offered"], 1);
  assert.equal(restored.cash, before);
});
