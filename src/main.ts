import {
  safeMode,
  toggleSafeMode,
  begin,
  monitor,
  progress,
  complete,
  loading,
  batch,
} from "./loading";
import type { N } from "./art";
import { dirtStep } from "./daily";
import { rowCapacity, capacity, improve, tiers } from "./game";
import { adjust, band, valuations } from "./pricing";
import { stations, rotateStation } from "./game";
import {
  borrow,
  bridge,
  counters,
  laneQueue,
  expand,
  expansions,
  canBuy,
  permitFor,
} from "./game";
import {
  care,
  bank,
  collectReward,
  missions,
  anniversaries,
  happy,
  styles,
} from "./daily";
import {
  required,
  threshold,
  migrateParsedSave,
  upgrade8,
  clockStep,
  totals,
} from "./game";
import { icon } from "./icons";
import { type Worker, collections, licensed } from "./game";
import {
  migrateTeam,
  claim,
  rewards,
  license,
  hire,
  applicants,
  unlock,
  careers,
  titles,
  fabric,
  garments,
  activity,
} from "./team";
let tab = 0,
  dressed = 0,
  previewBody: ReturnType<typeof person> | undefined;
import { upgrade, collect, seal, list, packItem, courierStep } from "./orders";
import { deliveryStep, relocate, groundLimit } from "./game";
import { feedback, reviews, requests } from "./feedback";
import { cashTracker, movementName } from "./cashbook";
import { review, demand } from "./demand";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/fredoka/latin-700.css";
import "@fontsource/nunito/latin-800.css";
import "./style.css";
import {
  fresh,
  migrate,
  goods,
  level,
  kind,
  catalog,
  fixture,
  valid,
  editPlacement,
  sell,
  sells,
  available,
  order,
  transfer,
  fits,
  scan,
  pay,
  sum,
  denominations,
  net,
  tomorrow,
  closeDay,
  earn,
  type Fixture,
  type Game,
  type Ticket,
} from "./game";
import { mix, rustle, sound, settings, configure } from "./sound";

const ui = document.querySelector("main")!,
  key = "ohpets.v9";
const read = (k: string) => {
  try {
    return JSON.parse(localStorage.getItem(k) || "null");
  } catch {
    return null;
  }
};
function readLegacy() {
  const legacy = read("ohpets.v1");
  return legacy ? migrate(legacy) : null;
}
let saved: Game | null = migrateParsedSave(
    read(key) ??
      read("ohpets.v8") ??
      read("ohpets.v7") ??
      read("ohpets.v5") ??
      migrateTeam(
        read("ohpets.v4") ?? upgrade(read("ohpets.v3") ?? readLegacy()),
      ),
  ),
  g = saved ?? fresh("Pawberry Pets");
let mode = "menu",
  modal = "",
  t = 0,
  dirty = false;
const esc = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const money = (n: number) =>
  "₱" + (n / 100).toLocaleString("en-US", { maximumFractionDigits: 2 });
const B = (id: string, text: string, css = "", off = false) =>
  '<button id="' +
  id +
  (id === "fold"
    ? '" aria-label="Shop menu" aria-expanded="' + !folded
    : id === "center"
      ? '" aria-label="Center camera'
      : id === "settings" && mode === "shop"
        ? '" aria-label="Pause and settings'
        : "") +
  '" class="' +
  css +
  '" ' +
  (off ? "disabled" : "") +
  ">" +
  icon(id) +
  text +
  "</button>";
const panel = (s: string, wide = false) =>
  '<section><article class="' +
  (wide ? "wide" : "") +
  '">' +
  s +
  "</article></section>";
const row = (l: string, r: string) =>
  '<div class="row"><span>' + l + "</span><b>" + r + "</b></div>";
const paw =
  '<svg viewBox="0 0 48 44" fill="currentColor"><ellipse cx="6" cy="17" rx="5" ry="7"/><ellipse cx="17" cy="8" rx="5" ry="7"/><ellipse cx="31" cy="8" rx="5" ry="7"/><ellipse cx="42" cy="17" rx="5" ry="7"/><path d="M10 30Q24 8 38 30Q45 45 29 41Q24 39 19 41Q3 45 10 30"/></svg>';
const toast = document.createElement("output");
document.body.append(toast);
let timer = 0;
function say(s: string) {
  if (settings.notifications === "Off") return;
  toast.textContent = s;
  toast.hidden = false;
  clearTimeout(timer);
  timer = window.setTimeout(() => (toast.hidden = true), 2600);
}
toast.hidden = true;
let lastLevel = level(g);
function burst() {
  if (settings.reducedEffects === "On") return;
  if (settings.quality === "Low" || settings.battery === "On") return;
  for (let i = 0; i < 10; i++) {
    const coin = document.createElement("i");
    coin.className = "spark";
    document.body.append(coin);
    const a = (i * Math.PI) / 5;
    coin.animate(
      [
        { transform: "scale(.3)" },
        {
          transform:
            "translate(" +
            Math.cos(a) * 125 +
            "px," +
            Math.sin(a) * 80 +
            "px) rotate(180deg)",
          opacity: 0,
        },
      ],
      { duration: 660 },
    ).onfinish = () => coin.remove();
  }
}
let recordCash = cashTracker(g);
let jobsLeft = 18,
  folded = true,
  tab9 = 2,
  filter9 = 0,
  prior = g.cash,
  cashTimer = 0;
const delta = document.createElement("output");
delta.id = "delta";
delta.hidden = true;
document.body.append(delta);
function save() {
  if (loading() || mode === "menu") return;
  recordCash();
  const count = g.savedRewards.length;
  bank(g, settings.dirt === "On");
  if (g.savedRewards.length > count) {
    say("Mission complete! Claim your reward.");
    if (settings.alerts === "On") sound(780, 0.16);
  }
  if (prior !== g.cash && settings.notifications === "On") {
    delta.textContent =
      (g.cash > prior ? "+" : "−") + money(Math.abs(g.cash - prior));
    delta.style.background = g.cash > prior ? "#198261" : "#be4943";
    delta.hidden = false;
    clearTimeout(cashTimer);
    cashTimer = window.setTimeout(() => (delta.hidden = true), 1800);
  }
  prior = g.cash;
  updateText(document.querySelector("#served"), String(g.log.served));

  if (
    modal === "prices" ||
    modal === "decor" ||
    mode === "edit" ||
    mode === "shop"
  ) {
    ui.querySelectorAll(".live-balance,.chip.cash").forEach((el) =>
      updateText(el, money(g.cash)),
    );
  }
  if (level(g) > lastLevel && settings.alerts === "On") sound(990, 0.4);
  if (level(g) > lastLevel) {
    say(
      lastLevel < 5 && level(g) >= 5
        ? "Hire your first employee · Staff unlocked"
        : lastLevel < 10 && level(g) >= 10
          ? "Phone orders unlocked · Packing bench available"
          : "Level " +
            level(g) +
            (collections.some((c) => c.level === level(g))
              ? " · New license available!"
              : " · New rewards!"),
    );

    burst();
    lastLevel = level(g);
  }
  try {
    localStorage.setItem(key, JSON.stringify(g));
    saved = g;
    return true;
  } catch {
    say("Storage unavailable · progress is in memory only");
    saved = g;
  }
}
// Equal-weight milestones. Yield between CPU-bound builders for a painted frame.
const boot = document.getElementById("boot")!;
if (
  saved &&
  (!Array.isArray(saved.fixtures) ||
    !Array.isArray(saved.boxes) ||
    !Array.isArray(saved.staff) ||
    !Array.isArray(saved.queue) ||
    !Array.isArray(saved.licenses) ||
    typeof saved.name !== "string" ||
    !Number.isFinite(saved.cash))
) {
  saved = null;
  g = fresh("Pawberry Pets");
}
import {
  appeal,
  ornamentArt,
  designCost,
  accents,
  groups,
  sections,
  options,
  applyDesign,
} from "./design";
let section = 0,
  filter = 0,
  sample = -1;
import { thirdSlot } from "./game";
let undoMove: ReturnType<typeof editPlacement>;
function safe(p: Fixture, i: number) {
  const f = g.fixtures[i];
  return (
    !(
      g.phase !== "Morning" &&
      ["Till", "Pack", "Groom", "Pet"].includes(kind(p))
    ) &&
    !(g.dog && dog.uses(p)) &&
    !guests.blocks(p, f) &&
    !workerBlocks(p, f) &&
    !(
      g.phase !== "Morning" &&
      thirdSlot(g, p) &&
      g.trips.length + g.queue.length >= 3
    )
  );
}
let draft: Fixture | null = null,
  editing = -1,
  ghost: N | undefined,
  grid: N | undefined,
  ok = false;
let shelfId = 0,
  bin = 0,
  carton = 0,
  reverse = false,
  hold = false,
  holdTime = 0,
  cart = goods.map(() => 0);
let front: Ticket | undefined,
  prevMode = "";
const shelves = () => g.fixtures.filter((f) => f.bins.length);
let lane = 0;
const ready = (i: number) =>
  guests.ready(g, i) ? laneQueue(g, i)[0] : undefined;
const desk = () => g.fixtures.find((f) => kind(f) === "Till");
const stocked = () =>
  g.fixtures.some((f) => sells(f) && f.bins.some((b) => b.n));
function stop() {
  hold = false;
}
let selected = 0;
const camera = () => (mode === "basement" ? g.lowerCamera : g.camera);
function eta() {
  const n = sum(g.pending.map((d) => d.skus.length - d.done));
  return (
    (g.arrival ? "At the door!  " : "") +
    (n ? n + " boxes · " + Math.ceil(g.pending[0].remaining) + "s" : "")
  );
}
function refresh() {
  room.resize(g.wing);
  const materials = g.design.active.slice();
  if (sample >= 0) materials[Math.floor(sample / 10)] = sample % 10;
  finish(materials, g.wing);
  if (mode === "basement") storage.rebuild(g);
  view.rebuild(g, g.phase === "Morning" ? editing : -1);
  dirty = false;
}
function switchTo(next: string) {
  if (mode === "till") {
    till.leaveView();
    front = undefined;
  }
  sample = -1;
  if (next === "menu") toast.hidden = true;
  if (next !== "mop") cleaner.begin();
  stop();
  modal = "";
  if (next !== "edit") undoMove = undefined;
  mode = next;
  const outside = ["menu", "day"].includes(mode);
  streetView.p.setEnabled(outside);
  storage.p.setEnabled(mode === "basement");
  room.p.setEnabled(
    !outside && !["stock", "till", "basement", "packing"].includes(mode),
  );
  view.stock.setEnabled(mode === "stock");
  if (mode === "till") till ??= checkout();
  till?.p.setEnabled(mode === "till");
  bench.p.setEnabled(mode === "packing");
  if (mode === "packing" && g.phone) bench.show(g.phone);
  grid?.dispose();
  grid = undefined;
  ghost?.dispose();
  ghost = undefined;
  draft = null;
  editing = -1;
  if (mode === "day") streetView.shutter.scaling.y = 1;
  if (mode === "edit") {
    grid = node(room.p);
    for (let i = -3; i <= 3 + g.wing; i++)
      for (let j = -2; j <= 2; j++)
        box(
          grid,
          i * X,
          0.012,
          j * Z,
          X - 0.05,
          0.02,
          Z - 0.05,
          i === -2 && j === 2 ? "#e47668" : "#fff4ce",
        ).visibility = 0.38;
    pack(grid);
  }
  if (["shop", "basement", "edit"].includes(mode)) refresh();
  if (mode === "till") {
    front = ready(lane);
    till.refresh(front);
  }
  if (mode === "stock") {
    focus(true);
    toast.hidden = true;
  }
  if (
    prevMode !== mode &&
    ![prevMode, mode].every((m) => ["shop", "edit"].includes(m)) &&
    settings.reducedEffects !== "On"
  ) {
    canvas.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 370 });
  }
  prevMode = mode;
  save();
  draw();
}
function start(game: Game) {
  if (entered && ui.inert) return;
  if (!entered) {
    entered = true;
    ui.inert = true;
    ui.style.visibility = "hidden";
    boot.hidden = false;
    begin();
    enter(game);
    return;
  }
  activate(game);
}
function activate(game: Game) {
  g = game;
  recordCash = cashTracker(g);
  prior = g.cash;
  jobsLeft = 18;
  tab9 = 2;
  folded = true;
  finish(g.design.active, g.wing);
  dog.reset(g);
  cleaner.begin();
  collecting = !!g.phone?.accepted;
  for (const q of g.queue) {
    q.streak = 0;
    q.last = -10;
  }
  lastLevel = level(g);
  cart.fill(0);
  resetStaff();
  guests.reset(g);
  switchTo(g.phase === "Morning" ? "day" : "shop");
}
function focus(open = false, audible = open) {
  const f = g.fixtures[shelfId];
  if (!f) return;
  carton = clamp(carton, 0, Math.max(0, g.boxes.length - 1));
  view.focus(
    g,
    shelfId,
    bin,
    !collectRow && g.boxes[carton] && fits(f, g.boxes[carton].sku)
      ? carton
      : -1,
    open,
  );
  if (audible) {
    sound(225, 0.12);
    rustle(920, 0.38, 0.33);
  }
}
function stockAt(i: number, fromBox: boolean) {
  if (!shelves().length) return say("Buy a shelf in Edit first");
  collectRow = false;
  if (fromBox) carton = i;
  carton = clamp(carton, 0, Math.max(0, g.boxes.length - 1));
  const a = g.boxes[carton];
  shelfId = fromBox
    ? g.fixtures.findIndex((f) => f.bins.length && a && fits(f, a.sku))
    : i;
  if (shelfId < 0) shelfId = g.fixtures.indexOf(shelves()[0]);
  bin = 0;
  if (!fromBox || !a || !fits(g.fixtures[shelfId], a.sku))
    carton = g.boxes.findIndex((b) => fits(g.fixtures[shelfId], b.sku));
  reverse = false;
  switchTo("stock");
}
function preview() {
  const previous = ok;
  if (!draft) return;
  const fs = g.fixtures.filter((_, i) => i !== editing);
  ok =
    !g.dirt.some((d) => d.x === draft!.x && d.z === draft!.z) &&
    !(draft.x === -3 && draft.z === 2) &&
    valid([...fs, draft], g.wing) &&
    safe(draft, editing);
  // Reposition the preview without re-creating its stock on every tile.
  if (
    ghost &&
    ok === previous &&
    ghost.rotation.y === (draft.r * Math.PI) / 2
  ) {
    ghost.position.set(draft.x * X, 0, draft.z * Z);
    return;
  }
  ghost?.dispose();
  ghost = furniture(room.p, draft, g, "preview");
  for (const part of ghost.getChildMeshes()) part.visibility = 0.68;
  const c = ok ? "#48e399" : "#fb514f";
  box(
    ghost,
    0,
    0.06,
    0,
    1.55 / ghost.scaling.x,
    0.08,
    1.42 / ghost.scaling.z,
    c,
  );
  box(ghost, 0, 0.12, -0.69 / ghost.scaling.z, 0.53, 0.1, 0.28, c);
  const clearance = kind(draft) === "Till" ? 2 : draft.bins.length ? 1 : 0;
  for (let j = 1; j <= clearance; j++)
    box(
      ghost,
      0,
      0.055,
      (-j * (draft.r % 2 ? X : Z)) / ghost.scaling.z,
      1.12 / ghost.scaling.x,
      0.035,
      1.1 / ghost.scaling.z,
      c,
    ).visibility = 0.55;
  draw();
}
function select(f: Fixture, i = -1) {
  ghost?.dispose();
  ghost = undefined;
  editing = i;
  draft = { ...f };
  refresh();
  preview();
}
function which(x: number, y: number) {
  const hit = scene.pick(
    x,
    y,
    (m) =>
      m.isPickable &&
      m.isEnabled() &&
      m.isVisible &&
      !m.name.includes("flying"),
  );
  let a = hit?.pickedMesh as import("@babylonjs/core/node").Node | null;
  if (mode === "stock") {
    for (let part = a; part; part = part.parent)
      if (part.name === "leftRack" || part.name === "rightRack")
        return part.name;
  }
  const pattern =
    mode === "stock"
      ? /^(row|tag|rack|held)\d+$/
      : /^(spot|pup|f|b|item|parcel|switch|cash)\d+$/;
  while (a && !pattern.test(a.name)) a = a.parent;
  return a?.name || "";
}
let sweeping = false,
  pressed = "",
  acted = false,
  priced = 0,
  priceDraft: Game;
