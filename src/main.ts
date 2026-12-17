import "@fontsource/fredoka/latin-600.css";
import "@fontsource/fredoka/latin-700.css";
import "@fontsource/nunito/latin-800.css";
import "./style.css";
import { cam, canvas, engine, scene, person, node, bag, pack, V } from "./art";
import { street } from "./street";
import { shop } from "./shop";
import {
  fresh,
  goods,
  unpack,
  stock,
  pay,
  totals,
  tomorrow,
  type Game,
} from "./game";

const ui = document.querySelector("main")!;
const key = "ohpets.v1";
let saved: Game | undefined,
  offline = false;
try {
  saved = JSON.parse(localStorage.getItem(key) || "null");
} catch {
  offline = true;
}
let g = saved || fresh("Pawberry");
function save() {
  saved = g;
  try {
    localStorage.setItem(key, JSON.stringify(g));
  } catch {
    offline = true;
  }
}
const money = (v: number) => "₱" + v.toLocaleString("en-US");
const button = (id: string, name: string, css = "") =>
  '<button id="' + id + '" class="' + css + '">' + name + "</button>";
const panel = (s: string) => "<section><article>" + s + "</article></section>";
const paw =
  '<svg viewBox="0 0 48 44" fill="currentColor"><ellipse cx="6" cy="17" rx="5" ry="7"/><ellipse cx="17" cy="8" rx="5" ry="7"/><ellipse cx="31" cy="8" rx="5" ry="7"/><ellipse cx="42" cy="17" rx="5" ry="7"/><path d="M10 30Q24 8 38 30Q45 45 29 41Q24 39 19 41Q3 45 10 30"/></svg>';
let mode: "menu" | "shop" | "till" = "menu",
  modal = "",
  tip = "",
  tipTime = 0,
  t = 0,
  spawn = 0,
  serial = 0,
  scan = -1;
let target: V | null = null,
  action = () => {};
