import { batch, safeMode } from "./loading";
import { fabric } from "./team";
import "@babylonjs/core/Culling/ray";
import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { Vector3 as V } from "@babylonjs/core/Maths/math.vector";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { TransformNode as N } from "@babylonjs/core/Meshes/transformNode";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
import { CreateCylinder } from "@babylonjs/core/Meshes/Builders/cylinderBuilder";
import { CreatePlane } from "@babylonjs/core/Meshes/Builders/planeBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { goods } from "./game";
export { N, V };
export const canvas = document.querySelector("canvas")!;
export const engine = new Engine(
  canvas,
  !safeMode && settings.quality !== "Low",
  { stencil: false },
  false,
);
export const scene = new Scene(engine);
scene.clearColor = new Color4(0.63, 0.87, 0.96, 1);
scene.skipPointerMovePicking = true;
export const cam = new FreeCamera("camera", new V(0, 3, -9), scene);
cam.minZ = 0.05;
const sky = new HemisphericLight("sky", new V(0, 1, -0.25), scene);
sky.groundColor = new Color3(0.78, 0.65, 0.64);
sky.intensity = 0.76;
const sun = new DirectionalLight("sun", new V(-0.55, -1, 0.45), scene);
sun.diffuse = new Color3(1, 0.88, 0.72);
sun.intensity = 0.57;
export const milk = "#fff4d8",
  mint = "#73cdb0",
  pine = "#287d70",
  wood = "#d88a53",
  oak = "#965433",
  ink = "#492d32",
  pink = "#ff8878",
  gold = "#ffbe47";