function drag(x: number, y: number) {
  if (mode === "shop" && (sweeping || g.dirt.length)) {
    const count = g.dirt.length;
    if (cleaner.sweep(g, x, y)) {
      sweeping = true;
      rustle(1300, 0.12);
      if (count > g.dirt.length) {
        sound(915);
        burst();
        say("Sparkling clean · +2 XP");
      }
    }
    return sweeping;
  }
  if (mode === "mop") {
    if (cleaner.scrub(g, x, y, t)) {
      sound(915);
      burst();
      say("Sparkling clean · +2 XP");
      switchTo("shop");
    } else updateText(document.querySelector("#coverage"), coverage());
    return true;
  }
  if (mode === "petting") {
    if (t - lastStroke > 0.7 && which(x, y) === "pup0") {
      care(g, "stroke");
      dog.react("stroke", g);
      sound(730, 0.08);
      lastStroke = t;
      save();
      draw();
    }
    return true;
  }

  if (mode !== "edit" || !draft) return false;
  const hit = scene.pick(x, y, (m) => m.parent?.name === "floor");
  if (hit?.pickedPoint) {
    const a = clamp(Math.round(hit.pickedPoint.x / X), -3, 3 + g.wing),
      b = clamp(Math.round(hit.pickedPoint.z / Z), -2, 2);
    if (a !== draft.x || b !== draft.z) {
      draft.x = a;
      draft.z = b;
      preview();
    }
  }
  return true;
}
let collecting = false,
  station = 0,
  collectRow = false;
function tap(x: number, y: number) {
  if (
    modal ||
    mode === "mop" ||
    mode === "petting" ||
    (mode === "edit" && drag(x, y))
  )
    return;
  const id = which(x, y),
    i = Number(id.replace(/\D/g, ""));
  if (mode === "till" && front?.drawer && id.startsWith("cash")) {
    document.getElementById("coin" + i)?.click();
    return;
  }
  if (mode === "shop" && id.startsWith("spot")) {
    cleaner.begin(g.dirt[i]);
    return switchTo("mop");
  }
  if (mode === "shop" && id === "pup0") {
    modal = "pet";
    return draw();
  }
  if (id === "switch0") return toggleLight();
  if (mode === "packing" && id.startsWith("parcel")) {
    if (packItem(g, i)) {
      bench.toss(i);
      sound(520);
      save();
      draw();
    }
    return;
  }
  if (
    mode === "till" &&
    front &&
    id.startsWith("item") &&
    scan(front, i, t, settings.window)
  ) {
    till.fly(i);
    sound(660 + front.streak * 36, 0.09);
    if (front.streak % 5 === 0) {
      sound(1200, 0.24);
      burst();
    }
    save();
    draw();
  } else if (id.startsWith("f") && mode === "edit") select(g.fixtures[i], i);
  else if (mode === "basement" && id.startsWith("b")) {
    selected = i;
    modal = "inspect";
    draw();
  } else if (mode === "shop" && id.startsWith("b")) stockAt(i, true);
  else if (mode === "shop" && id.startsWith("f")) {
    const f = g.fixtures[i];
    if (kind(f) === "Pack") {
      if (!g.phone?.accepted) return say("Accept a call in Notebook first");
      if (g.phone.sealed) return say("Courier on the way");
      if (g.phone.items.some((a) => a.state === "wanted"))
        return say("Collect all listed items first");
      station = i;
      return switchTo("packing");
    }
    if (collecting && g.phone?.accepted && sells(f)) {
      let part = scene.pick(x, y)?.pickedMesh as
        | import("@babylonjs/core/node").Node
        | null;
      while (part && !part.name.startsWith("row")) part = part.parent;
      if (!part) {
        shelfId = i;
        bin = 0;
        collectRow = true;
        return switchTo("stock");
      }
      if (collect(g, f, Number(part.name.slice(3)))) {
        dirty = true;
        save();
        sound(470);
        draw();
      } else say("Tap a listed product on its shelf");
      return;
    }
    if (f.bins.length) {
      stockAt(i, false);
    } else if (kind(f) === "Till") {
      lane = counters(g).indexOf(f);
      switchTo("till");
    }
  }
}
let flying: N | undefined,
  age = 0;
