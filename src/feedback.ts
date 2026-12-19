import { demand, names, type Summary } from "./demand";
import { licensed, goods, sum, level, type Game } from "./game";
function portrait(i: number) {
  const hair = ["#97472f", "#352426", "#73412e", "#fa9861"][i % 4],
    skin = ["#ffca97", "#dc9066", "#ffdbb8"][(i + 1) % 3];
  return (
    '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="23" fill="#a9ded1"/><circle cx="24" cy="22" r="19" fill="' +
    hair +
    '"/><ellipse cx="24" cy="26" rx="17" ry="16" fill="' +
    skin +
    '"/><path fill="' +
    hair +
    '" d="M6 20Q12 -8 41 14L41 22 26 14 30 20 18 16Z"/><circle cx="17" cy="26" r="2"/><circle cx="31" cy="26" r="2"/><path stroke="#714138" fill="none" d="M21 32q3 4 6 0"/></svg>'
  );
}
export function feedback(g: Game, s: Summary, m: (n: number) => string) {
  return reviews(s) + requests(g, s, m);
}
export function reviews(s: Summary) {
  const v = s.reviews,
    count = v.length,
    avg = count ? sum(v.map((a) => a.stars)) / count : 0;
  return (
    '<div class="feedback"><h4>Day ' +
    s.day +
    " · Customer feedback</h4>" +
    (count
      ? "<b>" +
        avg.toFixed(1) +
        " / 5 stars · " +
        Math.round(avg * 20) +
        "% satisfaction</b><p>" +
        count +
        " reviewed · " +
        v.filter((a) => a.bought).length +
        " purchased · " +
        v.filter((a) => !a.bought).length +
        " left empty-handed · " +
        v.filter((a) => a.complete).length +
        " complete lists · " +
        v.filter((a) => a.list.some((w) => w.reason && w.reason !== "locked"))
          .length +
        " missing a first choice</p>"
      : "No recorded reviews.") +
    v
      .map(
        (a) =>
          '<div class="opinion">' +
          portrait(a.who) +
          "<div><b>" +
          names[a.who] +
          " · " +
          a.stars +
          "/5 · " +
          Math.round(a.stars * 20) +
          "%</b> " +
          a.positive +
          " " +
          a.issue +
          "<br><small>" +
          a.list
            .map(
              (w) =>
                goods[w.sku].name +
                " " +
                w.picked.length +
                "/" +
                w.n +
                (w.reason ? " · " + w.reason : "") +
                w.picked
                  .filter((i) => i !== w.sku)
                  .map((i) => " → " + goods[i].name)
                  .join(""),
            )
            .join(", ") +
          "</small></div></div>",
      )
      .join("") +
    "</div>"
  );
}
export function requests(g: Game, s: Summary, m: (n: number) => string) {
  const data = demand(s.reviews);
  const top = data.slice().sort((a, b) => b["sold out"] - a["sold out"])[0];
  const best = Math.max(...s.log.sold);
  return (
    '<div class="feedback">' +
    "<h4>Product demand</h4>" +
    (data.length ? "Most requested · " + goods[data[0].sku].name : "") +
    (top?.["sold out"] ? " · Most sold out · " + goods[top.sku].name : "") +
    (best ? " · Best seller · " + goods[s.log.sold.indexOf(best)].name : "") +
    "<p>Estimated lost sales " +
    m(sum(data.map((r) => r.lost))) +
    " at suggested prices. Excluded from income.</p>" +
    data
      .map(
        (r) =>
          "<p><b>" +
          goods[r.sku].name +
          "</b> · " +
          r.requested +
          " wanted · " +
          r.sold +
          " sold · " +
          r.miss +
          " unfilled · " +
          r.substituted +
          " swaps<br>" +
          (["sold out", "not offered", "over budget", "locked"] as const)
            .filter((k) => r[k])
            .map((k) => k + " × " + r[k])
            .join(" · ") +
          "</p>",
      )
      .join("") +
    "<h4>Tomorrow’s suggestions</h4>" +
    data
      .filter((r) => r.miss || r.substituted)
      .map((r) => {
        const a = goods[r.sku];
        return (
          '<div class="row"><span>' +
          a.name +
          " · " +
          (r.locked ? "Unlocks at level " + a.level + " " : "") +
          (r["over budget"] ? "Review price · try " + m(a.price) + " " : "") +
          (r["not offered"] ? "Consider adding this line. " : "") +
          (r["sold out"] ? "Restock " + r["sold out"] + " units. " : "") +
          (r["sold out"] >= a.size ? "Consider another shelf." : "") +
          "</span>" +
          (licensed(g, r.sku) || level(g) >= a.level
            ? '<button id="suggest' + r.sku + '">View supply</button>'
            : "") +
          "</div>"
        );
      })
      .join("") +
    "</div>"
  );
}