const mats = new Map<string, StandardMaterial>();
function mat(c: string) {
  let m = mats.get(c);
  if (!m) {
    m = new StandardMaterial(c, scene);
    m.diffuseColor = Color3.FromHexString(c);
    m.specularColor = Color3.Black();
    mats.set(c, m);
  }
  return m;
}
export function node(p: N | null, x = 0, y = 0, z = 0, name = "") {
  const n = new N(name, scene);
  n.parent = p;
  n.position.set(x, y, z);
  return n;
}
function paint(m: Mesh, p: N, x: number, y: number, z: number, c: string) {
  m.parent = p;
  m.position.set(x, y, z);
  m.material = mat(c);
  return m;
}
export function box(
  p: N,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: string,
) {
  return paint(
    CreateBox("", { width: w, height: h, depth: d }, scene),
    p,
    x,
    y,
    z,
    c,
  );
}
export function ball(
  p: N,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: string,
) {
  return paint(
    CreateSphere(
      "",
      {
        segments: Math.max(w, h, d) < 0.3 ? 1 + detail : 3 + detail * 2,
        diameterX: w,
        diameterY: h,
        diameterZ: d,
      },
      scene,
    ),
    p,
    x,
    y,
    z,
    c,
  );
}
export function pot(
  p: N,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  c: string,
  t = 1,
) {
  return paint(
    CreateCylinder(
      "",
      {
        diameterTop: w,
        diameterBottom: w * t,
        height: h,
        tessellation: 10 + detail * 4,
      },
      scene,
    ),
    p,
    x,
    y,
    z,
    c,
  );
}
// Batch rigid geometry in local coordinates, preserving moving joints and tap targets.
// Both paths use the same grouping. Startup can yield between material groups.
export function pack(p: N) {
  for (const _ of groupsToMerge(p)) {
    /* immediate edit or interaction */
  }
  return p;
}
export async function packLoading(p: N, name: string) {
  await batch(name);
  for (const _ of groupsToMerge(p)) await batch(name, false);
}
function* groupsToMerge(p: N): Generator<void> {
  const groups = new Map<unknown, Mesh[]>();
  for (const n of p.getChildren()) {
    if (n instanceof N && !(n instanceof Mesh)) yield* groupsToMerge(n);
    if (!(n instanceof Mesh) || n.instances?.length || n.hasThinInstances)
      continue;
    const a = groups.get(n.material) ?? [];
    a.push(n);
    groups.set(n.material, a);
  }
  for (const a of groups.values())
    if (a.length > 1) {
      for (const m of a) {
        m.parent = null;
        m.computeWorldMatrix(true);
      }
      for (let offset = 0; offset < a.length; offset += 48) {
        const group = a.slice(offset, offset + 48);
        const m =
          group.length === 1 ? group[0] : Mesh.MergeMeshes(group, true, true);
        if (!m) throw new Error("Geometry merge failed");
        m.parent = p;
        yield;
      }
    }
}
function texture(
  key: string,
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  if (mats.has(key)) return mat(key);
  const m = mat(key);
  m.diffuseColor = Color3.White();
  // Keep the editable register and small labels legible on the Low preset.
  const scale = !detail && h >= 256 && key !== "art/screen" ? 0.5 : 1;
  const tex = new DynamicTexture(
    key,
    { width: w * scale, height: h * scale },
    scene,
    !!detail,
  );
  const ctx = tex.getContext() as CanvasRenderingContext2D;
  ctx.scale(scale, scale);
  draw(ctx);
  tex.hasAlpha = true;
  tex.update();
  m.diffuseTexture = tex;
  m.useAlphaFromDiffuseTexture = true;
  return m;
}
// Historical price/quantity combinations can otherwise retain canvases forever.
// Only collect after rendering, when merged meshes have their final material.
export function trimLabelCache() {
  if (mats.size < 160) return;
  const active = new Set(scene.meshes.map((mesh) => mesh.material));
  for (const [key, material] of mats) {
    if (!key.includes("₱") || active.has(material)) continue;
    mats.delete(key);
    material.dispose(false, true);
  }
}
export function shadow(
  p: N,
  x: number,
  z: number,
  w: number,
  d: number,
  y = 0.018,
) {
  if (safeMode || (!detail && y > 0.05)) return;
  const b = CreatePlane("", { width: w, height: d }, scene);
  b.parent = p;
  b.rotation.x = Math.PI / 2;
  b.position.set(x, y, z);
  b.isPickable = false;
  b.material = texture("shade", 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "#53233088");
    g.addColorStop(0.56, "#58263750");
    g.addColorStop(1, "#58263700");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
}
export function label(
  p: N,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  s: string,
  color = ink,
) {
  const b = CreatePlane("", { width: w, height: h }, scene);
  b.parent = p;
  b.position.set(x, y, z);
  b.material = texture(s + color, 256, 64, (c) => {
    c.font = "700 48px Fredoka, sans-serif";
    c.textAlign = "center";
    c.fillStyle = color;
    c.fillText(s, 128, 49, 245);
  });
  return b;
}
export function paw(
  p: N,
  x: number,
  y: number,
  z: number,
  r: number,
  c: string,
) {
  ball(p, x, y - r * 0.16, z, r * 0.66, r * 0.48, r * 0.14, c);
  for (const i of [-1.5, -0.5, 0.5, 1.5])
    ball(
      p,
      x + i * r * 0.24,
      y + r * (0.36 - 0.16 * Math.abs(i)),
      z,
      r * 0.21,
      r * 0.28,
      r * 0.14,
      c,
    ).rotation.z = -i * 0.32;
}
export function sticker(
  p: N,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  i: number,
) {
  const a = goods[i];
  return print(
    p,
    x,
    y,
    z,
    w,
    h,
    "sku" + i,
    (c) => {
      const cat = a.cat === "Cat" || [8, 9, 11, 13, 14, 16, 18, 25].includes(i);
      c.fillStyle = a.color;
      c.fillRect(0, 0, 256, 256);
      for (let j = 0; j < 18; j++) {
        c.fillStyle = "#ffffff46";
        c.beginPath();
        c.arc((j * 71) % 256, (j * 31) % 256, 7, 0, 7);
        c.fill();
      }
      c.fillStyle = milk;
      c.beginPath();
      c.roundRect(7, 7, 242, 53, 16);
      c.fill();
      c.font = "700 39px Fredoka";
      c.textAlign = "center";
      c.fillStyle = ink;
      c.fillText(a.name, 128, 45, 226);
      c.save();
      c.translate(0, 6);
      mascot(c, cat);
      c.restore();
      c.fillStyle = pine;
      c.fillRect(0, 207, 256, 49);
      c.font = "700 25px Fredoka";
      c.fillStyle = milk;
      c.fillText(
        (i >= 26 ? "GOURMET" : a.cat.toUpperCase()) + "  •  OH! PETS",
        128,
        240,
        234,
      );
    },
    detail ? 256 : 128,
  );
}
export function bag(p: N, x: number, y: number, z: number, i: number) {
  const { shape, color: c } = goods[i];
  if (i === 25) {
    trim(p, x, y + 0.04, z, 0.39, 0.08, 0.33, mint);
    pot(p, x, y + 0.29, z, 0.15, 0.44, wood);
    for (let j = 0; j < 6; j++)
      pot(p, x, y + 0.1 + j * 0.07, z, 0.16, 0.019, milk);
    trim(p, x, y + 0.54, z, 0.35, 0.06, 0.29, c);
    return;
  }
  if (i === 23) {
    trim(p, x, y + 0.16, z, 0.41, 0.32, 0.3, c);
    trim(p, x, y + 0.15, z - 0.16, 0.3, 0.22, 0.03, ink);
    for (let k = -2; k <= 2; k++)
      box(p, x + k * 0.052, y + 0.15, z - 0.18, 0.012, 0.2, 0.01, milk);
    trim(p, x, y + 0.35, z, 0.18, 0.074, 0.055, oak);
    return;
  }
  if ((i >= 17 && i <= 19) || i === 24) {
    trim(p, x, y + 0.259, z, 0.38, 0.517, 0.066, milk);
    if (i === 24) {
      trim(p, x, y + 0.19, z - 0.066, 0.065, 0.28, 0.061, wood);
      ball(p, x, y + 0.36, z - 0.066, 0.225, 0.232, 0.07, c);
      for (let j = -2; j <= 2; j++)
        trim(p, x + 0.032 * j, y + 0.36, z - 0.105, 0.012, 0.117, 0.012, milk);
    } else {
      for (let j = 0; j < 14; j++) {
        const t = (j * Math.PI) / 7;
        box(
          p,
          x + 0.138 * Math.cos(t),
          y + 0.283 + 0.14 * Math.sin(t),
          z - 0.07,
          0.047,
          0.076,
          0.049,
          c,
        ).rotation.z = t;
      }
      trim(p, x, y + 0.13, z - 0.095, 0.108, 0.08, 0.055, gold);
      if (i === 19)
        trim(
          p,
          x + 0.063,
          y + 0.25,
          z - 0.116,
          0.04,
          0.264,
          0.04,
          c,
        ).rotation.z = 0.34;
    }
    label(p, x, y + 0.045, z - 0.041, 0.32, 0.08, goods[i].name);
    return;
  }
  if (shape === "ball") {
    ball(p, x, y + 0.2, z, 0.39, 0.39, 0.39, c);
    pot(p, x, y + 0.2, z, 0.397, 0.061, milk);
    paw(p, x, y + 0.21, z - 0.198, 0.144, pine);
    if (i === 16)
      ball(p, x + 0.082, y + 0.404, z, 0.08, 0.2, 0.068, pink).rotation.z =
        -0.53;
    return;
  }
  if (shape === "bowl") {
    pot(p, x, y + 0.097, z, 0.405, 0.174, c, 1.02);
    pot(
      p,
      x,
      y + 0.189,
      z,
      0.352,
      0.018,
      i === 20 ? wood : i === 21 ? "#81ccf1" : milk,
    );
    if (i === 22) ball(p, x, y + 0.213, z, 0.36, 0.13, 0.334, milk);
    if (i === 20)
      for (let j = -1; j <= 1; j++)
        ball(p, x + j * 0.079, y + 0.22, z, 0.09, 0.09, 0.09, oak);
    paw(p, x, y + 0.103, z - 0.203, 0.124, milk);
    return;
  }
  if (shape === "can" || shape === "bottle") {
    const can = shape === "can",
      h = can ? 0.343 : i < 12 ? 0.39 : 0.468;
    pot(p, x, y + h / 2, z, 0.34, h, c);
    pot(p, x, y + 0.023, z, 0.35, 0.041, milk);
    pot(
      p,
      x,
      y + h,
      z,
      can ? 0.35 : i < 12 ? 0.31 : 0.175,
      0.066,
      can ? "#b3c6c3" : milk,
    );
    if (can) {
      pot(p, x, y + h + 0.034, z, 0.305, 0.011, "#dee6de");
      trim(p, x, y + h + 0.049, z, 0.085, 0.018, 0.144, oak);
    } else if (i >= 12) {
      pot(p, x, y + h + 0.072, z, 0.075, 0.093, pine);
      trim(p, x + 0.052, y + h + 0.12, z, 0.166, 0.034, 0.055, pine);
    }
    sticker(p, x, y + h * 0.49, z - 0.171, 0.258, h * 0.81, i);
    return;
  }
  const h = shape === "pouch" ? 0.451 : 0.586;
  trim(p, x, y + h / 2, z, 0.391, h, 0.238, c, 0.054);
  for (const j of [0, 1])
    trim(p, x, y + 0.026 + j * (h - 0.047), z, 0.412, 0.049, 0.253, milk);
  sticker(p, x, y + h * 0.5, z - 0.121, 0.355, h - 0.087, i);
  for (const j of [-1, 1])
    box(p, x + j * 0.173, y + h - 0.022, z - 0.132, 0.021, 0.03, 0.011, c);
}
export function plant(p: N, x: number, z: number, y = 0) {
  pot(p, x, y + 0.27, z, 0.62, 0.52, milk, 0.72);
  pot(p, x, y + 0.48, z, 0.68, 0.12, wood);
  for (let i = -3; i <= 3; i++)
    ball(
      p,
      x + i * 0.105,
      y + 0.76,
      z + Math.cos(i) * 0.15,
      0.27,
      0.9 - Math.abs(i) * 0.1,
      0.25,
      [pine, mint, "#8eba53"][(i + 3) % 3],
    ).rotation.z = -i * 0.32;
  shadow(p, x, z, 1, 0.78, y + 0.015);
}
export function person(p: N, id: number, outfit?: number[]) {
  const root = node(p),
    body = node(root),
    skin = ["#ffca97", "#dc9066", "#ffdbb8"][id % 3],
    hair = [ink, "#9a5031", "#583539", "#c67a40"][id % 4],
    dye = (k: number) => fabric[outfit?.[k] ?? 0],
    shirt = dye(1) || [mint, pink, gold, "#83acd9"][id % 4];
  shadow(root, 0, 0, 1.35, 0.85);
  ball(body, 0, 0.78, 0, 0.67, 0.85, 0.49, shirt);
  box(body, 0, 0.68, -0.229, 0.45, 0.45, 0.07, dye(4) || (id ? shirt : milk));
  if (dye(4)) paw(body, 0, 0.73, -0.28, 0.23, milk);
  if (!id) paw(body, 0, 0.73, -0.28, 0.26, pine);
  const head = node(body, 0, 1.49, 0),
    eyes = node(head, 0, -0.035, 0);
  ball(head, 0, 0, 0, 1.135, 1, 0.96, skin);
  ball(head, 0, 0.163, 0.085, 1.235, 1.01, 1.01, hair);
  const fringe = id % 4;
  for (let j = -3; j <= 3; j++) {
    const side = j / 3;
    ball(
      head,
      0.156 * j,
      0.36 - 0.14 * side * side + 0.044 * Math.cos(j + id),
      -0.342 + 0.13 * side * side,
      0.29 + 0.05 * (fringe === 2 ? 1 : 0),
      0.39 + 0.07 * Math.cos(j * 2 + id),
      0.33,
      hair,
    ).rotation.z = fringe === 1 ? -0.56 : 0.45;
  }
  const limbs: N[] = [];
  ball(head, 0, -0.108, -0.479, 0.074, 0.057, 0.043, "#e48762");
  for (let j = -2; j <= 2; j++)
    ball(
      head,
      j * 0.028,
      -0.195 + 0.006 * j * j,
      -0.443,
      0.044,
      0.026,
      0.033,
      ink,
    );
  pot(body, 0, 1.032, 0, 0.46, 0.094, milk);
  if (!outfit && fringe === 3) pot(body, 0, 0.59, 0, 0.61, 0.29, shirt, 1.38);
  if (outfit) {
    trim(body, 0.135, 0.87, -0.261, 0.16, 0.095, 0.022, milk);
    ball(body, 0.09, 0.87, -0.28, 0.04, 0.04, 0.02, pink);
  }
  for (const i of [-1, 1]) {
    if (fringe === 2 || fringe === 0) {
      ball(
        head,
        i * 0.513,
        fringe === 2 ? 0.38 : -0.082,
        0.128,
        0.48,
        fringe === 2 ? 0.51 : 0.84,
        0.51,
        hair,
      );
      ball(head, i * 0.48, 0.32, -0.096, 0.24, 0.146, 0.145, pink);
    }
    ball(head, i * 0.506, 0.08, -0.09, 0.18, 0.53, 0.33, hair);
    ball(head, i * 0.535, -0.087, 0, 0.188, 0.219, 0.165, skin);
    ball(head, i * 0.54, -0.172, -0.04, 0.072, 0.092, 0.076, gold);
    ball(head, i * 0.213, 0.115, -0.436, 0.156, 0.035, 0.045, hair).rotation.z =
      i * -0.14;
    ball(eyes, i * 0.211, 0, -0.443, 0.179, 0.222, 0.079, milk);
    ball(eyes, i * 0.207, 0.009, -0.47, 0.15, 0.202, 0.063, "#412935");
    ball(
      eyes,
      i * 0.207,
      -0.034,
      -0.498,
      0.119,
      0.091,
      0.018,
      id % 2 ? "#aa6352" : "#407575",
    );
    ball(eyes, i * 0.207, 0.012, -0.503, 0.105, 0.124, 0.022, ink);
    ball(
      eyes,
      i * 0.207 - 0.032,
      0.052,
      -0.517,
      0.053,
      0.057,
      0.019,
      "#ffffff",
    );
    ball(eyes, i * 0.207 + 0.038, -0.04, -0.514, 0.026, 0.03, 0.012, milk);
    ball(
      head,
      i * 0.35,
      -0.146,
      -0.355,
      0.163,
      0.081,
      0.049,
      "#fa8b7b",
    ).rotation.y = -i * 0.66;
    ball(body, i * 0.14, 0.811, -0.237, 0.043, 0.043, 0.037, gold);
    const leg = node(body, i * 0.16, 0.52, 0),
      arm = node(body, i * 0.345, 1, 0);
    ball(leg, 0, -0.18, 0, 0.24, 0.47, 0.26, dye(2) || "#46617a");
    ball(leg, 0, -0.41, -0.045, 0.29, 0.21, 0.4, dye(3) || milk);
    ball(arm, 0, -0.14, 0, 0.22, 0.4, 0.25, shirt);
    ball(arm, 0, -0.35, 0, 0.21, 0.23, 0.22, skin);
    ball(leg, 0, -0.48, -0.06, 0.302, 0.082, 0.4, oak);
    for (const k of [-1, 1])
      ball(leg, 0, -0.378 + k * 0.029, -0.223, 0.13, 0.018, 0.033, shirt);
    ball(arm, -i * 0.09, -0.31, -0.061, 0.09, 0.123, 0.093, skin);
    limbs.push(leg, arm);
  }

  if (outfit ? dye(0) : !id || id % 3 === 1) {
    ball(head, 0, 0.552, 0, 1.18, 0.41, 1.12, dye(0) || shirt);
    ball(head, 0, 0.484, -0.48, 0.98, 0.105, 0.6, dye(0) || shirt);
    paw(head, 0, 0.61, -0.553, 0.2, milk);
  }
  pack(root);
  return {
    root,
    reach(a: number) {
      limbs[1].rotation.x = a;
      limbs[3].rotation.x = a * 0.85;
    },
    walk(t: number, moving: boolean) {
      eyes.scaling.y =
        settings.reducedEffects === "On"
          ? 1
          : Math.min(1, 0.05 + Math.abs(((t + id * 0.624) % 3.9) - 2) * 11);
      head.rotation.y = Math.sin(t * 1.37 + id) * (moving ? 0.05 : 0.16);
      head.rotation.z = Math.sin(t * 2 + id) * 0.039;
      body.rotation.y = moving ? 0.08 * Math.sin(t * 11) : 0;
      const a = moving ? Math.sin(t * 11) * 0.63 : 0;
      limbs.forEach(
        (l, j) => (l.rotation.x = (j === 0 || j === 3 ? 1 : -1) * a),
      );
      body.position.y = Math.abs(a) * 0.12 + 0.014 * Math.sin(t * 3 + id);
    },
  };
}