function moveItem() {
  const f = g.fixtures[shelfId],
    a = g.boxes[carton],
    sku = reverse ? f.bins[bin].sku : a?.sku;
  if (!transfer(g, f, bin, carton, reverse)) {
    stop();
    say(reverse ? "This row is empty" : "Check box, shelf type and space");
    return;
  }
  if (
    (!reverse && (!a.n || f.bins[bin].n >= rowCapacity(f, bin))) ||
    (reverse && !f.bins[bin].n)
  )
    stop();
  if (reverse)
    carton = Math.max(
      0,
      g.boxes.findLastIndex((b) => b.sku === sku),
    );
  focus();
  sound(390 + f.bins[bin].n * 70);
  flying?.dispose();
  flying = node(view.stock, 0, 0, 0, "held0");
  bag(flying, 0, 0, 0, sku);
  age = 0;
  save();
  draw();
}
function hint() {
  if (g.phase === "Closing")
    return g.phone?.sealed
      ? "Waiting for courier"
      : g.queue.length
        ? "Finish the queue at Till"
        : "Shoppers finishing up";
  if (!g.fixtures.some(sells)) return "Edit · Place your first display shelf";
  if (!desk()) return "Edit · Add a till with two clear spaces in front";
  if (!stocked())
    return g.pending.length
      ? "Your order is on its way"
      : g.boxes.length
        ? "Tap a box, then hold a shelf row"
        : "Wholesaler · Order a box of food";
  if (g.phase === "Morning")
    return "Ready · ₱25/day + lights ₱1.20/h · B1 ₱0.60/h";
  const i = counters(g).findIndex((_, i) => guests.ready(g, i));
  return i >= 0 ? "Till " + (i + 1) + " · A shopper is ready" : "";
}
function checkoutUI() {
  const q = front,
    exit =
      B("back", "Exit Till", "light") +
      (counters(g).length > 1 ? B("lane", "Till " + (lane + 1) + " ›") : "");
  if (!q)
    return (
      '<footer><div class="hint">Waiting for Customer...</div>' +
      exit +
      "</footer>"
    );
  const n = q.scan.filter(Boolean).length,
    total = sum(q.prices.filter((_, i) => q.scan[i]));
  let s =
    '<header><div class="chip">' +
    names[q.who] +
    " · " +
    n +
    "/" +
    q.items.length +
    " scanned · " +
    (q.items.length - n) +
    ' left</div><div class="chip cash">' +
    money(total) +
    "</div>" +
    exit +
    "</header>";
  if (n < q.items.length)
    return (
      s +
      '<footer><span class="hint">Tap each product</span><b id="combo"></b><span class="chip">Bag ' +
      (1 + Math.floor(n / 5)) +
      "</span></footer>"
    );
  const due = q.amount - q.total;
  if (!q.drawer)
    return (
      s +
      '<footer><div class="hint">' +
      q.method +
      " · " +
      money(q.amount) +
      "</div>" +
      B("pay", due ? "Open drawer" : "Confirm " + q.method) +
      "</footer>"
    );
  return (
    s +
    '<div class="drawer"><div class="row">Total ' +
    money(q.total) +
    " · Cash " +
    money(q.amount) +
    (settings.difficulty === "Cozy" ? " · Due " + money(due) : "") +
    '<b id="selected">Selected ' +
    money(sum(q.change)) +
    '</b></div><div class="notes">' +
    denominations
      .map((v, i) => B("coin" + i, money(v), i < 8 ? "coin" : "bill"))
      .join("") +
    '</div><div class="strip">' +
    (q.change.map(money).join(" + ") ||
      "Tap denominations to count out change") +
    '</div><div class="bar">' +
    B("keypad", "Keypad", "light") +
    B("undo", "Undo", "light") +
    B("reset", "Reset", "light") +
    B("give", "Give change") +
    "</div></div>"
  );
}
function updateText(el: Element | null, text: string) {
  if (el && el.textContent !== text) el.textContent = text;
}
function updateCart() {
  const cost = sum(cart.map((n, i) => n * goods[i].cost * goods[i].size));
  const button = document.querySelector<HTMLButtonElement>("#checkout")!;
  updateText(button, "Order " + money(cost));
  const off = g.phase === "Report" || !cost || cost > g.cash;
  if (button.disabled !== off) button.disabled = off;
  updateText(
    document.querySelector("#capacity"),
    "B1 · " + g.boxes.filter((b) => b.basement).length + "/" + g.racks * 6,
  );
  updateText(document.querySelector("#budget"), money(g.cash));
  goods.forEach((a, i) => {
    updateText(document.getElementById("qty" + i), String(cart[i]));
    updateText(document.getElementById("sell" + i), money(g.prices[i]));
    updateText(
      document.getElementById("margin" + i),
      money(g.prices[i] - a.cost),
    );
    updateText(document.getElementById("stock" + i), inventory(i).label);
  });
}
let drawerTicket: Ticket | undefined;
// A resume tap can land between two frames. Exclude the part of that frame
// spent in a blocking menu or in morning preparation.
let openedAt: number | undefined;
function draw() {
  if (modal || g.phase !== "Open" || mode === "menu" || mode === "day")
    openedAt = undefined;
  else openedAt ??= performance.now() / 1000;

  document.body.classList.toggle("reduced", settings.reducedEffects === "On");
  if (
    modal === "prices" &&
    ui.querySelector(".quote") &&
    !ui.querySelector("#confirmPrice")
  )
    return;
  if (modal === "order" && ui.querySelector("#checkout")) {
    updateCart();
    return;
  }
  if (
    mode === "till" &&
    front?.drawer &&
    front === drawerTicket &&
    ui.querySelector(".drawer")
  ) {
    updateText(
      document.querySelector("#selected"),
      "Selected " + money(sum(front.change)),
    );
    updateText(
      document.querySelector(".strip"),
      front.change.map(money).join(" + ") ||
        "Tap denominations to count out change",
    );
    return;
  }
  drawerTicket = mode === "till" && front?.drawer ? front : undefined;
  let s = "";
  if (mode === "menu")
    s =
      '<div class="title"><h1><span>Oh!</span> Pets' +
      paw +
      "</h1><h2>Cozy Pet Shop</h2>" +
      B("new", paw + "New Game") +
      B("continue", "Continue Game", "light", !saved) +
      B("settings", "Settings · v0.9.2", "light") +
      B(
        "safeMode",
        "Safe Mode · " + (safeMode ? "On" : "Off"),
        safeMode ? "" : "light",
      ) +
      "</div>";
  else if (mode === "mop" || mode === "petting")
    s =
      "<header>" +
      B("back", "Done", "light") +
      '<div class="chip" id="coverage">' +
      (mode === "mop"
        ? coverage()
        : "Swipe to pet · Friendship " + g.dog?.bond) +
      "</div></header>";
  else if (mode === "day")
    s =
      '<div class="title">' +
      panel(
        "<h3>" +
          esc(g.name) +
          "</h3>Day " +
          g.day +
          " · " +
          money(g.cash) +
          B("back", "Start Day") +
          B("settings", "Settings", "light") +
          B("daily", "Daily rewards" + badge(+canClaim()), "light"),
      ) +
      "</div>";
  else if (mode === "packing" && g.phone) {
    const o = g.phone,
      k = o.items.filter((a) => a.state === "packed").length;
    s =
      '<header><div class="chip">' +
      o.customer +
      " · " +
      k +
      "/" +
      o.items.length +
      " packed</div>" +
      B("back", "Back", "light") +
      '</header><footer><div class="hint">Tap each item to pack</div>' +
      B("seal", "Seal package", "", k !== o.items.length || o.sealed) +
      "</footer>";
  } else if (mode === "basement")
    s =
      "<header>" +
      B("settings", "Settings", "light") +
      '<div class="chip">B1 · Stockroom</div><div class="chip cash">' +
      money(g.cash) +
      "</div>" +
      B("center", "◎", "round light") +
      "</header><footer>" +
      B("boxes", "Inventory · " + g.boxes.length) +
      B("order", "Wholesaler", "light") +
      B("rack", "Rack ₱800", "", g.racks >= 3 || g.cash < 80000) +
      "</footer>";
  else if (mode === "till") s = checkoutUI();
  else if (mode === "stock" && collectRow && g.phone)
    s =
      '<header><div class="chip">' +
      list(g.phone) +
      "</div>" +
      B("back", "Back") +
      '</header><footer><div class="hint">Tap a row to collect one item</div></footer>';
  else if (mode === "stock") {
    const f = g.fixtures[shelfId],
      b = f.bins[bin];
    const tray = g.boxes
      .map((a, i) =>
        fits(f, a.sku)
          ? B(
              "tray" + i,
              thumb(a.sku, true) + goods[a.sku].name + " × " + a.n,
              i === carton && !reverse ? "" : "light",
            )
          : "",
      )
      .join("");
    s =
      "<header>" +
      B(
        "reverse",
        reverse ? "Taking back ✓" : "Take Back",
        reverse ? "coral" : "light",
      ) +
      '<span class="chip">Row ' +
      (bin + 1) +
      " · " +
      b.n +
      "/" +
      rowCapacity(f, bin) +
      ' · Swipe shelves · Tap outside to leave</span></header><footer class="tray">' +
      (tray ||
        '<span class="chip">No matching boxes · Take Back to unpack a row</span>') +
      "</footer>";
  } else if (mode === "edit") {
    s =
      "<header>" +
      B("back", "Done", "light") +
      (!draft ? B("decor", "Decor") : "") +
      (!draft && g.phase === "Morning" ? B("expand", "Expand Shop") : "") +
      (!draft && undoMove ? B("undoMove", "Undo") : "") +
      '<div class="chip">' +
      (draft
        ? catalog[draft.type].name +
          (ok ? " · Drag to place" : " · Check access")
        : "Choose furniture or tap a placed item") +
      '</div><div class="chip cash">' +
      money(g.cash) +
      "</div></header>";
    if (draft)
      s +=
        "<footer>" +
        B("cancel", "Cancel", "light") +
        B("rotate", "Rotate") +
        (editing >= 0 && draft.bins.length
          ? B("restockShelf", "Restock") +
            B(
              "improve",
              "Lv " +
                draft.tier +
                " · " +
                sum(draft.bins.map((b) => b.n)) +
                "/" +
                capacity(draft) +
                (tiers[draft.tier]
                  ? " → " +
                    capacity(draft, draft.tier + 1) +
                    " · " +
                    money(tiers[draft.tier][2]) +
                    " Lv " +
                    tiers[draft.tier][1]
                  : " Deluxe"),
              "",
              !tiers[draft.tier] ||
                level(g) < tiers[draft.tier][1] ||
                g.cash < tiers[draft.tier][2],
            )
          : "") +
        (editing >= 0 && (draft.bins.length || kind(draft) === "Decor")
          ? B("storeItem", "Store")
          : "") +
        (editing >= 0 && g.phase === "Morning" && !g.fixtures[editing].free
          ? B("sell", "Sell 75%", "coral")
          : "") +
        B(
          "place",
          editing < 0
            ? g.stored.some((s) => s.id === draft!.id)
              ? "Place"
              : "Buy " + money(catalog[draft.type].price)
            : "Move",
          "",
          !ok,
        ) +
        "</footer>";
    else
      s +=
        '<div class="catalog">' +
        g.stored
          .map((f, i) =>
            B(
              "stored" + i,
              thumb(f.type, false) + "Owned · " + catalog[f.type].name,
              "light",
            ),
          )
          .join("") +
        catalog
          .slice(0, 29)
          .map((a, i) => ({ a, i }))
          .sort((x, y) => Number(y.i === 19) - Number(x.i === 19))
          .map(({ a, i }) =>
            !g.heritage && i < 3
              ? ""
              : B(
                  "buy" + i,
                  thumb(i, false) +
                    a.name +
                    "<small>" +
                    money(a.price) +
                    " · " +
                    (a.cap ? 3 * a.cap + " slots" : a.kind) +
                    " · 1 tile " +
                    (permitFor(i) >= 0 ? collections[permitFor(i)].name : "") +
                    (level(g) < a.level ? " · Lv " + a.level : "") +
                    "</small>",
                  "light",
                  !canBuy(g, i),
                ),
          )
          .join("") +
        "</div>";
  } else {
    const m = missions(g, settings.dirt === "On")
      .slice(0, 4)
      .find((a) => a.value < a.target);
    const record = Math.max(
      g.log.served,
      ...g.history.map((d) => d.log.served),
    );
    const jobs = g.phase === "Closing" && settings.jobs === "On";
    s =
      '<header class="hud"><div>' +
      B("settings", "Ⅱ", "round") +
      B("levelInfo", xpMeter(), "light") +
      B("stars", "★ " + g.rating.toFixed(1), "light") +
      "<br>" +
      B(
        "missionsTop",
        m ? m.title + " · " + m.value + "/" + m.target : "Missions ✓",
        "light",
      ) +
      '</div><div class="center9"><span class="chip">Day ' +
      g.day +
      ' · <b id="clock">' +
      clock() +
      '</b>  /  <span id="served">' +
      g.log.served +
      "</span> served · Best " +
      record +
      "</span>" +
      B(
        "toggle",
        g.phase === "Morning"
          ? "Open shop"
          : g.phase === "Closing"
            ? "Closing"
            : "Close shop",
        g.phase === "Morning" ? "" : "coral",
        g.phase === "Closing",
      ) +
      '</div><div><span class="chip cash">' +
      money(g.cash) +
      "</span>" +
      B("center", "◎", "light round") +
      "</div></header>" +
      '<footer class="dock">' +
      B("till", "Till", "coral") +
      B("order", "Wholesaler", "light") +
      '<span class="space"></span>' +
      B("staff", "Staff", "light") +
      B("book", "Notebook", "light") +
      B("edit", "Edit") +
      "</footer>" +
      '<div class="actions">' +
      (g.boxes.length ? B("boxes", "Boxes · " + g.boxes.length, "light") : "") +
      "</div>" +
      (jobs
        ? '<div class="guide closingJobs">Closing jobs · ' +
          B(
            "lightsJob",
            g.lamps[0] ? "Lights off" : "Lights ✓",
            "light",
            !g.lamps[0],
          ) +
          (g.dog
            ? B("petJob", g.dog.food >= 85 ? "Fed ✓" : "Pet care", "light")
            : "") +
          (shelves().some((f) => f.bins.every((b) => !b.n))
            ? B(
                "checkShelves",
                g.log.claims.includes("shelves reviewed")
                  ? "Shelves ✓"
                  : "Check shelves",
                "light",
              )
            : "") +
          (g.dirt.length ? " Mop × " + g.dirt.length : " Floor ✓") +
          (guests.empty() ? B("finishJobs", "Receipt") : "") +
          "</div>"
        : hint()
          ? '<div class="guide">' + hint() + "</div>"
          : "");
  }
  if (g.phase === "Report" && mode === "shop") s = modal ? "" : report();
  if (["shop", "basement"].includes(mode) && g.phase !== "Report")
    s +=
      '<div class="floors">' +
      B("lift", mode === "shop" ? "G ↓ B1" : "B1 ↑ G", "light") +
      '</div><span id="eta">' +
      eta() +
      "</span>";
  if (
    mode === "shop" &&
    g.phase !== "Report" &&
    level(g) >= 10 &&
    g.phone?.accepted &&
    !g.phone.sealed
  ) {
    const need = g.phone.items.some((a) => a.state === "wanted");
    s +=
      '<div class="checklist">' +
      list(g.phone) +
      (need
        ? B(
            "collect",
            collecting ? "Collecting · tap rows" : "Collect",
            "light",
          )
        : " · Tap the packing bench") +
      "</div>";
  }
  if (["edit", "shop", "basement"].includes(mode) && g.phase !== "Report")
    s +=
      '<div class="tools">' +
      (mode === "shop"
        ? B(
            "fold",
            (folded ? "☰" : "‹ Hide") +
              badge(folded ? unread() + g.savedRewards.length : 0),
            "light",
          )
        : "") +
      (mode === "shop" && folded
        ? ""
        : (mode === "shop"
            ? B("missions", "Missions" + badge(g.savedRewards.length)) +
              B("mail", "Mail" + badge(unread()), "light") +
              B("pet", paw + (g.dog ? "Care" : "Adopt"), "light") +
              B("daily", "Rewards", "light")
            : "") +
          B("plan", "Plan", "light") +
          B(
            "lights",
            "Light " + (g.lamps[+(mode === "basement")] ? "on" : "off"),
            "light",
          )) +
      "</div>";
  if (modal === "dress") s = "";
  if (sample >= 0) {
    const k = Math.floor(sample / 10),
      a = options[k][sample % 10],
      cost = designCost(g, sample);
    s =
      "<footer>" +
      B("discardFinish", "Cancel", "light") +
      '<span class="chip">' +
      a.name +
      " · " +
      '<span class="live-balance">' +
      money(g.cash) +
      "</span>" +
      "</span>" +
      B("restoreFinish", "Restore previous", "light") +
      B(
        "applyFinish",
        cost ? "Buy & apply " + money(cost) : "Apply",
        "",
        cost > g.cash,
      ) +
      "</footer>";
  } else if (modal) s += dialog();
  previewBody?.root.dispose();
  previewBody = undefined;
  if (modal === "dress") {
    const w = g.staff[dressed];
    previewBody = person(room.p, w.look, w.outfit);
    previewBody.root.parent = cam;
    previewBody.root.position.set(-1.12, -1.12, 3.55);
    previewBody.root.rotation.x = -0.25;
  }

  if (!modal && g.phase === "Closing" && mode !== "menu")
    s +=
      '<div id="closing" class="chip" ' +
      (mode === "till" ? 'style="top:auto;bottom:4%"' : "") +
      ">" +
      closingText() +
      "</div>";
  const offset = ui.querySelector(".tray")?.scrollLeft;
  ui.innerHTML = s;
  const tray = ui.querySelector(".tray");
  if (tray && offset) tray.scrollLeft = offset;
}
function closingText() {
  return "Closing · " + guests.count() + " remaining";
}
function clock() {
  const n = Math.floor((g.minutes + 1e-7) / 10) * 10;
  return (Math.floor(n / 60) % 24) + ":" + String(n % 60).padStart(2, "0");
}
function thumb(i: number, product: boolean) {
  const c = product
    ? goods[i].color
    : [pine, "#df8846", "#849cda", "#de7868"][i % 4];
  const wrap = (shape: string) =>
    '<svg viewBox="0 0 64 48" fill="' +
    c +
    '" stroke="#734831" stroke-width="1.6" stroke-linejoin="round"><ellipse cx="32" cy="43" rx="25" ry="3" fill="#dfa979" stroke="none"/>' +
    shape +
    "</svg>";
  if (product) {
    const shape = goods[i].shape;
    const outline =
      shape === "bottle"
        ? "M26 4h12v8l6 5v24H20V17l6-5Z"
        : shape === "bowl"
          ? "M10 20h44l-6 18H16z"
          : shape === "can"
            ? "M16 14h32v26H16z"
            : "M14 5h36l-3 4 4 32H13l4-32z";
    return wrap(
      (shape === "ball"
        ? '<circle cx="32" cy="24" r="18"/>'
        : '<path d="' + outline + '"/>') +
        '<circle cx="32" cy="26" r="9" fill="#fff8da"/><path stroke="none" d="M27 29Q32 18 37 29Z"/><circle stroke="none" cx="29" cy="23" r="1.5"/><circle stroke="none" cx="35" cy="23" r="1.5"/>',
    );
  }
  if (i >= 29) return wrap(ornamentArt(i - 29));
  if (i === 16)
    return wrap(
      '<path d="M32 29Q5 0 26 9L32 20Q34 -5 44 8L39 20Q60 8 46 25Z"/><path fill="#f49c73" d="M20 25h24l-4 17H24Z"/>',
    );
  if (i === 17)
    return wrap(
      '<ellipse cx="32" cy="29" rx="27" ry="12"/><ellipse cx="32" cy="29" rx="21" ry="8" fill="#ffe1ac"/>',
    );
  if (!catalog[i].cap)
    return wrap(
      '<path d="M9 24h46v17H9Z"/><path fill="#fdc384" d="M6 19h52v6H6z"/><rect x="34" y="4" width="20" height="15" rx="3" fill="#396e62"/><circle cx="31" cy="33" r="5" fill="#fff8db"/>',
    );
  if (i === 26)
    return wrap(
      '<ellipse cx="32" cy="29" rx="26" ry="13" fill="#ed9390"/><ellipse cx="32" cy="24" rx="20" ry="9" fill="#fff2ce"/>',
    );
  if (i === 27 || i === 28)
    return wrap(
      '<path d="M13 16h38l6 19Q32 44 7 35Z" fill="#f79073"/><ellipse cx="32" cy="16" rx="19" ry="7" fill="' +
        (i === 27 ? "#b47644" : "#65c7ee") +
        '"/>',
    );
  const width = 25 + catalog[i].cap * 5,
    x = 32 - width / 2;
  return wrap(
    '<rect x="' +
      x +
      '" y="5" width="' +
      width +
      '" height="37" rx="3"/>' +
      [14, 25, 36]
        .map(
          (y) =>
            '<rect x="' +
            (x + 3) +
            '" y="' +
            y +
            '" width="' +
            (width - 6) +
            '" height="4" fill="#ffe8ae"/>',
        )
        .join(""),
  );
}
function receipt(l: Game["log"], cash: number) {
  const a = totals(l),
    profit = net(l);
  const lines = (list: [string, number][]) =>
    list.map(([k, n]) => row(k, money(n))).join("");
  return (
    '<div class="slip"><h4>Income</h4>' +
    lines([
      ["Product sales", l.sales],
      ["Online", l.orders],
      ["Grooming", l.services],
      ["Tips", l.tips],
      ["Combos", l.bonus],
      ["Missions", l.rewards || 0],
      ["Total income", a.income],
    ]) +
    "<h4>Expenses</h4>" +
    lines([
      ["Cost sold", l.cost],
      ["Wages", l.wages],
      ["Power", l.electricity || 0],
      ["Pet care", l.care || 0],
      ["Operations & training", l.expenses],
      ["Total expenses", a.expenses],
    ]) +
    '<h3 style="color:' +
    (profit < 0 ? "#b04438" : "#207760") +
    '">' +
    (profit < 0 ? "Net loss " : "Net profit ") +
    money(profit) +
    '</h3></div><div class="slip"><h4>Cash flow</h4>' +
    (l.partial || l.opening === undefined
      ? "Earlier build · incomplete cash records"
      : lines([
          ["Opening", l.opening],
          ["Received", a.received],
          ["Including resale", l.resale],
          ["Including gifts", l.gifts],
          ...(l.borrowed ? [["Advance", l.borrowed] as [string, number]] : []),
          ...(l.repaid ? [["Repaid", l.repaid] as [string, number]] : []),
          ["Spent", a.spent],
          ["Wholesale", l.wholesale],
          ["Fixtures & clothing", l.furniture],
          ["Licenses", l.permits],
          ["Expansion", l.expansion],
          ["Paid expenses", a.expenses - l.cost - l.care],
        ])) +
    lines([["Closing cash", cash]]) +
    "<h4>Cash transactions</h4>" +
    (l.movements
      ?.map(([minute, key, amount]) =>
        row(
          Math.floor(minute / 60) +
            ":" +
            String(minute % 60).padStart(2, "0") +
            " · " +
            movementName(key),
          (amount < 0 ? "−" : "+") + money(Math.abs(amount)),
        ),
      )
      .join("") || "No itemized transactions recorded.") +
    "</div>"
  );
}
function report() {
  const l = g.log,
    a = totals(l),
    missing = demand(g.reviews)
      .filter((r) => r.miss)
      .sort((a, b) => b.miss - a.miss)
      .slice(0, 3);
  const line = (name: string, n: number) =>
    row(
      name,
      '<span style="color:' +
        (n < 0 ? "#ba423d" : n > 0 ? "#14765b" : "inherit") +
        '">' +
        (n < 0 ? "−" : "") +
        money(Math.abs(n)) +
        "</span>",
    );
  return panel(
    '<div class="receipt9"><div><h3>' +
      esc(g.name) +
      " · Day " +
      g.day +
      "</h3>" +
      row(
        "Items · Served · Rating",
        sum(l.sold) + " · " + l.served + " · ★ " + g.rating.toFixed(1),
      ) +
      line("Sales & online", l.sales + l.orders) +
      line("Other income", a.income - l.sales - l.orders) +
      line("Cost of items sold", -l.cost) +
      line("Electricity", -l.electricity) +
      line("Wages", -l.wages) +
      line("Pet care", -l.care) +
      line("Operations", -l.expenses) +
      line("Operating profit", net(l)) +
      "<small>Cash spent · separate from profit</small>" +
      line("Restocking", -l.wholesale) +
      line("Other spending", l.wholesale - a.spent) +
      "</div><div><h3>Tomorrow</h3>" +
      row(
        "Incoming boxes",
        String(sum(g.pending.map((d) => d.skus.length - d.done))),
      ) +
      row(
        "Empty displays",
        String(shelves().filter((f) => !f.bins.some((b) => b.n)).length),
      ) +
      '<div class="wanted">Most requested & missing<br>' +
      (missing.map((r) => goods[r.sku].name + " × " + r.miss).join("<br>") ||
        "None today") +
      "</div>" +
      xpMeter() +
      "<p>" +
      B("openNotes", "Notebook", "light") +
      B("next", "End the Day", "coral") +
      "</p></div></div>",
    true,
  );
}
function countdown() {
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  return new Date(Math.max(0, midnight.getTime() - Date.now()))
    .toISOString()
    .slice(11, 19);
}
function rewardTick() {
  if (!document.hidden && modal === "daily") {
    if (canClaim() && document.querySelector("#countdown")) draw();
    else updateText(document.querySelector("#countdown"), countdown());
  }
}
function notes() {
  const back = B("resume", "Close", "light");
  if (modal === "daily")
    return panel(
      back +
        '<h3>Seven days at Oh! Pets</h3><div class="days9">' +
        rewards
          .map(
            (r, i) =>
              '<div class="' +
              (i < g.logins.length
                ? "claimed"
                : i === g.logins.length && canClaim()
                  ? "today"
                  : "") +
              '">Day ' +
              (i + 1) +
              "<br>" +
              paw +
              "<br>₱" +
              r +
              "<br>" +
              (i < g.logins.length
                ? "✓"
                : i === g.logins.length && canClaim()
                  ? "Ready"
                  : "Locked") +
              "</div>",
          )
          .join("") +
        "</div>" +
        (canClaim()
          ? B("claim", "Claim ₱" + rewards[g.logins.length])
          : g.logins.length < 7
            ? 'Next reward in <b id="countdown">' + countdown() + "</b>"
            : "All seven claimed"),
      true,
    );
  if (modal === "levelInfo")
    return panel(
      back +
        "<h3>Shop level · " +
        xpMeter() +
        " XP</h3>Staff at level 5 · Online orders at level 10<h4>Product licenses</h4>" +
        collections
          .map((a) =>
            row(
              a.name,
              licensed(g, a.ids[0])
                ? "Owned"
                : (level(g) >= a.level ? "Available" : "Lv " + a.level) +
                    " · " +
                    money(a.fee),
            ),
          )
          .join("") +
        "<h4>Expansion</h4>" +
        expansions
          .map((a, i) =>
            row("Lv " + a.level, i * 2 < g.wing ? "Owned" : money(a.price)),
          )
          .join(""),
    );
  const days = [
    ...g.history.filter((s) => s.day !== g.day),
    { day: g.day, log: g.log, cash: g.cash, reviews: g.reviews },
  ];
  const today = days.at(-1)!;
  if (modal === "stars") {
    const latest = days.flatMap((d) => d.reviews).slice(-10);
    const favorable = latest.filter((v) => v.stars >= 4).length;
    const satisfaction = latest.length
      ? Math.round((sum(latest.map((a) => a.stars)) * 20) / latest.length) + "%"
      : "Awaiting reviews";
    return panel(
      back +
        "<h3>Neighborhood · ★ " +
        g.rating.toFixed(2) +
        ' <progress value="' +
        g.rating +
        '" max="5"></progress></h3>' +
        '<div class="neighborhood"><div><h4>Recent feedback</h4>' +
        row("Satisfaction", satisfaction) +
        row("4–5 stars", String(favorable)) +
        row("1–3 stars", String(latest.length - favorable)) +
        "</div><div><h4>Service goals</h4>" +
        row("Today", g.log.served + "/10") +
        row(
          "Last seven shop days",
          sum(days.slice(-7).map((s) => s.log.served)) + "/70",
        ) +
        row("All customers served", String(g.lifetime.served + g.log.served)) +
        "</div></div><p>Keep shelves filled, prices fair and floors clean. Short waits and accurate change help your rating.</p>" +
        days
          .slice()
          .reverse()
          .filter((d) => d.reviews.length)
          .slice(0, 3)
          .map((d) => reviews({ ...d, reviews: d.reviews.slice(-10) }))
          .join(""),
      true,
    );
  }
  const tabs = [
    "Product Album",
    "Regular Customers",
    "Diary",
    "Customer Reviews",
    "Product Demand",
    "Financial History",
  ];
  let body = "";
  if (tab9 === 0) {
    const tiers = ["All", "Best sellers", "Bronze", "Silver", "Gold"];
    const cards = goods.map((a, i) => ({
      a,
      i,
      n: sum(days.map((d) => d.log.sold[i] || 0)),
    }));
    if (filter9 === 1) cards.sort((a, b) => b.n - a.n);
    body =
      tiers
        .map((name, i) => B("tier" + i, name, i === filter9 ? "" : "light"))
        .join("") +
      '<div class="album">' +
      cards
        .map(({ a, i, n }) => {
          const rank = n >= 100 ? 4 : n >= 50 ? 3 : n >= 10 ? 2 : 0;
          if ((filter9 >= 2 && rank !== filter9) || (filter9 === 1 && !n))
            return "";
          return (
            "<div>" +
            thumb(i, true) +
            a.name +
            "<br>" +
            n +
            " sold · " +
            (rank
              ? tiers[rank]
              : n || licensed(g, i)
                ? "Discovered"
                : "Undiscovered") +
            '<br><progress max="' +
            (n < 10 ? 10 : n < 50 ? 50 : 100) +
            '" value="' +
            n +
            '"></progress></div>'
          );
        })
        .join("") +
      "</div>";
  } else if (tab9 === 1)
    body = names.map((n, i) => row(n, g.friends[i] + " purchases")).join("");
  else if (tab9 === 2)
    body =
      g.phase === "Report"
        ? days
            .slice()
            .reverse()
            .map((d) =>
              row(
                "Day " + d.day,
                d.log.served + " served · " + sum(d.log.sold) + " items",
              ),
            )
            .join("")
        : office(g, "book", B, money, esc);
  else if (tab9 === 3) body = reviews(today);
  else if (tab9 === 4) body = requests(g, today, money);
  else
    body =
      B("history", "Archived reports", "light") +
      days
        .reverse()
        .map(
          (d) =>
            "<details><summary>Day " +
            d.day +
            " · Net " +
            money(net(d.log)) +
            '</summary><div class="sheets">' +
            receipt(d.log, d.cash) +
            "</div></details>",
        )
        .join("");
  return panel(
    '<div class="tabs9">' +
      tabs
        .map((name, i) => B("page" + i, name, i === tab9 ? "" : "light"))
        .join("") +
      back +
      "</div>" +
      body,
    true,
  );
}
function quote(i: number, g: Game = priceDraft) {
  const a = goods[i],
    p = g.prices[i],
    m = g.market[i],
    v = band(g, i);
  return (
    '<div class="quote">' +
    thumb(i, true) +
    "<div><b>" +
    a.name +
    "</b><br>Market " +
    money(m) +
    " · Cost " +
    money(a.cost) +
    "<br>Profit " +
    money(p - a.cost) +
    "</div>" +
    B("cut" + i, "−", "light", p <= a.cost) +
    "<b>" +
    money(p) +
    "<br>" +
    Math.round((p * 100) / m) +
    "%</b>" +
    B("raise" + i, "+", "light", p >= m * 5) +
    '<strong style="color:' +
    ["#167647", "#346696", "#af5500", "#b83236"][v] +
    '">' +
    valuations[v] +
    "</strong>" +
    B("auto" + i, g.auto[i] ? "Auto ✓" : "Auto", g.auto[i] ? "" : "light") +
    "</div>"
  );
}
function decorMenu() {
  let s =
    '<div class="bar">' +
    B("resume", "Back", "light") +
    "<b>Decor · Appeal +" +
    appeal(g) +
    "%</b>" +
    '<span class="live-balance">' +
    money(g.cash) +
    "</span>" +
    "</div>" +
    ["Decorations", "Shopfront", "Walls & floors", "Seasonal"]
      .map((a, i) => B("section" + i, a, i === section ? "" : "light"))
      .join("");
  if (section === 1)
    s +=
      "<p>Each theme includes all seven parts. Choose Follow theme for matching pieces or mix individual designs below.</p>";
  if (section === 1 || section === 2) {
    options.forEach((row, k) => {
      if (k >= 3 !== (section === 1)) return;
      s +=
        "<h3>" +
        sections[k] +
        "</h3>" +
        row
          .map((a, i) => {
            const id = k * 10 + i,
              locked = level(g) < a.level;
            return B(
              "sample" + id,
              '<div class="sample" style="background:' +
                (k > 3
                  ? i
                    ? swatches[3][i - 1]
                    : swatches[3][g.design.active[3]]
                  : swatches[k][i]) +
                '"></div>' +
                a.name +
                "<small>" +
                (locked
                  ? "Level " + a.level
                  : g.design.active[k] === i
                    ? "Applied"
                    : !designCost(g, id)
                      ? "Owned"
                      : money(a.price)) +
                "</small>",
              "light",
              locked,
            );
          })
          .join("");
    });
  } else {
    if (!section)
      s +=
        "<p>" +
        ["All", "Owned", ...groups.slice(0, -1)]
          .map((a, i) => B("group" + i, a, i === filter ? "" : "light"))
          .join("") +
        "</p>";
    s +=
      '<div class="accents">' +
      accents
        .map((a, i) => {
          const type = i + 29,
            stored = g.stored.findIndex((f) => f.type === type),
            owned =
              g.fixtures.filter((f) => f.type === type).length +
              g.stored.filter((f) => f.type === type).length;
          if (
            section === 3
              ? a.group !== 6
              : a.group === 6 ||
                (filter === 1 && !owned) ||
                (filter > 1 && filter - 2 !== a.group)
          )
            return "";
          return B(
            stored >= 0 ? "stored" + stored : "buy" + type,
            thumb(type, false) +
              a.name +
              "<small>" +
              (stored >= 0
                ? "Place"
                : canBuy(g, type)
                  ? "Buy " + money(a.price)
                  : "Lv " + a.level) +
              " · Owned " +
              owned +
              "</small>",
            "light",
            stored < 0 && (!canBuy(g, type) || g.cash < a.price),
          );
        })
        .join("") +
      "</div>";
  }
  return panel(s, true);
}
function dialog() {
  if (["book", "stars", "levelInfo", "daily"].includes(modal)) return notes();

  if (modal === "tag")
    return panel(
      "<h3>Row price · Suggested " +
        money(Math.round(g.market[priced] * 1.1)) +
        "</h3>" +
        quote(priced, priceDraft) +
        B("confirmPrice", "Confirm price") +
        B("resume", "Cancel", "light"),
      true,
    );
  if (modal === "decor") return decorMenu();
  if (modal === "prices")
    return panel(
      '<div class="bar">' +
        B("resume", "Back", "light") +
        "<b>Product prices · Auto +10%</b>" +
        '<span class="live-balance">' +
        money(g.cash) +
        "</span>" +
        "</div>" +
        goods
          .map((_, i) =>
            licensed(g, i)
              ? '<div id="quote' + i + '">' + quote(i, g) + "</div>"
              : "",
          )
          .join(""),
      true,
    );
  if (modal === "staff") return panel(staffPage(), true);
  if (modal === "plan") return panel(plan(), true);
  if (modal === "dress") return wardrobe();

  const back = B("resume", "Back", "light");
  if (modal === "expand")
    return panel(
      back +
        "<h3>Expand Shop</h3><p>Preview · Five rows, two new columns at right</p>" +
        Array.from(
          { length: 5 },
          (_, z) =>
            '<div style="display:flex;gap:2px;margin:2px">' +
            Array.from(
              { length: 9 + g.wing },
              (_, x) =>
                '<span style="width:22px;height:14px;background:' +
                (x >= 7 + g.wing
                  ? "#58bf99"
                  : g.fixtures.some((f) => f.x === x - 3 && f.z === 2 - z)
                    ? "#a36947"
                    : "#edcb96") +
                '"></span>',
            ).join("") +
            "</div>",
        ).join("") +
        expansions
          .map((a, i) =>
            row(
              9 + i * 2 + " × 5 · Lv " + a.level,
              B(
                "wing" + i,
                i * 2 < g.wing ? "Owned" : money(a.price),
                "",
                i * 2 !== g.wing || level(g) < a.level || g.cash < a.price,
              ),
            ),
          )
          .join(""),
    );
  if (modal === "letter")
    return panel(
      B("toMail", "Mailbox", "light") +
        "<h3>Day 1 · Welcome to the lane</h3><p>From Mina at Pawberry Rescue</p><p>Our little pup needs a home. You can adopt whenever you’re ready. Keep a box of dry dog food nearby for snack time!</p>" +
        B("pet", "Meet the pup"),
    );
  if (modal === "missions" || modal === "mail" || modal === "pet")
    return panel(back + activities(), modal === "missions");
  if (modal === "history")
    return panel(
      back +
        "<h3>Daily reports</h3>" +
        g.history
          .slice()
          .reverse()
          .map(
            (s) =>
              "<details><summary>Day " +
              s.day +
              " · Sales " +
              money(s.log.sales) +
              " · Net " +
              money(net(s.log)) +
              "</summary><p>Wages " +
              money(s.log.wages) +
              " · Tips " +
              money(s.log.tips) +
              " · Sold " +
              sum(s.log.sold) +
              " · Balance " +
              money(s.cash) +
              "</p>" +
              receipt(s.log, s.cash) +
              feedback(g, s, money) +
              "</details>",
          )
          .join(""),
      true,
    );
  if (modal === "name")
    return panel(
      '<h3>Name your shop</h3><input id="name" maxlength="22" value="Pawberry Pets"><p>' +
        (saved
          ? "Replace the current save and start over?"
          : "Starting capital · ₱2,000 · Regular till and dog food license included") +
        "</p>" +
        B("start", saved ? "Replace save" : "Create shop") +
        back,
    );
  if (modal === "settings")
    return panel(
      back +
        "<h3>Settings · v0.9.2</h3>" +
        settingsPanel() +
        B("importSave", "Import", "light") +
        (saved
          ? B("exportSave", "Export", "light") +
            B("resetGame", "Reset progress", "coral")
          : "") +
        (mode !== "menu" ? B("manualSave", "Save now") : "") +
        (document.fullscreenEnabled ? B("full", "Toggle fullscreen") : "") +
        (mode !== "menu" ? B("home", "Save & return to menu", "light") : ""),
    );
  if (modal === "inspect") {
    const b = g.boxes[selected];
    if (!b) return panel(back);
    const a = goods[b.sku];
    return panel(
      "<h3>" +
        a.name +
        "</h3>" +
        thumb(b.sku, true) +
        " " +
        a.cat +
        " × " +
        b.n +
        B("transfer" + selected, b.basement ? "Send to G" : "Send to B1") +
        B("first" + selected, "Move to front", "light") +
        back,
    );
  }
  if (modal === "boxes")
    return panel(
      '<div class="bar">' +
        back +
        B("sort", "Sort by category") +
        "</div>" +
        g.boxes
          .map(
            (b, i) =>
              '<div class="row">' +
              thumb(b.sku, true) +
              "<span>" +
              (b.basement ? "B1" : "G") +
              " · " +
              goods[b.sku].name +
              " × " +
              b.n +
              "</span>" +
              B("transfer" + i, b.basement ? "To G" : "To B1", "light") +
              B("load" + i, "Stock") +
              "</div>",
          )
          .join(""),
      true,
    );
  if (modal === "licenses") return panel(licensePage(), true);
  if (modal === "order") {
    const cost = sum(cart.map((n, i) => n * goods[i].cost * goods[i].size));
    return panel(
      '<div class="bar">' +
        back +
        '<b id="budget">' +
        money(g.cash) +
        "</b>" +
        B(
          "checkout",
          "Order " + money(cost),
          "",
          g.phase === "Report" || !cost || cost > g.cash,
        ) +
        B("fill", "Fill Cart", "light") +
        (bridge(g) ? B("advance", "Advance " + money(bridge(g))) : "") +
        B("licenses", "Licenses", "light", g.phase === "Report") +
        '</div><div class="filters"><select aria-label="Category" id="category">' +
        categories
          .map((n, i) => '<option value="' + i + '">' + n + "</option>")
          .join("") +
        '</select><select aria-label="Stock" id="filter">' +
        filters
          .map((n, i) => '<option value="' + i + '">' + n + "</option>")
          .join("") +
        '</select><b id="capacity">B1 · ' +
        g.boxes.filter((b) => b.basement).length +
        "/" +
        g.racks * 6 +
        '</b></div><div class="wares">' +
        goods
          .map(
            (a, i) =>
              '<div class="ware">' +
              thumb(i, true) +
              "<b>" +
              a.name +
              "</b> · " +
              a.cat +
              '<span id="stock' +
              i +
              '">' +
              inventory(i).label +
              "</span>" +
              "<br>Cost " +
              money(a.cost) +
              " × 6 · Suggested " +
              money(a.price) +
              "<br>Sell " +
              '<span id="sell' +
              i +
              '">' +
              money(g.prices[i]) +
              "</span>" +
              " · Margin " +
              '<span id="margin' +
              i +
              '">' +
              money(g.prices[i] - a.cost) +
              "</span>" +
              '<div class="bar">' +
              B("minus" + i, "−", "light") +
              '<span id="qty' +
              i +
              '">' +
              cart[i] +
              "</span>" +
              B(
                "plus" + i,
                licensed(g, i)
                  ? "+"
                  : level(g) < a.level
                    ? "Lv " + a.level
                    : "License",
                "",
                !licensed(g, i),
              ) +
              B("price" + i, "Price", "light") +
              "</div></div>",
          )
          .join("") +
        "</div>",
      true,
    );
  }
  return panel(office(g, modal, B, money, esc) + back, true);
}
function settle(q: Ticket, auto = false) {
  const r = pay(g, q, settings.difficulty === "Challenge", auto);
  if (!r) {
    say(
      sum(q.change) > q.amount - q.total
        ? "I think you gave me too much."
        : "My change is a little short.",
    );
    save();
    return;
  }
  const visit = g.trips.find((v) => v.who === q.who);
  if (visit) review(g, visit, q);
  guests.depart(g, q.who, true);
  if (front === q) {
    front = undefined;
    till.paid();
  }
  if (!modal) burst();
  sound(q.method === "Cash" ? 880 : 1050, 0.27);
  if (!modal)
    say(
      "Sale " +
        money(r.sale) +
        " · Combo " +
        money(r.bonus) +
        " · Tip " +
        money(r.tip) +
        " · +" +
        r.xp +
        " XP",
    );
  save();
  if (!modal && mode !== "edit") draw();
}
// Lower only the WebGL backing buffer on sustained slow devices.
// Use separate thresholds to avoid repeatedly resizing around the cutoff.
let adaptive = 1,
  samples = 0,
  sampleSeconds = 0;
