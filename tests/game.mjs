import { deliveryStep } from "../src/game.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {
  legacyShop as fresh,
  goods,
  fixture,
  place,
  valid,
  order,
  transfer,
  pay,
  scan,
  reward,
  ticket,
  tender,
  net,
  migrate,
  available,
  sell,
  closeDay,
  tomorrow,
  pick,
  path,
  entry,
  front,
} from "../src/game.ts";
const setup = () => {
  const g = fresh("Mochi"),
    f = fixture(0, 0, 2);
  assert.equal(g.cash, 1500000);
  assert.deepEqual(g.fixtures, []);
  assert.deepEqual(g.boxes, []);
  assert.ok(place(g, f));
  assert.ok(place(g, fixture(12, 2, -1, 2)));
  return { g, f };
};
test("reject blocked entrance, queues, shelf fronts and unreachable areas before charging", () => {
  const { g, f } = setup(),
    cash = g.cash;
  for (const a of [
    fixture(1, -2, 2),
    fixture(1, 2, 0),
    fixture(0, 0, 2),
    fixture(0, 1, 2, 2),
  ])
    assert.equal(place(g, a), false);
  assert.equal(g.cash, cash);
  assert.ok(place(g, { ...f, x: 1, r: 1 }, 0));
  assert.equal(g.cash, cash);
  assert.equal(
    valid([fixture(1, -2, 1), fixture(1, -3, 2), fixture(1, -1, 2)]),
    false,
  );
  assert.ok(path(g.fixtures, entry, front(g.fixtures[0], 1)));
});
test("charge wholesale once, partial transfer, capacity, reverse, mixed SKU and resale conservation", () => {
  const { g, f } = setup(),
    cash = g.cash;
  assert.ok(
    order(
      g,
      goods.map((_, i) => (i < 2 ? 1 : 0)),
    ),
  );
  assert.equal(g.cash, cash - 96000);
  for (let j = 0; j < 400; j++) deliveryStep(g, 0.1, () => {});
  for (let j = 0; j < 3; j++) assert.ok(transfer(g, f, 0, 0));
  assert.equal(g.boxes[0].n, 3);
  assert.equal(transfer(g, f, 0, 0), false);
  assert.ok(transfer(g, f, 0, 1, true));
  assert.equal(transfer(g, f, 0, 1), false);
  assert.equal(g.cash, cash - 96000);
  sell(g, 0);
  assert.equal(available(g, 0), 6);
  assert.equal(available(g, 1), 6);
});
test("only correct change settles a scanned basket once across reload", () => {
  const { g } = setup();
  g.phase = "Open";
  const q = ticket(g, [0, 0, 0, 0, 0], 1, 0.5);
  g.queue.push(q);
  const cash = g.cash;
  for (let i = 0; i < 5; i++) {
    assert.equal(pay(g, q), undefined);
    assert.ok(scan(q, i, i));
    assert.equal(scan(q, i, i), false);
  }
  assert.equal(q.amount, 100000);
  assert.equal(q.total, 80000);
  q.change = [10000];
  assert.equal(pay(g, q), undefined);
  q.change = [50000];
  assert.equal(pay(g, q), undefined);
  assert.equal(g.cash, cash);
  q.change = [20000];
  const copy = structuredClone(g),
    a = copy.queue[0];
  assert.equal(pay(copy, a, false, false, 1).bonus, 1000);
  assert.equal(pay(copy, a), undefined);
  assert.equal(copy.cash, cash + 81000);
  assert.equal(net(copy.log), 36000);
  copy.phase = "Closing";
  closeDay(copy);
  closeDay(copy);
  assert.equal(net(copy.log), 33500);
  tomorrow(copy);
  assert.equal(copy.day, 2);
  assert.equal(net(copy.log), 0);
});
test("exact, larger and digital tenders cover the total; combo timing and best tier", () => {
  for (const n of [1, 16500, 37500, 72500, 100000, 145001])
    for (const r of [0.1, 0.3, 0.85, 0.9, 0.97])
      assert.ok(tender(n, r).amount >= n);
  assert.deepEqual(
    [4, 5, 10, 15, 20, 30].map(reward),
    [0, 1000, 2500, 4000, 6000, 10000],
  );
  const { g } = setup();
  g.phase = "Open";
  for (const r of [0.1, 0.85, 0.9, 0.99]) {
    const q = ticket(g, [0, 1, 2], 0, r);
    g.queue.push(q);
    scan(q, 0, 0);
    scan(q, 1, 0.4);
    scan(q, 2, 3);
    assert.equal(q.best, 2);
    assert.equal(q.streak, 1);
    assert.ok(pay(g, q));
  }
});
test("legacy progress and paid box survive migration, picking never oversells", () => {
  const old = {
    name: "Dream",
    day: 5,
    phase: "Open",
    xp: 70,
    cash: 14550,
    stock: [4, 0, 0],
    hand: 2,
    sold: [1, 0, 0],
  };
  const g = migrate(old);
  assert.ok(valid(g.fixtures));
  assert.equal(g.cash, 1455000);
  assert.equal(g.xp, 70);
  assert.equal(available(g, 2), 6);
  assert.equal(net(g.log), 7000);
  for (let i = 0; i < 8; i++) pick(g, g.fixtures[0], i % 6);
  assert.equal(g.queue.flatMap((q) => q.items).length, 4);
  assert.equal(available(g, 0), 0);
  assert.equal(old.stock[0], 4);
});

