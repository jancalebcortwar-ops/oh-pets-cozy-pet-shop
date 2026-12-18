import {
  node,
  pack,
  box,
  ball,
  shadow,
  plant,
  paw,
  label,
  bag,
  pot,
  wood,
  milk,
  mint,
  pine,
  oak,
  pink,
  gold,
  ink,
  N,
} from "./art";
import { goods, catalog, kind, type Fixture, type Game } from "./game";
export function shop() {
  const p = node(null);
  const floor = node(p, 0, 0, 0, "floor");
  for (let i = 0; i < 20; i++) {
    box(
      floor,
      0,
      -0.11,
      3.8 - i * 0.45,
      14,
      0.22,
      0.448,
      ["#edb77e", "#f5c892", "#efbc86"][i % 3],
    );
    box(
      floor,
      (i % 4) * 2.4 - 3.6,
      0.001,
      3.8 - i * 0.45,
      0.012,
      0.002,
      0.45,
      wood,
    );
  }
  box(p, -5.6, 3, 4.12, 2.8, 6, 0.2, "#fff0cd");
  box(p, 2.4, 3, 4.12, 9.2, 6, 0.2, "#fff0cd");
  box(p, -3.2, 4.5, 4.12, 2, 3, 0.2, "#fff0cd");
  for (let i = -16; i <= 16; i++)
    if (i < -10 || i > -6) box(p, i * 0.4, 0.67, 3.96, 0.39, 1.34, 0.13, mint);
  box(p, 2, 1.38, 3.91, 8, 0.12, 0.25, pine);
  for (const i of [-1, 1]) {
    box(p, i * 6.75, 3.2, 0, 0.2, 6.4, 10, mint);
    box(p, i * 5.23, 2.4, 3.91, 1.53, 2.13, 0.16, wood);
    box(p, i * 5.23, 2.4, 3.81, 1.34, 1.94, 0.08, "#ade7ea");
    box(p, i * 5.23, 2.4, 3.71, 0.08, 2, 0.1, milk);
    box(p, i * 5.23, 2.4, 3.71, 1.4, 0.08, 0.1, milk);
  }
  // Wainscoting, window valances and a repeating wallpaper pattern.
  for (const side of [-1, 1]) {
    box(p, side * 6.63, 0.64, 0, 0.12, 1.28, 10, pine);
    box(p, side * 6.55, 1.3, 0, 0.18, 0.12, 10, wood);
    for (let j = -2; j <= 2; j++)
      ball(
        p,
        side * 5.23 + j * 0.32,
        3.35,
        3.66,
        0.39,
        0.42,
        0.27,
        j % 2 ? milk : pink,
      );
  }
  for (let i = -9; i < 9; i++)
    for (let j = 0; j < 5; j++) {
      const x = i * 0.64 + 0.32 * (j % 2);
      if (x > -2.15 && x < 4.23)
        box(p, x, 1.8 + j * 0.61, 4, 0.1, 0.1, 0.04, "#f7ce98").rotation.z =
          0.785;
    }
  for (const x of [-4.6, 0, 4.6]) {
    pot(p, x, 4.6, 2, 0.034, 2, oak);
    pot(p, x, 3.65, 2, 0.23, 0.35, pine, 4);
    ball(p, x, 3.46, 2, 0.42, 0.3, 0.42, "#fff1ac");
  }
  for (const x of [-4.6, 0, 4.6]) {
    pot(p, x, 3.52, 2, 0.5, 0.08, gold);
    pot(p, x, 3.91, 2, 0.14, 0.16, oak);
  }
  box(p, -3.2, 0.01, 6, 5, 0.02, 5, "#e2c291");
  box(p, -3.2, 1.5, 7, 5, 3, 0.1, "#92cfa9");
  for (const x of [-4.25, -2.15]) box(p, x, 1.5, 3.87, 0.15, 3, 0.25, oak);
  box(p, -3.2, 2.8, 3.77, 2.3, 0.5, 0.35, pine);
  const signs = ["CLOSED", "OPEN"].map((s) =>
    label(p, -3.2, 2.8, 3.57, 1.66, 0.42, s, milk),
  );
  const doors = [-1, 1].map((i) => {
    const a = node(p, -3.2 + i * 0.5, 0, 3.99);
    box(a, 0, 1.26, 0, 0.99, 2.52, 0.05, "#91d7dd").visibility = 0.64;
    for (const k of [-1, 1]) box(a, k * 0.48, 1.25, 0, 0.07, 2.5, 0.09, milk);
    box(a, 0, 0.2, 0, 1, 0.4, 0.09, pine);
    box(a, -i * 0.34, 1.25, -0.1, 0.07, 0.58, 0.08, gold);
    return a;
  });
  pack(p);
  return {
    p,
    door(open: boolean, near: boolean, dt: number) {
      signs[0].setEnabled(!open);
      signs[1].setEnabled(open);
      doors.forEach(
        (n, i) =>
          (n.position.x +=
            (-3.2 + (2 * i - 1) * (near ? 1.49 : 0.5) - n.position.x) *
            Math.min(1, dt * 7)),
      );
    },
  };
}
export function counter(parent: N) {
  const desk = node(parent);
  shadow(desk, 0, 0, 5.5, 2.7);
  box(desk, 0, 0.51, 0, 3.2, 1, 1.12, pine);
  for (let i = -7; i <= 7; i++)
    box(desk, i * 0.21, 0.54, -0.57, 0.19, 0.98, 0.07, mint);
  box(desk, 0, 1.04, 0, 3.41, 0.14, 1.29, wood);
  box(desk, 0, 1.13, 0, 3.42, 0.08, 1.31, "#ffda9f");
  ball(desk, 0, 0.57, -0.65, 0.8, 0.8, 0.13, milk);
  paw(desk, 0, 0.57, -0.74, 0.57, pine);
  box(desk, 0.97, 1.27, 0, 0.86, 0.19, 0.56, ink);
  box(desk, 0.97, 1.62, 0, 0.94, 0.63, 0.18, ink).rotation.x = 0.15;
  box(desk, 0.97, 1.62, -0.11, 0.83, 0.51, 0.04, pine).rotation.x = 0.15;
  const register = label(desk, 0.97, 1.61, -0.152, 0.71, 0.26, "PAY", milk);
  register.rotation.x = 0.15;
  box(desk, 0, 1.2, 0, 0.73, 0.07, 0.66, ink);
  box(desk, 0, 1.24, 0, 0.61, 0.015, 0.52, "#405462");
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++)
      box(
        desk,
        0.75 + i * 0.15,
        1.39,
        -0.14 + j * 0.12,
        0.115,
        0.035,
        0.085,
        i === 2 ? gold : milk,
      );
  const laser = node(desk);
  box(laser, 0, 1.26, 0, 0.6, 0.025, 0.035, "#ff4545");
  box(desk, -0.91, 1.19, 0, 1.03, 0.05, 1.19, "#476365");
  for (let i = -3; i <= 3; i++)
    box(desk, -0.91, 1.22, i * 0.16, 1, 0.02, 0.02, "#76928b");
  return { desk, laser };
}

