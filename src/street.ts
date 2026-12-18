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
export function street() {
  const p = node(null);
  box(p, 0, -0.25, 0, 60, 0.48, 40, "#afda85");
  box(p, 0, -0.07, -3, 42, 0.14, 5, "#f7d3ad");
  for (let i = -10; i < 11; i++) {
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
  for (let i = -12; i < 13; i++) {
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
  box(p, 0, 2.64, 1.85, 8, 5.28, 3.7, "#ffebc5");
  for (let i = 0; i < 16; i++)
    box(p, 0, 3.1 + i * 0.154, -0.02, 8, 0.148, 0.08, mint);
  for (const i of [-1, 1]) {
    box(p, i * 3.9, 2.5, -0.1, 0.3, 5, 0.38, milk);
    box(p, i * 2.4, 1.61, -0.14, 2.46, 2.56, 0.18, wood);
    box(p, i * 2.4, 1.64, -0.25, 2.24, 2.26, 0.09, "#508784");
    for (let j = -1; j <= 1; j++) {
      box(p, i * 2.4 + j * 0.71, 1.83, -0.31, 0.066, 1.9, 0.09, milk);
      bag(p, i * 2.4 + j * 0.68, 0.8, -0.47, j + 1);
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
  box(p, 0, 4.46, -0.24, 4.81, 1.16, 0.29, oak);
  box(p, 0, 4.46, -0.41, 4.62, 1, 0.11, "#fff1ac");
  paw(p, -1.73, 4.45, -0.51, 0.84, pink);
  label(p, 0.46, 4.48, -0.48, 3.41, 0.86, "Oh! Pets", pine);
  shadow(p, 0, 0, 12, 4);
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
  for (const x of [-7, 4.9, 6, -5.6]) {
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
  for (const x of [-8.5, 8.5]) {
    box(p, x, 2, 3, 5, 4, 2, "#ffceae");
    box(p, x, 1.8, 1.95, 4, 2, 0.1, pine);
    box(p, x, 3, 1.85, 4.7, 0.4, 0.6, milk);
    pot(p, x * 0.6, 1.43, -2, 0.1, 2.86, pine);
    ball(p, x * 0.6, 3, -2, 0.44, 0.6, 0.44, milk);
    pot(p, x * 0.6, 3.38, -2, 0.12, 0.22, pine, 5);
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
  pack(p);
  return {
    p,
    shutter,
    tick(t: number) {
      shutter.scaling.y = Math.max(0.001, shutter.scaling.y * 0.86);
      dog.position.y = 0.03 * Math.sin(3 * t);
      tail.rotation.z = Math.sin(8 * t) * 0.45;
      clouds.forEach((c, i) => (c.position.x += 0.001 * Math.sin(t * 0.4 + i)));
    },
  };
}