export function lighting(shop: N, lower: N) {
  const windows = mat("#91d7dd"),
    outside = mat("#92cfa9"),
    bulb = mat("#fff1ac");
  if (detail === 2) {
    windows.specularColor.set(0.42, 0.51, 0.57);
    windows.specularPower = 12;
    mat(gold).specularColor.set(0.17, 0.11, 0.04);
    mat(gold).specularPower = 28;
  }
  const switches = [shop, lower].map((p, i) => {
    const plate = node(p, i ? -2.8 : -1.66, 1.87, 3.56, "switch0");
    box(plate, 0, 0, 0, 0.54, 0.69, 0.11, pine);
    box(plate, 0, 0, -0.07, 0.46, 0.61, 0.07, milk);
    const lever = box(plate, 0, 0, -0.15, 0.29, 0.41, 0.15, gold);
    return lever;
  });
  let glow = 1;
  return (minutes: number, lights: boolean[], mode: string, dt: number) => {
    const basement = mode === "basement",
      hour = (minutes / 60) % 24;
    const day =
      mode === "menu"
        ? 1
        : basement
          ? 0
          : Math.max(0, Math.min(1, (hour - 5) / 5, (20 - hour) / 5));
    const k = 1 - Math.exp(-dt * 4);
    glow += (Number(lights[+basement]) - glow) * k;
    switches.forEach(
      (s, i) =>
        (s.rotation.x += ((lights[i] ? 0.36 : -0.36) - s.rotation.x) * k),
    );
    sky.intensity +=
      ((0.39 + 0.19 * day + 0.4 * glow) * (0.7 + settings.brightness * 0.006) -
        sky.intensity) *
      k;
    sun.intensity +=
      ((0.11 + 0.32 * day + 0.23 * glow) * (0.7 + settings.brightness * 0.006) -
        sun.intensity) *
      k;
    sun.diffuse.g += (0.7 + 0.18 * day - sun.diffuse.g) * k;
    sun.diffuse.b += (0.48 + 0.26 * day - sun.diffuse.b) * k;
    const c = scene.clearColor;
    c.r += (0.09 + 0.54 * day - c.r) * k;
    c.g += (0.13 + 0.74 * day - c.g) * k;
    c.b += (0.25 + 0.71 * day - c.b) * k;
    windows.diffuseColor.set(
      0.17 + 0.4 * day,
      0.27 + 0.57 * day,
      0.43 + 0.43 * day,
    );
    outside.diffuseColor.set(
      0.11 + 0.46 * day,
      0.22 + 0.59 * day,
      0.33 + 0.33 * day,
    );
    bulb.emissiveColor.set(glow * 0.62, glow * 0.48, glow * 0.25);
  };
}