function message(s: string) {
  tip = s;
  tipTime = t + 2.4;
  draw();
}
function menu() {
  mode = "menu";
  modal = "";
  streetView.p.setEnabled(true);
  room.p.setEnabled(false);
  ui.innerHTML =
    '<div class="title"><h1><span>Oh!</span> Pets' +
    paw +
    "</h1><h2>Cozy Pet Shop</h2>" +
    button("new", paw + "New Game") +
    button("continue", "Continue Game", "light") +
    "</div>";
  (document.querySelector("#continue") as HTMLButtonElement).disabled = !saved;
}
function naming() {
  modal = "name";
  ui.innerHTML = panel(
    '<h3>Name your shop</h3><input maxlength="22" aria-label="Shop name" value="Pawberry Pets">' +
      (saved
        ? "<p>Starting over replaces your saved shop.</p>"
        : "<p>Starting capital · ₱15,000</p>") +
      button("start", "Start Day 1") +
      button("menu", "Back", "plain"),
  );
}
function draw() {
  if (mode === "menu") return;
  const front = queue[0],
    ready = front?.wait === -10;
  const hint =
    mode === "till"
      ? scan < 0
        ? "Tap the bag to scan it"
        : scan < 1
          ? "Scanning…"
          : "Tap PAY · " + money(goods[front.sku].price)
      : target
        ? "Walking…"
        : g.hand >= 0
          ? "Tap the " + goods[g.hand].name + " shelf"
          : ready
            ? "Tap the checkout counter"
            : g.phase === "Morning"
              ? g.stock.some(Boolean)
                ? "Stock more or open the shop"
                : "Tap a delivery box to unpack"
              : g.stock.some(Boolean)
                ? "Shop open · Customers browsing"
                : g.boxes.every(Boolean)
                  ? "Sold out · Close the shop"
                  : "Tap a delivery box to restock";
  ui.innerHTML =
    "<header>" +
    button("pause", "Ⅱ", "round light") +
    '<div class="chip">Day ' +
    g.day +
    " <small>" +
    g.phase +
    '</small></div><div class="chip">Lv. ' +
    (1 + Math.floor(g.xp / 100)) +
    " <small>" +
    (g.xp % 100) +
    '/100 XP</small></div><div class="chip cash">' +
    money(g.cash) +
    '</div></header><footer><div class="hint">' +
    (tipTime > t ? tip : hint) +
    "</div>" +
    (mode === "till"
      ? button("back", "Step away", "light")
      : button(
          "toggle",
          g.phase === "Morning" ? "Open shop" : "Close shop",
          g.phase === "Open" ? "coral" : "",
        )) +
    "</footer>";
  if (offline)
    ui.insertAdjacentHTML(
      "beforeend",
      '<small class="offline">Saving unavailable</small>',
    );
  if (modal === "pause") {
    ui.insertAdjacentHTML(
      "beforeend",
      panel(
        '<h3 id="name"></h3><p>Tap the floor to move. Match each box to its shelf, then serve shoppers at the counter.</p>' +
          button("resume", "Resume") +
          button("home", "Main menu", "light"),
      ),
    );
    document.querySelector("#name")!.textContent = g.name;
  }
  if (modal === "close")
    ui.insertAdjacentHTML(
      "beforeend",
      panel(
        "<h3>Close for today?</h3><p>Remaining customers will leave. Unsold items stay in your shop.</p>" +
          button("finish", "Close shop", "coral") +
          button("resume", "Keep serving", "plain"),
      ),
    );
  if (modal === "box") {
    const item = goods[boxIndex];
    ui.insertAdjacentHTML(
      "beforeend",
      panel(
        "<h3>" +
          item.name +
          "</h3><p>6 bags · Sell for " +
          money(item.price) +
          " each</p>" +
          button("unpack", "Unpack for " + money(item.cost * 6)) +
          button("resume", "Leave sealed", "plain"),
      ),
    );
  }
  if (g.phase === "Report") {
    const r = totals(g);
    ui.innerHTML = panel(
      "<h3>Day " +
        g.day +
        " report</h3><p>" +
        r.count +
        (r.count === 1 ? " bag sold · +" : " bags sold · +") +
        r.count * 20 +
        ' XP</p><div class="row">Sales <b>' +
        money(r.sales) +
        '</b></div><div class="row">Cost of goods sold <b>' +
        money(r.sales - r.profit) +
        '</b></div><div class="row">Profit <b>' +
        money(r.profit) +
        "</b></div>" +
        button("next", "Start Day " + (g.day + 1)),
    );
  }
}
let boxIndex = 0;
await Promise.all(
  [600, 700].map((w) => document.fonts.load(w + " 32px Fredoka")),
);
const streetView = street(),
  room = shop(),
  player = person(room.p, 0);
