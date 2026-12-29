// Sowie Fiolki — stojak z fiolkami (Analiza 16, rozdz. 5.6–5.8): fiolka to przycisk z rysunkiem SVG, porcje mają kolor
// i wzorek, ukończona fiolka dostaje korek. Układ rzędów dobiera się do miejsca na ekranie, a przelanie to krótka
// animacja (ok. 0,5 s), na którą kolejne stuknięcie nie musi czekać. Moduł nie zna zasad gry ani zapisu — używają go
// strona gry (main.js) i finał eventu Sowa Alchemik w Dziupli. Style: stojak.css.
import { isComplete, topRun } from "./board.js";
import { colorName, plural } from "./config.js";

const OUTLINE = "#3b2f4a";

// ---------- Rysunek fiolki ----------

// Wymiary rysunku: szerokość 60, porcja 34 wysokości, nad brzegiem 14 na korek. `floor` — dno wnętrza.
const WIDTH = 60;
const PORTION = 34;
const CORK_SPACE = 14;
const floorOf = (capacity) => 16 + capacity * PORTION;

// Wysokość rysunku fiolki (w jednostkach, w których szerokość to 60).
export const tubeHeight = (capacity) => CORK_SPACE + floorOf(capacity) + 6;

// Pięcioramienna gwiazdka jako ścieżka.
const starPath = Array.from({ length: 10 }, (_, index) => {
  const radius = index % 2 ? 4 : 10;
  const angle = (Math.PI / 5) * index - Math.PI / 2;
  return `${index ? "L" : "M"}${(Math.cos(angle) * radius).toFixed(1)} ${(Math.sin(angle) * radius).toFixed(1)}`;
}).join("");

// Wzorki porcji (środek w 0, 0, ok. 20 × 20). `odcien` — kolor wzorka, `tlo` — kolor porcji (przerwy we wzorku).
const PATTERNS = Object.freeze({
  serce: (c) => `<path fill="${c.odcien}" d="M0 9C-10 2-10-8-4.6-8-1.8-8 0-6 0-4 0-6 1.8-8 4.6-8 10-8 10 2 0 9Z"/>`,
  kropla: (c) => `<path fill="${c.odcien}" d="M0-10C4-3.6 7.4-.4 7.4 3.2A7.4 7 0 0 1-7.4 3.2C-7.4-.4-4-3.6 0-10Z"/>`,
  gwiazdka: (c) => `<path fill="${c.odcien}" stroke="${c.odcien}" stroke-width="1.5" d="${starPath}Z"/>`,
  fala: (c) =>
    `<path fill="none" stroke="${c.odcien}" stroke-width="3" d="M-11-4q2.8-4 5.5 0t5.5 0 5.5 0 5.5 0M-11 4q2.8-4 5.5 0t5.5 0 5.5 0 5.5 0"/>`,
  ksiezyc: (c) => `<path fill="${c.odcien}" d="M2-9.6A9.6 9.6 0 1 0 9.6 3 8 8 0 0 1 2-9.6Z"/>`,
  slonce: (c) =>
    `<circle r="4.6" fill="${c.odcien}"/><path fill="none" stroke="${c.odcien}" stroke-width="2.6" d="M0-10v2M0 8v2M-10 0h2M8 0h2M-7-7l1.4 1.4M5.6 5.6 7 7M-7 7l1.4-1.4M5.6-5.6 7-7"/>`,
  piorko: (c) =>
    `<path fill="${c.odcien}" d="M-6 6C-8-2-1-9 9-9 9 0 3 7-6 6Z"/><path fill="none" stroke="${c.hex}" stroke-width="1.8" d="M-6 6 4-4M-2 6V2M2 3v-5"/><path fill="none" stroke="${c.odcien}" stroke-width="2.4" d="M-5 5-9.5 9.5"/>`,
  kwiatek: (c) =>
    `<g fill="${c.odcien}"><circle cy="-5.6" r="4.2"/><circle cx="5.3" cy="-1.7" r="4.2"/><circle cx="3.3" cy="4.5" r="4.2"/><circle cx="-3.3" cy="4.5" r="4.2"/><circle cx="-5.3" cy="-1.7" r="4.2"/></g><circle r="3" fill="${c.hex}"/>`,
  lisc: (c) =>
    `<path fill="${c.odcien}" d="M-7 7C-11-4-1-10 9.4-9.4 10 1 4 11-7 7Z"/><path fill="none" stroke="${c.hex}" stroke-width="1.8" d="M-6 6 5-5M-2 2v-5M1-1h5"/>`,
  zoladz: (c) =>
    `<path fill="${c.odcien}" d="M-8-2.4C-8-7-4-8.6 0-8.6S8-7 8-2.4ZM-6.4-.6H6.4C6.4 5 3 8 0 10-3 8-6.4 5-6.4-.6Z"/><path fill="none" stroke="${c.odcien}" stroke-width="2.4" d="M0-8.6V-11"/>`,
  chmurka: (c) => `<path fill="${c.odcien}" d="M-6 6.4a4.6 4.6 0 0 1-.8-9A6 6 0 0 1 4.6-4.6 5.4 5.4 0 0 1 6 6.4Z"/>`,
  oczko: (c) =>
    `<circle r="7.6" fill="none" stroke="${c.odcien}" stroke-width="2.8"/><circle r="3.6" fill="${c.odcien}"/><circle cx="1.4" cy="-1.4" r="1.2" fill="${c.hex}"/>`,
});

