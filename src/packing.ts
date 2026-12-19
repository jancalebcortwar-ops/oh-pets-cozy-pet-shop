import { batch, safeMode } from "./loading";
import {
  person,
  node,
  box,
  pot,
  paw,
  label,
  bag,
  pack,
  milk,
  mint,
  pine,
  wood,
  oak,
  pink,
  V,
  type N,
} from "./art";
import { X, Z } from "./shop";
import type { Phone } from "./game";
function carton(p: N) {
  for (const side of [-1, 1]) {
    box(p, side * 0.57, 0.28, 0, 0.04, 0.56, 0.88, wood);
    box(p, 0, 0.28, side * 0.43, 1.16, 0.56, 0.04, "#e6b171");
  }
  paw(p, 0, 0.28, -0.47, 0.32, milk);
  const lid = node(p, 0, 0.57, 0.43);
  box(lid, 0, 0, -0.43, 1.16, 0.04, 0.88, "#ffcd88");
  box(lid, 0, 0.03, -0.43, 0.26, 0.02, 0.86, mint);
  const tag = node(lid);
  box(tag, 0.32, 0.04, -0.43, 0.36, 0.02, 0.43, milk);
  for (let i = 0; i < 6; i++)
    box(tag, 0.22 + i * 0.04, 0.06, -0.43, 0.018, 0.02, 0.23, oak);
  return { lid, tag };
}
export async function packing(shop: N) {
  const p = node(null);
  let courier: ReturnType<typeof createCourier> | undefined;
  function createCourier() {
    const worker = person(shop, 16);
    const parcel = node(worker.root, 0, 0.6, -0.5);
    carton(parcel);
    parcel.scaling.setAll(0.68);
    return { worker, parcel };
  }
  box(p, 0, 1, 2.4, 14, 8, 0.1, mint);
  box(p, 0, 0.6, 0, 10, 1.2, 5, wood);
  box(p, 0, 1.2, 0, 10, 0.1, 4.9, "#ffdaa6");
  box(p, -1.37, 1.84, 2.25, 3, 0.61, 0.18, pine);
  label(p, -1.37, 1.84, 2.13, 2.58, 0.45, "Oh! Pets · Post", milk);
  await batch("Packing table");
  const target = node(p, 0.87, 1.26, 0);
  const { lid, tag } = carton(target);
  pot(p, 1.52, 1.36, -0.72, 0.32, 0.18, pink);
  pot(p, 1.52, 1.46, -0.72, 0.21, 0.02, milk);
  box(p, -0.74, 1.255, -0.26, 2.18, 0.015, 1.38, "#96cfbc");
  if (!safeMode)
    for (let i = 0; i < 22; i++)
      box(
        p,
        -1.75 + i * 0.096,
        1.267,
        -0.87,
        0.009,
        0.005,
        i % 5 === 0 ? 0.13 : 0.07,
        milk,
      );
  for (let i = 0; i < 4; i++)
    box(p, 0, 1.254, -1.08 - i * 0.34, 9, 0.005, 0.014, wood);
  let items = node(p);
  const moving: { n: N; t: number; start: V }[] = [];
  function show(o: Phone) {
    items.dispose();
    items = node(p);
    moving.length = 0;
    lid.rotation.x = o.sealed ? 0 : 1.93;
    o.items.forEach((a, i) => {
      const n = node(
        items,
        -1.48 + (i % 4) * 0.49,
        1.26,
        -0.2 + Math.floor(i / 4) * 0.58,
        "parcel" + i,
      );
      bag(n, 0, 0, 0, a.sku);
      pack(n);
      n.setEnabled(a.state === "held");
    });
  }
  function toss(i: number) {
    const n = items.getChildren().find((a) => a.name === "parcel" + i) as N;
    if (n) {
      n.getChildMeshes().forEach((m) => (m.isPickable = false));
      moving.push({ n, t: 0, start: n.position.clone() });
    }
  }
  function tick(o: Phone | null, dt: number, t: number) {
    for (let j = moving.length - 1; j >= 0; j--) {
      const m = moving[j],
        u = Math.min(1, (m.t += dt * 2.3));
      m.n.position.copyFrom(V.Lerp(m.start, target.position, u));
      m.n.position.y += Math.sin(u * Math.PI) * 0.98;
      if (u === 1) {
        moving.splice(j, 1);
        m.n.dispose();
      }
    }
    if (o?.sealed && !moving.length)
      lid.rotation.x = Math.max(0, lid.rotation.x - dt * 4);
    tag.setEnabled(lid.rotation.x < 0.2);
    if (!o?.sealed) {
      courier?.worker.root.setEnabled(false);
      return false;
    }
    const { worker, parcel } = (courier ??= createCourier());
    worker.root.setEnabled(true);
    const end = o.route.length - 1,
      out = o.progress >= end,
      offset = Math.min(
        end - 0.0001,
        Math.max(0, out ? end * 2 - o.progress : o.progress),
      );
    const i = Math.floor(offset),
      a = o.route[i],
      b = o.route[i + 1],
      u = offset - i;
    worker.root.position.set(
      (a.x + (b.x - a.x) * u) * X,
      0,
      (a.z + (b.z - a.z) * u) * Z,
    );
    worker.root.rotation.y =
      Math.atan2(a.x - b.x, a.z - b.z) + (out ? Math.PI : 0);
    worker.walk(t, true);
    if (out) worker.reach(1.28);
    parcel.setEnabled(out);
    return offset < 1.4;
  }
  return { p, show, tick, toss };
}
