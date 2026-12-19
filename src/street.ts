import { batch, safeMode } from "./loading";
import { packLoading, trim, blossoms, person, detail } from "./art";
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
} from "./art";
export async function street() {
  const p = node(null);
  box(p, 0, -0.25, 0, 60, 0.48, 40, "#afda85");
  box(p, 0, -0.07, -3, 42, 0.14, 5, "#f7d3ad");
  if (!safeMode)
    for (let i = -10; i < 11; i++) {
      await batch("Paving sidewalk", false);
      box(p, i * 1.6, 0, -5.55, 1.58, 0.18, 0.32, milk);
      for (let j = 0; j < 3; j++)
        box(
          p,
          i * 1.6 + (j % 2) * 0.8,
          0.004,
          -1.5 - j * 1.55,
          1.56,
          0.01,
          1.51,
          (i + j) % 3 ? "#f6d2aa" : "#ffe1bb",
        );
    }
  if (!safeMode)
    for (let i = -12; i < 13; i++) {
      await batch("Planting street trees", false);
      const x = i * 1.72;
      ball(p, x, 0, 10, 7, 6 + Math.sin(i * 5) * 3, 6, "#89cbb0");
      box(p, x, 0.68, 2, 1.75, 0.24, 0.18, milk);
      for (let j = 0; j < 4; j++)
        box(p, x + 0.43 * j, 0.55, 2, 0.32, 1.16, 0.22, milk);
      ball(p, x, 0.36, 1.5, 2, 0.98, 1.3, i % 2 ? "#76ba68" : "#9ed66a");
      if (i !== 0 && Math.abs(i) % 3 === 0) {
        pot(p, x, 1.6, 0.3, 0.43, 3.2, oak, 1.4);
        for (let j = -1; j < 2; j++)
          ball(
            p,
            x + j * 0.83,
            4.6 - j * j,
            0.4,
            2.8,
            3,
            2.6,
            j === 1 ? "#7cbd66" : "#a8d962",
          );
        for (let j = 0; j < 8; j++)
          ball(
            p,
            x + Math.sin(j * 5) * 1.4,
            3.9 + Math.cos(j * 4),
            -0.76,
            0.24,
            0.25,
            0.23,
            gold,
          );
      }
    }
  await packLoading(p, "Batching landscape");
  await batch("Building facade");
  box(p, 0, 2.64, 1.85, 8, 5.28, 3.7, "#ffebc5");
  for (let i = 0; i < 16; i++)
    box(p, 0, 3.1 + i * 0.154, -0.02, 8, 0.148, 0.08, mint);
  for (const i of [-1, 1]) {
    box(p, i * 3.9, 2.5, -0.1, 0.3, 5, 0.38, milk);
    box(p, i * 2.4, 1.61, -0.14, 2.46, 2.56, 0.18, wood);
    box(p, i * 2.4, 1.64, -0.25, 2.24, 2.26, 0.09, "#508784");
    for (let j = -1; j <= 1; j++) {
      box(p, i * 2.4 + j * 0.71, 1.83, -0.31, 0.066, 1.9, 0.09, milk);
      await batch("Window products", false);
      if (!safeMode) bag(p, i * 2.4 + j * 0.68, 0.8, -0.47, j + 1);
    }
    box(p, i * 2.4, 0.74, -0.44, 2.56, 0.15, 0.56, wood);
    box(p, i * 2.4, 2.28, -0.38, 2.3, 0.075, 0.1, milk);
    plant(p, i * 3.61, -0.98);
  }
  box(p, 0, 1.55, -0.18, 2.04, 3.1, 0.25, oak);
  box(p, 0, 1.48, -0.33, 1.8, 2.96, 0.12, pine);
  box(p, 0, 1.86, -0.4, 1.47, 1.78, 0.08, "#72aaa2");
  for (const i of [-1, 1])
    box(p, i * 0.39, 0.51, -0.42, 0.68, 0.68, 0.08, mint);
  ball(p, 0.69, 1.19, -0.55, 0.22, 0.22, 0.21, gold);
  box(p, 0, 1.75, -0.49, 1.04, 0.43, 0.09, milk);
  label(p, 0, 1.75, -0.55, 0.89, 0.32, "OPEN", pine);
  box(p, 0, 0.075, -0.84, 2.5, 0.15, 1.06, milk);
  await batch("Awning");
  for (let i = -8; i <= 8; i++) {
    const c = i % 2 ? milk : pink;
    box(p, i * 0.5, 3.39, -0.69, 0.501, 0.14, 1.56, c).rotation.x = -0.4;
    ball(p, i * 0.5, 3.04, -1.39, 0.52, 0.48, 0.18, c);
  }
  box(p, 0, 5.28, 1, 8.74, 0.38, 4, pine);
  for (let i = -12; i <= 12; i++)
    box(
      p,
      i * 0.35,
      5.66,
      0.24,
      0.34,
      0.22,
      2.65,
      i % 2 ? "#4aa996" : "#5abca1",
    ).rotation.x = -0.32;
  trim(p, 0, 4.46, -0.24, 4.81, 1.16, 0.29, oak);
  trim(p, 0, 4.46, -0.41, 4.62, 1, 0.11, "#fff1ac");
  paw(p, -1.73, 4.45, -0.51, 0.84, pink);
  label(p, 0.46, 4.48, -0.48, 3.41, 0.86, "Oh! Pets", pine);
  shadow(p, 0, 0, 12, 4);
  await packLoading(p, "Batching facade");
  await batch("Storefront mascot");
  // Shop pup
  const dog = node(p, 1.83, 0, -2.1);
  dog.rotation.y = 0.3;
  shadow(dog, 0, 0, 2, 1.3);
  ball(dog, 0, 0.5, 0, 1, 1, 0.88, milk);
  ball(dog, 0, 0.79, 0, 1.01, 0.28, 0.94, pink);
  ball(dog, 0, 1.29, 0, 1.49, 1.27, 1.22, "#f6aa55");
  for (const i of [-1, 1]) {
    ball(dog, i * 0.62, 1.81, 0.02, 0.48, 0.81, 0.42, wood).rotation.z =
      -i * 0.4;
    ball(dog, i * 0.62, 1.83, -0.12, 0.27, 0.5, 0.26, "#ffbaa0").rotation.z =
      -i * 0.4;
    ball(dog, i * 0.29, 1.36, -0.56, 0.125, 0.16, 0.1, ink);
    ball(dog, i * 0.31, 1.39, -0.613, 0.042, 0.045, 0.03, milk);
    ball(dog, i * 0.37, 0.2, -0.29, 0.36, 0.41, 0.49, milk);
    ball(dog, i * 0.2, 1.09, -0.51, 0.58, 0.52, 0.34, milk);
  }
  ball(dog, 0, 1.22, -0.69, 0.23, 0.15, 0.12, ink);
  ball(dog, 0, 0.91, -0.69, 0.19, 0.21, 0.1, pink);
  const tail = node(dog, 0.4, 0.4, 0.21);
  ball(tail, 0.29, 0.26, 0, 0.36, 0.83, 0.36, wood).rotation.z = -0.84;
  if (!safeMode)
    for (const x of [-7, 4.9, 6, -5.6]) {
      await batch("Flower boxes", false);
      ball(p, x, 0.36, -4.6, 2, 1.3, 1.7, "#80be62");
      for (let j = 0; j < 6; j++)
        ball(
          p,
          x + Math.sin(j * 7) * 0.75,
          0.87 + Math.cos(j) * 0.12,
          -5,
          0.23,
          0.24,
          0.26,
          j % 2 ? milk : gold,
        );
    }
  const clouds = [-10, -5, 3, 8].map((x) => {
    const n = node(p, x, 7 + Math.sin(x), 5);
    for (let i = -1; i <= 1; i++)
      ball(n, i, 0, 0, 2, 1.7 - i * i * 0.8, 1, milk);
    return n;
  });
  if (!safeMode)
    for (const x of [-8.5, 8.5]) {
      await batch("Street lights", false);
      box(p, x, 2, 3, 5, 4, 2, "#ffceae");
      box(p, x, 1.8, 1.95, 4, 2, 0.1, pine);
      box(p, x, 3, 1.85, 4.7, 0.4, 0.6, milk);
      pot(p, x * 0.6, 1.43, -2, 0.1, 2.86, pine);
      ball(p, x * 0.6, 3, -2, 0.44, 0.6, 0.44, milk);
      pot(p, x * 0.6, 3.38, -2, 0.12, 0.22, pine, 5);
    }
  box(p, 0, 0.01, -8.12, 42, 0.05, 4.8, "#777d91");
  for (let j = 0; j < 9; j++)
    box(p, 0, 0.045, -6 - j * 0.51, 2.3, 0.01, 0.25, milk);
  if (!safeMode)
    for (const side of [-1, 1]) {
      await batch("Neighbouring shops");
      const x = side * 6.8;
      trim(p, x, 2.19, 0.43, 4.58, 4.46, 1.1, side > 0 ? "#cea7c5" : "#ffd3ab");
      for (let j = -2; j <= 2; j++) {
        trim(p, x + j * 0.75, 1.56, -0.14, 0.73, 2.31, 0.17, "#577989");
        box(p, x + j * 0.75, 1.56, -0.246, 0.633, 2.18, 0.075, "#a7d4d5");
        box(p, x + j * 0.75, 2.22, -0.32, 0.72, 0.09, 0.04, milk);
      }
      for (let j = -4; j <= 4; j++)
        box(
          p,
          x + j * 0.48,
          3,
          -0.59,
          0.48,
          0.11,
          1.15,
          j % 2 ? milk : side > 0 ? "#9174ac" : gold,
        ).rotation.x = -0.34;
      trim(p, x, 3.83, -0.28, 3.35, 0.73, 0.28, pine);
      label(
        p,
        x,
        3.82,
        -0.44,
        2.91,
        0.46,
        side > 0 ? "Lilac Books" : "Bun & Bean",
        milk,
      );
      await batch("Window plants");
      blossoms(p, side * 2.46, 0.47, -0.75);
      blossoms(p, side * 6, 0.48, -0.53);
      for (const dx of [-1, 1])
        box(p, x + 0.94 * dx, 0.37, -3.45, 0.116, 0.74, 0.53, ink);
      for (let j = 0; j < 3; j++) {
        trim(p, x, 0.73 + j * 0.17, -3.18, 2.27, 0.14, 0.09, wood);
        box(p, x, 0.53, -3.33 - j * 0.157, 2.29, 0.105, 0.13, wood);
      }
      for (const m of [-1, 1])
        box(
          p,
          side * 2.41 + 0.31 * m,
          1.66,
          -0.37,
          0.09,
          1.15,
          0.021,
          "#a0d7cf",
        ).rotation.z = -0.48;
      pot(p, side * 5.1, 0.4, -2, 0.34, 0.8, ink, 0.77);
      pot(p, side * 5.1, 3.29, -2, 0.62, 0.34, ink, 0.19);
      pot(p, side * 5.1, 2.68, -2, 0.48, 0.12, ink);
    }
  await batch("String lights");
  for (let j = -6; j <= 6; j++) {
    const x = j * 0.63;
    ball(
      p,
      x,
      2.89 + (0.12 * x * x) / 6,
      -1.44,
      0.115,
      0.148,
      0.115,
      "#fff1ac",
    );
    box(p, x, 3.01, -1.44, 0.024, 0.2, 0.025, oak);
  }
  const shutter = node(p, 0, 3, -0.76);
  for (let i = 0; i < 12; i++)
    box(
      shutter,
      0,
      -0.12 - i * 0.24,
      0,
      2.12,
      0.234,
      0.13,
      i % 2 ? mint : pine,
    );
  await packLoading(p, "Batching street materials");
  if (!detail)
    return {
      p,
      shutter,
      tick(t: number) {
        shutter.scaling.y = Math.max(0.001, shutter.scaling.y * 0.86);
        dog.position.y = 0.03 * Math.sin(3 * t);
        tail.rotation.z = Math.sin(8 * t) * 0.45;
      },
    };
  await batch("Pedestrian");
  const guest = person(p, 5);
  guest.root.rotation.y = -1.571;
  guest.root.scaling.setAll(0.79);
  const van = node(p, 0, 0, -6.78);
  trim(van, 0, 0.66, 0, 2.98, 1.04, 1.24, pink, 0.28);
  trim(van, 0.22, 1.19, 0, 1.96, 0.88, 1.16, milk, 0.24);
  for (const side of [-1, 1]) {
    trim(van, 0.22 + 0.44 * side, 1.28, -0.59, 0.81, 0.52, 0.05, "#598184");
    pot(van, side * 0.92, 0.39, -0.59, 0.7, 0.22, ink).rotation.x = Math.PI / 2;
    pot(van, side * 0.92, 0.39, -0.719, 0.39, 0.053, milk).rotation.x =
      Math.PI / 2;
  }
  paw(van, 0, 0.635, -0.63, 0.51, milk);
  pack(van);
  guest.root.setEnabled(!!detail);
  van.setEnabled(!!detail);
  return {
    p,
    shutter,
    tick(t: number) {
      guest.root.position.set(((t * 1.55 + 15) % 38) - 19, 0.03, -3.82);
      guest.walk(t, true);
      van.position.x = 18 - ((t * 4) % 76);
      shutter.scaling.y = Math.max(0.001, shutter.scaling.y * 0.86);
      dog.position.y = 0.03 * Math.sin(3 * t);
      tail.rotation.z = Math.sin(8 * t) * 0.45;
      clouds.forEach((c, i) => (c.position.x += 0.001 * Math.sin(t * 0.4 + i)));
    },
  };
}