// Jaśniejszy odcień koloru (powierzchnia płynu).
function lighter(hex, part = 0.38) {
  const value = Number.parseInt(hex.slice(1), 16);
  const mix = (shift) => {
    const channel = (value >> shift) & 255;
    return Math.round(channel + (255 - channel) * part);
  };
  return `rgb(${mix(16)} ${mix(8)} ${mix(0)})`;
}

// Porcje od `from` do `to` (numery od dna) jako SVG; nad najwyższą — powierzchnia płynu.
function portions(tube, from, to, { palette, capacity, patterns }) {
  const floor = floorOf(capacity);
  let html = "";
  for (let index = from; index < to; index += 1) {
    const color = palette[tube[index]];
    const top = floor - (index + 1) * PORTION;
    html += `<rect x="6" y="${top - 0.4}" width="48" height="${PORTION + 0.8}" fill="${color.hex}"/>`;
    if (patterns) {
      const y = top + PORTION / 2 - (index === 0 ? 2 : 0) + 1;
      html += `<g class="fiolki-wzorek" transform="translate(30 ${y})" stroke-linecap="round" stroke-linejoin="round">${PATTERNS[color.wzorek](color)}</g>`;
    }
  }
  if (to > from) {
    const top = floor - to * PORTION;
    html += `<ellipse cx="30" cy="${top}" rx="22.5" ry="3.6" fill="${lighter(palette[tube[to - 1]].hex)}"/>`;
  }
  return html;
}

const CORK = `<g class="fiolki-korek"><path d="M14.5-11.5Q30-15 45.5-11.5L43 7H17Z" fill="#c9a47e" stroke="${OUTLINE}" stroke-width="3" stroke-linejoin="round"/><path d="M22-5h.1M30-1h.1M37-6h.1M27 3h.1" fill="none" stroke="#8a5a3b" stroke-width="3" stroke-linecap="round"/></g>`;

let clipCounter = 0;

/**
 * Rysunek fiolki (SVG w tekście). `moved` — ile górnych porcji trafia do osobnej grupy `fiolki-ruch` (animacja
 * nalewania), `ghost` — porcje, które właśnie wylatują (rysowane nad zawartością, grupa `fiolki-duch`).
 */
