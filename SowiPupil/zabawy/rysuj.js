// Sowi Pupil — drobne narzędzia do rysowania zabaw: tworzenie i przesuwanie elementów SVG w polu 400 × 440. Używają
// wszystkie moduły zabawy/.
const NS = "http://www.w3.org/2000/svg";

/** Nowa grupa `<g>` z treścią, dopisana do `parent`. */
export function group(parent, html = "", attributes = {}) {
  const node = document.createElementNS(NS, "g");
  node.innerHTML = html;
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  parent.append(node);
  return node;
}

/** Ustawia grupę: miejsce, obrót w stopniach i skala. */
export function move(node, x, y, turn = 0, scale = 1) {
  node.setAttribute(
    "transform",
    `translate(${x.toFixed(1)} ${y.toFixed(1)})${turn ? ` rotate(${turn.toFixed(1)})` : ""}${scale === 1 ? "" : ` scale(${scale.toFixed(3)})`}`,
  );
}

export const near = (ax, ay, bx, by, distance) => Math.hypot(ax - bx, ay - by) <= distance;
export const ease = (share) => share * share * (3 - 2 * share);
/** Miesza listę podanym losowaniem. */
export function shuffled(list, random) {
  const copy = [...list];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}
/** Odmiana przy liczbie: 1 skałka, 2 skałki, 5 skałek. */
export function plural(count, one, few, many) {
  if (count === 1) return one;
  const last = count % 10;
  const teen = count % 100;
  return last >= 2 && last <= 4 && (teen < 12 || teen > 14) ? few : many;
}

/** Pas fal od lewego do prawego brzegu nawet szerokiego ekranu: `y` — poziom, `depth` — wysokość fali. */
export function waves(y, depth = 12, step = 120) {
  let d = `M-600 ${y}`;
  for (let x = -600; x < 1080; x += step * 2)
    d += ` Q${x + step / 2} ${y - depth} ${x + step} ${y} T${x + step * 2} ${y}`;
  return `${d} V700 H-600 Z`;
}
