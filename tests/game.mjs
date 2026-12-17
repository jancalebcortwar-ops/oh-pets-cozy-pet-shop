import test from "node:test";
import assert from "node:assert/strict";
import { fresh, unpack, stock, pay, totals, tomorrow } from "../src/game.ts";

test("delivery charges once and must go on the matching shelf", () => {
  const g = fresh("Mochi");
  assert.equal(g.cash, 15000);
  assert.ok(unpack(g, 0));
  assert.equal(g.cash, 14460);
  assert.equal(unpack(g, 1), false);
  assert.equal(stock(g, 2), false);
  assert.ok(stock(g, 0));
  assert.equal(stock(g, 0), false);
  assert.equal(unpack(g, 0), false);
  assert.deepEqual(g.stock, [6, 0, 0]);
});
test("only open stores with available stock can sell", () => {
  const g = fresh("Pippin");
  unpack(g, 2);
  stock(g, 2);
  assert.equal(pay(g, 2), false);
  g.phase = "Open";
  for (let i = 0; i < 6; i++) assert.ok(pay(g, 2));
  assert.equal(pay(g, 2), false);
  assert.deepEqual(totals(g), { sales: 600, profit: 270, count: 6 });
  assert.equal(g.xp, 120);
  assert.equal(g.cash, 15270);
});
test("unsold stock and paid deliveries persist, report resets", () => {
  const g = fresh("Paws");
  unpack(g, 1);
  stock(g, 1);
  unpack(g, 2);
  g.phase = "Open";
  pay(g, 1);
  g.phase = "Report";
  assert.equal(totals(g).profit, 60);
  const restored = JSON.parse(JSON.stringify(g));
  tomorrow(restored);
  assert.equal(restored.day, 2);
  assert.equal(restored.phase, "Morning");
  assert.equal(restored.cash, g.cash);
  assert.equal(restored.stock[1], 5);
  assert.equal(totals(restored).sales, 0);
  assert.ok(stock(restored, 2));
  assert.equal(unpack(restored, 1), false);
});
