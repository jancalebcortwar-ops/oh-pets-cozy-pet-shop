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
import { goods, type Game } from "./game";
export function shop() {
  const p = node(null);
  const floor = node(p, 0, 0, 0, "floor");
  for (let i = 0; i < 20; i++) {
    box(
      floor,
      0,
      -0.11,
      3.8 - i * 0.45,
      13,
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
  box(p, 0, 3, 4.12, 13, 6, 0.2, "#fff0cd");
  for (let i = -16; i <= 16; i++)
    box(p, i * 0.4, 0.67, 3.96, 0.39, 1.34, 0.13, mint);
  box(p, 0, 1.38, 3.91, 13, 0.12, 0.25, pine);
  for (const i of [-1, 1]) {
    box(p, i * 6.1, 2, 2, 0.2, 4, 4, mint);
    box(p, i * 5.23, 2.4, 3.91, 1.53, 2.13, 0.16, wood);
    box(p, i * 5.23, 2.4, 3.81, 1.34, 1.94, 0.08, "#ade7ea");
    box(p, i * 5.23, 2.4, 3.71, 0.08, 2, 0.1, milk);
    box(p, i * 5.23, 2.4, 3.71, 1.4, 0.08, 0.1, milk);
    plant(p, i * 5.13, 3);
  }
  for (const x of [-3.9, 0, 3.9]) {
    pot(p, x, 4.56, 2.6, 0.035, 2, oak);
    pot(p, x, 3.61, 2.6, 0.21, 0.39, pine, 4);
    ball(p, x, 3.41, 2.6, 0.43, 0.3, 0.43, "#fffac9");
  }
  const shelves = goods.map((g, i) => {
    const n = node(p, (i - 1) * 2.6, 0, 3.23, "s" + i);
    box(n, 0, 1.31, 0.34, 2.4, 2.62, 0.13, oak);
    for (const j of [-1, 1]) box(n, j * 1.16, 1.31, 0, 0.14, 2.62, 0.91, wood);
    for (let j = 0; j <= 3; j++) {
      box(n, 0, 0.18 + j * 0.78, 0, 2.39, 0.16, 0.96, wood);
      box(n, 0, 0.18 + j * 0.78, -0.49, 2.3, 0.1, 0.04, milk);
    }
    box(n, 0, 2.72, 0, 2.51, 0.44, 1, g.color);
    label(n, 0, 2.73, -0.51, 2.08, 0.39, g.name, ink);
    shadow(n, 0, -0.25, 3.7, 1.8);
    // Price strips
    for (let j = 0; j < 3; j++) {
      box(n, 0, 0.18 + j * 0.78, -0.526, 0.63, 0.21, 0.03, milk);
      label(n, 0, 0.18 + j * 0.78, -0.55, 0.53, 0.21, "₱" + g.price);
    }
    const units = Array.from({ length: 6 }, (_, k) => {
      const a = node(n, 0, 0.26 + Math.floor(k / 2) * 0.78, 0);
      bag(a, ((k % 2) - 0.5) * 0.89, 0, -0.21, i);
      a.scaling.x = 1.32;
      return a;
    });
    return units;
  });
  const lids: N[] = [];
  const crates = goods.map((g, i) => {
    const n = node(p, -4.08, 0, 1.67 - i * 1.24, "b" + i);
    shadow(n, 0, 0, 2.1, 1.64);
    box(n, 0, 0.45, 0, 1.32, 0.9, 1.02, "#c58650");
    const lid = node(n, 0, 0.91, 0.51);
    lids.push(lid);
    box(lid, 0, 0, -0.51, 1.33, 0.04, 1.03, "#efb878");
    box(lid, 0, 0.03, -0.51, 0.31, 0.021, 1.04, g.color);
    box(n, 0, 0.48, -0.523, 1, 0.58, 0.027, milk);
    paw(n, 0, 0.46, -0.55, 0.56, g.color);
    box(n, 0.67, 0.5, 0, 0.02, 0.38, 0.63, g.color);
    return n;
  });
  const desk = node(p, 3.24, 0, -0.89, "desk");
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
  const laser = node(desk);
  box(laser, 0, 1.26, 0, 0.6, 0.025, 0.035, "#ff4545");
  const products = goods.map((_, i) => {
    const n = node(desk, -0.92, 1.18, 0, "scan");
    bag(n, 0, 0, 0, i);
    n.scaling.setAll(1.24);
    return n;
  });
  const rug = pot(p, 0, 0.013, -0.25, 3.55, 0.018, "#df8362");
  rug.scaling.z = 0.63;
  pot(p, 0, 0.025, -0.25, 3.36, 0.014, "#ffd098").scaling.z = 0.62;
  pot(p, 0, 0.034, -0.25, 3.19, 0.013, "#ed9977").scaling.z = 0.61;
  plant(p, -5.34, -1.65);
  // Entry mat at front left of the queue
  box(p, -2.45, 0.016, -2.76, 1.9, 0.03, 1.19, pine);
  for (let j = -2; j <= 2; j++)
    box(p, -2.45, 0.035, -2.76 + j * 0.19, 1.8, 0.01, 0.05, mint);
  pack(p);
  function sync(g: Game, reserved = [0, 0, 0]) {
    shelves.forEach((a, i) =>
      a.forEach((n, k) => n.setEnabled(k < g.stock[i] - reserved[i])),
    );
    crates.forEach((n, i) => n.setEnabled(!g.boxes[i]));
    products.forEach((n) => n.setEnabled(false));
  }
  return { p, sync, products, laser, lids };
}