export function tubeSvg(tube, { palette, capacity, patterns = true, moved = 0, ghost = "", id = "" }) {
  const clip = id || `fiolka-${(clipCounter += 1)}`;
  const floor = floorOf(capacity);
  const options = { palette, capacity, patterns };
  const still = tube.length - moved;
  const wave = floor - 20;
  return `<svg class="fiolki-svg" viewBox="0 ${-CORK_SPACE} ${WIDTH} ${tubeHeight(capacity)}" aria-hidden="true" focusable="false">
    <clipPath id="${clip}"><path d="M8 4V${wave}A22 20 0 0 0 52 ${wave}V4Z"/></clipPath>
    <path d="M8 6V${wave}A22 20 0 0 0 52 ${wave}V6Z" fill="#ffffff" fill-opacity=".55"/>
    <g clip-path="url(#${clip})">${portions(tube, 0, still, options)}${moved ? `<g class="fiolki-ruch">${portions(tube, still, tube.length, options)}</g>` : ""}${ghost ? `<g class="fiolki-duch">${portions(tube + ghost, tube.length, tube.length + ghost.length, options)}</g>` : ""}</g>
    <path d="M8 6V${wave}A22 20 0 0 0 52 ${wave}V6" fill="none" stroke="${OUTLINE}" stroke-width="3.2"/>
    <path d="M15.5 18V${floor - 26}" fill="none" stroke="#ffffff" stroke-opacity=".6" stroke-width="4.6" stroke-linecap="round"/>
    <path d="M47 20V${floor - 30}" fill="none" stroke="${OUTLINE}" stroke-opacity=".08" stroke-width="5" stroke-linecap="round"/>
    <rect x="3.4" y="1" width="53.2" height="8.4" rx="4.2" fill="#eef8ff" stroke="${OUTLINE}" stroke-width="3"/>
    ${isComplete(tube, capacity) ? CORK : ""}
  </svg>`;
}

// Opis fiolki dla czytnika ekranu: „Fiolka 3: od góry 2 razy malinowy, 1 raz zielony”.
export function describeTube(tube, index, { palette, capacity }) {
  const name = `Fiolka ${index + 1}`;
  if (!tube) return `${name}: pusta`;
  if (isComplete(tube, capacity)) return `${name}: gotowa, ${colorName(palette[tube[0]])}`;
  const parts = [];
  let rest = tube;
  while (rest) {
    const { color, count } = topRun(rest);
    parts.push(`${count} ${plural(count, "raz", "razy", "razy")} ${colorName(palette[color])}`);
    rest = rest.slice(0, rest.length - count);
  }
  return `${name}: od góry ${parts.join(", ")}`;
}

// ---------- Układ ----------

const MAX_TUBE = 76;
const GAP_X = 8;
// Deska stojaka wystaje po 6 px z każdej strony rzędu.
const SHELF = 12;
// Między rzędami: deska stojaka i miejsce na podniesioną fiolkę.
const GAP_Y = 24;

/**
 * Najlepszy podział na rzędy dla miejsca `width` × `height` (px): fiolki jak najszersze (najwyżej 76 px), przy remisie
 * mniej rzędów. → `{ rows: [5, 5, 4], tube: szerokość fiolki }`.
 */
export function layoutRows(count, width, height, capacity) {
  const ratio = tubeHeight(capacity) / WIDTH;
  let best = null;
  for (let rows = 1; rows <= Math.min(4, count); rows += 1) {
    const columns = Math.ceil(count / rows);
    const byWidth = (width - SHELF - GAP_X * columns) / columns;
    const byHeight = (height / rows - GAP_Y) / ratio;
    const tube = Math.max(16, Math.floor(Math.min(MAX_TUBE, byWidth, byHeight)));
    if (!best || tube > best.tube) {
      const short = columns * rows - count;
      best = { tube, rows: Array.from({ length: rows }, (_, row) => (row < rows - short ? columns : columns - 1)) };
    }
  }
  return best;
}

// ---------- Stojak ----------

const POUR_MS = 520;
const ARROW = {
  from: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V6M5 12l7-8 7 8"/></svg>',
  to: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v15M5 12l7 8 7-8"/></svg>',
};