function measureFrame(seconds: number) {
  if (
    seconds <= 0 ||
    seconds > 0.5 ||
    settings.quality === "High" ||
    settings.battery === "On"
  )
    return;
  sampleSeconds += seconds;
  if (++samples < 24) return;
  const ms = (1000 * sampleSeconds) / samples;
  samples = sampleSeconds = 0;
  const next = ms > 66 ? 1.2 : ms < 24 ? 1 : adaptive;
  if (next !== adaptive) {
    adaptive = next;
    resize();
  }
}
function resize() {
  if (safeMode) {
    engine.setHardwareScalingLevel(Math.max(1, innerWidth / 512));
    engine.resize();
    return;
  }
  engine.setHardwareScalingLevel(
    Math.max(
      settings.quality === "High" || settings.battery === "On"
        ? 1
        : Math.min(adaptive, Math.max(1, innerWidth / 720)),
      innerWidth /
        (settings.battery === "On"
          ? 720
          : settings.quality === "Low"
            ? 680
            : settings.quality === "High"
              ? 1660
              : 1220),
    ),
  );
  engine.resize();
}
ui.onclick = (e) => {
  const id = (e.target as HTMLElement).closest("button")?.id;
  if (!id) return;

  if (id === "safeMode") {
    toggleSafeMode();
    draw();
    return;
  }
  sound(345, 0.045);
  const i = Number(id.replace(/\D/g, "")),
    q = front,
    scroll = ui.querySelector("article")?.scrollTop ?? 0;
  if (id === "order" || id === "boxes") g.arrival = false;
  if (id === "fold") {
    folded = !folded;
    return draw();
  }
  if (id === "checkShelves") {
    if (!g.log.claims.includes("shelves reviewed"))
      g.log.claims.push("shelves reviewed");
    jobsLeft = 18;
    modal = "plan";
    save();
    return draw();
  }
  if (id === "finishJobs") {
    jobsLeft = 0;
    return;
  }
  if (id === "lightsJob") {
    jobsLeft = 18;
    return toggleLight();
  }
  if (
    [
      "missionsTop",
      "petJob",
      "daily",
      "stars",
      "levelInfo",
      "openNotes",
    ].includes(id)
  ) {
    modal =
      id === "missionsTop"
        ? "missions"
        : id === "petJob"
          ? "pet"
          : id === "openNotes"
            ? "book"
            : id;
    return draw();
  }
  if (/^page[0-5]$/.test(id)) {
    tab9 = i;
    return draw();
  }
  if (/^tier[0-4]$/.test(id)) {
    filter9 = i;
    return draw();
  }
  if (id.startsWith("tray")) {
    carton = i;
    reverse = false;
    focus(true);
    return draw();
  }
  if (modal === "tag" && /^(cut|raise|auto)/.test(id)) {
    adjust(
      priceDraft,
      priced,
      id.startsWith("auto") ? 0 : id.startsWith("raise") ? 1 : -1,
      goods[priced].cost,
    );
    return draw();
  }
  if (id === "confirmPrice") {
    g.prices[priced] = priceDraft.prices[priced];
    g.auto[priced] = priceDraft.auto[priced];
    modal = "";
    dirty = true;
    focus(true);
    save();
    return draw();
  }
  if (id === "decor") {
    modal = "decor";
    return draw();
  }
  if (id.startsWith("section")) {
    section = i;
    filter = 0;
    return draw();
  }
  if (id.startsWith("group")) {
    filter = i;
    return draw();
  }
  if (id.startsWith("sample")) {
    sample = i;
    room.p.setEnabled(i < 30);
    streetView.p.setEnabled(i >= 30);
    grid?.setEnabled(false);
    refresh();
    return draw();
  }
  if (["applyFinish", "discardFinish", "restoreFinish"].includes(id)) {
    const k = Math.floor(sample / 10);
    if (id !== "discardFinish")
      applyDesign(
        g,
        id === "restoreFinish" ? 10 * k + g.design.previous[k] : sample,
        level(g),
      );
    sample = -1;
    room.p.setEnabled(true);
    streetView.p.setEnabled(false);
    grid?.setEnabled(true);
    refresh();
    save();
    return draw();
  }
  if (id.startsWith("stored")) {
    modal = "";
    return select(g.stored[i]);
  }
  if (modal === "decor" && id.startsWith("buy")) modal = "";
  if (settings.vibration === "On" && "vibrate" in navigator)
    navigator.vibrate(8);
  if (id === "exportSave" && saved) {
    const link = document.createElement("a");
    link.download = "ohpets-day-" + saved.day + ".json";
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(saved)], { type: "application/json" }),
    );
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    return;
  }
  if (id === "importSave") {
    importSave();
    return;
  }
  if (id === "manualSave") {
    save();
    say("Saved locally");
    return;
  }
  if (id === "resetGame") {
    if (
      !confirm(
        "Start a new shop? Your previous save will be backed up locally.",
      )
    )
      return;
    if (saved) localStorage.setItem(key + ".backup", JSON.stringify(saved));
    return start(fresh("Pawberry Pets"));
  }
  if (
    modal === "prices" &&
    /^(cut|raise|auto)\d+$/.test(id) &&
    licensed(g, i)
  ) {
    adjust(
      g,
      i,
      id.startsWith("auto") ? 0 : id.startsWith("raise") ? 1 : -1,
      goods[i].cost,
    );
    document.getElementById("quote" + i)!.innerHTML = quote(i, g);
    dirty = true;
    save();
    return;
  }
  if (id === "prices") modal = "prices";
  else if (id === "advance") {
    if (
      confirm(
        "Borrow " +
          money(bridge(g)) +
          " at zero interest? At closing, cash above ₱690 goes toward repayment.",
      )
    )
      borrow(g);
  } else if (id === "expand") modal = "expand";
  else if (id.startsWith("wing")) {
    if (
      confirm(
        "Extend the right wall by two columns for " +
          money(expansions[i].price) +
          "?",
      ) &&
      expand(g, i)
    )
      return switchTo("edit");
  } else if (id === "mail" || id === "missions" || id === "pet") modal = id;
  else if (id === "adopt" || id === "renameDog") {
    const name = prompt("Your dog’s name", g.dog?.name ?? "Maple")
      ?.trim()
      .slice(0, 18);
    if (!name) return;
    if (g.dog) g.dog.name = name;
    else {
      g.dog = {
        name,
        food: 52,
        water: 55,
        joy: 85,
        energy: 90,
        bond: 0,
        collar: false,
      };
      dog.reset(g);
    }
    modal = "";
  } else if (
    id === "collar" &&
    g.dog &&
    !g.dog.collar &&
    g.cash >= 5000 &&
    confirm("Buy a mint collar for ₱50?")
  ) {
    g.dog.collar = true;
    g.cash -= 5000;
    g.log.furniture += 5000;
  } else if (id === "stroke") {
    dog.react(id, g);
    return switchTo("petting");
  } else if (["feed", "water", "play"].includes(id)) {
    if (!care(g, id)) return say("Check needs and dry food reserves");
    dog.react(id, g);
    dirty = true;
    sound(575, 0.09);
    return switchTo("petting");
  } else if (id.startsWith("reward")) collectReward(g, id.slice(6));
  else if (id === "letter") {
    if (!g.mailRead.includes(id)) g.mailRead.push(id);
    modal = "letter";
  } else if (id === "toMail") modal = "mail";
  else if (id === "catalogBack") modal = "order";
  else if (id === "licenses") modal = "licenses";
  else if (id.startsWith("permit")) {
    const a = collections[i];
    if (confirm("Unlock " + a.name + " for " + money(a.fee) + "?"))
      if (license(g, i))
        say("Unlocked · Add " + catalog[a.shelf].name + " in Edit");
  } else if (id === "fill") {
    goods.forEach((a, k) => {
      const { n, cap, reserve, incoming } = inventory(k);
      if (licensed(g, k) && n < Math.max(2, cap / 2))
        cart[k] = Math.min(
          99,
          Math.max(
            cart[k],
            Math.ceil(((cap || a.size) - n - reserve - incoming) / a.size),
          ),
        );
    });
  } else if (id.startsWith("career")) tab = i;
  else if (id.startsWith("assignTill")) {
    rotateStation(g, g.staff[i]);
  } else if (id.startsWith("floorJob")) {
    const w = g.staff[i];
    w.zone = 1 - w.zone;
  } else if (id.startsWith("zone")) {
    const w = g.staff[i];
    w.zone = (w.zone + 1) % 3;
  } else if (id.startsWith("dress")) {
    dressed = i;
    modal = "dress";
  } else if (id.startsWith("wear")) {
    const j = i % 10,
      k = Math.floor(i / 10),
      w = g.staff[dressed];
    if (!g.clothes.includes(j)) {
      if (g.cash < j * 10000) return say("Insufficient funds");
      if (
        level(g) < j + 3 ||
        !confirm("Unlock this color for everyone for " + money(j * 10000) + "?")
      )
        return;
      g.cash -= j * 10000;
      g.log.furniture += j * 10000;
      g.clothes.push(j);
    }
    if (k) w.outfit[k - 1] = j;
    else w.outfit.fill(j);
  } else if (id.startsWith("recruit")) {
    const a = applicants[i];
    if (
      confirm(
        "Hire " +
          a.name +
          " as " +
          titles[tab] +
          " for " +
          money(a.fee) +
          " plus " +
          money(a.salary) +
          " first wage?",
      ) &&
      !hire(g, i)
    )
      say("Check level, funds and team size");
  } else if (
    id.startsWith("locate") ||
    id === "lower" ||
    id.startsWith("rackview")
  ) {
    const lower = !id.startsWith("locate"),
      f = g.fixtures[i];
    const v = lower ? g.lowerCamera : g.camera;
    Object.assign(
      v,
      lower
        ? id === "lower"
          ? home()
          : { x: -2.68 + i * 3.27, y: 0.85, z: 1.36 }
        : { x: f.x * X, y: 0.475 * f.z * Z, z: 1.44 },
    );
    if (lower !== (mode === "basement"))
      return switchTo(lower ? "basement" : "shop");
    modal = "";
  } else if (id === "lights") return toggleLight();
  else if (id === "claim") claim(g);
  else if (id === "plan") modal = "plan";
  else if (
    id.startsWith("transfer") ||
    id.startsWith("first") ||
    id === "sort"
  ) {
    if (id.startsWith("transfer")) {
      if (!relocate(g, i))
        return say("Ground staging full · Send a box down first");
    } else if (id === "sort")
      g.boxes.sort((a, b) => goods[a.sku].cat.localeCompare(goods[b.sku].cat));
    else g.boxes.unshift(...g.boxes.splice(i, 1));
    if (modal === "inspect") modal = "";
    refresh();
  } else if (id.startsWith("suggest")) {
    modal = "order";
    draw();
    document
      .querySelector("#plus" + i)
      ?.closest(".ware")
      ?.scrollIntoView({ block: "center" });
    return;
  } else if (id.startsWith("opt-")) {
    configure(id.slice(4));
    if (entered) resize();
  } else if (id.startsWith("buy"))
    return select(
      fixture(
        i,
        i === 20 ? -1 : i >= 12 && i <= 14 ? 2 : 0,
        i === 20 ? -2 : kind(fixture(i, 0, 0)) === "Till" ? -1 : 2,
        i === 20 || (i >= 12 && i <= 14) ? 2 : 0,
      ),
    );
  else if (id.startsWith("plus")) cart[i] = Math.min(99, cart[i] + 1);
  else if (id.startsWith("minus")) cart[i] = Math.max(0, cart[i] - 1);
  else if (id.startsWith("price")) {
    if (!licensed(g, i)) return say("Unlock this license first");
    modal = "prices";
    draw();
    document.getElementById("quote" + i)?.scrollIntoView({ block: "center" });
    return;
  } else if (id.startsWith("load")) return stockAt(i, true);
  else if (id.startsWith("coin") && q?.drawer) {
    till.drawer.select(i);
    q.change.push(denominations[i]);
    if (i < 8) {
      sound(940, 0.138);
      sound(1330, 0.083, false, 0.38);
    } else rustle(2300, 0.163, 0.19);
  } else
    switch (id) {
      case "accept":
        if (level(g) >= 10 && g.phone) {
          g.phone.accepted = true;
          collecting = true;
          modal = "";
        }
        break;
      case "collect":
        collecting = !collecting;
        break;
      case "seal":
        if (seal(g, g.fixtures[station])) {
          sound(655);
          say("Package sealed · Courier on the way");
          save();
          draw();
        }
        return;
      case "new":
        modal = "name";
        break;
      case "start":
        return start(
          fresh(
            document.querySelector<HTMLInputElement>("#name")!.value.trim() ||
              "Pawberry Pets",
          ),
        );
      case "continue":
        if (saved) start(saved);
        return;
      case "home":
        // Release the complete WebGL context and its event listeners.
        if (save()) location.reload();
        return;
      case "full":
        if (document.fullscreenElement) document.exitFullscreen();
        else
          document.documentElement
            .requestFullscreen()
            .catch(() => say("Fullscreen unavailable"));
        break;
      case "resume":
        modal = "";
        break;
      case "back":
      case "cancel":
        return switchTo(id === "back" ? "shop" : "edit");
      case "lift":
        return switchTo(mode === "basement" ? "shop" : "basement");
      case "rack":
        if (g.racks < 3 && g.cash >= 80000) {
          g.racks++;
          g.cash -= 80000;
          g.log.furniture += 80000;
          refresh();
        }
        break;
      case "center":
        Object.assign(camera(), home());
        break;
      case "order":
      case "history":
      case "book":
      case "staff":
      case "settings":
      case "boxes":
        modal = id;
        break;
      case "checkout":
        if (g.phase !== "Report" && order(g, cart)) {
          cart.fill(0);
          modal = "";
          refresh();
          say("Order confirmed · Delivery in 15 seconds");
          sound(520);
        }
        break;
      case "edit":
        if (g.phase !== "Report") return switchTo("edit");
        return;
      case "rotate":
        if (draft) {
          draft.r = (draft.r + 1) % 4;
          preview();
        }
        return;
      case "undoMove": {
        if (!undoMove) return;
        const f = undoMove.target,
          i = g.fixtures.findIndex((s) => s.id === f.id);
        if (!safe(f, i) || !undoMove.run()) return say("Path busy");
        undoMove = undefined;
        return switchTo("edit");
      }
      case "restockShelf":
        return stockAt(editing, false);
      case "improve":
        if (
          draft &&
          confirm(
            "Upgrade " +
              catalog[draft.type].name +
              " for " +
              money(tiers[draft.tier][2]) +
              "?",
          ) &&
          improve(g, g.fixtures[editing])
        ) {
          undoMove = undefined;
          return switchTo("edit");
        }
        return;
      case "storeItem":
      case "place": {
        const store = id === "storeItem";
        const target = store ? g.fixtures[editing] : draft;
        if (target && safe(target, editing)) {
          const action = editPlacement(g, target, editing, store);
          if (action) {
            undoMove = action;
            return switchTo("edit");
          }
        }
        return say(
          store
            ? "Empty the shelf or wait for access"
            : "Check funds and access",
        );
      }
      case "sell":
        if (confirm("Sell furniture for 75%? Stock returns to boxes.")) {
          undoMove = undefined;
          sell(g, editing);

          return switchTo("edit");
        }
        return;
      case "toggle":
        if (g.phase === "Morning") {
          if (!desk() || !g.fixtures.some(sells)) return say(hint());
          g.phase = "Open";
          sound(740, 0.4);
        } else if (g.phase === "Open") g.phase = "Closing";
        break;
      case "next":
        if (g.phase !== "Report") return;
        tomorrow(g);
        const morning = cashTracker(g);
        wages(g);
        morning();
        return start(g);
      case "lane":
        lane = (lane + 1) % counters(g).length;
        return switchTo("till");
      case "till":
        lane =
          g.queue.find((q) => ready(q.lane))?.lane ?? g.queue[0]?.lane ?? 0;
        if (!desk()) return say("Place a till in Edit first");
        return switchTo("till");
      case "reverse":
        reverse = !reverse;
        break;
      case "pay":
        if (q && q.scan.every(Boolean)) {
          if (q.amount === q.total) return settle(q);
          rustle(620, 0.31, 0.46);
          sound(146, 0.23);
          q.drawer = true;
        }
        break;
      case "keypad":
        ui.querySelector(".drawer")?.classList.toggle("expanded");
        return;
      case "undo":
        q?.change.pop();
        break;
      case "reset":
        if (q) q.change = [];
        break;
      case "give":
        if (q?.drawer) return settle(q);
        return;
      default:
        manage(g, id, say);
        dirty = true;
    }
  save();
  draw();
  const a = ui.querySelector("article");
  if (
    a &&
    a.scrollTop !== scroll &&
    !["licenses", "order", "catalogBack", "staff", "dress"].includes(id)
  )
    a.scrollTop = scroll;
};
let lastHud = 0,
  last = 0,
  autosave = 0;