test("multi-shelf reservation and high tier pay exactly once", () => {
  const g = fresh("Nori");
  const a = fixture(2, 0, 2),
    b = fixture(2, 2, 2);
  g.xp = 550;
  assert.ok(place(g, a));
  assert.ok(place(g, b));
  g.phase = "Open";
  for (const f of [a, b])
    for (const bin of f.bins) {
      bin.sku = 0;
      bin.n = 5;
    }
  pick(g, a, 0, 30);
  const q = g.queue[0];
  g.prices[0] = 16500;
  pick(g, b, 0, 15, q);
  assert.equal(g.queue.length, 1);
  assert.equal(q.items.length, 30);
  assert.equal(q.total, (16000 + 16500) * 15);
  assert.equal(available(g, 0), 0);
  for (let i = 0; i < 30; i++) assert.ok(scan(q, i, i * 0.3));
  q.change = [q.amount - q.total];
  assert.equal(pay(g, q).bonus, 10000);
  assert.equal(pay(g, q), undefined);
});
test("empty box removal, reverse transfer and stockroom exclusions", () => {
  const g = fresh("Olive"),
    rack = fixture(11, 0, 2);
  assert.ok(place(g, rack));
  assert.ok(
    order(
      g,
      goods.map((_, i) => Number(i === 0)),
    ),
  );
  for (let j = 0; j < 400; j++) deliveryStep(g, 0.1, () => {});
  for (let k = 0; k < 6; k++) assert.ok(transfer(g, rack, k % 3, 0));
  assert.equal(g.boxes.length, 0);
  assert.deepEqual(pick(g, rack, 0), []);
  assert.ok(transfer(g, rack, 0, 0, true));
  assert.equal(g.boxes[0].n, 1);
  assert.equal(available(g, 0), 6);
});

test("no debit for invalid checkout or locked products, with sales at the captured price", () => {
  const { g, f } = setup();
  const before = g.cash;
  for (const n of [-1, 1.5, 500])
    assert.equal(
      order(
        g,
        goods.map((_, i) => (i === 0 ? n : 0)),
      ),
      false,
    );
  assert.equal(
    order(
      g,
      goods.map((_, i) => Number(i === 20)),
    ),
    false,
  );
  assert.equal(g.cash, before);
  g.phase = "Open";
  f.bins[0] = { sku: 0, n: 3 };
  g.prices[0] = goods[0].price * 3;
  assert.deepEqual(pick(g, f, 1), []);
  assert.equal(f.bins[0].n, 3);
  g.prices[0] = 15025;
  pick(g, f, 1, 1);
  g.prices[0] = 16000;
  const q = g.queue[0];
  scan(q, 0, 1);
  assert.equal(pay(g, q, false, true, 1).sale, 15025);
  assert.equal(net(g.log), 6025);
});
test("closing waits for the last customer and pays only one reward", () => {
  const { g } = setup();
  g.phase = "Closing";
  const q = ticket(g, [0, 0], 1, 0.9);
  g.queue.push(q);
  closeDay(g);
  assert.equal(g.phase, "Closing");
  scan(q, 0, 1);
  scan(q, 1, 6);
  const r = pay(g, q, false, false, 0);
  assert.ok(r.tip > 0);
  assert.equal(r.bonus, 0);
  assert.equal(pay(g, q), undefined);
  closeDay(g);
  assert.equal(g.phase, "Report");
  assert.equal(g.log.served, 1);
});