/**
 * Stojak w elemencie `root` (zajmuje całe jego miejsce). `onTap(numer)` — stuknięcie fiolki, `reducedMotion()` — bez
 * animacji, `onPour()` — chwila, w której płyn zaczyna lecieć (dźwięk).
 *
 * → `setBoard(plansza, { capacity, palette, patterns })`, `show(plansza)` (bez animacji), `pour(plansza, skąd, dokąd)`,
 * `select(numer | -1)`, `shake(numer)`, `hint(null | { from, to })`, `hand(numer | -1)`, `setPatterns(tak)`,
 * `settle()` (koniec animacji od razu), `focus(numer)`, `busy()`, `layout()`, `destroy()`.
 */
export function createRack({ root, onTap = () => {}, onPour = () => {}, reducedMotion = () => false }) {
  root.classList.add("fiolki-stojak");
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", "Stojak z fiolkami");
  let view = { capacity: 4, palette: {}, patterns: true };
  let tubes = [];
  let buttons = [];
  let selected = -1;
  let handAt = -1;
  let shape = "";
  let placed = { rows: [], tube: 0 };
  let running = [];
  let cleanup = [];
  const hand = document.createElement("div");
  hand.className = "fiolki-reka";
  hand.hidden = true;
  hand.setAttribute("aria-hidden", "true");

  const drawing = (index) => buttons[index]?.querySelector(".fiolki-svg");

  // Rysuje jedną fiolkę od nowa (przycisk zostaje ten sam, więc fokus klawiatury też).
  function draw(index, extra = {}) {
    const button = buttons[index];
    const label = describeTube(tubes[index], index, view);
    button.querySelector(".fiolki-obraz").innerHTML = tubeSvg(tubes[index], { ...view, ...extra });
    button.setAttribute("aria-label", label);
    button.classList.toggle("is-gotowa", isComplete(tubes[index], view.capacity));
  }

  // Rzędy i rozmiar fiolek do miejsca na ekranie. Przyciski przepinamy tylko, gdy zmienia się podział.
  function fit() {
    if (!tubes.length) return;
    const width = root.clientWidth;
    const height = root.clientHeight;
    if (!width || !height) return;
    placed = layoutRows(tubes.length, width, height, view.capacity);
    root.style.setProperty("--fiolka", `${placed.tube}px`);
    root.style.setProperty("--fiolka-h", `${Math.round((placed.tube * tubeHeight(view.capacity)) / WIDTH)}px`);
    const next = placed.rows.join("-");
    if (next !== shape) {
      shape = next;
      const focused = buttons.indexOf(document.activeElement);
      let at = 0;
      const rows = placed.rows.map((size) => {
        const row = document.createElement("div");
        row.className = "fiolki-rzad";
        row.append(...buttons.slice(at, at + size));
        at += size;
        return row;
      });
      root.replaceChildren(...rows, hand);
      if (focused >= 0) buttons[focused].focus({ preventScroll: true });
    }
    placeHand();
  }

  // Koniec wszystkich trwających animacji: od razu stan końcowy.
  function settle() {
    for (const animation of running) animation.cancel();
    for (const action of cleanup) action();
    running = [];
    cleanup = [];
  }

  function show(next) {
    settle();
    tubes = next.slice();
    tubes.forEach((_, index) => draw(index));
    select(-1);
    hint(null);
  }

  function setBoard(next, { capacity, palette, patterns = true }) {
    settle();
    view = { capacity, palette, patterns };
    selected = -1;
    shape = "";
    tubes = next.slice();
    buttons = tubes.map((_, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "fiolki-fiolka";
      button.dataset.fiolka = String(index);
      button.setAttribute("aria-pressed", "false");
      button.innerHTML = '<span class="fiolki-obraz"></span><span class="fiolki-strzalka" aria-hidden="true"></span>';
      button.addEventListener("click", () => onTap(index));
      return button;
    });
    tubes.forEach((_, index) => draw(index));
    root.replaceChildren(hand);
    hint(null);
    showHand(-1);
    fit();
  }

  function select(index) {
    selected = index;
    buttons.forEach((button, at) => {
      button.classList.toggle("is-wybrana", at === index);
      button.setAttribute("aria-pressed", String(at === index));
    });
  }

  // Podpowiedź: strzałka w górę nad fiolką, z której przelać, i w dół nad tą, do której.
  function hint(move) {
    buttons.forEach((button, index) => {
      const role = move?.from === index ? "from" : move?.to === index ? "to" : "";
      button.classList.toggle("is-skad", role === "from");
      button.classList.toggle("is-dokad", role === "to");
      button.querySelector(".fiolki-strzalka").innerHTML = role ? ARROW[role] : "";
    });
  }

  function placeHand() {
    if (handAt < 0 || !buttons[handAt]) return;
    const box = buttons[handAt].getBoundingClientRect();
    const base = root.getBoundingClientRect();
    hand.style.left = `${box.left - base.left + box.width / 2}px`;
    hand.style.top = `${box.top - base.top + box.height * 0.62}px`;
  }

  // Ręka samouczka stuka fiolkę o tym numerze (−1 — chowa się).
  function showHand(index) {
    handAt = index;
    hand.hidden = index < 0;
    placeHand();
  }

  // Animacja z zapamiętaniem, żeby `settle()` mogło ją skończyć.
  function animate(element, frames, options) {
    if (!element?.animate) return null;
    const animation = element.animate(frames, { duration: POUR_MS, easing: "ease-in-out", ...options });
    running.push(animation);
    return animation;
  }

  function shake(index) {
    if (reducedMotion()) return;
    animate(
      drawing(index),
      [0, -5, 5, -4, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 300 },
    );
  }

  /** Przelanie: `next` — plansza po ruchu. Rysunek od razu pokazuje stan końcowy, a animacja tylko go „dogania”. */
  function pour(next, from, to) {
    settle();
    const before = tubes;
    tubes = next.slice();
    const amount = before[from].length - tubes[from].length;
    const color = view.palette[before[from].at(-1)];
    hint(null);
    if (reducedMotion() || !root.animate) {
      select(-1);
      draw(from);
      draw(to);
      onPour();
      return;
    }
    draw(from, { ghost: before[from].slice(-amount) });
    draw(to, { moved: amount });
    select(-1);
    const source = buttons[from].getBoundingClientRect();
    const target = buttons[to].getBoundingClientRect();
    const base = root.getBoundingClientRect();
    const right = target.left + target.width / 2 >= source.left + source.width / 2;
    const picture = drawing(from);
    const box = { width: placed.tube, height: (placed.tube * tubeHeight(view.capacity)) / WIDTH };
    const scale = placed.tube / WIDTH;
    // Punkt obrotu — brzeg wylewu; ma się znaleźć tuż nad środkiem fiolki, do której przelewamy.
    const lipX = right ? 0.92 : 0.08;
    const lipY = (CORK_SPACE + 4) / tubeHeight(view.capacity);
    const gap = 10 * scale + 6;
    const targetTop = target.bottom - box.height + CORK_SPACE * scale;
    const dx = target.left + target.width / 2 - (source.left + source.width / 2 + (lipX - 0.5) * box.width);
    const dy = targetTop - gap - (source.bottom - box.height + lipY * box.height);
    const turn = (right ? 1 : -1) * 68;
    picture.style.transformOrigin = `${lipX * 100}% ${lipY * 100}%`;
    buttons[from].classList.add("is-leci");
    const over = `translate(${dx}px, ${dy}px) rotate(${turn}deg)`;
    animate(picture, [
      { transform: "translateY(-12%)" },
      { transform: `translate(${dx}px, ${dy}px) rotate(${turn * 0.55}deg)`, offset: 0.3 },
      { transform: over, offset: 0.42 },
      { transform: over, offset: 0.76 },
      { transform: "none" },
    ]);
    animate(picture.querySelector(".fiolki-duch"), [
      { transform: "scaleY(1)" },
      { transform: "scaleY(1)", offset: 0.36 },
      { transform: "scaleY(0)", offset: 0.78 },
      { transform: "scaleY(0)" },
    ]);
    animate(drawing(to).querySelector(".fiolki-ruch"), [
      { transform: "scaleY(0)" },
      { transform: "scaleY(0)", offset: 0.4 },
      { transform: "scaleY(1)", offset: 0.82 },
      { transform: "scaleY(1)" },
    ]);
    const cork = drawing(to).querySelector(".fiolki-korek");
    if (cork)
      animate(cork, [
        { transform: "translateY(-26px)", opacity: 0 },
        { transform: "translateY(-26px)", opacity: 0, offset: 0.8 },
        { transform: "translateY(0)", opacity: 1 },
      ]);
    // Strumyk od wylewu do powierzchni płynu w fiolce docelowej.
    const stream = document.createElement("i");
    stream.className = "fiolki-strumyk";
    stream.style.cssText = `left:${target.left - base.left + target.width / 2}px;top:${targetTop - gap - base.top}px;height:${
      gap + (floorOf(view.capacity) - before[to].length * PORTION) * scale
    }px;width:${Math.max(4, 7 * scale)}px;background:${color.hex}`;
    root.append(stream);
    animate(stream, [
      { transform: "translateX(-50%) scaleY(0)", opacity: 1 },
      { transform: "translateX(-50%) scaleY(0)", opacity: 1, offset: 0.36 },
      { transform: "translateX(-50%) scaleY(1)", opacity: 1, offset: 0.46 },
      { transform: "translateX(-50%) scaleY(1)", opacity: 1, offset: 0.74 },
      { transform: "translateX(-50%) scaleY(1)", opacity: 0, offset: 0.8 },
      { transform: "translateX(-50%) scaleY(1)", opacity: 0 },
    ]);
    const sound = setTimeout(onPour, POUR_MS * 0.34);
    cleanup.push(() => {
      clearTimeout(sound);
      stream.remove();
      buttons[from]?.classList.remove("is-leci");
      const drawn = drawing(from);
      if (drawn) drawn.style.transformOrigin = "";
      drawn?.querySelector(".fiolki-duch")?.remove();
    });
    const last = running.at(-1);
    last.onfinish = () => settle();
  }

  // Klawiatura: strzałki przenoszą fokus między fiolkami (w górę i w dół — do najbliższej w sąsiednim rzędzie).
  root.addEventListener("keydown", (event) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    const at = buttons.indexOf(document.activeElement);
    if (!step || at < 0 || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (step[0]) buttons[(at + step[0] + buttons.length) % buttons.length].focus();
    else {
      const here = buttons[at].getBoundingClientRect();
      const middle = here.left + here.width / 2;
      const row = buttons[at].parentElement;
      const other = step[1] < 0 ? row.previousElementSibling : row.nextElementSibling;
      const options = [...(other?.querySelectorAll?.(".fiolki-fiolka") || [])];
      const distance = (button) => {
        const box = button.getBoundingClientRect();
        return Math.abs(box.left + box.width / 2 - middle);
      };
      options.sort((first, second) => distance(first) - distance(second))[0]?.focus();
    }
  });

  const observer = new ResizeObserver(() => {
    settle();
    fit();
  });
  observer.observe(root);

  return {
    setBoard,
    show,
    pour,
    select,
    shake,
    hint,
    hand: showHand,
    settle,
    setPatterns(on) {
      view.patterns = Boolean(on);
      settle();
      tubes.forEach((_, index) => draw(index));
    },
    focus: (index) => buttons[index]?.focus({ preventScroll: true }),
    busy: () => running.some((animation) => animation.playState === "running"),
    selected: () => selected,
    layout: () => ({ rows: [...placed.rows], tube: placed.tube }),
    destroy() {
      settle();
      observer.disconnect();
      root.replaceChildren();
      root.classList.remove("fiolki-stojak");
    },
  };
}
