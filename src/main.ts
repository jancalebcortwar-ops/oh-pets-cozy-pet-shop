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
  key = "ohpets.v3";
const read = (k: string) => {
  try {
    return JSON.parse(localStorage.getItem(k) || "null");
  } catch {
    return null;
  }
};
const legacy = read("ohpets.v1");
let saved: Game | null = read(key) ?? (legacy ? migrate(legacy) : null),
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
    say("Level " + level(g) + " · New rewards!");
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
function refresh() {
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
  room.p.setEnabled(!outside && !["stock", "till"].includes(mode));
  view.stock.setEnabled(mode === "stock");
  till.p.setEnabled(mode === "till");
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
  if (mode === "shop" || mode === "edit") refresh();
  if (mode === "till") {
    front = guests.ready(g) ? g.queue[0] : undefined;
    till.refresh(front);
  }
  if (mode === "stock") {
    focus(true);
    say("Hold a row to transfer one at a time");
  }
  if (prevMode !== mode) {
    canvas.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 370 });
    prevMode = mode;
  }
  save();
  draw();
}
function start(game: Game) {
  g = game;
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
  ok = valid([...fs, draft]);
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
  const pattern = mode === "stock" ? /^row\d+$/ : /^(f|b|item)\d+$/;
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
function tap(x: number, y: number) {
  if (modal || drag(x, y)) return;
  const id = which(x, y),
    i = Number(id.replace(/\D/g, ""));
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
  else if (mode === "shop" && id.startsWith("b")) stockAt(i, true);
  else if (mode === "shop" && id.startsWith("f")) {
    const f = g.fixtures[i];
    if (f.bins.length) stockAt(i, false);
    else if (kind(f) === "Till") switchTo("till");
  }
}
controls(
  () => g.camera,
  () => !modal && ["shop", "edit"].includes(mode),
  save,
  tap,
  drag,
  stop,
  (x, y) => {
    if (mode !== "stock" || modal) return;
    const id = which(x, y);
    if (id.startsWith("row")) {
      bin = +id.slice(3);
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
  if (g.phase === "Closing") return "Finish the queue at Till";
  if (!g.fixtures.some(sells)) return "Edit · Place your first display shelf";
  if (!desk()) return "Edit · Add a till with two clear spaces in front";
  if (!stocked())
    return g.boxes.length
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
    "<b>Selected " +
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
function draw() {
  let s = "";
  if (mode === "menu")
    s =
      '<div class="title"><h1><span>Oh!</span> Pets' +
      paw +
      "</h1><h2>Cozy Pet Shop</h2>" +
      B("new", paw + "New Game") +
      B("continue", "Continue Game", "light", !saved) +
      B("settings", "Settings · v0.3", "light") +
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
  else if (mode === "till") s = checkoutUI();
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
  if (g.phase === "Report" && mode === "shop") s = report();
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
        ["Guests", l.served],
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
      B("next", "Next morning"),
    true,
  );
}

function dialog() {
  const back = B("resume", "Back", "light");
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
          .map(([k, v]) => row(k, B("opt-" + k, String(v), "light")))
          .join("") +
        (document.fullscreenEnabled ? B("full", "Toggle fullscreen") : "") +
        (mode !== "menu" ? B("home", "Save & return to menu", "light") : "") +
        back,
    );
  if (modal === "boxes")
    return panel(
      "<h3>Deliveries</h3>" +
        g.boxes
          .map((b, i) =>
            B("load" + i, goods[b.sku].name + " × " + b.n, "light"),
          )
          .join("") +
        back,
    );
  if (modal === "order") {
    const cost = sum(cart.map((n, i) => n * goods[i].cost * 6));
    return panel(
      '<div class="bar">' +
        back +
        "<b>" +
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
              available(g, i) +
              " in stock<br>Cost " +
              money(a.cost) +
              " × 6 · Suggested " +
              money(a.price) +
              "<br>Sell " +
              money(g.prices[i]) +
              " · Margin " +
              money(g.prices[i] - a.cost) +
              '<div class="bar">' +
              B("minus" + i, "−", "light") +
              cart[i] +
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
  if (id.startsWith("opt-")) {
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
      case "center":
        g.camera = home();
        break;
      case "order":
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
          view.deliver();
          say("Delivery arrived · Tap a carton");
          sound(520);
        }
        break;
      case "edit":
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
          if (!desk() || !stocked()) return say(hint());
          g.phase = "Open";
          sound(740, 0.4);
        } else if (g.phase === "Open") g.phase = "Closing";
        break;
      case "next":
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
  if (a) a.scrollTop = scroll;
};
let last = 0,
  autosave = 0,
  staffTime = 0;
window.addEventListener("resize", resize);
document.addEventListener("visibilitychange", () => {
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
  const dt = Math.min(0.14, now - last);
  last = now;
  t += dt;
  frame(mode, g.camera, dt, t);
  if (mode === "menu" || mode === "day") streetView.tick(t);
  else if (!modal && g.phase !== "Report") {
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
    const running = g.phase !== "Morning" && mode !== "stock";
    const near = running && guests.tick(g, dt, t);
    room.door(g.phase === "Open", near, dt);
    if (running) {
      g.minutes += dt * 1.3;
      const clockNode = document.querySelector("#clock");
      if (clockNode && clockNode.textContent !== clock())
        clockNode.textContent = clock();
      if (g.phase === "Closing" && guests.empty() && mode === "shop") {
        closeDay(g);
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
        c.textContent =
          left && q.streak
            ? (q.streak >= 10 ? "Amazing! " : q.streak >= 5 ? "Great! " : "") +
              q.streak +
              "× · " +
              left.toFixed(1) +
              "s"
            : "";
      }
    }
    if (dirty && mode === "shop") refresh();
    if ((autosave += dt) > 5) {
      autosave = 0;
      save();
    }
  }
  scene.render();
});