const carried = goods.map((_, i) => {
  const n = node(player.root, 0, 0.53, -0.44);
  bag(n, 0, 0, 0, i);
  return pack(n);
});
const shoppers = Array.from({ length: 5 }, (_, i) => {
  const model = person(room.p, i + 1),
    item = node(model.root, 0, 0.56, -0.43);
  const bags = goods.map((_, j) => {
    const n = node(item);
    bag(n, 0, 0, 0, j);
    return pack(n);
  });
  return { ...model, bags, stage: -1, sku: 0, wait: 0 };
});
type Customer = (typeof shoppers)[number];
let queue: Customer[] = [];
function clear() {
  queue = [];
  spawn = 0;
  target = null;
  modal = "";
  tipTime = 0;
  scan = -1;
  shoppers.forEach((c) => {
    c.stage = -1;
    c.root.rotation.x = 0;
    c.root.setEnabled(false);
  });
}
function displayStock() {
  room.sync(
    g,
    goods.map((_, i) => queue.filter((c) => c.sku === i).length),
  );
}
function sync() {
  displayStock();
  carried.forEach((n, i) => n.setEnabled(g.hand === i));
  if (mode === "till") room.products[queue[0].sku].setEnabled(true);
  player.root.setEnabled(mode === "shop");
  save();
  draw();
}
function enter() {
  clear();
  mode = "shop";
  streetView.p.setEnabled(false);
  room.p.setEnabled(true);
  player.root.position.set(0, 0, -0.75);
  player.root.rotation.y = 0;
  sync();
}
function move(
  actor: ReturnType<typeof person>,
  dest: V,
  dt: number,
  speed: number,
) {
  const n = actor.root,
    d = dest.subtract(n.position),
    len = d.length();
  actor.walk(t, len > 0.03);
  if (len <= speed * dt) {
    n.position.copyFrom(dest);
    return true;
  }
  n.rotation.y = Math.atan2(-d.x, -d.z);
  n.position.addInPlace(d.scale((speed * dt) / len));
  return false;
}
function customers(dt: number) {
  spawn -= dt;
  if (spawn <= 0 && queue.length < 3) {
    const c = shoppers.find((c) => c.stage === -1);
    const choices = goods
      .map((_, i) => i)
      .filter(
        (i) =>
          g.stock[i] >
          shoppers.filter((a) => a.stage >= 0 && a.stage < 4 && a.sku === i)
            .length,
      );
    if (c && choices.length) {
      c.sku = choices[serial++ % choices.length];
      c.stage = 0;
      c.root.position.set(-2.45, 0, -4.6);
      c.root.setEnabled(true);
      c.bags.forEach((n) => n.setEnabled(false));
      spawn = 4.6;
    }
  }
  for (const c of shoppers) {
    switch (c.stage) {
      case 0:
        if (move(c, new V(-2.45, 0, 1.39), dt, 2)) c.stage = 1;
        break;
      case 1:
        if (move(c, new V((c.sku - 1) * 2.6, 0, 2.04), dt, 2)) {
          c.root.rotation.y = Math.PI;
          c.wait = 0.95;
          c.stage = 2;
        }
        break;
      case 2:
        c.walk(t, false);
        c.root.rotation.x = 0.16 * Math.sin((Math.PI * c.wait) / 0.95);
        if ((c.wait -= dt) <= 0) {
          c.root.rotation.x = 0;
          c.bags[c.sku].setEnabled(true);
          c.stage = 3;
          queue.push(c);
          if (mode === "shop") displayStock();
        }
        break;
      case 3: {
        const j = queue.indexOf(c);
        const arrived = move(c, new V(3.24 - j * 1.31, 0, 0.34), dt, 2.25);
        if (arrived) {
          c.root.rotation.y = j ? 0.9 * -1 : 0;
          if (c.wait !== -10) {
            c.wait = -10;
            draw();
          }
        } else c.wait = 0;
        break;
      }
      case 4:
        if (move(c, new V(5.33, 0, 0.25), dt, 2.5)) c.stage = 5;
        break;
      case 5:
        if (move(c, new V(5.33, 0, -5), dt, 2.5)) {
          c.root.setEnabled(false);
          c.stage = -1;
        }
        break;
    }
  }
}
function visit(x: number, z: number, fn = () => {}) {
  target = new V(x, 0, z);
  action = fn;
  tipTime = 0;
  draw();
}
function checkout() {
  if (queue[0]?.wait !== -10)
    return message("Wait for a customer at the counter");
  target = null;
  mode = "till";
  scan = -1;
  tipTime = 0;
  sync();
}
canvas.addEventListener("pointerup", (e) => {
  if (mode === "menu" || modal || g.phase === "Report") return;
  const hit = scene.pick(e.clientX, e.clientY);

  if (!hit?.pickedPoint) return;
  let part = hit.pickedMesh as import("@babylonjs/core/node").Node | null;
  while (part && !/^(desk|scan|floor|[sb][012])$/.test(part.name))
    part = part.parent;
  const id = part?.name ?? "",
    i = Number(id[1]),
    pt = hit.pickedPoint;
  if (mode === "till") {
    if (scan < 0 && id === "scan") {
      scan = 0;
      draw();
    } else if (scan === 1 && id === "desk" && pt.x > 3.65) {
      const c = queue.shift()!;
      if (queue[0]) queue[0].wait = 0;
      pay(g, c.sku);
      c.stage = 4;
      c.bags.forEach((n) => n.setEnabled(false));
      mode = "shop";
      sync();
      message("+" + money(goods[c.sku].price) + "   ·   +20 XP");
    }
    return;
  }
  if (id === "desk") return checkout();
  if (id.startsWith("b")) {
    if (g.hand >= 0) return message("Stock " + goods[g.hand].name + " first");
    visit(-2.94, 1.67 - i * 1.24, () => {
      player.root.rotation.y = 1.57;
      boxIndex = i;
      modal = "box";
    });
  } else if (id.startsWith("s")) {
    if (g.hand !== i)
      return message(
        g.hand < 0
          ? goods[i].name + " · " + g.stock[i] + " in stock"
          : "Find the " + goods[g.hand].name + " shelf",
      );
    visit((i - 1) * 2.6, 2, () => {
      player.root.rotation.y = Math.PI;
      stock(g, i);
      sync();
      message("Stocked 6 " + goods[i].name + " bags");
    });
  } else if (pt.y < 0.1)
    visit(
      Math.max(-3, Math.min(pt.x, pt.z < 0 ? 1 : 4.6)),
      Math.max(-2.3, Math.min(2, pt.z)),
    );
});
ui.onclick = (e) => {
  switch ((e.target as HTMLElement).closest("button")?.id) {
    case "new":
      return naming();
    case "menu":
    case "home":
      clear();
      return menu();
    case "start":
      g = fresh(
        document.querySelector("input")!.value.trim() || "Pawberry Pets",
      );
      return enter();
    case "continue":
      if (saved) {
        g = saved;
        enter();
      }
      return;
    case "pause":
      modal = "pause";
      break;
    case "resume":
      modal = "";
      break;
    case "unpack":
      modal = "";
      if (!unpack(g, boxIndex)) return message("Cannot unpack this delivery");
      break;
    case "toggle":
      if (g.phase === "Morning") {
        if (!g.stock.some(Boolean))
          return message("Stock a shelf before opening");
        g.phase = "Open";
        tipTime = 0;
      } else modal = "close";
      break;
    case "finish":
      clear();
      g.phase = "Report";
      break;
    case "next":
      tomorrow(g);
      return enter();
    case "back":
      mode = "shop";
      scan = -1;
      break;
    default:
      return;
  }
  sync();
};
function resize() {
  engine.setHardwareScalingLevel(
    Math.max(1, innerWidth / 1440, innerHeight / 850),
  );
  engine.resize();
}
window.addEventListener("resize", resize);
resize();
menu();
engine.runRenderLoop(() => {
  const dt = Math.min(0.12, engine.getDeltaTime() / 1000),
    ratio = engine.getAspectRatio(cam);
  t += dt;
  if (mode === "menu") {
    streetView.tick(t);
    cam.position.set(-4.8 + 0.18 * Math.sin(0.36 * t), 3.19, -12);
    cam.setTarget(new V(-2.85, 2.64, 0));
    cam.fov = Math.max(0.68, 2 * Math.atan(0.69 / ratio));
  } else {
    room.lids.forEach(
      (lid, i) =>
        (lid.rotation.x +=
          ((modal === "box" && i === boxIndex ? 1.35 : 0) - lid.rotation.x) *
          Math.min(1, dt * 10)),
    );
    if (!modal && g.phase !== "Report") {
      if (target) {
        if (move(player, target, dt, 3.8)) {
          target = null;
          action();
          draw();
        }
      } else player.walk(t, false);
      if (g.phase === "Open") customers(dt);
      if (tipTime && tipTime < t) {
        tipTime = 0;
        draw();
      }
    }
    if (mode === "till") {
      cam.position.set(3.24, 2.49, -3.04);
      cam.setTarget(new V(3.24, 1.45, -0.51));
      cam.fov = Math.max(0.89, 2 * Math.atan(0.82 / ratio));
      const product = room.products[queue[0].sku];
      if (scan >= 0 && scan < 1 && !modal) {
        scan = Math.min(1, scan + dt * 1.65);
        if (scan === 1) draw();
      }
      product.position.x =
        scan < 0 ? -0.92 : -0.92 + 0.92 * Math.sin((scan * Math.PI) / 2);
      product.position.y =
        scan < 0 ? 1.18 : 1.18 + 0.31 * Math.sin(scan * Math.PI) + 0.11 * scan;
      room.laser.position.z = 0.23 * Math.sin(t * 8);
      queue[0].bags.forEach((n) => n.setEnabled(false));
    } else {
      cam.position.set(0, 4.9, -8.3);
      cam.setTarget(new V(0, 1.09, 0.78));
      cam.fov = Math.max(0.69, 2 * Math.atan(0.665 / ratio));
      if (queue[0]) queue[0].bags[queue[0].sku].setEnabled(true);
    }
  }
  scene.render();
});