function cashierTitle(w: Worker) {
  const i = stations(g).indexOf(w),
    desk = counters(g)[i];
  return desk ? "G · " + catalog[desk.type].name + " " + (i + 1) : "G · Backup";
}
function staffPage() {
  const role = careers[tab],
    locked = level(g) < unlock[tab];
  const card = (w: Worker, i: number, offer = false) => {
    const skin = ["#ffca97", "#dc9066", "#ffdbb8"][w.look % 3],
      hair = ["#492d32", "#9a5031", "#583539", "#c67a40"][w.look % 4];
    const portrait =
      '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="30" fill="#fde0ac"/><ellipse cx="30" cy="58" rx="21" ry="14" fill="' +
      (fabric[w.outfit[1]] || "#79b5ae") +
      '"/><circle cx="30" cy="27" r="21" fill="' +
      hair +
      '"/><circle cx="30" cy="30" r="18" fill="' +
      skin +
      '"/><path d="M10 26Q22 -8 50 24Q35 22 29 15Q21 26 10 26" fill="' +
      hair +
      '"/><circle cx="23" cy="30" r="2"/><circle cx="37" cy="30" r="2"/><path d="M27 37q3 4 6 0" fill="none" stroke="#693534" stroke-width="2"/></svg>';
    return (
      '<div class="ware profile">' +
      portrait +
      "<b>" +
      esc(w.name) +
      "</b><br>" +
      titles[tab] +
      " · Lv " +
      w.skill +
      " · " +
      money(w.salary) +
      "/day<br>" +
      w.trait +
      "<p>Speed " +
      w.speed +
      "/5 · Focus " +
      w.focus +
      "/5 · Charm " +
      w.charm +
      "/5</p>" +
      (offer
        ? B(
            "recruit" + i,
            "Hire · " + money(applicants[i].fee),
            "",
            locked ||
              g.cash < w.salary + applicants[i].fee ||
              g.staff.length >= Math.min(8, level(g)),
          )
        : (w.skill === 5 ? "Master" : w.xp + "/50 XP") +
          " · " +
          (activity.get(w) || "Starting shift") +
          "<br>" +
          (tab === 3
            ? w.zone
              ? "G · Reserve racks"
              : "B1 · Lift"
            : tab === 0
              ? cashierTitle(w)
              : tab === 6
                ? "G · Grooming"
                : "G · " + ["All aisles", "West", "East"][w.zone]) +
          '<div class="bar">' +
          B("dress" + i, "Wardrobe") +
          B("rename" + i, "Name", "light") +
          B("fire" + i, "Dismiss", "coral") +
          "</div>" +
          B("train" + i, "Train ₱200", "light", w.skill >= 5) +
          (tab === 0 &&
          (counters(g).length > 1 ||
            (stations(g).indexOf(w) < 0 && counters(g).length > 0))
            ? B("assignTill" + i, "Next counter", "light")
            : tab === 3
              ? B("floorJob" + i, "Change floor", "light")
              : [1, 2, 4, 5].includes(tab)
                ? B("zone" + i, "Change area", "light")
                : "")) +
      "</div>"
    );
  };
  return (
    '<div class="bar">' +
    B("resume", "Back", "light") +
    "<b>Team · " +
    g.staff.length +
    "/" +
    Math.min(8, level(g)) +
    " · " +
    money(sum(g.staff.map((w) => w.salary))) +
    "/day</b></div>" +
    '<div class="roles">' +
    titles
      .map((r, j) =>
        B(
          "career" + j,
          r + (level(g) < unlock[j] ? " · Lv " + unlock[j] : ""),
          tab === j ? "" : "light",
        ),
      )
      .join("") +
    '</div><div class="wares">' +
    g.staff.map((w, i) => (w.role === role ? card(w, i) : "")).join("") +
    "</div><h4>" +
    (locked
      ? "Hiring opens at level " + unlock[tab]
      : "Applicants · fee plus first day’s wage") +
    '</h4><div class="wares">' +
    applicants
      .map((w, i) =>
        w.role === role && !g.staff.some((v) => v.look === w.look)
          ? card(w, i, true)
          : "",
      )
      .join("") +
    "</div>"
  );
}
function plan() {
  const width = 7 + g.wing;
  const cells = Array.from({ length: width * 5 }, (_, i) => {
    const x = (i % width) - 3,
      z = 2 - Math.floor(i / width),
      k = g.fixtures.findIndex((f) => f.x === x && f.z === z);
    if (k === -1)
      return (
        "<span>" + (i === 0 ? "Lift · G" : i === 1 ? "Entry" : "") + "</span>"
      );
    const f = g.fixtures[k],
      a = catalog[f.type],
      n = sum(f.bins.map((b) => b.n)),
      cap = capacity(f);
    return B(
      "locate" + k,
      (f.bins.length ? (kind(f) === "Any" ? "Oak" : kind(f)) : a.name) +
        (cap ? "<br>" + n + "/" + cap : ""),
      !cap ? "light" : n <= 1 ? "coral" : n < cap / 2 ? "amber" : "",
    );
  });
  return (
    '<div class="bar">' +
    B("resume", "Back", "light") +
    "<b>Shop plan · G</b>" +
    B("lower", "B1 · " + g.boxes.filter((b) => b.basement).length + " boxes") +
    '</div><div class="map" style="overflow:auto;grid-template-columns:repeat(' +
    width +
    ',minmax(4rem,1fr))">' +
    cells.join("") +
    '</div><p>Tap to focus · Mint stocked · Gold low · Coral almost empty</p><div class="racks">' +
    Array.from({ length: g.racks }, (_, i) =>
      B(
        "rackview" + i,
        "B1 · Rack " +
          (i + 1) +
          " · " +
          Math.min(
            6,
            Math.max(0, g.boxes.filter((b) => b.basement).length - i * 6),
          ) +
          "/6",
        "light",
      ),
    ).join("") +
    "</div>"
  );
}
function wardrobe() {
  const w = g.staff[dressed];
  return (
    '<section class="fitting"><article>' +
    B("staff", "Back", "light") +
    "<h3>" +
    esc(w.name) +
    "</h3>Uniform studio · colors shared by the team" +
    ["Full set", ...garments]
      .map(
        (part, k) =>
          "<h4>" +
          part +
          '</h4><div class="bar">' +
          fabric
            .map((c, j) =>
              B(
                "wear" + (10 * k + j),
                j
                  ? '<span style="color:' +
                      c +
                      '">●</span> ' +
                      (g.clothes.includes(j)
                        ? (
                            k
                              ? w.outfit[k - 1] === j
                              : w.outfit.every((n) => n === j)
                          )
                          ? "On"
                          : "Wear"
                        : level(g) < j + 3
                          ? "Lv " + (j + 3)
                          : "₱" + 100 * j)
                  : "Off",
                "light",
                j > 1 && !g.clothes.includes(j) && level(g) < j + 3,
              ),
            )
            .join("") +
          "</div>",
      )
      .join("") +
    "</article></section>"
  );
}
function toggleLight() {
  const k = Number(mode === "basement");
  g.lamps[k] = !g.lamps[k];
  if (
    settings.jobs === "On" &&
    ((g.phase === "Morning" && g.lamps[k]) ||
      (g.phase === "Closing" && !g.lamps[k])) &&
    !g.log.claims.includes(g.phase + " lamp")
  ) {
    g.log.claims.push(g.phase + " lamp");
    g.xp += 3;
    g.log.xp += 3;
    say("Lighting job · +3 XP");
  }
  sound(235, 0.045);
  save();
  draw();
}

