import type { Scene } from "@babylonjs/core/scene";

export let safeMode = false;
export function toggleSafeMode() {
  safeMode = !safeMode;
}

let scene: Scene | undefined;
let started = 0,
  last = 0,
  heartbeat = 0;
let operation = "Menu",
  failure = "";
const status = document.getElementById("stage")!;
const stats = document.getElementById("tip")!;
const meter = document.getElementById("progress")!;
export const loading = () => started !== 0;

function snapshot() {
  return {
    operation,
    elapsedMs: Math.round(performance.now() - started),
    meshes: scene?.meshes.length ?? 0,
    materials: scene?.materials.length ?? 0,
    textures: scene?.textures.length ?? 0,
    safeMode,
  };
}
function update() {
  const s = snapshot();
  stats.textContent =
    (safeMode ? "Safe Mode · " : "") +
    (s.elapsedMs / 1000).toFixed(1) +
    "s · " +
    s.meshes +
    " meshes · " +
    s.materials +
    " materials · " +
    s.textures +
    " textures";
}
const show = window.startError;
function fail(reason: string) {
  if (failure) return;
  failure = reason;
  clearInterval(heartbeat);
  clearTimeout(window.watchdog);
  update();
  console.error("Shop loading failed", snapshot(), reason);
  show(operation + " — " + reason);
}
function lost() {
  fail("WebGL context lost. Try Safe Mode.");
}
export function begin() {
  started = last = performance.now();
  clearTimeout(window.watchdog);
  window.startError = (reason) => fail(reason || "Initialization failed");
  document.querySelector("canvas")!.addEventListener("webglcontextlost", lost);
  heartbeat = window.setInterval(update, 500);
}
export function monitor(s: Scene) {
  scene = s;
}
function check() {
  if (failure) throw Error(failure);
}
export async function batch(name: string, force = true) {
  check();
  const now = performance.now();
  if (!force && now - last < 10) return;
  if (operation !== "Menu")
    console.debug(
      "Shop load",
      JSON.stringify({ ...snapshot(), workMs: Math.round(now - last) }),
    );
  operation = name;
  status.textContent = operation + " · " + (meter.style.width || "0%");
  update();
  clearTimeout(window.watchdog);
  window.watchdog = window.setTimeout(
    () => fail("No progress for 60s. Try Safe Mode."),
    60000,
  );
  // Progress milestones get a paint. Repeated work within the same
  // milestone can yield to pending input without waiting a whole frame.
  const scheduler = (
    window as Window & { scheduler?: { yield?: () => Promise<void> } }
  ).scheduler;
  if (!force && scheduler?.yield) await scheduler.yield();
  else
    await new Promise((resolve) =>
      requestAnimationFrame(() => setTimeout(resolve, 0)),
    );
  check();
  last = performance.now();
}
const stages = [
  "Starting WebGL",
  "Loading fonts",
  "Building storefront",
  "Building shop floor",
  "Preparing packing station",
  "Preparing depot",
  "Setting up displays",
  "Lighting and pet models",
  "Restoring furniture",
  "Restoring customers",
  "Drawing first frame",
  "Checking graphics",
  "Ready",
] as const;
export async function progress(name: (typeof stages)[number]) {
  meter.style.width =
    Math.floor((100 * stages.indexOf(name)) / (stages.length - 1)) + "%";
  await batch(name);
}
export function complete() {
  check();
  clearInterval(heartbeat);
  clearTimeout(window.watchdog);
  document
    .querySelector("canvas")!
    .removeEventListener("webglcontextlost", lost);
  started = 0;
  scene = undefined;
}
