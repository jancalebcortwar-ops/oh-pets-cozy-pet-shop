import {
  node,
  person,
  box,
  bag,
  pot,
  label,
  pack,
  wood,
  oak,
  milk,
  mint,
  pine,
  gold,
  type N,
} from "./art";
import { crate } from "./shop";
import { goods, type Game } from "./game";
export function depot(shop: N) {
  const p = node(null);
  box(p, 0, -0.15, 0, 15, 0.3, 11, "#eabf87");
  for (let i = -7; i <= 7; i++)
    box(p, i, 0, 0, 0.986, 0.018, 10, i % 2 ? "#ecc399" : "#f6d1a0");
  box(p, 0, 3, 4, 15, 6, 0.2, "#a8d6bf");
  for (const i of [-1, 1]) {
    box(p, i * 6.5, 3, 0, 0.2, 6, 11, "#84bcae");
    pot(p, i * 3, 4, 2, 0.07, 1.45, oak);
    pot(p, i * 3, 3.36, 2, 0.3, 0.36, gold, 3);
  }
  box(p, 0, 3.07, 3.77, 3.82, 0.58, 0.18, pine);
  label(p, 0, 3.07, 3.66, 3.48, 0.48, "B1 · Stockroom", milk);
  box(p, -4.85, 0.035, 0.15, 2, 0.05, 2.04, pine);
  for (const side of [-1, 1])
    box(p, -4.85 + side * 0.89, 0.072, 0.15, 0.05, 0.02, 1.86, gold);
  const text = label(p, -4.85, 0.083, 0.15, 1.48, 0.43, "Receiving", milk);
  text.rotation.x = Math.PI / 2;
  for (const n of [p, shop]) {
    const lower = n === p;
    const a = node(n, lower ? -4.92 : -5.52, 0, 3.63);
    a.scaling.setAll(lower ? 1 : 0.76);
    box(a, 0, 1.44, 0, 1.94, 2.88, 0.19, oak);
    for (const side of [-1, 1])
      box(a, side * 0.44, 1.32, -0.13, 0.852, 2.48, 0.09, mint);
    box(a, 0, 2.65, -0.24, 1.9, 0.48, 0.15, pine);
    label(
      a,
      0,
      2.65,
      -0.34,
      1.62,
      0.39,
      lower ? "G · Lift" : "B1 · Lift",
      milk,
    );
    box(a, 0, 0.025, -0.81, 1.9, 0.05, 1.44, "#cd9453");
    pack(a);
  }
  pack(p);
  const worker = person(shop, 13),
    carry = node(worker.root, 0, 0.59, -0.52);
  worker.root.scaling.setAll(0.87);
  worker.root.setEnabled(false);
  let rack = node(p),
    stamp = "",
    sku = -1;
  function rebuild(g: Game) {
    const units = g.boxes.map((b, i) => ({ b, i })).filter((v) => v.b.basement);
    const key = JSON.stringify([units.slice(0, 18), g.racks]);
    if (key === stamp) return;
    stamp = key;
    rack.dispose();
    rack = node(p);
    for (let i = 0; i < g.racks; i++) {
      const r = node(rack, -2.68 + 3.27 * i, 0, 1.9);
      for (const x of [-1.51, 1.51]) box(r, x, 1.37, 0, 0.14, 2.74, 1.18, oak);
      for (let k = 0; k < 4; k++)
        box(r, 0, 0.16 + k * 0.82, 0, 3.08, 0.12, 1.18, wood);
      box(r, 0, 2.66, -0.57, 2.96, 0.36, 0.08, pine);
      label(r, 0, 2.66, -0.63, 2.55, 0.3, "Reserve " + (i + 1), milk);
    }
    units.slice(0, 18).forEach(({ b, i }, j) => {
      const placed = j < g.racks * 6;
      const idx = j - g.racks * 6;
      const a = node(
        rack,
        placed
          ? -3.4 + Math.floor(j / 6) * 3.27 + (j % 2) * 1.48
          : -3.8 + idx * 1.48,
        placed ? 0.23 + Math.floor((j % 6) / 2) * 0.82 : 0.04,
        placed ? 1.9 : -1.85,
        "b" + i,
      );
      crate(a, b.sku, b.n);
      const sample = node(a, 0.42, 0.15, -0.58);
      bag(sample, 0, 0, 0, b.sku);
      sample.scaling.setAll(0.27);
    });
    pack(rack);
  }
  function tick(g: Game, t: number) {
    const d = g.pending[0];
    const active = d && !d.remaining && d.lower !== null;
    worker.root.setEnabled(!!active);
    if (!active) return false;
    const midpoint = d.lower ? 4 : 2.5,
      travel = Math.min(d.travel, midpoint * 2 - d.travel);
    const lower = !!d.lower && travel >= 2.5;
    worker.root.parent = lower ? p : shop;
    const next = d.skus[d.done];
    carry.setEnabled(d.travel < midpoint);
    if (next !== undefined && next !== sku) {
      sku = next;
      carry.getChildren().forEach((n) => n.dispose());
      crate(carry, sku, goods[sku].size);
      pack(carry);
      carry.scaling.setAll(0.65);
    }

    worker.walk(t, true);
    const pos = worker.root.position;
    if (lower) pos.set(-4.92, 0, 3 - (travel - 2.5) * 1.6);
    else
      pos.set(
        -3.18 -
          Math.max(0, travel - 1.3) *
            (g.fixtures.some((f) => f.x === -3 && f.z === 2) ? 0.29 : 1.52),
        0,
        5.55 - Math.min(1.3, travel) * 2,
      );
    worker.root.rotation.y =
      (lower || travel < 1.3 ? 0 : Math.PI / 2) +
      (d.travel >= midpoint ? Math.PI : 0);
    return !lower && travel < 1.6;
  }
  return { p, rebuild, tick };
}
