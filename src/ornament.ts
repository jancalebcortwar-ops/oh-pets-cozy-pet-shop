import { frontage } from "./design";
import {
  node,
  N,
  ball,
  pot,
  plant,
  wood,
  pine,
  oak,
  box,
  milk,
  gold,
  pink,
  mint,
  ink,
  trim,
  label,
  mascot,
  print,
  blossoms,
  shadow,
  pack,
} from "./art";

export function ornament(n: N, i: number) {
  const red = "#ec6059",
    leaf = "#66b780",
    ice = "#bce9ef";
  shadow(n, 0, 0, 1.35, 0.88);
  const pole = (h: number) => {
    pot(n, 0, 0.05, 0, 0.69, 0.1, oak);
    pot(n, 0, h / 2, 0, 0.09, h, wood);
  };
  const ring = (y: number, r: number, lights: boolean) => {
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6,
        s = lights ? 0.126 : 0.255;
      ball(
        n,
        r * Math.sin(a),
        y + r * Math.cos(a),
        -0.08,
        s,
        s,
        s,
        lights ? [milk, gold, pink, ice][j % 4] : j % 2 ? leaf : pine,
      );
    }
  };
  if (i === 0) {
    trim(n, 0, 0.18, 0, 1.14, 0.36, 0.49, pink);
    blossoms(n, 0, 0.34, 0);
  } else if (i < 6) {
    const high = i === 3 ? 0.84 : 0;
    if (high) {
      pole(2.14);
      for (const k of [-1, 1])
        box(n, 0.17 * k, 1.62, 0, 0.02, 1.08, 0.02, oak).rotation.z = k * 0.32;
    }
    pot(n, 0, 0.21 + high, 0, 0.65, 0.42, i % 2 ? pink : ice, 1.26);
    pot(n, 0, 0.42 + high, 0, 0.69, 0.09, milk);
    if (i === 5) {
      pot(n, 0, 0.84, 0, 0.14, 1, wood);
      for (let j = -1; j <= 1; j++)
        ball(
          n,
          j * 0.32,
          1.45 - Math.abs(j) * 0.25,
          0,
          0.75,
          0.84,
          0.8,
          j ? leaf : pine,
        );
    } else
      for (let j = -1; j <= 1; j++) {
        if (i === 1 || i === 2) {
          const h = (i === 1 ? 0.84 : 1.34) - Math.abs(j) * 0.34;
          ball(
            n,
            j * 0.2,
            0.4 + h / 2,
            0,
            i === 1 ? 0.27 : 0.136,
            h,
            0.21,
            leaf,
          );
          ball(n, j * 0.2, 0.4 + h, 0, 0.13, 0.12, 0.12, i === 1 ? pink : mint);
        } else
          for (let k = 0; k < 3; k++) {
            const a = j * 2 + k * 0.56;
            ball(
              n,
              0.27 * Math.sin(a),
              high + 0.55 + k * 0.14,
              0.27 * Math.cos(a),
              0.29,
              0.71,
              0.2,
              k % 2 ? leaf : pine,
            ).rotation.z = -0.9 * Math.sin(a);
          }
      }
  } else if (i <= 8 || i === 21) {
    pole(1.57);
    if (i === 8 || i === 21) {
      ring(1.24, 0.48, true);
      ring(1.24, 0.28, true);
    } else {
      ball(n, 0, 1.33, 0, 0.66, 0.76, 0.66, i === 6 ? "#ff9361" : "#ffebaa");
      for (const k of [-1, 1]) pot(n, 0, 1.33 + k * 0.34, 0, 0.38, 0.09, oak);
      if (i === 7) pot(n, 0, 1.57, 0, 0.93, 0.42, mint, 0.54);
    }
  } else if (i < 11) {
    ball(n, 0, 0.36, 0, 0.72, 0.72, 0.72, pink);
    for (let j = -2; j <= 2; j++)
      pot(n, 0, 0.36 + j * 0.09, 0, 0.74 - j * j * 0.024, 0.04, milk);
    if (i === 10)
      for (const k of [-1, 1])
        ball(n, k * 0.21, 0.74, 0, 0.54, 0.29, 0.23, red).rotation.z = k * 0.44;
  } else if (i < 13) {
    const w = i === 11 ? 1.38 : 0.79;
    for (const k of [-1, 1])
      for (const z of [-0.24, 0.24])
        box(n, k * w * 0.39, 0.22, z, 0.09, 0.44, 0.09, wood);
    trim(n, 0, 0.45, 0, w, 0.17, 0.74, oak);
    for (let j = 0; j < 3; j++)
      trim(n, 0, 0.64 + j * 0.16, 0.31, w, 0.16, 0.1, i === 11 ? mint : pink);
  } else if (i < 16) {
    pole(1.27);
    trim(n, 0, 1.15, 0, 1.17, 1.06, 0.145, oak);
    if (i === 14)
      print(n, 0, 1.15, -0.08, 0.97, 0.97, "kitten", (c) => mascot(c, true));
    else if (i === 15) label(n, 0, 1.15, -0.09, 1, 0.35, "Woof!", milk);
    else {
      ball(n, 0, 1.15, -0.09, 0.93, 0.93, 0.07, milk);
      box(n, 0, 1.31, -0.15, 0.044, 0.32, 0.04, ink);
      box(n, 0.12, 1.15, -0.15, 0.24, 0.044, 0.04, ink);
    }
  } else if (i === 16) {
    ball(n, 0, 0.18, 0, 1.38, 0.42, 1.12, pink);
    ball(n, 0, 0.28, 0, 1.19, 0.31, 0.94, milk);
  } else if (i < 19) {
    pole(1.22);
    for (let j = 0; j < 12; j++)
      pot(n, 0, 0.15 + j * 0.082, 0, 0.23, 0.078, j % 2 ? oak : gold);
    if (i === 17) {
      trim(n, 0, 1.2, 0, 0.93, 0.17, 0.75, pink);
      trim(n, 0.26, 0.63, 0, 0.74, 0.12, 0.58, mint);
    }
  } else if (i === 19)
    for (const k of [-1, 1])
      pot(n, k * 0.32, 0.14, 0, 0.59, 0.28, k === 1 ? ice : pink, 0.75);
  else if (i === 20) {
    pole(1.86);
    for (let j = 0; j < 3; j++)
      pot(
        n,
        0,
        0.65 + j * 0.45,
        0,
        0.06,
        0.88,
        j === 1 ? leaf : pine,
        22 - j * 4,
      );
    ring(0.85, 0.44, true);
    ball(n, 0, 1.95, 0, 0.25, 0.25, 0.25, gold);
  } else if (i === 22) {
    pole(1.5);
    ring(1.25, 0.47, false);
    ball(n, 0, 0.76, -0.19, 0.32, 0.24, 0.23, red);
  } else if (i === 23)
    for (let j = 0; j < 2; j++) {
      trim(
        n,
        0,
        0.31 + j * 0.57,
        0,
        0.95 - j * 0.25,
        0.57,
        0.88 - j * 0.2,
        j ? mint : red,
      );
      box(n, 0, 0.31 + j * 0.57, 0, 0.11, 0.58, 0.91 - j * 0.2, gold);
    }
  else if (i <= 26) {
    const y = i === 25 ? 0.43 : 1.04;
    if (i === 25) {
      for (let j = -2; j <= 2; j++)
        ball(n, j * 0.19, y, 0, 0.42, 0.86 - j * j * 0.04, 0.88, "#f48b36");
      pot(n, 0, 0.87, 0, 0.11, 0.24, pine);
    } else {
      ball(n, 0, 0.48, 0, 1, 1, 1, milk);
      ball(n, 0, y, 0, 0.86, 0.84, 0.81, milk);
      if (i === 24) pot(n, 0, 0.82, 0, 0.89, 0.152, red);
    }
    for (const k of [-1, 1])
      ball(n, k * 0.15, y, -0.4, 0.092, 0.133, 0.093, ink);
  } else {
    pole(1.29);
    for (let j = 0; j < (i === 27 ? 2 : 5); j++) {
      const a = i === 27 ? (j - 0.5) * 1.47 : j * 1.257;
      ball(
        n,
        Math.sin(a) * 0.31,
        1.22 + Math.cos(a) * 0.31,
        0,
        i === 27 ? 0.59 : 0.3,
        0.94,
        0.23,
        i === 27 ? red : gold,
      ).rotation.z = -a;
    }
  }
}

