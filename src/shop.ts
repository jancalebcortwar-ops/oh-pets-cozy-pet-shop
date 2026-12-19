import { batch, safeMode } from "./loading";
import { ornament } from "./ornament";
import { rowCapacity } from "./game";
import "@babylonjs/core/Meshes/instancedMesh";
import "@babylonjs/core/Meshes/thinInstanceMesh";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import {
  packLoading,
  sticker,
  trim,
  parquet,
  blossoms,
  print,
  mascot,
  pallet,
} from "./art";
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
export async function shop() {
  const p = node(null);
  const right = node(p);
  const floor = node(p, 0, 0, 0, "floor");
  box(floor, 0, -0.11, 0, 14, 0.22, 10, wood);
  await batch("Floor texture");
  parquet(floor);
  await batch("Delivery pallets");
  for (const x of [-5.98]) for (const z of [2.28, 1.16]) pallet(p, x, z);
  if (!safeMode)
    for (const side of [-1, 1]) {
      await batch("Window boxes and curtains");
      const x = side * 5.23;
      trim(p, x, 1.39, 3.63, 1.87, 0.14, 0.45, oak);
      blossoms(p, x, 1.56, 3.52);
      for (const sign of [-1, 1])
        for (let j = 0; j < 3; j++)
          ball(
            p,
            x + sign * (0.735 - j * 0.08),
            2.5,
            3.58 - j * 0.025,
            0.16,
            1.94,
            0.17,
            j % 2 ? milk : "#ffaca7",
          ).rotation.z = sign * 0.07;
    }
  if (!safeMode)
    for (const [i, x] of [0.04, 1.52, 3].entries()) {
      await batch("Wall art " + (i + 1));
      if (i === 1) {
        for (const [r, c, z] of [
          [1.12, oak, 3.82],
          [0.98, milk, 3.72],
        ] as const)
          pot(p, x, 2.9, z, r, 0.13, c).rotation.x = Math.PI / 2;
        for (let n = 0; n < 12; n++)
          ball(
            p,
            x + 0.41 * Math.sin(n * 0.524),
            2.9 + 0.41 * Math.cos(n * 0.524),
            3.634,
            0.048,
            0.048,
            0.033,
            pine,
          );
        for (const sign of [-1, 1])
          box(
            p,
            x + sign * 0.106,
            3.005,
            3.62,
            0.043,
            0.33,
            0.04,
            ink,
          ).rotation.z = -sign * 0.8;
        ball(p, x, 2.9, 3.58, 0.093, 0.093, 0.09, gold);
      } else {
        trim(p, x, 2.51, 3.82, 1.16, 1.43, 0.134, oak);
        trim(p, x, 2.51, 3.74, 1.06, 1.32, 0.041, i ? mint : "#ffbc98");
        print(p, x, 2.65, 3.7, 1.12, 1.12, "poster" + i, (c) => mascot(c, !!i));
        label(
          p,
          x,
          2.095,
          3.69,
          0.91,
          0.214,
          i ? "PURR CLUB" : "GOOD DOG",
          milk,
        );
      }
    }
  await batch("Ceiling and trim");
  for (let j = 0; j < 2; j++)
    box(p, 0, 3.94 + j * 0.17, 3.72, 14, 0.15, 0.44, j ? oak : wood);
  for (let k = -3; k <= 3; k++) box(p, k * 2, 4.79, 1, 0.17, 0.22, 6, oak);
  trim(p, 1.55, 1.68, 3.68, 3.94, 0.115, 0.39, wood);
  for (const x of [0.02, 3.06]) {
    pot(p, x, 1.86, 3.58, 0.34, 0.25, pink, 0.73);
    for (let j = -2; j <= 2; j++)
      ball(p, x + j * 0.076, 2, 3.6, 0.108, 0.25, 0.121, pine).rotation.z =
        -j * 0.54;
  }
  await batch("Walls and windows");
  box(p, -5.6, 3, 4.12, 2.8, 6, 0.2, "#fff0cd");
  box(p, 2.4, 3, 4.12, 9.2, 6, 0.2, "#fff0cd");
  box(p, -3.2, 4.5, 4.12, 2, 3, 0.2, "#fff0cd");
  for (let i = -16; i <= 16; i++)
    if (i < -10 || i > -6) box(p, i * 0.4, 0.67, 3.96, 0.39, 1.34, 0.13, mint);
  box(p, 2, 1.38, 3.91, 8, 0.12, 0.25, pine);
  for (const i of [-1, 1]) {
    box(i > 0 ? right : p, i * 6.75, 3.2, 0, 0.2, 6.4, 10, mint);
    box(p, i * 5.23, 2.4, 3.91, 1.53, 2.13, 0.16, wood);
    box(p, i * 5.23, 2.4, 3.81, 1.34, 1.94, 0.08, "#91d7dd");
    box(p, i * 5.23, 2.4, 3.71, 0.08, 2, 0.1, milk);
    box(p, i * 5.23, 2.4, 3.71, 1.4, 0.08, 0.1, milk);
  }
  await batch("Wall panels");
  // Wainscoting, window valances and a repeating wallpaper pattern.
  for (const side of [-1, 1]) {
    box(side > 0 ? right : p, side * 6.63, 0.64, 0, 0.12, 1.28, 10, pine);
    box(side > 0 ? right : p, side * 6.55, 1.3, 0, 0.18, 0.12, 10, wood);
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
  if (!safeMode)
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
  await batch("Doors and signs");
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
  await packLoading(p, "Batching room materials");
  let wing = -1,
    extension = node(p);
  function* expandRoom(width: number) {
    if (width === wing) return;
    wing = width;
    right.position.x = width * X;
    extension.dispose();
    extension = node(p);
    const floor = node(extension, 0, 0, 0, "floor");
    if (width) {
      parquet(floor, 0.006, width * X);
      box(floor, 7 + (width * X) / 2, -0.11, 0, width * X, 0.22, 10, wood);
    }
    for (let i = 0; i < width; i++) {
      yield i;
      const x = 6.85 + (i + 0.5) * X;

      box(extension, x, 3, 4.12, X, 6, 0.2, "#fff0cd");
      box(extension, x, 0.65, 3.95, X, 1.3, 0.14, mint);
      box(extension, x, 1.37, 3.94, X, 0.1, 0.21, pine);
      box(extension, x, 6.1, 2.9, X, 0.13, 2.5, oak);
      if (i % 2 === 0) {
        box(extension, x, 2.5, 3.94, 1.38, 1.9, 0.12, "#95d7d7");
        for (const dx of [-0.7, 0, 0.7])
          box(extension, x + dx, 2.5, 3.82, 0.08, 2, 0.09, milk);
        trim(extension, x, 1.49, 3.7, 1.59, 0.13, 0.4, oak);
        if (!safeMode) blossoms(extension, x, 1.63, 3.63);
        box(extension, x, 4.9, 2, 0.068, 2.7, 0.068, pine);
        box(extension, x, 5.14, 0, 0.22, 0.23, 8, wood);
        pot(extension, x, 3.5, 2, 0.6, 0.16, gold);
        pot(extension, x, 3.38, 2, 0.4, 0.1, milk);
      }
    }
  }
  return {
    p,
    async restore(width: number) {
      for (const i of expandRoom(width))
        await batch("Expansion " + (i + 1) + "/" + width);
      if (width) await packLoading(extension, "Batching expanded room");
    },
    resize(width: number) {
      if (width === wing) return;
      for (const _ of expandRoom(width)) {
        /* live shop expansion */
      }
      pack(extension);
    },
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
  trim(desk, 0, 1.04, 0, 3.41, 0.14, 1.29, wood);
  trim(desk, 0, 1.13, 0, 3.42, 0.08, 1.31, "#ffda9f");
  ball(desk, 0, 0.57, -0.65, 0.8, 0.8, 0.13, milk);
  paw(desk, 0, 0.57, -0.74, 0.57, pine);
  box(desk, 0.97, 1.27, 0, 0.86, 0.19, 0.56, ink);
  trim(desk, 0.97, 1.52, 0, 0.94, 0.63, 0.18, ink).rotation.x = 0.15;
  trim(desk, 0.97, 1.52, -0.11, 0.83, 0.51, 0.04, pine).rotation.x = 0.15;
  const register = label(desk, 0.97, 1.51, -0.152, 0.71, 0.26, "PAY", milk);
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
  return { desk, laser, register };
}

export const X = 1.59,
  Z = 1.46;
export function shelf(
  p: N,
  f: Fixture,
  g: Game,
  selected = -1,
  onlyRow = -1,
  frameOnly = false,
) {
  const metal = f.type === 11 || f.type === 8,
    premium = f.type === 2 || catalog[f.type].level > 1;
  const frame = metal ? "#526e88" : premium ? pine : wood;
  if (onlyRow < 0 && !safeMode) {
    const a = catalog[f.type];
    if ([4, 5, 8, 19].includes(f.type)) {
      const c =
        f.type === 4
          ? pink
          : f.type === 5
            ? gold
            : f.type === 8
              ? mint
              : "#ed9457";
      for (let i = -3; i <= 3; i++)
        ball(p, i * 0.34, 2.833, -0.38, 0.344, 0.094, 0.14, i % 2 ? milk : c);
      if (f.type === 4)
        for (const k of [-1, 1])
          trim(p, k * 0.96, 2.83, 0, 0.28, 0.28, 0.19, pink).rotation.z = 0.79;
    }
    if ([9, 21, 23, 6, 7].includes(f.type))
      for (const y of [0.33, 1.11, 1.89]) {
        trim(p, 0, y, -0.52, 2.24, 0.056, 0.058, f.type === 9 ? ink : gold);
        if (f.type === 23 || f.type === 21)
          for (const x of [-0.75, -0.25, 0.25, 0.75])
            pot(
              p,
              x,
              y + (f.type === 23 ? 0.44 : 0.08),
              -0.53,
              0.046,
              f.type === 23 ? 0.29 : 0.18,
              pine,
            );
        if (f.type === 6) trim(p, 0, y + 0.26, -0.5, 0.052, 0.7, 0.06, milk);
      }
    if ([10, 22, 24, 25].includes(f.type)) {
      trim(p, 0, 2.78, 0, 2.58, 0.19, 1.12, f.type === 22 ? gold : pine);
      if (f.type === 25)
        for (const k of [-1, 1])
          trim(p, k * 0.59, 3, 0, 1.42, 0.14, 1.15, pink).rotation.z =
            -k * 0.34;
      if (f.type === 24)
        for (const k of [-1, 1])
          for (const z of [-0.26, 0, 0.26])
            pot(p, k * 1.22, 1.4, z, 0.05, 2.54, ink);
    }

    trim(p, 0, 0.11, 0, 2.48, 0.21, 0.97, frame);
    if (metal || premium)
      for (const k of [-1, 1]) {
        trim(p, k * 1.151, 1.31, -0.476, 0.149, 2.63, 0.086, frame);
        for (let j = 0; j < 9; j++)
          ball(
            p,
            k * 1.151,
            0.31 + j * 0.26,
            -0.527,
            0.052,
            0.052,
            0.026,
            milk,
          );
      }
    box(p, 0, 1.31, 0.34, 2.4, 2.62, 0.13, oak);
    for (const j of [-1, 1]) box(p, j * 1.16, 1.31, 0, 0.14, 2.62, 0.91, wood);
  }
  if (!frameOnly)
    for (let j = 0; j < 3; j++) {
      if (onlyRow >= 0 && j !== onlyRow) continue;
      const n = node(p, 0, 0.18 + j * 0.78, 0, "row" + j),
        b = f.bins[j],
        cap = rowCapacity(f, j);
      if (f.tier > 1) {
        box(n, 0, 0.175, 0.12, 2.14, 0.07, 0.58, gold);
        for (let k = 1; k < f.tier; k++)
          box(n, -1.05 + k * 0.09, 0, -0.56, 0.056, 0.114, 0.04, gold);
      }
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
      trim(n, 0, 0, 0, 2.39, 0.16, 0.96, frame);
      if (metal || f.type === 5) {
        for (const k of [-1, 1])
          box(n, k * 1.035, 0.162, -0.431, 0.035, 0.23, 0.04, frame);
        box(n, 0, 0.267, -0.431, 2.103, 0.036, 0.044, frame);
      }
      if (premium) box(n, 0, 0.714, -0.153, 2.18, 0.029, 0.09, "#fff1ac");
      shadow(n, 0, -0.156, 2.72, 0.71, 0.086);
      box(n, 0, 0, -0.49, 2.3, 0.1, 0.04, milk);
      const tag = node(n, 0, 0, 0, "tag" + j);
      box(tag, 0, 0, -0.526, 1.37, 0.236, 0.03, selected === j ? gold : milk);
      box(
        tag,
        -0.62,
        0,
        -0.55,
        0.095,
        0.16,
        0.03,
        !b.n ? "#eb5053" : b.n / cap < 0.4 ? "#e89937" : "#45bb83",
      );
      label(
        tag,
        0,
        0,
        -0.55,
        1.09,
        0.21,
        (b.n ? "₱" + g.prices[b.sku] / 100 + "  " : "") + b.n + "/" + cap,
      );
      if (b.n) {
        // Batch one unit by material, then share its geometry across the row.
        const cols = Math.min(7, cap),
          scale = Math.min(1, 5 / cols),
          unit = node(n, (-(cols - 1) * 1.04) / cols, 0.08, -0.25);
        unit.scaling.setAll(scale);
        if (safeMode && selected < 0)
          box(unit, 0, 0.26, 0, 0.33, 0.52, 0.28, goods[b.sku].color);
        else bag(unit, 0, 0, 0, b.sku);
        pack(unit);
        // Bound rendering by physical slots, never alter saved stock. Identity
        // transforms can share a single translation buffer across product parts.
        const count = Math.min(b.n, cap);
        const matrices = new Float32Array(16 * count);
        for (let k = 0; k < count; k++) {
          const offset = k * 16;
          for (let j = 0; j < 16; j += 5) matrices[offset + j] = 1;
          matrices[offset + 12] = ((k % cols) * 2.08) / cols / scale;
          matrices[offset + 14] = (Math.floor(k / cols) * 0.37) / scale;
        }
        for (const mesh of unit.getChildMeshes()) {
          if (!(mesh instanceof Mesh)) continue;
          if (
            count > 1 &&
            selected < 0 &&
            !mesh.rotationQuaternion &&
            !mesh.rotation.lengthSquared() &&
            mesh.scaling.equalsToFloats(1, 1, 1) &&
            mesh.getEngine().getCaps().instancedArrays
          ) {
            mesh.thinInstanceSetBuffer("matrix", matrices, 16, true);
            mesh.thinInstanceEnablePicking = true;
            continue;
          }
          for (let k = 1; k < count; k++) {
            const copy = mesh.createInstance("stock");
            copy.parent = unit;
            copy.position.x += ((k % cols) * 2.08) / cols / scale;
            copy.position.z += (Math.floor(k / cols) * 0.37) / scale;
          }
        }
      }
    }
  if (onlyRow >= 0) return;
  if (safeMode) {
    for (const side of [-1, 1])
      box(p, side * 1.16, 1.3, 0, 0.12, 2.6, 0.92, wood);
    box(p, 0, 2.65, 0, 2.48, 0.34, 0.96, pine);
    label(p, 0, 2.65, -0.5, 1.98, 0.33, catalog[f.type].name, milk);
    return;
  }
  const a = catalog[f.type];
  const color = [mint, gold, "#90bcec", pink][f.type % 4];
  trim(p, 0, 2.65, 0, 2.48, 0.34, 0.96, color);
  if (f.type === 3 || f.type === 4 || f.type === 5) {
    trim(p, 0, 2.867, 0.093, 1.07, 0.466, 0.233, color);
    print(p, 0, 3.09, -0.034, 0.45, 0.39, "header" + f.type, (c) =>
      mascot(c, f.type === 4),
    );
  } else if (premium) trim(p, 0, 2.857, 0, 2.32, 0.077, 0.88, frame);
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
    if (safeMode) {
      box(n, 0, 0.45, 0, 1.47, 0.9, 0.9, mint);
      box(n, 0, 0.94, 0, 1.52, 0.08, 1, wood);
      box(n, 0.39, 1.14, 0, 0.52, 0.32, 0.13, ink);
      label(
        n,
        0,
        0.54,
        -0.46,
        1.2,
        0.27,
        f.type === 20 ? "EXPRESS" : "TILL",
        pine,
      );
      return n;
    }
    const { desk } = counter(n);
    desk.scaling.set(0.406 + Math.min(2, f.type - 12) * 0.022, 0.83, 0.82);
    desk.rotation.y = Math.PI;
    if (f.type >= 13) {
      for (const side of [-1, 1])
        trim(n, 0.48 * side, 0.49, -0.528, 0.34, 0.62, 0.03, milk);
      trim(n, 0, 0.11, -0.532, 1.39, 0.11, 0.046, gold);
    }
    if (f.type === 20) {
      trim(n, 0, 1.83, 0.44, 1.28, 0.34, 0.11, pine);
      label(n, 0, 1.83, 0.37, 1.16, 0.25, "EXPRESS", milk);
      label(n, 0, 1.83, 0.51, 1.16, 0.25, "EXPRESS", milk).rotation.y = Math.PI;
      trim(n, 0, 1.44, 0.44, 0.08, 0.65, 0.08, gold);
    }
    if (f.type === 14) {
      trim(n, 0.51, 1.31, 0, 0.063, 0.6, 0.064, pine);
      trim(n, 0.51, 1.65, 0, 0.41, 0.221, 0.068, ink);
      label(n, 0.51, 1.65, -0.044, 0.333, 0.142, "PAY", mint);
    }
  } else if (kind(f) === "Pack") {
    box(n, 0, 0.45, 0, 1.45, 0.9, 0.95, mint);
    trim(n, 0, 0.96, 0, 1.55, 0.13, 1, wood);
    for (const j of [-1, 1]) {
      trim(n, j * 0.35, 0.28, -0.475, 0.65, 0.32, 0.04, pine);
      trim(n, j * 0.35, 0.37, -0.512, 0.238, 0.05, 0.04, gold);
    }
    label(n, 0, 0.55, -0.51, 1.3, 0.32, "Packing", pine);
    const a = node(n, 0, 1.04, 0);
    a.scaling.setAll(0.68);
    crate(a, 0, 0);
  } else if (kind(f) === "Pet") {
    if (f.type === 26) {
      ball(n, 0, 0.13, 0, 1.5, 0.33, 1.23, pink);
      ball(n, 0, 0.223, -0.03, 1.33, 0.21, 1.03, milk);
      for (const i of [-1, 1])
        ball(n, 0.61 * i, 0.26, 0, 0.24, 0.37, 1.03, pink);
      ball(n, 0, 0.34, 0.42, 1.32, 0.41, 0.32, pink);
    } else {
      pot(n, 0, 0.09, -0.48, 0.44, 0.17, f.type === 27 ? pink : mint, 1.22);
      pot(n, 0, 0.18, -0.48, 0.35, 0.02, f.type === 27 ? wood : "#78cae6");
    }
  } else if (f.type >= 29) ornament(n, f.type - 29);
  else if (f.type === 16) plant(n, 0, 0);
  else if (f.type === 17) {
    pot(n, 0, 0.016, 0, 1.48, 0.03, pink);
    pot(n, 0, 0.04, 0, 1.3, 0.02, milk);
    pot(n, 0, 0.054, 0, 1.19, 0.014, "#ffca96");
    print(n, 0, 0.065, 0, 1, 1, "rug", (c) => mascot(c, false)).rotation.x =
      Math.PI / 2;
  } else {
    box(n, 0, 0.48, 0, 1.4, 0.96, 1, mint);
    pot(n, 0, 1, 0, 1.2, 0.22, milk);
    trim(n, 0, 0.21, -0.51, 1.27, 0.245, 0.06, pine);
    for (const x of [-0.4, 0, 0.4])
      trim(n, x, 0.224, -0.559, 0.174, 0.052, 0.032, milk);
    pot(n, -0.55, 1.33, 0.32, 0.055, 0.74, oak);
    trim(n, -0.29, 1.71, 0.32, 0.561, 0.054, 0.082, oak);
    ball(n, -0.04, 1.6, 0.32, 0.23, 0.19, 0.23, gold);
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
  sticker(p, -0.432, 0.31, -0.563, 0.26, 0.325, i);
  for (let k = 0; k < 6; k++)
    box(p, 0.45 + k * 0.03, 0.298, -0.546, 0.014, 0.18, 0.012, ink);
  box(p, 0, 0.31, -0.52, 1.16, 0.42, 0.03, milk);
  label(p, 0, 0.39, -0.54, 0.72, 0.2, a.name);
  label(p, 0, 0.2, -0.54, 0.69, 0.17, a.cat + " ×" + count, pine);
  const lid = node(p, 0, 0.64, 0.5);
  box(lid, 0, 0, -0.5, 1.36, 0.07, 1.04, "#efb878");
  box(lid, 0, 0.045, -0.5, 0.32, 0.02, 1.05, a.color);
  if (open && count) {
    const unit = node(p, -0.41, 0.24, 0.21);
    bag(unit, 0, 0, 0, i);
    pack(unit);
    for (const mesh of unit.getChildMeshes()) {
      if (!(mesh instanceof Mesh)) continue;
      for (let k = 1; k < count; k++) {
        const item = mesh.createInstance("carton");
        item.parent = unit;
        item.position.x += (k % 3) * 0.41;
        item.position.z -= Math.floor(k / 3) * 0.4;
      }
    }
  }
  shadow(p, 0, 0, 2, 1.6);
  return lid;
}
export function storeView(p: N) {
  const floor = node(p),
    stock = node(null);
  let previousRow = -1,
    rack: N | undefined;
  let lid: N | undefined,
    elapsed = 0;
  const live = new Map<string, { stamp: string; n: N }>();
  let deliveries = node(floor),
    manifest = "";
  function syncFixture(g: Game, f: Fixture, i: number, prepared?: N) {
    const stamp = JSON.stringify([
      f.type,
      f.tier,
      f.bins.map((b) => [b.sku, b.n, g.prices[b.sku]]),
    ]);
    const old = live.get(f.id);
    if (old?.stamp === stamp) {
      // Mesh picking uses the current index. The model follows its persistent ID.
      old.n.name = "f" + i;
      old.n.position.set(f.x * X, 0, f.z * Z);
      old.n.rotation.y = (f.r * Math.PI) / 2;
      return;
    }
    old?.n.dispose();
    live.set(f.id, { stamp, n: prepared ?? furniture(floor, f, g, "f" + i) });
  }
  return {
    stock,
    async restore(g: Game) {
      for (const [i, f] of g.fixtures.entries()) {
        await batch(
          "Fixture " +
            (i + 1) +
            "/" +
            g.fixtures.length +
            " · " +
            catalog[f.type].name,
        );
        if (!f.bins.length) {
          syncFixture(g, f, i);
          continue;
        }
        const rack = node(floor, f.x * X, 0, f.z * Z, "f" + i);
        rack.rotation.y = (f.r * Math.PI) / 2;
        rack.scaling.set(0.57, 0.76, 0.74);
        shelf(rack, f, g, -1, -1, true);
        for (let row = 0; row < 3; row++) {
          await batch(
            "Display " +
              (i + 1) +
              " · row " +
              (row + 1) +
              " · " +
              f.bins[row].n +
              " products",
          );
          shelf(rack, f, g, -1, row);
        }
        await packLoading(rack, "Batching display " + (i + 1));
        syncFixture(g, f, i, rack);
      }
    },
    rebuild(g: Game, skip = -1) {
      // Keep unaffected fixtures and their merged product geometry alive.
      const keep = new Set<string>();
      g.fixtures.forEach((f, i) => {
        if (i === skip) return;
        keep.add(f.id);
        syncFixture(g, f, i);
      });
      for (const [id, old] of live)
        if (!keep.has(id)) {
          old.n.dispose();
          live.delete(id);
        }
      const ground = g.boxes
        .map((b, i) => ({ b, i }))
        .filter((v) => !v.b.basement);
      const next = JSON.stringify(ground);
      if (next === manifest) return;
      manifest = next;
      deliveries.dispose();
      deliveries = node(floor);
      ground.forEach(({ b, i }, slot) => {
        const n = node(deliveries, -5.98, 0.142, 2.28 - slot * 1.12, "b" + i);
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
      stock
        .getChildren()
        .filter((n) => n.name === "held0" || opening)
        .forEach((n) => n.dispose());
      if (opening || !stock.getChildren().length) {
        box(stock, 0, 1, 1, 12, 8, 0.1, "#a7d6be");
        for (let i = -6; i < 7; i++)
          box(stock, i * 0.8, 0.6, 0.88, 0.78, 1.22, 0.12, pine);
        box(stock, 0, 1.21, 0.76, 12, 0.13, 0.11, wood);
        box(stock, 0, -0.04, 0, 12, 0.08, 10, "#edc092");
        parquet(stock);
        for (const x of [-2.4, 2.43]) {
          trim(stock, x, 2.18, 0.856, 1.08, 1.28, 0.086, wood);
          trim(stock, x, 2.18, 0.8, 0.963, 1.15, 0.06, milk);
          print(stock, x, 2.23, 0.75, 1.05, 1.05, "stockpet" + x, (c) =>
            mascot(c, x > 0),
          );
        }
        const fs = g.fixtures
          .filter((f) => f.bins.length)
          .sort((a, b) => a.z - b.z || a.x - b.x);
        for (const side of [-1, 1]) {
          const other = fs[fs.indexOf(g.fixtures[index]) + side];
          if (other)
            shelf(
              node(
                stock,
                side * 2.84,
                0,
                0,
                side < 0 ? "leftRack" : "rightRack",
              ),
              other,
              g,
              -1,
            );
        }
        pack(stock);
      }
      if (opening || !rack) {
        rack = node(stock, 0, 0, 0, "rack0");
        shelf(rack, g.fixtures[index], g, row);
        pack(rack);
      } else {
        // Keep the furniture and all unchanged product instances alive during a hold.
        for (const j of new Set([previousRow, row])) {
          rack
            .getChildren()
            .find((n) => n.name === "row" + j)
            ?.dispose();
          shelf(rack, g.fixtures[index], g, row, j);
        }
      }
      previousRow = row;
      const b = g.boxes[boxIndex];
      lid = undefined;
      if (b) {
        const a = node(stock, 1.32, 0.54, -1.78, "held0");
        a.scaling.setAll(0.63);
        lid = crate(a, b.sku, b.n, true);
        if (opening) elapsed = 0;
      }
    },
    tick(dt: number) {
      elapsed += dt;
      if (lid) lid.rotation.x = Math.min(2, elapsed * 6);
      deliveries.getChildren().forEach((n) => {
        if (n.name.startsWith("b") && n instanceof N)
          n.position.y = Math.max(0.142, n.position.y - dt * 3);
      });
    },
    deliver() {
      deliveries.getChildren().forEach((n) => {
        if (n.name.startsWith("b") && n instanceof N) n.position.y = 1;
      });
    },
  };
}