export const X = 1.59,
  Z = 1.46;
export function shelf(p: N, f: Fixture, g: Game, selected = -1) {
  const a = catalog[f.type];
  box(p, 0, 1.31, 0.34, 2.4, 2.62, 0.13, oak);
  for (const j of [-1, 1]) box(p, j * 1.16, 1.31, 0, 0.14, 2.62, 0.91, wood);
  for (let j = 0; j < 3; j++) {
    const n = node(p, 0, 0.18 + j * 0.78, 0, "row" + j),
      b = f.bins[j];
    box(
      n,
      0,
      0.38,
      0.21,
      2.2,
      0.77,
      0.07,
      selected === j ? "#80dcb9" : "#bd7449",
    );
    box(n, 0, 0, 0, 2.39, 0.16, 0.96, wood);
    box(n, 0, 0, -0.49, 2.3, 0.1, 0.04, milk);
    box(n, 0, 0, -0.526, 1.05, 0.22, 0.03, selected === j ? gold : milk);
    label(
      n,
      0,
      0,
      -0.55,
      0.95,
      0.2,
      (b.n ? "₱" + g.prices[b.sku] / 100 + "  " : "") + b.n + "/" + a.cap,
    );
    for (let k = 0; k < b.n; k++)
      bag(n, ((k - (a.cap - 1) / 2) * 2.08) / a.cap, 0.08, -0.18, b.sku);
  }
  const color = [mint, gold, "#90bcec", pink][f.type % 4];
  box(p, 0, 2.65, 0, 2.48, 0.34, 0.96, color);
  for (const i of [-1, 1]) ball(p, i * 1.2, 2.65, 0, 0.34, 0.34, 0.96, color);
  label(p, 0, 2.65, -0.5, 1.98, 0.33, a.name);
  for (const k of [-1, 1]) {
    box(p, k * 1.14, 1.28, -0.47, 0.06, 2.45, 0.04, oak);
    for (let j = 0; j < 3; j++)
      ball(p, k * 1.14, 0.29 + 0.78 * j, -0.51, 0.065, 0.065, 0.04, gold);
  }
  shadow(p, 0, 0, 3.6, 2);
}
export function furniture(p: N, f: Fixture, g: Game, id: string) {
  const n = node(p, f.x * X, 0, f.z * Z, id);
  n.rotation.y = (f.r * Math.PI) / 2;
  if (f.bins.length) {
    shelf(n, f, g);
    n.scaling.set(0.57, 0.76, 0.74);
  } else if (kind(f) === "Till") {
    const { desk } = counter(n);
    desk.scaling.set(0.406 + (f.type - 12) * 0.022, 0.83, 0.82);
    desk.rotation.y = Math.PI;
  } else if (kind(f) === "Pack") {
    box(n, 0, 0.45, 0, 1.45, 0.9, 0.95, mint);
    box(n, 0, 0.96, 0, 1.55, 0.13, 1, wood);
    label(n, 0, 0.55, -0.51, 1.3, 0.32, "Packing", pine);
    const a = node(n, 0, 1.04, 0);
    a.scaling.setAll(0.68);
    crate(a, 0, 0);
  } else if (f.type === 16) plant(n, 0, 0);
  else if (f.type === 17) {
    pot(n, 0, 0.016, 0, 1.48, 0.03, pink);
    pot(n, 0, 0.04, 0, 1.3, 0.02, milk);
  } else {
    box(n, 0, 0.48, 0, 1.4, 0.96, 1, mint);
    pot(n, 0, 1, 0, 1.2, 0.22, milk);
    label(n, 0, 0.6, -0.51, 1.24, 0.33, "Salon");
  }
  return pack(n);
}
export function crate(p: N, i: number, count: number, open = false) {
  const a = goods[i];
  box(p, 0, 0.04, 0, 1.34, 0.08, 1, oak);
  for (const j of [-1, 1]) {
    box(p, j * 0.65, 0.31, 0, 0.06, 0.62, 1, wood);
    box(p, 0, 0.31, j * 0.48, 1.34, 0.62, 0.06, "#db955b");
  }
  box(p, 0, 0.31, -0.52, 1.16, 0.42, 0.03, milk);
  label(p, 0, 0.39, -0.54, 1.06, 0.2, a.name);
  label(p, 0, 0.2, -0.54, 0.91, 0.17, a.cat + " ×" + count, pine);
  const lid = node(p, 0, 0.64, 0.5);
  box(lid, 0, 0, -0.5, 1.36, 0.07, 1.04, "#efb878");
  box(lid, 0, 0.045, -0.5, 0.32, 0.02, 1.05, a.color);
  if (open)
    for (let k = 0; k < count; k++)
      bag(p, ((k % 3) - 1) * 0.41, 0.24, 0.21 - Math.floor(k / 3) * 0.4, i);
  shadow(p, 0, 0, 2, 1.6);
  return lid;
}
export function storeView(p: N) {
  const floor = node(p),
    stock = node(null);
  let lid: N | undefined,
    elapsed = 0;
  const live = new Map<number, { stamp: string; n: N }>();
  let deliveries = node(floor),
    manifest = "";
  return {
    stock,
    rebuild(g: Game, skip = -1) {
      // Keep unaffected fixtures and their merged product geometry alive.
      for (const [i, old] of live)
        if (!g.fixtures[i] || i === skip) {
          old.n.dispose();
          live.delete(i);
        }
      g.fixtures.forEach((f, i) => {
        if (i === skip) return;
        const stamp = JSON.stringify([f, f.bins.map((b) => g.prices[b.sku])]);
        const old = live.get(i);
        if (old?.stamp === stamp) return;
        old?.n.dispose();
        live.set(i, { stamp, n: furniture(floor, f, g, "f" + i) });
      });
      const ground = g.boxes
        .map((b, i) => ({ b, i }))
        .filter((v) => !v.b.basement);
      const next = JSON.stringify(ground);
      if (next === manifest) return;
      manifest = next;
      deliveries.dispose();
      deliveries = node(floor);
      ground.forEach(({ b, i }, slot) => {
        const n = node(deliveries, -5.98, 0.02, 2.28 - slot * 1.12, "b" + i);
        n.scaling.setAll(0.69);
        crate(n, b.sku, b.n);
        pack(n);
      });
    },
    focus(
      g: Game,
      index: number,
      row: number,
      boxIndex: number,
      opening: boolean,
    ) {
      stock.getChildren().forEach((n) => n.dispose());
      box(stock, 0, 1, 1, 12, 8, 0.1, "#a7d6be");
      for (let i = -6; i < 7; i++)
        box(stock, i * 0.8, 0.6, 0.88, 0.78, 1.22, 0.12, pine);
      box(stock, 0, 1.21, 0.76, 12, 0.13, 0.11, wood);
      box(stock, 0, -0.04, 0, 12, 0.08, 10, "#edc092");
      const rack = node(stock, 0.52, 0, 0);
      shelf(rack, g.fixtures[index], g, row);
      const b = g.boxes[boxIndex];
      lid = undefined;
      if (b) {
        const a = node(stock, -1.46, 0.32, -0.94);
        a.scaling.setAll(0.8);
        lid = crate(a, b.sku, b.n, true);
        if (opening) elapsed = 0;
      }
      pack(stock);
    },
    tick(dt: number) {
      elapsed += dt;
      if (lid) lid.rotation.x = Math.min(2, elapsed * 6);
      deliveries.getChildren().forEach((n) => {
        if (n.name.startsWith("b") && n instanceof N)
          n.position.y = Math.max(0.02, n.position.y - dt * 3);
      });
    },
    deliver() {
      deliveries.getChildren().forEach((n) => {
        if (n.name.startsWith("b") && n instanceof N) n.position.y = 1;
      });
    },
  };
}
