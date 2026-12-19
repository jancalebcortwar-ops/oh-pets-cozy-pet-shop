import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  legacyShop,
  upgrade7,
  threshold,
  fixture,
  place,
  valid,
  net,
  totals,
  transfer,
  sell,
  order,
  goods,
  deliveryStep,
  clockStep,
  reserve,
  scan,
  pay,
  closeDay,
  tomorrow,
  expand,
  path,
  entry,
  collections,
  licensed,
  fits,
  canBuy,
  laneQueue,
} from "../src/game.ts";
import { license, hire, claim } from "../src/team.ts";
import { track, wipe, bank, collectReward, care, happy } from "../src/daily.ts";
const roundtrip = (g) => JSON.parse(JSON.stringify(g));
test("₱2,000 starter can turn a profit without rewards or selling the free till", () => {
  let g = fresh("Mochi");
  assert.equal(g.cash, 200000);
  assert.deepEqual(g.licenses, [0]);
  assert.equal(g.staff.length + g.boxes.length, 0);
  sell(g, 0);
  assert.equal(g.fixtures[0].type, 12);
  assert.equal(hire(g, 0), false);
  const f = fixture(19, 0, 2);
  assert.ok(place(g, f));
  assert.ok(
    order(
      g,
      goods.map((_, i) => +(i === 0)),
    ),
  );
  assert.equal(g.cash, 131000);
  for (let i = 0; i < 210; i++) deliveryStep(g, 0.1, () => {});
  for (let i = 0; i < 6; i++) assert.ok(transfer(g, f, i % 2, 0));
  assert.equal(g.cash, 131000);
  g.phase = "Open";
  const items = f.bins.flatMap((b) => Array(b.n).fill(b.sku));
  f.bins.forEach((b) => (b.n = 0));
  reserve(g, items, 0);
  assert.ok(clockStep(g, 600));
  assert.equal(g.minutes, 1260);
  closeDay(g);
  assert.equal(g.phase, "Closing");
  g = roundtrip(g);
  const q = g.queue[0];
  q.items.forEach((_, i) => scan(q, i, i * 2));
  assert.ok(pay(g, q, false, true, 1));
  assert.equal(pay(g, q), undefined);
  closeDay(g);
  const cash = g.cash;
  assert.ok(cash > 200000);
  assert.equal(g.log.cost, 54000);
  assert.equal(g.log.sales, 105600);
  assert.equal(g.log.electricity, 2340);
  assert.equal(net(g.log), 46760);
  const a = totals(g.log);
  assert.equal(cash, g.log.opening + a.received - a.spent);
  g = roundtrip(g);
  closeDay(g);
  assert.equal(g.cash, cash);
  tomorrow(g);
  tomorrow(g);
  assert.equal(g.day, 2);
  assert.equal(g.log.opening, cash);
});
test("power and prepaid wages settle once with a loss", () => {
  const g = fresh("Cozy");
  g.xp = threshold(5);
  assert.ok(hire(g, 0));
  const cash = g.cash;
  g.phase = "Open";
  g.lamps = [false, true];
  clockStep(g, 10);
  g.phase = "Closing";
  closeDay(g);
  closeDay(g);
  assert.equal(g.cash, cash - 2520);
  assert.ok(net(g.log) < 0);
  assert.equal(g.log.opening - totals(g.log).spent, g.cash);
});
test("licensed displays are separate purchases and reject other collections", () => {
  for (const [id, a] of collections.entries()) {
    const g = fresh("Beans");
    g.cash = 5000000;
    if (id) {
      g.xp = threshold(a.level) - 1;
      assert.equal(license(g, id), false);
      g.xp++;
      assert.equal(licensed(g, a.ids[0]), false);
      assert.ok(license(g, id));
      assert.equal(license(g, id), false);
    }
    assert.equal(g.fixtures.length, 1);
    const shelf = fixture(a.shelf, 0, 2);
    assert.ok(place(g, shelf));
    assert.ok(a.ids.every((i) => licensed(g, i) && fits(shelf, i)));
    assert.equal(fits(shelf, id === 0 ? 1 : 0), false);
  }
});
test("parallel lanes, non-overlapping queues, preserved layout and gated expansion", () => {
  const g = fresh("Nori");
  g.cash = 10000000;
  assert.equal(canBuy(g, 20), false);
  assert.equal(expand(g, 0), false);
  g.xp = threshold(5);
  assert.ok(place(g, fixture(20, -1, -2, 2)));
  assert.equal(valid([...g.fixtures, fixture(12, 2, 2)]), false);
  const layout = roundtrip(g.fixtures);
  assert.equal(path(g.fixtures, entry, { x: 4, z: 0 }), null);
  assert.ok(expand(g, 0));
  assert.equal(expand(g, 0), false);
  assert.equal(g.log.expansion, 250000);
  assert.deepEqual(g.fixtures, layout);
  assert.ok(path(g.fixtures, entry, { x: 4, z: 0 }, g.wing));
  assert.ok(place(g, fixture(19, 5, 2)));
  g.phase = "Open";
  reserve(g, [0], 0);
  reserve(g, [3], 1);
  for (const i of [0, 1]) {
    const q = laneQueue(g, i)[0];
    scan(q, 0, 1);
    assert.ok(pay(g, q, false, true));
    assert.equal(pay(g, q, false, true), undefined);
  }
  assert.equal(g.log.sales, 38500);
});
test("partial patches, pet supplies and saved mission rewards are conserved", () => {
  let g = fresh("Mint");
  g.visits = 1;
  track(g);
  wipe(g, g.dirt[0], 3);
  g = roundtrip(g);
  assert.equal(g.dirt[0].bits, 65532);
  assert.ok(wipe(g, g.dirt[0], 65535));
  bank(g, true);
  g.dog = {
    name: "Maple",
    food: 50,
    water: 80,
    joy: 70,
    energy: 80,
    bond: 0,
    collar: false,
  };
  assert.equal(care(g, "feed"), false);
  g.boxes = [{ sku: 0, n: 1 }];
  assert.ok(care(g, "feed"));
  assert.equal(g.boxes.length, 0);
  assert.ok(happy(g));
  assert.equal(g.cash, 200000);
  assert.equal(g.log.care, 9000);
  assert.equal(totals(g.log).spent, 0);
  g.phase = "Closing";
  closeDay(g);
  tomorrow(g);
  assert.ok(collectReward(g, "1-3"));
  assert.equal(collectReward(roundtrip(g), "1-3"), false);
  assert.equal(collectReward(g, "gift7"), false);
  g.day = 8;
  assert.ok(collectReward(g, "gift7"));
  assert.equal(collectReward(roundtrip(g), "gift7"), false);
});
test("v6 cash, reservations, existing mixed shelves and split licenses survive", () => {
  const g = legacyShop("Old");
  delete g.revision;
  g.cash = 432198;
  g.licenses.push(9);
  g.fixtures.push(fixture(10, 0, 2), fixture(12, 2, -1, 2));
  g.fixtures[0].bins[0] = { sku: 23, n: 3 };
  g.phase = "Closing";
  reserve(g, [0], 1);
  delete g.queue[0].lane;
  const next = upgrade7(roundtrip(g));
  assert.equal(next.cash, g.cash);
  assert.equal(next.queue[0].lane, 0);
  assert.ok(fits(next.fixtures[0], 23));
  assert.ok([22, 23, 25].every((i) => licensed(next, i)));
  assert.deepEqual(next.fixtures[0].bins, g.fixtures[0].bins);
  assert.deepEqual(upgrade7(roundtrip(next)), next);
});
import { stations, rotateStation, borrow } from "../src/game.ts";
test("one counter per assigned cashier and free handoff to Express", () => {
  const g = fresh("Shift");
  g.xp = threshold(5);
  g.cash = 300000;
  assert.ok(place(g, fixture(20, -1, -2, 2)));
  assert.ok(hire(g, 0));
  const first = g.staff[0];
  rotateStation(g, first);
  assert.equal(stations(g)[1], first);
  assert.ok(hire(g, 1));
  const other = g.staff[1];
  assert.deepEqual(stations(g), [other, first]);
  rotateStation(g, first);
  assert.deepEqual(stations(g), [first, other]);
  assert.deepEqual(stations(roundtrip(g)), [first, other]);
});
test("recovery float and its repayment stay outside operating profit", () => {
  const g = fresh("Float");
  g.cash = g.log.opening = 100;
  assert.ok(borrow(g));
  assert.equal(borrow(g), false);
  assert.equal(net(g.log), 0);
  assert.equal(g.cash, 69000);
  g.phase = "Closing";
  g.cash += 20000;
  g.log.services = 20000;
  g.departures = [{ who: 0, x: 1, z: 1, bought: false }];
  closeDay(g);
  assert.equal(g.phase, "Closing");
  g.departures = [];
  closeDay(g);
  assert.equal(g.log.repaid, 17500);
  assert.equal(g.cash, 69000);
  assert.equal(net(g.log), 17500);
  assert.equal(
    totals(g.log).received + g.log.opening - totals(g.log).spent,
    g.cash,
  );
});