const categories = [
  "All categories",
  "Dog Food",
  "Cat Food",
  "Wet Food",
  "Treats",
  "Vitamins",
  "Grooming",
  "Cat Litter",
  "Toys",
  "Accessories",
];
const filters = [
  "All Products",
  "Missing Stock",
  "Low Stock",
  "Newly Unlocked",
  "Not on a Shelf",
];
function inventory(i: number) {
  const rows = g.fixtures
    .filter(sells)
    .flatMap((f) =>
      f.bins
        .filter((b) => b.sku === i)
        .map((b, i) => ({ n: b.n, cap: rowCapacity(f, i) })),
    );
  const n = sum(rows.map((b) => b.n)),
    cap = sum(rows.map((b) => b.cap));
  const reserve = available(g, i) - n,
    incoming =
      sum(
        g.pending.map(
          (d) => d.skus.slice(d.done).filter((k) => k === i).length,
        ),
      ) * goods[i].size;
  return {
    n,
    cap,
    reserve,
    incoming,
    label:
      "Shelf " +
      n +
      " · Reserve " +
      reserve +
      " · Incoming " +
      incoming +
      (licensed(g, i) && !g.fixtures.some((f) => sells(f) && fits(f, i))
        ? " · Needs " +
          catalog[collections.find((c) => c.ids.includes(i))!.shelf].name
        : ""),
  };
}
function filterCards() {
  const cat = Number(
      document.querySelector<HTMLSelectElement>("#category")?.value || 0,
    ),
    filter = Number(
      document.querySelector<HTMLSelectElement>("#filter")?.value || 0,
    );
  goods.forEach((a, i) => {
    const group =
      i === 2
        ? 4
        : i < 5
          ? (i % 3) + 1
          : i < 7
            ? 3
            : i < 10
              ? 4
              : i < 12
                ? 5
                : i < 14
                  ? 6
                  : i === 14
                    ? 7
                    : i < 17
                      ? 8
                      : 9;
    const { n, cap, reserve } = inventory(i);
    const card = document
      .getElementById("stock" + i)
      ?.closest<HTMLElement>(".ware");
    if (card)
      card.hidden = !!(
        (cat && cat !== group) ||
        ![
          true,
          !n && !reserve,
          n < Math.max(2, cap / 2),
          licensed(g, i) && (a.level === level(g) || g.recent.includes(i)),
          !cap,
        ][filter]
      );
  });
}
ui.onchange = () => {
  if (modal === "order") filterCards();
};
function licensePage() {
  const requests = [
    ...g.history.filter((h) => h.day !== g.day).flatMap((h) => h.reviews),
    ...g.reviews,
    ...g.trips,
  ].flatMap((v) => v.list);
  return (
    '<div class="bar">' +
    B("catalogBack", "Back to catalog", "light") +
    money(g.cash) +
    '</div><div class="wares">' +
    collections
      .map(
        (a, i) =>
          '<div class="ware"><b>' +
          a.name +
          " · Lv " +
          a.level +
          "</b><br>" +
          a.ids.length +
          " products · " +
          requests.filter((w) => a.ids.includes(w.sku)).length +
          " requests<br>" +
          a.ids.map((k) => thumb(k, true)).join("") +
          '<div style="clear:both">' +
          a.ids.map((k) => goods[k].name).join(", ") +
          "<br>" +
          thumb(a.shelf, false) +
          catalog[a.shelf].name +
          "</div>" +
          B(
            "permit" + i,
            g.licenses.includes(i) ? "Owned" : "License · " + money(a.fee),
            "",
            g.licenses.includes(i) || a.level > level(g) || a.fee > g.cash,
          ) +
          "</div>",
      )
      .join("") +
    "</div>"
  );
}
let lastStroke = -5;
function coverage() {
  const p = cleaner.active;
  return p
    ? styles[p.style] +
        " · Swipe to mop · " +
        Math.round(
          100 * (1 - p.bits.toString(2).replaceAll("0", "").length / 16),
        ) +
        "%"
    : "Clean";
}
function badge(n: number) {
  return n ? '<small class="alert9">' + n + "</small>" : "";
}
function unread() {
  return (
    +!g.mailRead.includes("letter") +
    anniversaries.filter((n) => g.day > n && !g.claimed.includes("gift" + n))
      .length +
    Number(canClaim())
  );
}
function canClaim() {
  return g.logins.length < 7 && !g.logins.includes(new Date().toDateString());
}
function xpMeter() {
  const n = level(g),
    v = g.xp - threshold(n);
  return (
    "Lv " +
    n +
    ' <progress value="' +
    v +
    '" max="' +
    required(n) +
    '"></progress> ' +
    v +
    "/" +
    required(n)
  );
}
function activities() {
  if (modal === "pet") {
    const d = g.dog;
    if (!d)
      return (
        "<h3>Meet your shop companion</h3><p>Adoption is free. Feed dry dog food from a reserve box. Happy pups attract visitors a little sooner.</p>" +
        B("adopt", "Adopt & name")
      );
    return (
      "<h3>" +
      esc(d.name) +
      " · Friendship " +
      d.bond +
      "</h3>" +
      row("Happiness", Math.floor(d.joy) + "%") +
      row("Fullness", Math.floor(d.food) + "%") +
      row("Hydration", Math.floor(d.water) + "%") +
      row("Energy", Math.floor(d.energy) + "%") +
      (happy(g) ? "Visitors arrive 10% sooner" : "Care boosts visits") +
      "<p>Feed uses one reserved dry dog food unit.</p>" +
      B(
        "feed",
        "Feed",
        "",
        !g.boxes.some((b) => [0, 3, 26].includes(b.sku) && b.n) ||
          d.food >= 100,
      ) +
      B("water", "Water", "", d.water >= 100) +
      B("stroke", "Pet") +
      B("play", "Play", "", d.energy < 15) +
      B("renameDog", "Rename", "light") +
      (d.collar ? "" : B("collar", "Collar ₱50", "light", g.cash < 5000))
    );
  }
  if (modal === "mail")
    return (
      "<h3>Mailbox · Day " +
      g.day +
      "</h3>" +
      row("Seven visits", g.logins.length + "/7") +
      (g.logins.length < 7 && !g.logins.includes(new Date().toDateString())
        ? B("claim", "Claim ₱" + rewards[g.logins.length])
        : "") +
      anniversaries
        .filter((n) => g.day > n)
        .map((n) =>
          row(
            n + " days · Guild gift",
            g.claimed.includes("gift" + n)
              ? "Claimed"
              : B("rewardgift" + n, "Collect ₱150"),
          ),
        )
        .join("") +
      "<h4>" +
      (g.mailRead.includes("letter") ? "Read" : "Unread") +
      "</h4>" +
      B("letter", paw + "Mina · Welcome to the lane", "light")
    );
  const all = missions(g, settings.dirt === "On");
  return (
    "<h3>Today’s missions</h3>" +
    (settings.jobs === "On"
      ? "Optional jobs · Turn lights on during prep or off at closing for +3 XP per phase."
      : "") +
    all
      .map(
        (a, i) =>
          (i === 4 ? "<h3>Long-term milestones</h3>" : "") +
          row(
            paw +
              a.title +
              ' <progress max="' +
              a.target +
              '" value="' +
              a.value +
              '"></progress> ' +
              a.value +
              "/" +
              a.target,
            g.claimed.includes(a.id)
              ? "Claimed"
              : B(
                  "reward" + a.id,
                  "Claim " + money(a.amount),
                  "",
                  !g.savedRewards.includes(a.id),
                ),
          ),
      )
      .join("") +
    g.savedRewards
      .filter((id) => !all.some((m) => m.id === id))
      .map((id) => B("reward" + id, "Earlier mission · ₱20"))
      .join("")
  );
}
function settingsPanel() {
  const groups: Record<string, string[]> = {
    Audio: [
      "alerts",
      "master",
      "musicEnabled",
      "music",
      "soundEnabled",
      "effects",
    ],
    Gameplay: [
      "difficulty",
      "window",
      "dirt",
      "jobs",
      "notifications",
      "bubbles",
    ],
    Device: [
      "sensitivity",
      "brightness",
      "quality",
      "battery",
      "reducedEffects",
      ...("vibrate" in navigator ? ["vibration"] : []),
    ],
  };
  const labels: Record<string, string> = {
    alerts: "Notification sounds",
    sensitivity: "Camera sensitivity",
    master: "Master volume",
    music: "Music level",
    effects: "Effects level",
    musicEnabled: "Music",
    soundEnabled: "Sound",
    window: "Combo seconds",
    jobs: "Morning & closing jobs",
    difficulty: "Till difficulty",
    dirt: "Floor spills",
    bubbles: "Dialogue",
    battery: "Battery saver",
    reducedEffects: "Reduced effects",
    quality: "Graphics",
  };
  return (
    '<div class="prefs">' +
    Object.entries(groups)
      .map(
        ([title, items]) =>
          "<div><h4>" +
          title +
          "</h4>" +
          items
            .map((k) => {
              const v = settings[k as keyof typeof settings];
              return row(
                labels[k] ?? k,
                [
                  "master",
                  "music",
                  "effects",
                  "brightness",
                  "sensitivity",
                ].includes(k)
                  ? '<input aria-label="' +
                      k +
                      '" type="range" id="' +
                      k +
                      '" value="' +
                      v +
                      '" min="0" max="100">'
                  : B("opt-" + k, String(v), "light"),
              );
            })
            .join("") +
          "</div>",
      )
      .join("") +
    "</div><p>Reload to apply model detail. Resolution changes immediately.</p><h4>Local saves</h4>"
  );
}
ui.oninput = (e) => {
  const el = e.target as HTMLInputElement;
  if (
    el.id === "sensitivity" ||
    el.id === "master" ||
    el.id === "brightness" ||
    el.id === "effects" ||
    el.id === "music"
  ) {
    settings[el.id] = Number(el.value);
    mix();
    localStorage.setItem("ohpets.options9", JSON.stringify(settings));
  }
};
function importSave() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json";
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text(), (k, v) => {
        if (
          k === "__proto__" ||
          k === "constructor" ||
          (typeof v === "string" &&
            v.includes("<") &&
            !["name", "trait"].includes(k))
        )
          throw Error();
        return v;
      });
      const loaded = upgrade8(data);
      if (
        !loaded ||
        loaded.revision !== 8 ||
        typeof loaded.name !== "string" ||
        !Number.isSafeInteger(loaded.cash) ||
        !["Morning", "Open", "Closing", "Report"].includes(loaded.phase) ||
        ![
          loaded.fixtures,
          loaded.boxes,
          loaded.queue,
          loaded.licenses,
          loaded.staff,
          loaded.history,
          loaded.dirt,
          loaded.trips,
          loaded.pending,
          loaded.log.sold,
        ].every(Array.isArray) ||
        loaded.prices.length !== goods.length ||
        loaded.fixtures.some(
          (f) => !catalog[f.type] || !Array.isArray(f.bins),
        ) ||
        loaded.queue.some(
          (q) => !counters(loaded)[q.lane] || !q.items.every((i) => goods[i]),
        )
      )
        throw Error();
      if (
        !confirm(
          "Replace your local shop with " +
            loaded.name +
            " · Day " +
            loaded.day +
            "?",
        )
      )
        return;
      if (saved) localStorage.setItem(key + ".backup", JSON.stringify(saved));
      localStorage.setItem(key, JSON.stringify(loaded));
      mode = "menu";
      location.reload();
    } catch {
      alert(
        "Could not import this shop. Check the save file and available storage.",
      );
    }
  };
  input.click();
}

