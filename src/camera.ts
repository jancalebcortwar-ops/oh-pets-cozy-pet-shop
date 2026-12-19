import { cam, scene, canvas, V, engine } from "./art";
export const clamp = (v: number, a: number, b: number) =>
  Math.min(b, Math.max(a, v));
export const home = () => ({ x: 0, y: 0, z: 1 });
export function controls(
  view: () => ReturnType<typeof home>,
  enabled: () => boolean,
  save: () => void,
  tap: (x: number, y: number) => void,
  drag: (x: number, y: number) => boolean,
  stop: () => void,
  gestureLocked: () => boolean,
  maxX: () => number,
  hold: (x: number, y: number) => void,
  sensitivity: () => number,
  release: (dx: number, dy: number, moved: boolean, cancel: boolean) => boolean,
) {
  const fingers = new Map<number, [number, number]>();
  let moved = false,
    sx = 0,
    sy = 0;
  const gap = () => {
    const [a, b] = [...fingers.values()];
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  };
  // Touch-generated clicks would otherwise target the panel just opened on pointerup.
  canvas.addEventListener("touchstart", (e) => e.preventDefault(), {
    passive: false,
  });
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    sx = e.clientX;
    sy = e.clientY;
    fingers.set(e.pointerId, [sx, sy]);
    moved = fingers.size > 1;
    if (moved) stop();
    else hold(sx, sy);
  };
  canvas.onpointermove = (e) => {
    const a = fingers.get(e.pointerId);
    if (!a) return;
    const x = e.clientX,
      y = e.clientY,
      b = fingers.size === 2 ? gap() : 0;
    fingers.set(e.pointerId, [x, y]);
    if (!moved && Math.hypot(sx - x, sy - y) < 7) return;
    moved = true;
    stop();
    if (!enabled()) return;
    const v = view();
    if (b && gestureLocked()) return;
    if (b) v.z = clamp((v.z * gap()) / b, 0.82, 1.64);
    else if (fingers.size === 1 && !drag(x, y)) {
      v.x = clamp(
        v.x - ((x - a[0]) * 8 * sensitivity()) / innerHeight / v.z,
        -4.8,
        maxX(),
      );
      v.y = clamp(
        v.y + ((y - a[1]) * 7 * sensitivity()) / innerHeight / v.z,
        -1.75,
        1.5,
      );
    }
  };
  canvas.onpointerup = (e) => {
    if (!fingers.delete(e.pointerId)) return;
    stop();
    if (release(e.clientX - sx, e.clientY - sy, moved, false)) return;
    if (!moved) tap(e.clientX, e.clientY);
    else save();
  };
  canvas.onpointercancel = () => {
    fingers.clear();
    release(0, 0, true, true);
    stop();
  };
  window.addEventListener("blur", () => {
    fingers.clear();
    release(0, 0, true, true);
    stop();
  });
  canvas.onwheel = (e) => {
    if (enabled() && !gestureLocked()) {
      const v = view();
      v.z = clamp(v.z - e.deltaY * 0.001, 0.82, 1.64);
      save();
    }
  };
}
const aim = new V(0, 1, 0);
export function frame(
  mode: string,
  v: ReturnType<typeof home>,
  dt: number,
  t: number,
) {
  if (mode === "packing") mode = "till";
  const aspect = engine.getAspectRatio(cam);
  const outside = mode === "menu" || mode === "day";
  const pos =
    mode === "mop"
      ? new V(v.x, 2.7, v.y - 1.1)
      : mode === "petting"
        ? new V(v.x, 1.6, v.y - 2.95)
        : mode === "drawer"
          ? new V(0, 4.26, -3.44)
          : outside
            ? new V(-4.45 + 0.2 * Math.sin(t * 0.35), 5.08, -12.3)
            : mode === "till"
              ? new V(0, 2.56, -3.45)
              : mode === "stock"
                ? new V(0, 1.95, -4.65)
                : new V(v.x, 5.95 + v.y, -10.7);
  const target =
    mode === "mop"
      ? new V(v.x, 0, v.y)
      : mode === "petting"
        ? new V(v.x, 0.55, v.y)
        : mode === "drawer"
          ? new V(0, 1, -2.044)
          : outside
            ? new V(-2.39, 2.02, 0)
            : mode === "till"
              ? new V(0, 1.34, -0.16)
              : mode === "stock"
                ? new V(0, 1.38, 0)
                : new V(v.x, 0.87 + v.y, 0);
  const f =
    mode === "drawer"
      ? 0.86
      : outside
        ? 0.69
        : mode === "stock"
          ? 0.77
          : mode === "till"
            ? 0.81
            : 0.71 / v.z;
  const k = 1 - Math.exp(-dt * 10);
  cam.position.copyFrom(V.Lerp(cam.position, pos, k));
  V.LerpToRef(aim, target, k, aim);
  cam.setTarget(aim);
  cam.fov +=
    (Math.max(f, 2 * Math.atan((Math.tan(f / 2) * 1.7) / aspect)) - cam.fov) *
    k;
}
