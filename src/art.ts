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
export const engine = new Engine(canvas, true, { stencil: false }, false);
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
      { segments: 5, diameterX: w, diameterY: h, diameterZ: d },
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
      { diameterTop: w, diameterBottom: w * t, height: h, tessellation: 16 },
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
export function pack(p: N) {
  const groups = new Map<unknown, Mesh[]>();
  for (const n of p.getChildren()) {
    if (n instanceof N && !(n instanceof Mesh)) pack(n);
    if (!(n instanceof Mesh)) continue;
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
      const m = Mesh.MergeMeshes(a, true, true)!;
      m.parent = p;
    }
  return p;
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
  const tex = new DynamicTexture(key, { width: w, height: h }, scene, true);
  draw(tex.getContext() as CanvasRenderingContext2D);
  tex.hasAlpha = true;
  tex.update();
  m.diffuseTexture = tex;
  m.useAlphaFromDiffuseTexture = true;
  return m;
}
export function shadow(
  p: N,
  x: number,
  z: number,
  w: number,
  d: number,
  y = 0.018,
) {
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
export function bag(p: N, x: number, y: number, z: number, i: number) {
  const c = goods[i].color;
  const shape = goods[i].shape;
  if (shape === "ball" || shape === "bowl") {
    if (shape === "ball") ball(p, x, y + 0.22, z, 0.4, 0.4, 0.4, c);
    else pot(p, x, y + 0.13, z, 0.41, 0.24, c, 0.75);
    paw(p, x, y + 0.18, z - 0.2, 0.16, milk);
    return;
  }
  if (shape === "can" || shape === "bottle") {
    const h = shape === "can" ? 0.34 : 0.49;
    pot(p, x, y + h / 2, z, 0.33, h, c);
    pot(p, x, y + h, z, shape === "can" ? 0.35 : 0.18, 0.08, milk);
    paw(p, x, y + h * 0.6, z - 0.17, 0.2, milk);
    label(p, x, y + 0.09, z - 0.18, 0.28, 0.08, goods[i].name);
    return;
  }
  if (shape === "box") {
    box(p, x, y + 0.29, z, 0.39, 0.56, 0.32, c);
    box(p, x, y + 0.53, z, 0.4, 0.06, 0.33, milk);
    paw(p, x, y + 0.35, z - 0.17, 0.29, milk);
    label(p, x, y + 0.12, z - 0.17, 0.36, 0.1, goods[i].name);
    return;
  }
  if (shape === "pouch") {
    box(p, x, y + 0.2, z, 0.38, 0.4, 0.15, c);
    box(p, x, y + 0.39, z, 0.41, 0.04, 0.16, milk);
    paw(p, x, y + 0.25, z - 0.08, 0.22, milk);
    label(p, x, y + 0.08, z - 0.08, 0.36, 0.1, goods[i].name);
    return;
  }
  box(p, x, y + 0.29, z, 0.39, 0.56, 0.23, c);
  box(p, x, y + 0.57, z, 0.42, 0.055, 0.19, milk);
  box(p, x, y + 0.07, z, 0.4, 0.07, 0.24, milk);
  ball(p, x, y + 0.355, z - 0.117, 0.27, 0.26, 0.03, milk);
  paw(p, x, y + 0.355, z - 0.14, 0.21, c);
  label(p, x, y + 0.156, z - 0.13, 0.35, 0.091, goods[i].name, ink);
  box(p, x, y + 0.523, z - 0.119, 0.375, 0.013, 0.015, milk);
  for (const side of [-1, 1])
    box(p, x + side * 0.18, y + 0.3, z - 0.121, 0.009, 0.39, 0.008, milk);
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
  ball(body, 0, 1.47, 0, 1.04, 0.95, 0.89, skin);
  ball(body, 0, 1.65, 0.074, 1.12, 0.91, 0.94, hair);
  for (let i = -2; i <= 2; i++)
    ball(
      body,
      i * 0.184,
      1.82 - 0.035 * Math.abs(i),
      -0.29,
      0.33,
      0.38,
      0.32,
      hair,
    ).rotation.z = 0.42;
  const limbs: N[] = [];
  if (id % 3 === 2)
    for (const side of [-1, 1]) {
      ball(body, side * 0.44, 1.94, 0.19, 0.5, 0.5, 0.51, hair);
      ball(body, side * 0.41, 1.98, -0.08, 0.22, 0.14, 0.12, pink);
    }
  paw(body, 0, 0.78, -0.27, 0.21, milk);
  for (const i of [-1, 1]) {
    ball(body, i * 0.49, 1.39, 0, 0.19, 0.24, 0.18, skin);
    ball(body, i * 0.19, 1.45, -0.42, 0.085, 0.135, 0.067, ink);
    ball(body, i * 0.19 - 0.012, 1.48, -0.454, 0.03, 0.034, 0.02, milk);
    ball(body, i * 0.31, 1.34, -0.35, 0.124, 0.068, 0.06, "#f18a7c");
    const leg = node(body, i * 0.16, 0.52, 0),
      arm = node(body, i * 0.345, 1, 0);
    ball(leg, 0, -0.18, 0, 0.24, 0.47, 0.26, dye(2) || "#46617a");
    ball(leg, 0, -0.41, -0.045, 0.29, 0.21, 0.4, dye(3) || milk);
    ball(arm, 0, -0.14, 0, 0.22, 0.4, 0.25, shirt);
    ball(arm, 0, -0.35, 0, 0.21, 0.23, 0.22, skin);
    limbs.push(leg, arm);
  }
  ball(body, 0, 1.31, -0.425, 0.1, 0.047, 0.03, ink);
  if (outfit ? dye(0) : !id || id % 3 === 1) {
    ball(body, 0, 2, 0, 1.02, 0.39, 0.91, dye(0) || shirt);
    ball(body, 0, 1.97, -0.38, 0.98, 0.105, 0.6, dye(0) || shirt);
    paw(body, 0, 2.04, -0.46, 0.2, milk);
  }
  pack(root);
  return {
    root,
    reach(a: number) {
      limbs[1].rotation.x = a;
      limbs[3].rotation.x = a * 0.85;
    },
    walk(t: number, moving: boolean) {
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
    sky.intensity += (0.29 + 0.25 * day + 0.34 * glow - sky.intensity) * k;
    sun.intensity += (0.05 + 0.38 * day + 0.22 * glow - sun.intensity) * k;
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
