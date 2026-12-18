import {
  box,
  trim,
  node,
  pack,
  pot,
  print,
  wood,
  milk,
  ink,
  pine,
  gold,
  type N,
} from "./art";
import { denominations, type Ticket } from "./game";
import { settings } from "./sound";

const paper = ["#ec997e", "#ad9ed9", "#99d3a1", "#f2ce75", "#89c7df"];
function currency(p: N, i: number) {
  const amount = "₱" + denominations[i] / 100;
  if (i < 8) {
    for (let j = 0; j < 3; j++) {
      pot(
        p,
        (j - 1) * 0.038,
        0.024 + j * 0.023,
        0.04 + j * 0.019,
        0.251,
        0.038,
        j % 2 ? milk : i > 3 ? gold : "#9fbabd",
      );
    }
  } else {
    for (let j = 0; j < 3; j++)
      trim(
        p,
        (j - 1) * 0.011,
        0.027 + j * 0.018,
        0.065,
        0.56,
        0.032,
        0.32,
        j === 1 ? milk : paper[i - 8],
      );
  }
  const face = print(
    p,
    0,
    0.094,
    0.076,
    i < 8 ? 0.231 : 0.55,
    i < 8 ? 0.231 : 0.31,
    "money" + i,
    (c) => {
      const color = i < 8 ? (i > 3 ? "#ffda79" : "#d9eeea") : paper[i - 8];
      c.fillStyle = color;
      c.strokeStyle = ink;
      c.lineWidth = 5;
      c.beginPath();
      c.roundRect(5, 5, 246, 246, i < 8 ? 123 : 14);
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(128, 124, i < 8 ? 94 : 84, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = "#fff6d7";
      c.fill();
      c.textAlign = "center";
      c.fillStyle = ink;
      c.font = "700 72px Fredoka";
      c.fillText(amount, 128, 153, 192);
      if (i >= 8) {
        c.font = "700 24px Fredoka";
        c.fillText("OH! PETS", 128, 37);
        c.fillText("PLAY MONEY", 128, 238);
        for (const x of [28, 228])
          for (let j = 0; j < 7; j++) {
            c.fillStyle = milk;
            c.fillRect(x, 37 + j * 28, 9, 13);
          }
      }
    },
  );
  face.rotation.x = Math.PI / 2;
}
export function registerDrawer(p: N) {
  const tray = node(p, 0, 0.854, -0.2);
  const cells: N[] = [];
  const flights: { n: N; t: number; x: number; z: number }[] = [];
  trim(tray, 0, 0, 0, 3.64, 0.125, 1.55, wood);
  trim(tray, 0, 0.059, 0, 3.52, 0.08, 1.46, ink);
  trim(tray, 0, 0.106, -0.775, 3.64, 0.213, 0.068, milk);
  trim(tray, 0, 0.112, -0.823, 0.93, 0.09, 0.075, pine);
  for (const z of [0, 0.714]) box(tray, 0, 0.128, z, 3.55, 0.124, 0.035, wood);
  const pad = node(p, 1.04, 1.204, -0.942);
  trim(pad, 0, 0, 0, 0.87, 0.059, 0.46, pine);
  for (let i = 0; i < 13; i++) {
    const step = 3.48 / (i < 8 ? 8 : 5),
      x = (i < 8 ? i - 3.5 : i - 10) * step,
      z = i < 8 ? -0.343 : 0.36;
    const cell = node(tray, x, 0.108, z, "cash" + i);
    cells.push(cell);
    trim(cell, 0, 0, 0, step - 0.022, 0.036, 0.653, "#794e42");
    currency(cell, i);
    box(cell, -step / 2, 0.044, 0, 0.019, 0.093, 0.667, wood);
    const tag = print(
      cell,
      0,
      0.055,
      -0.198,
      step - 0.039,
      0.177,
      "denom" + i,
      (c) => {
        c.fillStyle = milk;
        c.fillRect(0, 0, 256, 256);
        c.fillStyle = ink;
        c.font = "700 190px Fredoka";
        c.textAlign = "center";
        c.fillText("₱" + denominations[i] / 100, 128, 193, 236);
      },
    );
    tag.rotation.x = Math.PI / 2;
  }
  pack(tray);
  let progress = 0,
    count = -1;
  tray.setEnabled(false);
  pad.setEnabled(false);
  const stack = node(pad);
  return {
    select(i: number) {
      if (progress < 0.6 || settings.reducedEffects === "On") return;
      const cell = cells[i],
        n = node(p);
      currency(n, i);
      pack(n);
      n.getChildMeshes().forEach((m) => (m.isPickable = false));
      flights.push({
        n,
        t: 0,
        x: cell.position.x,
        z: tray.position.z + cell.position.z,
      });
    },
    tick(q: Ticket | undefined, dt: number) {
      const open = !!q?.drawer;
      progress = Math.min(1, Math.max(0, progress + dt * (open ? 2.65 : -3)));
      tray.setEnabled(progress > 0);
      pad.setEnabled(progress > 0);
      tray.position.z = -0.22 - 1.845 * (progress ** 2 * (3 - 2 * progress));
      const size = open ? q!.change.length : 0;
      if (count !== size && (open || progress === 0)) {
        count = size;
        stack.getChildren().forEach((m) => m.dispose());
        if (size) currency(stack, denominations.indexOf(q!.change.at(-1)!));
        stack.position.set(0, 0.037, 0);
      }
      if (!open && progress > 0) {
        stack.position.z = (1 - progress) * 1.59;
        stack.position.y = 0.05 + 0.43 * Math.sin(progress * Math.PI);
      }
      for (let j = flights.length - 1; j >= 0; j--) {
        const f = flights[j],
          u = Math.min(1, (f.t += dt * 3));
        f.n.position.set(
          f.x * (1 - u) + 1.04 * u,
          1 + u * 0.24 + 0.49 * Math.sin(u * Math.PI),
          f.z * (1 - u) - 0.94 * u,
        );
        if (u === 1) {
          f.n.dispose();
          flights.splice(j, 1);
        }
      }
    },
  };
}