export const swatches = [
  [
    "#fff2d7",
    "#fff6df",
    "#ffceb7",
    "#bdd0ac",
    "#d8c6e9",
    "#b0deef",
    "#ffbbcc",
    "#8edac7",
    "#f4ad9d",
  ],
  [
    "#91d8ba",
    "#fff6df",
    "#ffebbe",
    "#bf8057",
    "#fefdf5",
    "#c87958",
    "#92cbac",
    "#f4aab2",
  ],
  [
    "#dc9e6b",
    "#adddcc",
    "#d4815c",
    "#a3cfd7",
    "#45414a",
    "#ecc377",
    "#d69c6a",
    "#eedcca",
    "#91c4b4",
    "#aaa6a1",
  ],
  ["#62bfaa", "#f06f82", "#637ab6", "#ecab4f"],
];
export function studio(room: N, street: N) {
  let prior = "",
    walls = node(room),
    outside = node(street);
  return (values: number[], wing: number) => {
    const key = values.join(",") + "/" + wing;
    if (prior === key) return;
    prior = key;
    walls.dispose();
    outside.dispose();
    walls = node(room);
    outside = node(street);
    const [paint, base, floor] = values,
      dx = wing * 1.59;
    function skin(
      k: number,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
    ) {
      const i = values[k],
        match = k === 1 && i === 1,
        color = match ? swatches[0][paint] : swatches[k][i];
      const plane = print(
        walls,
        x,
        y,
        z,
        w,
        h,
        "design" + k + "-" + i + color + "-" + w,
        (c) => {
          c.fillStyle = color;
          c.fillRect(0, 0, 256, 256);
          const cols = Math.round(
              w * (k === 2 && i === 7 ? 0.74 : i === 8 ? 3 : 1.7),
            ),
            s = 256 / cols,
            t = 256 / Math.max(1, Math.round((h * cols) / w));
          if (!k || match) {
            if (paint === 7 || paint === 8)
              for (let a = 0; a < cols; a++) {
                c.fillStyle = "#fff9e89c";
                if (paint === 7) c.fillRect(a * s, 0, s * 0.42, 256);
                else
                  for (let b = 0; b * t < 256; b++) {
                    c.beginPath();
                    c.ellipse(
                      (a + 0.5) * s,
                      (b + 0.5) * t,
                      s * 0.16,
                      t * 0.16,
                      0,
                      0,
                      7,
                    );
                    c.fill();
                  }
              }
            return;
          }
          if (k === 2 && i === 6) {
            c.translate(128, 128);
            c.rotate(Math.PI / 4);
            c.strokeStyle = "#8c5936";
            c.lineWidth = 0.48;
            // Horizontal planks occupy offsets 0..3, vertical planks occupy 4..7.
            for (let col = -32; col < 32; col++)
              for (let row = -32; row < 32; row++) {
                const offset = (col - row + 64) % 8;
                if (offset !== 0 && offset !== 7) continue;
                c.fillStyle = offset ? "#e6b886" : "#cf935e";
                const dx = offset ? 7 : 28,
                  dy = offset ? 28 : 7;
                c.fillRect(col * 7, row * 7, dx, dy);
                c.strokeRect(col * 7, row * 7, dx, dy);
              }
            return;
          }
          for (let a = -cols; a < cols * 2; a++)
            for (let b = -cols; b < cols * 2; b++) {
              const x = (a + (i === 5 && k === 1 && b % 2 ? 0.5 : 0)) * s,
                y = b * t;
              c.fillStyle =
                k === 2 && i === 3
                  ? [milk, "#efbc87", color, "#f7d4b3"][
                      Math.abs(a * 7 + b * 3) % 4
                    ]
                  : k === 2 && [1, 4, 5, 8].includes(i) && (a + b) % 2
                    ? milk
                    : (a + b) % 2
                      ? "#ffffff22"
                      : "#6b38180c";
              c.fillRect(x, y, s, t);
              c.lineWidth = 0.5;
              c.strokeStyle = i === 5 && k === 1 ? milk : "#533e3544";
              c.strokeRect(x, y, s, t);
            }
        },
        k === 2 ? 512 : 256,
      );
      plane.isPickable = false;
      return plane;
    }
    if (floor) skin(2, dx / 2, 0.009, 0, 14 + dx, 10).rotation.x = Math.PI / 2;
    for (const k of [0, 1])
      if (values[k]) {
        const y = k ? 0.64 : 2.63,
          h = k ? 1.28 : 2.55,
          z = k ? 3.844 : 3.965;
        skin(k, -5.5, y, z, 2.36, h);
        skin(k, 2.33 + dx / 2, y, z, 8.72 + dx, h);
        for (const side of [-1, 1])
          skin(
            k,
            side * (k ? 6.55 : 6.632) + (side > 0 ? dx : 0),
            y,
            0,
            10,
            h,
          ).rotation.y = (-side * Math.PI) / 2;
      }
    const [sign, wall, canopy, door, windowBox, flowers, lights] =
        frontage(values),
      palette = swatches[3];
    if (wall) box(outside, 0, 4.21, -0.09, 7.6, 2.28, 0.04, palette[wall]);
    if (sign) {
      trim(outside, 0, 4.48, -0.53, 4.77, 1.11, 0.08, palette[sign]);
      label(outside, 0, 4.48, -0.59, 3.64, 0.87, "Oh! Pets", milk);
      for (const x of [-2.04, 2.04])
        ball(outside, x, 4.48, -0.61, 0.24, 0.24, 0.07, gold);
    }
    for (let j = -12; j <= 12; j++) {
      if (canopy) {
        const stripe = j % (canopy === 3 ? 3 : 2) ? milk : palette[canopy];
        box(outside, j * 0.35, 5.61, 0.12, 0.35, 0.25, 2.7, stripe).rotation.x =
          -0.32;
        ball(outside, j * 0.35, 5.15, -1.17, 0.36, 0.37, 0.22, stripe);
      }
      if (lights && j % 2)
        ball(
          outside,
          j * 0.35,
          4.96,
          -1.15,
          0.14,
          0.2,
          0.14,
          ["", gold, "#b5edff", "#ffb9bd"][lights],
        );
    }
    for (const k of [-1, 1]) {
      if (windowBox) {
        trim(
          outside,
          k * 2.39,
          0.7,
          -0.74,
          1.58,
          0.32,
          0.46,
          palette[windowBox],
        );
        blossoms(outside, k * 2.39, 0.84, -0.77);
      }
      if (flowers) {
        const planter = node(outside, k * 1.38, 0, -1);
        planter.scaling.setAll(0.74 + flowers * 0.12);
        plant(planter, 0, 0);
        pot(planter, 0, 0.22, 0, 0.56, 0.32, palette[flowers], 0.76);
      }
      if (door) {
        trim(outside, k * 1.08, 1.61, -0.46, 0.095, 3.12, 0.1, palette[door]);
        ball(outside, k * 1.08, 3, -0.51, 0.29, 0.51, 0.29, gold);
      }
    }
    pack(outside);
  };
}