import { settings } from "./sound";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
export const detail = safeMode
  ? 0
  : settings.quality === "High"
    ? 2
    : settings.quality === "Low"
      ? 0
      : 1;
// Extruded rounded profile with two inset rims and smooth chamfers.
export function trim(
  p: N,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: string,
  r = Math.min(0.12, w * 0.21, h * 0.26),
) {
  if (safeMode) return box(p, x, y, z, w, h, d, color);
  const mesh = new Mesh("joinery", scene),
    v = new VertexData(),
    pos: number[] = [],
    idx: number[] = [],
    uv: number[] = [],
    norm: number[] = [];
  const bevel = Math.min(r * 0.45, d * 0.3),
    steps = 2 + detail,
    count = 4 * (steps + 1);
  for (const [j, [inset, depth]] of [
    [bevel, -d / 2],
    [0, -d / 2 + bevel],
    [0, d / 2 - bevel],
    [bevel, d / 2],
  ].entries()) {
    for (let k = 0; k < 4; k++)
      for (let n = 0; n <= steps; n++) {
        const a = ((k + n / steps) * Math.PI) / 2;
        const u =
          (k === 0 || k === 3 ? 1 : -1) * (w / 2 - r) +
          (r - inset) * Math.cos(a);
        const b = (k < 2 ? 1 : -1) * (h / 2 - r) + (r - inset) * Math.sin(a);
        pos.push(u, b, depth);
        uv.push(0.5 + u / w, 0.5 + b / h);
      }
    if (j)
      for (let i = 0; i < count; i++) {
        const a = j * count + i,
          b = j * count + ((i + 1) % count);
        idx.push(a - count, a, b, b, b - count, a - count);
      }
  }
  for (let i = 1; i < count - 1; i++)
    idx.push(0, i, i + 1, 3 * count, 3 * count + i + 1, 3 * count + i);
  VertexData.ComputeNormals(pos, idx, norm);
  v.positions = pos;
  v.normals = norm;
  v.indices = idx;
  v.uvs = uv;
  v.applyToMesh(mesh);
  return paint(mesh, p, x, y, z, color);
}
export function print(
  p: N,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  key: string,
  draw: (c: CanvasRenderingContext2D) => void,
  res = 256,
) {
  const plane = CreatePlane(key, { width: w, height: h }, scene);
  plane.parent = p;
  plane.position.set(x, y, z);
  plane.material = texture("art/" + key, res, res, (c) => {
    c.scale(res / 256, res / 256);
    draw(c);
  });
  return plane;
}
export function mascot(c: CanvasRenderingContext2D, cat: boolean) {
  function spot(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    angle = 0,
  ) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    c.fill();
  }
  const fur = cat ? "#7776a5" : "#cc713d";
  for (const s of [-1, 1]) {
    if (cat) {
      c.fillStyle = fur;
      c.beginPath();
      c.moveTo(128 + 65 * s, 126);
      c.lineTo(128 + 61 * s, 48);
      c.lineTo(128 + 6 * s, 96);
      c.fill();
    } else spot(128 + 62 * s, 131, 26, 55, fur, -s * 0.34);
  }
  spot(128, 139, 69, 58, cat ? fur : "#ffbd60");
  for (const s of [-1, 1]) {
    spot(128 + 30 * s, 130, 7, 10, ink);
    spot(126 + 30 * s, 127, 2.6, 3, "white");
    spot(128 + 45 * s, 149, 10, 6, "#ff9585");
    spot(128 + 12 * s, 157, 23, 20, milk);
  }
  spot(128, 149, 10, 7, ink);
}
export function parquet(p: N, y = 0.006, width = 14) {
  if (safeMode) {
    box(
      p,
      width === 14 ? 0 : 7 + width / 2,
      y - 0.01,
      0,
      width,
      0.02,
      10,
      "#efba81",
    );
    return;
  }
  const surface = print(
    p,
    0,
    y,
    0,
    14,
    10,
    "honey oak",
    (c) => {
      c.scale(1 / 4, 1 / 4);
      c.fillStyle = "#b87d53";
      c.fillRect(0, 0, 1024, 1024);
      c.translate(512, 512);
      c.scale(1, 1.4);
      c.rotate(Math.PI / 4);
      let seed = 21;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let j = -14; j <= 14; j++)
        for (let i = -38; i <= 38; i++) {
          const x = (j * 8 - i) * 26,
            b = i * 26;
          // Skip tiles fully outside the rotated canvas, including both planks.
          if (Math.abs(x - b) > 930 || Math.abs(x + b) > 730) continue;
          for (let k = 0; k < 2; k++) {
            c.save();
            c.translate(x + 130 * k, b);
            c.rotate((k * Math.PI) / 2);
            c.fillStyle = [
              "#e9ae78",
              "#efaE78",
              "#f1bc88",
              "#f7c894",
              "#edb784",
              "#f4c38d",
            ][Math.floor(rand() * 6)];
            c.fillRect(0, 0, 103.1, 25.1);
            c.fillStyle = "#fff6ce88";
            c.fillRect(0, 0, 103, 0.94);
            for (let l = 0; l < (detail ? 6 : 0); l++) {
              const yy = rand() * 21 + 2;
              c.strokeStyle = l % 2 ? "#b5613526" : "#fff3d536";
              c.beginPath();
              c.moveTo(1, yy);
              c.bezierCurveTo(32, yy - 3, 49, yy + 3, 102, yy);
              c.stroke();
            }
            c.restore();
          }
        }
    },
    [512, 1024, 2048][detail],
  );
  surface.rotation.x = Math.PI / 2;
  if (width !== 14) {
    surface.scaling.x = width / 14;
    surface.position.x = 7 + width / 2;
    const uv = surface.getVerticesData("uv")!;
    for (let i = 0; i < uv.length; i += 2) uv[i] *= width / 14;
    surface.setVerticesData("uv", uv);
  }
  const m = surface.material as StandardMaterial;
  m.useAlphaFromDiffuseTexture = false;
  m.diffuseTexture!.hasAlpha = false;
}
export function blossoms(p: N, x: number, y: number, z: number) {
  trim(p, x, y, z, 1.48, 0.3, 0.36, pine);
  trim(p, x, y + 0.14, z, 1.55, 0.06, 0.42, milk);
  for (let i = -4; i <= 4; i++) {
    const a = x + i * 0.15,
      b = y + 0.26 + 0.055 * Math.sin(i * 5);
    ball(p, a, b - 0.04, z, 0.28, 0.25, 0.27, i % 2 ? "#619a63" : "#8fc666");
    if (i % 2 === 0 || detail) {
      for (let j = 0; j < 5; j++)
        ball(
          p,
          a + 0.068 * Math.sin(j * 1.256),
          b + 0.07 + 0.068 * Math.cos(j * 1.256),
          z - 0.13,
          0.105,
          0.099,
          0.09,
          [pink, milk, gold][(i + 6) % 3],
        );
      ball(p, a, b + 0.07, z - 0.18, 0.085, 0.085, 0.07, gold);
    }
  }
}
export function pallet(p: N, x: number, z: number) {
  for (const dx of [-0.59, 0, 0.59])
    box(p, x + dx, 0.055, z, 0.15, 0.09, 1.12, oak);
  for (let i = -3; i <= 3; i++)
    box(p, x + i * 0.218, 0.116, z, 0.197, 0.048, 1.14, wood);
}
