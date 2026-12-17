import { packing } from "./packing";
import { upgrade, collect, seal, list, packItem, courierStep } from "./orders";
import { depot } from "./depot";
import { deliveryStep, relocate, groundLimit } from "./game";
import { feedback } from "./feedback";
import { review } from "./demand";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/fredoka/latin-700.css";
import "@fontsource/nunito/latin-800.css";
import "./style.css";
import { cam, canvas, engine, scene, person, node, bag, pack, V } from "./art";
import { street } from "./street";
import { shop } from "./shop";
import { type N, box, label, milk, pine } from "./art";
import { storeView, furniture, X, Z } from "./shop";
import {
  fresh,
  migrate,
  goods,
  level,
  kind,
  catalog,
  fixture,
  valid,
  place,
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
import { frame, controls, home, clamp } from "./camera";
import { life, names } from "./life";
import { checkout } from "./till";
import { sound, settings, configure } from "./sound";
import { wages, office, manage, staffTick, resetStaff } from "./office";

const ui = document.querySelector("main")!,
  key = "ohpets.v4";
const read = (k: string) => {
  try {
    return JSON.parse(localStorage.getItem(k) || "null");
  } catch {
    return null;
  }
};
const legacy = read("ohpets.v1");
let saved: Game | null =
    read(key) ??
    upgrade(read("ohpets.v3") ?? (legacy ? migrate(legacy) : null)),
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
  '" class="' +
  css +
  '" ' +
  (off ? "disabled" : "") +
  ">" +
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
function save() {
  if (mode === "menu") return;
  if (level(g) > lastLevel) {
    say(
      lastLevel < 10 && level(g) >= 10
        ? "Phone orders unlocked · Packing bench available"
        : "Level " + level(g) + " · New rewards!",
    );
    sound(990, 0.4);
    burst();
    lastLevel = level(g);
  }
  try {
    localStorage.setItem(key, JSON.stringify(g));
    saved = g;
  } catch {
    say("Storage unavailable · progress is in memory only");
    saved = g;
  }
}
ui.innerHTML = '<h3 class="loading">Opening Oh! Pets…</h3>';
await Promise.all(
  [600, 700].map((w) => document.fonts.load(w + " 30px Fredoka")),
);
const streetView = street(),
  room = shop(),
  bench = packing(room.p),
  storage = depot(room.p),
  view = storeView(room.p),
  till = checkout();
const guests = life(
  room.p,
  () => {
    dirty = true;
    save();
    if (mode === "shop" && !modal) draw();
  },
  (s) => {
    sound(670);
    if (mode === "shop" && !modal) say(s);
  },
);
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
const desk = () => g.fixtures.find((f) => kind(f) === "Till");
const stocked = () =>
  g.fixtures.some((f) => sells(f) && f.bins.some((b) => b.n));
function stop() {
  hold = false;
}
let selected = 0;
const camera = () => (mode === "basement" ? g.lowerCamera : g.camera);
function eta() {
  const d = g.pending[0];
  return d
    ? (g.pending.length > 1 ? g.pending.length + " orders · " : "") +
        (d.remaining
          ? "Delivery · " + Math.ceil(d.remaining) + "s"
          : "Delivery " + d.done + "/" + d.skus.length)
    : "";
}
function refresh() {
  if (mode === "basement") storage.rebuild(g);
  view.rebuild(g, editing);
  dirty = false;
}
function switchTo(next: string) {
  if (next === "menu") toast.hidden = true;
  stop();
  modal = "";
  mode = next;
  const outside = ["menu", "day"].includes(mode);
  streetView.p.setEnabled(outside);
  storage.p.setEnabled(mode === "basement");
  room.p.setEnabled(
    !outside && !["stock", "till", "basement", "packing"].includes(mode),
  );
  view.stock.setEnabled(mode === "stock");
  till.p.setEnabled(mode === "till");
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
    for (let i = -3; i <= 3; i++)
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
    front = guests.ready(g) ? g.queue[0] : undefined;
    till.refresh(front);
  }
  if (mode === "stock") {
    focus(true);
    say("Hold a row to transfer one at a time");
  }
  if (prevMode !== mode && settings.reducedEffects !== "On") {
    canvas.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 370 });
    prevMode = mode;
  }
  save();
  draw();
}
function start(game: Game) {
  g = game;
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
function focus(open = false) {
  const f = g.fixtures[shelfId];
  if (!f) return;
  carton = clamp(carton, 0, Math.max(0, g.boxes.length - 1));
  view.focus(g, shelfId, bin, carton, open);
  if (open) sound(225, 0.2);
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
  reverse = !a;
  switchTo("stock");
}
function preview() {
  ghost?.dispose();
  if (!draft) return;
  const fs = g.fixtures.filter((_, i) => i !== editing);
  ok = !(draft.x === -3 && draft.z === 2) && valid([...fs, draft]);
  ghost = furniture(room.p, draft, g, "preview");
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
  const pattern = mode === "stock" ? /^row\d+$/ : /^(f|b|item|parcel)\d+$/;
  while (a && !pattern.test(a.name)) a = a.parent;
  return a?.name || "";
}
function drag(x: number, y: number) {
  if (mode !== "edit" || !draft) return false;
  const hit = scene.pick(x, y, (m) => m.parent?.name === "floor");
  if (hit?.pickedPoint) {
    const a = clamp(Math.round(hit.pickedPoint.x / X), -3, 3),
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
  if (modal || drag(x, y)) return;
  const id = which(x, y),
    i = Number(id.replace(/\D/g, ""));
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
        import("@babylonjs/core/node").Node | null;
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
    if (f.bins.length) stockAt(i, false);
    else if (kind(f) === "Till") switchTo("till");
  }
}
controls(
  camera,
  () => !modal && ["shop", "basement", "edit"].includes(mode),
  save,
  tap,
  drag,
  stop,
  (x, y) => {
    if (mode !== "stock" || modal) return;
    const id = which(x, y);
    if (id.startsWith("row")) {
      bin = +id.slice(3);
      if (collectRow) {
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
      hold = true;
      holdTime = 0.19;
      focus();
      draw();
    }
  },
);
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
  if (!reverse && !a.n) stop();
  if (reverse)
    carton = Math.max(
      0,
      g.boxes.findLastIndex((b) => b.sku === sku),
    );
  focus();
  sound(390 + f.bins[bin].n * 70);
  flying = node(view.stock);
  bag(flying, 0, 0, 0, sku);
  age = 0;
  save();
  draw();
}
function hint() {
  if (g.phase === "Closing")
    return g.phone?.sealed ? "Waiting for courier" : "Finish the queue at Till";
  if (!g.fixtures.some(sells)) return "Edit · Place your first display shelf";
  if (!desk()) return "Edit · Add a till with two clear spaces in front";
  if (!stocked())
    return g.pending.length
      ? "Your order is on its way"
      : g.boxes.length
        ? "Tap a box, then hold a shelf row"
        : "Wholesaler · Order a box of food";
  if (g.phase === "Morning") return "Ready to open · Tap Open shop";
  return guests.ready(g) ? "Till · A shopper is ready" : "";
}
function checkoutUI() {
  const q = front,
    exit = B("back", "Exit Till", "light");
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
  const off = !cost || cost > g.cash;
  if (button.disabled !== off) button.disabled = off;
  updateText(document.querySelector("#budget"), money(g.cash));
  goods.forEach((a, i) => {
    updateText(document.getElementById("qty" + i), String(cart[i]));
    updateText(document.getElementById("sell" + i), money(g.prices[i]));
    updateText(
      document.getElementById("margin" + i),
      money(g.prices[i] - a.cost),
    );
    updateText(document.getElementById("stock" + i), String(available(g, i)));
    const plus = document.querySelector<HTMLButtonElement>("#plus" + i)!;
    if (plus.disabled && level(g) >= a.level) {
      plus.disabled = false;
      updateText(plus, "+");
    }
  });
}
let drawerTicket: Ticket | undefined;
function draw() {
  document.body.classList.toggle("reduced", settings.reducedEffects === "On");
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
      B("settings", "Settings · v0.4", "light") +
      "</div>";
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
          B("back", "Start Day"),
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
      a = g.boxes[carton],
      b = f.bins[bin];
    s =
      "<header>" +
      B("boxPrev", "‹", "light", !a) +
      '<div class="chip">' +
      (a ? goods[a.sku].name + " · " + a.n + " left" : "No boxes") +
      "</div>" +
      B("boxNext", "›", "light", !a) +
      B("reverse", reverse ? "Taking back" : "Stocking") +
      B("back", "Done", "light") +
      "</header><footer>" +
      B("prev", "‹ Shelf") +
      B("up", "↑") +
      '<div class="hint">Hold row ' +
      (bin + 1) +
      " · " +
      b.n +
      "/" +
      catalog[f.type].cap +
      "</div>" +
      B("down", "↓") +
      B("nextShelf", "Shelf ›") +
      "</footer>";
  } else if (mode === "edit") {
    s =
      "<header>" +
      B("back", "Done", "light") +
      '<div class="chip">' +
      (draft
        ? ok
          ? "Green · Tap floor or drag"
          : "Red · Check access and direction"
        : "Choose furniture or tap a placed item") +
      '</div><div class="chip cash">' +
      money(g.cash) +
      "</div></header>";
    if (draft)
      s +=
        "<footer>" +
        B("cancel", "Cancel", "light") +
        B("rotate", "Rotate") +
        (editing >= 0 ? B("sell", "Sell 75%", "coral") : "") +
        B(
          "place",
          editing < 0 ? "Buy " + money(catalog[draft.type].price) : "Move",
          "",
          !ok,
        ) +
        "</footer>";
    else
      s +=
        '<div class="catalog">' +
        catalog
          .map((a, i) =>
            B(
              "buy" + i,
              thumb(i, false) +
                a.name +
                "<small>" +
                money(a.price) +
                " · " +
                (a.cap ? 3 * a.cap + " slots" : a.kind) +
                (level(g) < a.level ? " · Lv " + a.level : "") +
                "</small>",
              "light",
              level(g) < a.level,
            ),
          )
          .join("") +
        "</div>";
  } else {
    const h = hint();
    s =
      "<header>" +
      B(
        "settings",
        '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>',
        "round light",
      ) +
      '<div class="chip">Day ' +
      g.day +
      ' · <span id="clock">' +
      clock() +
      '</span></div><div class="chip">Lv ' +
      level(g) +
      " · " +
      (g.xp % 100) +
      ' XP</div><div class="chip">★ ' +
      g.rating.toFixed(1) +
      '</div><div class="chip cash">' +
      money(g.cash) +
      "</div>" +
      B(
        "center",
        '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><circle cx="12" cy="12" r="7"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/></svg>',
        "round light",
      ) +
      "</header><footer>" +
      B("till", "Till") +
      B("order", "Wholesaler", "light") +
      '<span class="space"></span>' +
      B("staff", "Staff", "light") +
      B("book", "Notebook", "light") +
      B("edit", "Edit", "", g.phase !== "Morning") +
      '</footer><div class="actions">' +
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
      (g.boxes.length ? B("boxes", "Boxes · " + g.boxes.length, "light") : "") +
      "</div>" +
      (h ? '<div class="guide">' + h + "</div>" : "");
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
  if (modal) s += dialog();
  ui.innerHTML = s;
}
function clock() {
  const n = Math.floor(g.minutes);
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
function report() {
  const l = g.log,
    best = Math.max(...l.sold);
  return panel(
    "<h3>Day " +
      g.day +
      " · " +
      esc(g.name) +
      '</h3><div class="report">' +
      [
        [
          "Visitors",
          g.reviews.length +
            Math.max(0, l.served - g.reviews.filter((a) => a.bought).length),
        ],
        ["Purchases", l.served],
        ["No purchase", g.reviews.filter((a) => !a.bought).length],
        ["Items", sum(l.sold)],
        ["Sales", money(l.sales)],
        ["Grooming", money(l.services)],
        ["Cost sold", money(l.cost)],
        ["Wages", money(l.wages)],
        ["Expenses", money(l.expenses)],
        ["Tips", money(l.tips)],
        ["Bonuses", money(l.bonus)],
        ["Orders", money(l.orders)],
        ["Net profit", money(net(l))],
        ["XP", l.xp],
        ["Rating", g.rating.toFixed(2)],
        ["Best seller", best ? goods[l.sold.indexOf(best)].name : "—"],
        ["Balance", money(g.cash)],
      ]
        .map(([k, v]) => row(String(k), String(v)))
        .join("") +
      "</div>" +
      B("next", "Next morning") +
      feedback(
        g,
        { day: g.day, log: g.log, cash: g.cash, reviews: g.reviews },
        money,
      ),
    true,
  );
}

function dialog() {
  const back = B("resume", "Back", "light");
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
          : "Starting capital · ₱15,000") +
        "</p>" +
        B("start", saved ? "Replace save" : "Create shop") +
        back,
    );
  if (modal === "settings")
    return panel(
      "<h3>Settings</h3>" +
        Object.entries(settings)
          .map(([k, v]) =>
            row(
              k === "reducedEffects" ? "Reduced Effects" : k,
              B("opt-" + k, String(v), "light"),
            ),
          )
          .join("") +
        (document.fullscreenEnabled ? B("full", "Toggle fullscreen") : "") +
        (mode !== "menu" ? B("home", "Save & return to menu", "light") : "") +
        back,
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
  if (modal === "order") {
    const cost = sum(cart.map((n, i) => n * goods[i].cost * 6));
    return panel(
      '<div class="bar">' +
        back +
        '<b id="budget">' +
        money(g.cash) +
        "</b>" +
        B("checkout", "Order " + money(cost), "", !cost || cost > g.cash) +
        '</div><div class="wares">' +
        goods
          .map(
            (a, i) =>
              '<div class="ware">' +
              thumb(i, true) +
              "<b>" +
              a.name +
              "</b> · " +
              a.cat +
              " · " +
              '<span id="stock' +
              i +
              '">' +
              available(g, i) +
              "</span>" +
              " in stock<br>Cost " +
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
                level(g) < a.level ? "Lv " + a.level : "+",
                "",
                level(g) < a.level,
              ) +
              B("price" + i, "Price", "light") +
              "</div></div>",
          )
          .join("") +
        "</div>",
      true,
    );
  }
  return panel(
    (modal === "book" ? B("history", "Feedback history", "light") : "") +
      office(g, modal, B, money, esc) +
      back,
    true,
  );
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
  front = undefined;
  till.paid();
  burst();
  sound(q.method === "Cash" ? 880 : 1050, 0.27);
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
  if (!modal) draw();
}
function resize() {
  engine.setHardwareScalingLevel(
    Math.max(
      1,
      innerWidth /
        (settings.battery === "On"
          ? 720
          : settings.quality === "Low"
            ? 840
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
  sound(345, 0.045);
  const i = Number(id.replace(/\D/g, "")),
    q = front,
    scroll = ui.querySelector("article")?.scrollTop ?? 0;
  if (id.startsWith("transfer") || id.startsWith("first") || id === "sort") {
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
    resize();
  } else if (id.startsWith("buy"))
    return select(
      fixture(
        i,
        i >= 12 && i <= 14 ? 2 : 0,
        kind(fixture(i, 0, 0)) === "Till" ? -1 : 2,
        i >= 12 && i <= 14 ? 2 : 0,
      ),
    );
  else if (id.startsWith("plus")) cart[i] = Math.min(99, cart[i] + 1);
  else if (id.startsWith("minus")) cart[i] = Math.max(0, cart[i] - 1);
  else if (id.startsWith("price")) {
    const n = Math.round(
      Number(prompt("Selling price in pesos", String(g.prices[i] / 100))) * 100,
    );
    if (n >= goods[i].cost && n <= goods[i].price * 5) g.prices[i] = n;
    else say("Choose a price from cost to 5× suggested");
  } else if (id.startsWith("load")) return stockAt(i, true);
  else if (id.startsWith("coin") && q?.drawer) {
    q.change.push(denominations[i]);
    sound(730);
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
        save();
        return switchTo("menu");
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
        if (order(g, cart)) {
          cart.fill(0);
          modal = "";
          refresh();
          say("Order confirmed · Delivery in 15 seconds");
          sound(520);
        }
        break;
      case "edit":
        if (g.phone?.sealed) return say("Wait for the courier");
        if (g.phase === "Morning") return switchTo("edit");
        return;
      case "rotate":
        if (draft) {
          draft.r = (draft.r + 1) % 4;
          preview();
        }
        return;
      case "place":
        if (draft && place(g, draft, editing)) {
          resetStaff();
          return switchTo("edit");
        }
        return say("Check funds, access and till limit");
      case "sell":
        if (confirm("Sell furniture for 75%? Stock returns to boxes.")) {
          sell(g, editing);
          resetStaff();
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
        wages(g);
        return start(g);
      case "till":
        if (!desk()) return say("Place a till in Edit first");
        return switchTo("till");
      case "reverse":
        reverse = !reverse;
        break;
      case "prev":
      case "nextShelf": {
        const fs = shelves();
        shelfId = g.fixtures.indexOf(
          fs[
            (fs.indexOf(g.fixtures[shelfId]) +
              (id === "prev" ? -1 : 1) +
              fs.length) %
              fs.length
          ],
        );
        focus();
        break;
      }
      case "up":
      case "down":
        bin = (bin + (id === "up" ? 1 : 2)) % 3;
        focus();
        break;
      case "boxPrev":
      case "boxNext":
        carton =
          (carton + (id === "boxNext" ? 1 : -1) + g.boxes.length) %
          g.boxes.length;
        focus(true);
        break;
      case "pay":
        if (q && q.scan.every(Boolean)) {
          if (q.amount === q.total) return settle(q);
          q.drawer = true;
        }
        break;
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
  if (a && a.scrollTop !== scroll) a.scrollTop = scroll;
};
let last = 0,
  autosave = 0,
  staffTime = 0;
window.addEventListener("resize", resize);
document.addEventListener("visibilitychange", () => {
  last = 0;
  stop();
  save();
});
window.addEventListener("pagehide", save);
resize();
switchTo("menu");
engine.runRenderLoop(() => {
  const now = performance.now() / 1000;
  if (document.hidden || (settings.battery === "On" && now - last < 0.04))
    return;
  const real = last ? now - last : 0;
  const dt = Math.min(0.14, real);
  last = now;
  t += dt;
  frame(mode, camera(), dt, t);
  if (mode === "menu" || mode === "day") streetView.tick(t);
  else if ((!modal || modal === "order") && g.phase !== "Report") {
    if (hold && mode === "stock" && (holdTime -= dt) <= 0) {
      holdTime = 0.32;
      moveItem();
    }
    if (mode === "stock" && flying && !flying.isDisposed()) {
      age += dt;
      const u = clamp(age / 0.29, 0, 1);
      flying.position.copyFrom(
        V.Lerp(
          new V(-1.46, 0.96, -0.94),
          new V(0.52, 0.3 + bin * 0.78, -0.32),
          reverse ? 1 - u : u,
        ),
      );
      flying.position.y += 0.4 * Math.sin(Math.PI * u);
      if (u === 1) flying.dispose();
    }
    view.tick(dt);
    if (
      deliveryStep(g, real, (s) => {
        sound(490);
        say(s);
      })
    ) {
      dirty = true;
      save();
      if (!modal && ["shop", "basement"].includes(mode)) draw();
    }
    updateText(document.querySelector("#eta"), eta());
    const unloading = storage.tick(g, t);
    const running = g.phase !== "Morning" && mode !== "stock";
    const near = running && guests.tick(g, dt, t);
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
      g.minutes += dt * 1.3;
      const clockNode = document.querySelector("#clock");
      if (clockNode && clockNode.textContent !== clock())
        clockNode.textContent = clock();
      if (
        g.phase === "Closing" &&
        guests.empty() &&
        !g.phone?.sealed &&
        !modal &&
        mode === "shop"
      ) {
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
    if (mode !== "edit" && mode !== "stock" && !["Report"].includes(g.phase)) {
      const hadCall = !!g.phone,
        appointments = g.log.appointments;
      const result = staffTick(g, room.p, dt, t, mode);
      if (appointments < g.log.appointments && mode === "shop")
        say("Grooming complete · +₱200");
      if (!hadCall && g.phone && mode === "shop")
        say("Phone order · Open Notebook");
      if (result) {
        dirty = true;
        save();
        draw();
      }
      if (
        mode !== "till" &&
        running &&
        guests.ready(g) &&
        g.staff.some((w) => w.role === "Cashier") &&
        (staffTime -= dt) <= 0
      ) {
        const customer = g.queue[0],
          i = customer.scan.indexOf(false);
        if (i < 0) settle(customer, true);
        else scan(customer, i, t);
        staffTime =
          0.82 / (g.staff.find((w) => w.role === "Cashier")?.skill ?? 1);
      }
    }
    if (mode === "till") {
      const q = guests.ready(g) ? g.queue[0] : undefined;
      if (front !== q) {
        front = q;
        till.refresh(q);
        draw();
      }
      till.tick(dt, t);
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
    if (dirty && ["shop", "basement"].includes(mode)) {
      refresh();
      if (modal === "order") updateCart();
    }
    if ((autosave += dt) > 5) {
      autosave = 0;
      save();
    }
  }
  scene.render();
});