// Install the DOM menu and save controls before importing any WebGL code.
// A single gate also prevents rapid taps from creating multiple engines.
let entered = false;
let enter!: (game: Game) => void;
const selection = new Promise<Game>((resolve) => {
  enter = resolve;
});
clearTimeout(window.watchdog);
document.body.classList.add("lobby");
draw();
boot.hidden = true;
const selectedGame = await selection;
document.body.classList.remove("lobby");
await progress("Starting WebGL");
const {
  finishingTasks,
  wages,
  office,
  manage,
  staffTick,
  resetStaff,
  workerBlocks,
  janitorial,
  puppy,
  trimLabelCache,
  lighting,
  cam,
  canvas,
  engine,
  scene,
  person,
  node,
  bag,
  pack,
  V,
  box,
  label,
  milk,
  pine,
  packing,
  depot,
  street,
  shop,
  storeView,
  furniture,
  X,
  Z,
  frame,
  controls,
  home,
  clamp,
  life,
  names,
  checkout,
  studio,
  swatches,
} = await import("./runtime");
monitor(scene);
resize();
await progress("Loading fonts");
await Promise.all(
  [600, 700].map((w) => document.fonts.load(w + " 30px Fredoka")),
);
await progress("Building storefront");
const streetView = await street();
await progress("Building shop floor");
const room = await shop();
await progress("Preparing packing station");
const bench = await packing(room.p);
await progress("Preparing depot");
const storage = await depot(room.p);
await progress("Setting up displays");
const view = storeView(room.p);
const finish = studio(room.p, streetView.p);
let till: ReturnType<typeof checkout>;
await progress("Lighting and pet models");
const illuminate = lighting(room.p, storage.p);
const cleaner = janitorial(room.p);
await batch("Pet models");
const dog = puppy(room.p);
const guests = life(
  room.p,
  () => {
    dirty = true;
    save();
    if (mode === "shop" && !modal) draw();
  },
  (s) => {
    if (s.endsWith("sold out")) {
      if (mode === "shop" && !modal) say(s);
      return;
    }
    sound(670);
    setTimeout(() => sound(905, 0.18, false, 0.6), 104);
    if (mode === "shop" && !modal) say(s);
  },
);
controls(
  camera,
  () => !modal && ["shop", "basement", "edit", "mop", "petting"].includes(mode),
  save,
  tap,
  drag,
  stop,
  () => sweeping || mode === "mop" || mode === "petting",
  () => (mode === "basement" ? 4.8 : 4.8 + g.wing * X),
  (x, y) => {
    if (mode === "shop" && !modal && g.dirt.length)
      cleaner.sweep(g, x, y, true);
    pressed = "";
    acted = false;
    if (mode !== "stock" || modal) return;
    const id = which(x, y);

    pressed = id;
    if (id.startsWith("row")) {
      bin = +id.slice(3);
      if (collectRow) {
        acted = true;
        if (!collect(g, g.fixtures[shelfId], bin))
          return say("Choose a requested product");
        save();
        sound(470);
        if (!g.phone?.items.some((a) => a.state === "wanted"))
          return switchTo("shop");
        focus();
        draw();
        return;
      }
      hold = reverse || !!g.boxes[carton];
      holdTime = performance.now() + 260;
    }
  },
  () => 0.5 + settings.sensitivity / 100,
  (dx, dy, moved, cancel) => {
    if (sweeping) {
      sweeping = false;
      cleaner.begin();
      save();
      draw();
      return true;
    }
    if (mode !== "stock" || modal) return false;
    if (cancel || acted) return true;
    if (!moved && pressed.endsWith("Rack") && !collectRow) {
      moved = true;
      dx = pressed === "leftRack" ? 80 : -80;
    }
    if (moved) {
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) && !collectRow) {
        const fs = shelves().sort((a, b) => a.z - b.z || a.x - b.x);
        const f = fs[fs.indexOf(g.fixtures[shelfId]) + (dx < 0 ? 1 : -1)];
        if (f) stockAt(g.fixtures.indexOf(f), false);
      } else if (Math.abs(dy) > 32) {
        bin = clamp(
          bin + Math.sign(dy),
          0,
          g.fixtures[shelfId].bins.length - 1,
        );
        focus();
        draw();
      }
    } else if (pressed.startsWith("tag") && !collectRow) {
      const b = g.fixtures[shelfId].bins[+pressed.slice(3)];
      if (b?.n) {
        priced = b.sku;
        priceDraft = { ...g, prices: g.prices.slice(), auto: g.auto.slice() };
        modal = "tag";
        draw();
      } else say("Tap products or hold the shelf to stock");
    } else if (pressed.startsWith("row") && !collectRow) moveItem();
    else if (!pressed) switchTo("shop");
    return true;
  },
);
window.addEventListener("resize", resize);
document.addEventListener("visibilitychange", () => {
  last = 0;
  stop();
  save();
});
window.addEventListener("pagehide", save);
resize();
await progress("Restoring furniture");
room.p.setEnabled(false);
bench.p.setEnabled(false);
storage.p.setEnabled(false);
view.stock.setEnabled(false);
await room.restore(selectedGame.wing);
await view.restore(selectedGame);
await progress("Restoring customers");
await guests.prepare(selectedGame);
await batch("Applying shop layout");
activate(selectedGame);
await progress("Drawing first frame");
frame(mode, camera(), 1, 0);
scene.render();
await progress("Checking graphics");
await scene.whenReadyAsync();
scene.render();
await progress("Ready");
complete();
save();
ui.inert = false;
ui.style.visibility = "";
boot.remove();
window.setInterval(rewardTick, 1000);
engine.runRenderLoop(() => {
  const now = performance.now() / 1000;
  if (document.hidden || (settings.battery === "On" && now - last < 0.04))
    return;
  // Avoid spending a full render budget on a frozen scene beneath a modal.
  const staticPanel = modal && !previewBody && sample < 0;
  if (staticPanel && now - last < 0.25) return;
  const real = last ? Math.max(0, now - last) : 0;
  if (!staticPanel) measureFrame(real);
  const dt = Math.min(0.14, real);
  last = now;
  t += dt;
  frame(
    sample >= 30
      ? "day"
      : modal === "dress"
        ? "till"
        : mode === "till" && front?.drawer
          ? "drawer"
          : mode,
    mode === "mop" && cleaner.active
      ? { x: cleaner.active.x * X, y: cleaner.active.z * Z, z: 1 }
      : mode === "petting"
        ? { x: dog.root.position.x, y: dog.root.position.z, z: 1 }
        : camera(),
    dt,
    t,
  );
  illuminate(
    g.minutes,
    modal === "dress" ? [true, true] : g.lamps,
    modal === "dress" ? "menu" : mode,
    dt,
  );
  if (previewBody) {
    previewBody.root.rotation.y = 0.35 * Math.sin(t);
    previewBody.walk(t, false);
  }

  if (mode === "menu" || mode === "day") streetView.tick(t);
  else if (!modal && g.phase !== "Report") {
    if (hold && mode === "stock" && performance.now() >= holdTime) {
      acted = true;
      // Preserve the nominal rhythm across frame boundaries, never burst after a stall.
      holdTime = Math.max(performance.now(), holdTime + 125);
      moveItem();
    }
    if (mode === "stock" && flying && !flying.isDisposed()) {
      age += dt;
      const u = clamp(age / 0.12, 0, 1);
      flying.position.copyFrom(
        V.Lerp(
          new V(1.32, 0.81, -1.78),
          new V(0, 0.3 + bin * 0.78, -0.32),
          reverse ? 1 - u : u,
        ),
      );
      flying.position.y += 0.4 * Math.sin(Math.PI * u);
      if (u === 1) flying.dispose();
    }
    view.tick(dt);
    cleaner.sync(g);
    if (mode !== "edit")
      dog.tick(g, mode === "petting" && t - lastStroke < 1 ? 0 : dt, t);

    if (
      deliveryStep(g, real, (s) => {
        if (settings.alerts === "On" && s === "At the door!") {
          sound(660, 0.24);
          setTimeout(() => sound(880, 0.35), 120);
        }
        say(s);
      })
    ) {
      dirty = true;
      save();
      if (mode === "stock" && !hold) {
        focus();
        draw();
      } else if (!modal && ["shop", "basement"].includes(mode)) draw();
    }
    if (g.pending.length && Math.floor(now * 4) !== Math.floor(lastHud * 4))
      updateText(document.querySelector("#eta"), eta());
    lastHud = now;
    const unloading = storage.tick(g, t);
    const running = g.phase !== "Morning";
    const activeTime =
      openedAt === undefined
        ? real
        : Math.min(real, Math.max(0, now - openedAt));
    if (settings.dirt === "On") dirtStep(g, activeTime);
    const previousSlot = Math.floor((g.minutes + 1e-7) / 10);
    if (running && clockStep(g, activeTime)) {
      save();
      draw();
    }
    const selectedShelf = mode === "stock" ? g.fixtures[shelfId] : undefined;
    const heldBox = selectedShelf ? g.boxes[carton] : undefined;
    const before = selectedShelf?.bins.map((b) => b.n);
    const near = running && guests.tick(g, dt, t);
    if (
      selectedShelf &&
      before?.some((n, i) => n !== selectedShelf.bins[i].n)
    ) {
      focus(true, false);
      draw();
    }
    const pickup = bench.tick(g.phone, dt, t);
    if (mode === "packing" && g.phone?.sealed && g.phone.progress > 1.4)
      switchTo("shop");
    if (courierStep(g, dt)) {
      say("Courier collected your parcel · +25 XP");
      save();
      if (!modal) draw();
    }
    room.door(g.phase === "Open", near || unloading || pickup, dt);
    if (running) {
      if (g.phase === "Closing")
        updateText(document.querySelector("#closing"), closingText());
      if (previousSlot !== Math.floor((g.minutes + 1e-7) / 10))
        updateText(document.querySelector("#clock"), clock());
      if (
        g.phase === "Closing" &&
        guests.empty() &&
        !g.departures.length &&
        !finishingTasks(g) &&
        !g.queue.length &&
        !g.trips.length &&
        !g.phone?.sealed &&
        !modal &&
        !sweeping &&
        mode === "shop" &&
        (settings.jobs === "Off" || (jobsLeft -= Math.min(real, 1)) <= 0)
      ) {
        toast.hidden = true;
        closeDay(g);
        if (g.history.at(-1)?.day !== g.day)
          g.history.push({
            day: g.day,
            log: g.log,
            reviews: g.reviews,
            cash: g.cash,
          });
        save();
        draw();
      }
    }
    if (!["Report"].includes(g.phase)) {
      const hadCall = !!g.phone,
        appointments = g.log.appointments;
      const result = staffTick(
        g,
        room.p,
        dt,
        t,
        mode,
        storage.p,
        (i) => (running ? ready(i) : undefined),
        lane,
        cleaner.active,
        settle,
        selectedShelf ? { shelf: selectedShelf, box: heldBox } : undefined,
      );
      if (appointments < g.log.appointments && mode === "shop")
        say("Grooming complete · +₱200");
      if (!hadCall && g.phone && mode === "shop")
        say("Phone order · Open Notebook");
      if (result) {
        // Stockers may have just consumed an earlier box and shifted the array.
        if (heldBox) carton = Math.max(0, g.boxes.indexOf(heldBox));
        dirty = true;
        save();
        if (!modal && mode !== "edit") draw();
      }
    }
    if (mode === "till") {
      const q = ready(lane);
      if (front !== q) {
        front = q;
        till.refresh(q);
        draw();
      }
      till.tick(dt, t, guests.waiting(g, lane));
      const c = document.querySelector<HTMLElement>("#combo");
      if (c && q) {
        const left = Math.max(0, settings.window - (t - q.last));
        const combo =
          left && q.streak
            ? (q.streak >= 10 ? "Amazing! " : q.streak >= 5 ? "Great! " : "") +
              q.streak +
              "× · " +
              left.toFixed(1) +
              "s"
            : "";
        updateText(c, combo);
      }
    }
    if (
      draft &&
      mode === "edit" &&
      Math.floor(t * 3) !== Math.floor((t - dt) * 3)
    )
      preview();
    if (dirty && ["shop", "basement", "edit"].includes(mode)) {
      refresh();
      if (modal === "order") updateCart();
    }
    if ((autosave += dt) > 5) {
      autosave = 0;
      trimLabelCache();
      save();
    }
  }
  scene.render();
});
