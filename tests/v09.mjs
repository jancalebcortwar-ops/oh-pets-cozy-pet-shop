import test from "node:test";
import assert from "node:assert/strict";
import { fresh, clockStep, upgrade8 } from "../src/game.ts";
import { dirtStep, wipe } from "../src/daily.ts";
test("New balance, migrated balance, 78 ten-minute steps and closing freeze", () => {
  const g = fresh("Sunny");
  assert.equal(g.cash, 200000);
  g.cash = 51677;
  assert.equal(upgrade8(JSON.parse(JSON.stringify(g))).cash, 51677);
  clockStep(g, 100);
  assert.equal(g.minutes, 480);
  g.phase = "Open";
  for (let i = 1; i <= 78; i++) {
    assert.equal(clockStep(g, 5), i === 78);
    assert.equal(g.minutes, 480 + i * 10);
  }
  const usage = g.log.lightTime;
  clockStep(g, 700);
  assert.equal(g.log.lightTime, usage);
  assert.equal(g.phase, "Closing");
});
test("Dirt respects hours, cap and cleaning cooldown", () => {
  const g = fresh("Morning");
  dirtStep(g, 600);
  g.phase = "Open";
  dirtStep(g, 119);
  assert.equal(g.dirt.length, 0);
  for (let i = 0; i < 10; i++) dirtStep(g, 241);
  assert.equal(g.dirt.length, 3);
  g.dirtIn = 1;
  wipe(g, g.dirt[0], 65535);
  dirtStep(g, 119);
  assert.equal(g.dirt.length, 2);
});

import { cashTracker } from "../src/cashbook.ts";
import {
  fixture,
  goods,
  order,
  deliveryStep,
  transfer,
  totals,
  net,
  pay,
  ticket,
  closeDay,
  storeBox,
  level,
} from "../src/game.ts";
import { claim } from "../src/team.ts";
test("Cash history only records deltas, including after an in-day upgrade and reload", () => {
  const g = fresh("Morning");
  const watch = cashTracker(g);
  assert.ok(
    order(
      g,
      goods.map((a, i) => Number(!i)),
    ),
  );
  watch();
  watch();
  assert.deepEqual(g.log.movements, [[480, "wholesale", -54000]]);
  const old = structuredClone(g);
  delete old.log.movements;
  delete old.dirtIn;
  delete old.arrival;
  const copy = upgrade8(old);
  assert.equal(copy.cash, g.cash);
  assert.deepEqual(copy.fixtures, g.fixtures);
  assert.equal(level(copy), level(g));
  assert.deepEqual(copy.pending, g.pending);
  const observe = cashTracker(copy);
  observe();
  assert.equal(copy.log.movements, undefined);
  copy.phase = "Open";
  const q = ticket(copy, [0], 2, 0.3);
  q.scan[0] = true;
  copy.queue.push(q);
  assert.ok(pay(copy, q, false, true, 1));
  observe();
  observe();
  assert.deepEqual(copy.log.movements, [[480, "sales", q.total]]);
  assert.equal(net(copy.log), q.total - goods[0].cost);
  clockStep(copy, 390);
  closeDay(copy);
  observe();
  const end = upgrade8(copy);
  const again = cashTracker(end);
  closeDay(end);
  again();
  assert.deepEqual(end.log.movements, copy.log.movements);
  assert.equal(
    end.cash,
    end.log.opening + totals(end.log).received - totals(end.log).spent,
  );
});
test("Delivery arrival signals once, including across reloads", () => {
  let g = fresh("Courier");
  order(
    g,
    goods.map((a, i) => (i === 0 ? 2 : 0)),
  );
  const messages = [];
  const tick = (n) => deliveryStep(g, n, (m) => messages.push(m));
  tick(14.99);
  assert.equal(g.arrival, false);
  tick(0.02);
  assert.equal(g.arrival, true);
  g = upgrade8(g);
  for (let i = 0; i < 105; i++) tick(0.15);
  assert.equal(g.boxes.length, 2);
  assert.equal(messages.filter((m) => m === "At the door!").length, 1);
});
test("Repeated stocking and Take Back never create units, money or XP", () => {
  const g = fresh("Stock");
  const f = fixture(19, 0, 2);
  g.fixtures.push(f);
  storeBox(g, { sku: 0, n: 1, credits: 1 });
  for (let i = 0; i < 75; i++) {
    assert.ok(transfer(g, f, 1, 0));
    assert.ok(!transfer(g, f, 1, 0));
    assert.equal(g.boxes.length, 0);
    assert.ok(transfer(g, f, 1, 0, true));
    assert.ok(!transfer(g, f, 1, 0, true));
    assert.equal(g.boxes[0].n, 1);
    assert.equal(g.xp, 2);
  }
  assert.equal(g.cash, 200000);
});
test("Seven real-date claims are idempotent across reloads", () => {
  let g = fresh("Luna");
  for (const [i, r] of [50, 75, 100, 150, 200, 300, 500].entries()) {
    const start = g.cash,
      date = new Date(2026, 0, i + 1).toDateString();
    assert.ok(claim(g, date));
    g = upgrade8(g);
    assert.ok(!claim(g, date));
    assert.equal(g.cash, start + r * 100);
  }
  assert.ok(!claim(g, "Day eight"));
});

test("390 seconds of active time costs the same at different refresh rates", () => {
  for (const hz of [7, 30, 60, 90, 120]) {
    const g = fresh("Clock");
    g.phase = "Open";
    g.lamps = [true, true];
    for (let i = 0; i < 390 * hz; i++) clockStep(g, 1 / hz);
    assert.equal(g.phase, "Closing");
    assert.equal(g.minutes, 1260);
    closeDay(g);
    assert.equal(g.log.electricity, 2340);
  }
});
