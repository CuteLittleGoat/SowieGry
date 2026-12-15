// Sowia Farma — minigry Pralni pod Bąbelkiem (etap 4, PR4 — Analiza 10, rozdz. 7.3). Sortowanie: rzecz po rzeczy
// z kosza do jednego z trzech koszyków (białe, kolorowe, delikatne) — zły koszyk: rzecz zostaje, śmieszny dymek
// i 1 błąd (bez błędu — gwiazdka za sortowanie). Prasowanie: płótno z rzeczą i 4–6 zagnieceniami; palec przeciąga
// żelazko — zagniecenie znika po 2 przejściach (żelazko z duszą) albo po 1 (parowe, z obłoczkiem pary); magiel —
// bez minigry. Bez limitu czasu i bez porażki, przyciski koszyków ≥ 56 px, „Mniej ruchu” — bez potrząsania i pary.
// Tu też czyste funkcje nazw (dopełniacz klienta, nazwa rzeczy) — ui/laundry.js bierze je stąd.
import { createRng } from "../../shared/engine/rng.js";
import { plural } from "../config.js";
import { FRIEND_GENITIVE } from "../data/friends.js";
import { CLIENTS, CLOTHES, WASH_COLORS, WASH_COLOR_IDS } from "../data/laundry.js";
import { drawClothing, drawCrease, drawIron } from "../render/art/laundry.js";
import { basketById, ironBasket, ironSwipes, sortBasket, washerOf } from "../sim/laundry.js";
import { iconElement, iconRatio } from "./icons.js";
import { el, svgSpan } from "./sheets.js";
import { sortBinIcon } from "./svg-icons.js";

/** Imię klienta w dopełniaczu („Henia”) — nieznany klient: „klienta”. */
export const clientGenitive = (id) => FRIEND_GENITIVE[id] || "klienta";

/** Nazwa rzeczy w koszu klienta (np. „Czapka marynarska” u Henia, inaczej nazwa z katalogu). */
export const clothesName = (who, id) => CLIENTS[who]?.names?.[id] || CLOTHES[id]?.name || id;

// ---------- Sortowanie ----------

/** Koszyk, do którego trafia rzecz `id` (kolor prania; nieznana rzecz — kolorowe). */
export const sortBin = (id) => CLOTHES[id]?.wash || "kolorowe";

/** Dymek po złym koszyku: rzecz `id` (nazwa `name`) wrzucona do koszyka `bin`. */
export function sortOops(name, id, bin) {
  if (sortBin(id) === "delikatne") return `Ups! ${name} to delikatne pranie — w zwykłym wszystko by się skurczyło!`;
  if (bin === "delikatne") return `${name}? To nie jest delikatne pranie — śmiało do zwykłego!`;
  if (bin === "biale") return `Ups! ${name} w białym praniu? Wszystkie koszule wyszłyby różowe!`;
  return `Ups! ${name} w kolorowym praniu? Wyszłoby szare jak chmurka!`;
}

/** Podsumowanie sortowania (`errors` błędów; `rainbow` — tęczowa pralka nie farbuje, gwiazdka zostaje). */
export function sortSummary(errors, who, rainbow = false) {
  if (!errors) return `Posortowane bez błędu — gwiazdka za sortowanie! Kosz ${who} czeka na pranie.`;
  const mistakes = `${errors} ${plural(errors, ["błąd", "błędy", "błędów"])}`;
  return rainbow
    ? `Posortowane — ${mistakes}, ale Tęczowa pralka nie farbuje: gwiazdka zostaje!`
    : `Posortowane — ${mistakes}, tym razem bez gwiazdki za sortowanie. Kosz ${who} czeka na pranie.`;
}

// ---------- Prasowanie ----------

// Płótno minigry: 3 × 2,1 jednostki (jednostka jak kafelek świata — te same grubości konturów), rzecz pośrodku.
export const IRON_W = 3;
export const IRON_H = 2.1;
// Promień „trafienia” żelazkiem w zagniecenie i najmniejszy odstęp między zagnieceniami.
export const IRON_RADIUS = 0.2;
const CREASE_GAP = 0.34;

// Co najlepiej wygląda na desce do prasowania (płaskie rzeczy najpierw; skarpetek i czapek prawie się nie prasuje).
const IRON_ORDER = Object.freeze([
  "koszula",
  "obrus",
  "obrusKwiaty",
  "poszewka",
  "sukienka",
  "recznik",
  "fartuch",
  "podkoszulek",
  "chusta",
  "kombinezon",
  "sweterek",
  "szalik",
  "czapka",
  "skarpetki",
]);

/** Rzecz na desce do prasowania: z kosza ta, która stoi najwyżej w `IRON_ORDER` (nieznana — ostatnia). */
export const ironedItem = (basket) =>
  [...basket.items].sort(
    (a, b) =>
      (IRON_ORDER.indexOf(a) + 1 || IRON_ORDER.length + 1) - (IRON_ORDER.indexOf(b) + 1 || IRON_ORDER.length + 1),
  )[0];

/**
 * Zagniecenia kosza (4–6, z ziarnem kosza — te same przy każdym otwarciu): { x, y, angle, left, inside } na rzeczy
 * pośrodku płótna; `left` — ile przejść żelazkiem zostało (`swipes`), `inside` — żelazko jest teraz nad nim.
 */
export function creasesFor(basket, swipes = 2) {
  const rng = createRng(`pranie:${basket.id}:${basket.day}:zagniecenia`);
  const total = rng.int(4, 6);
  const creases = [];
  for (let tries = 0; creases.length < total && tries < 200; tries += 1) {
    const x = IRON_W / 2 + rng.range(-0.55, 0.55);
    const y = IRON_H / 2 + rng.range(-0.5, 0.5);
    if (creases.some((crease) => Math.hypot(crease.x - x, crease.y - y) < CREASE_GAP)) continue;
    creases.push({ x, y, angle: rng.range(-0.6, 0.6), left: Math.max(1, swipes), inside: false });
  }
  return creases;
}

/**
 * Ruch żelazka od `from` do `to` (punkty płótna): co pół promienia sprawdza zagniecenia — wejście żelazka nad
 * zagniecenie (dotknięcie albo przeciągnięcie) to jedno przejście. → ile zagnieceń właśnie zniknęło.
 */
export function ironStroke(creases, from, to, radius = IRON_RADIUS) {
  const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / (radius / 2)));
  let smoothed = 0;
  for (let step = 0; step <= steps; step += 1) {
    const x = from.x + ((to.x - from.x) * step) / steps;
    const y = from.y + ((to.y - from.y) * step) / steps;
    for (const crease of creases) {
      const inside = Math.hypot(crease.x - x, crease.y - y) < radius;
      if (inside && !crease.inside && crease.left > 0) {
        crease.left -= 1;
        if (!crease.left) smoothed += 1;
      }
      crease.inside = inside;
    }
  }
  return smoothed;
}

/** Palec oderwany od płótna — następne dotknięcie zagniecenia to nowe przejście. */
export function ironRelease(creases) {
  for (const crease of creases) crease.inside = false;
}

/** Czy wszystkie zagniecenia zniknęły. */
export const ironDone = (creases) => creases.every((crease) => crease.left <= 0);

// ---------- Arkusze minigier ----------

/**
 * `ctx`: { sheets, state(), items (ikony rzeczy), toast(text), play(name, options), reducedMotion(),
 * done(step, basket, result) — koniec minigry (krok wykonany), back() — „Wróć” do listy koszy }.
 */
export function createLaundryGames(ctx) {
  /** Minigra sortowania kosza `id` (na ladzie, jeszcze nieposortowany). → arkusz albo null. */
  function sort(id) {
    const basket = basketById(ctx.state(), id);
    if (!basket || basket.stage !== "lada" || basket.sorted !== null) return null;
    const who = clientGenitive(basket.who);
    const game = { at: 0, errors: 0 };
    const content = el("div", "farma-sort");
    content.dataset.gameBasket = id;
    const progress = el("p", "farma-note farma-sort-progress");
    const item = el("div", "farma-sort-item");
    const picHolder = el("span", "farma-sort-pic");
    const name = el("span", "farma-sort-name");
    item.append(picHolder, name);
    const oops = el("p", "farma-sort-oops");
    const bins = el("div", "farma-sort-bins");
    const counts = {};
    for (const bin of WASH_COLOR_IDS) {
      const node = el("button", "sowie-ui-button farma-sort-bin");
      node.type = "button";
      node.dataset.bin = bin;
      counts[bin] = el("b", "farma-sort-bin-count", "0");
      node.append(
        svgSpan(sortBinIcon(bin, { big: true }), "farma-svg farma-sort-bin-icon"),
        el("span", "farma-sort-bin-name", WASH_COLORS[bin].name),
        counts[bin],
      );
      node.addEventListener("click", () => drop(bin));
      bins.append(node);
    }
    content.append(
      el("p", "farma-note", "Stuknij koszyk, do którego pasuje rzecz: białe, kolorowe albo delikatne."),
      progress,
      item,
      oops,
      bins,
    );

    function showItem() {
      const current = basket.items[game.at];
      item.dataset.clothes = current;
      item.dataset.wash = sortBin(current);
      item.classList.remove("is-wrong");
      picHolder.replaceChildren(iconElement(ctx.items.clothesCanvas(current, 72 * iconRatio()), 72));
      name.textContent = clothesName(basket.who, current);
      progress.textContent =
        `Rzecz ${game.at + 1} z ${basket.items.length}` +
        (game.errors ? ` · ${game.errors} ${plural(game.errors, ["błąd", "błędy", "błędów"])}` : "");
    }

    function drop(bin) {
      if (game.at >= basket.items.length) return;
      const current = basket.items[game.at];
      if (bin !== sortBin(current)) {
        game.errors += 1;
        oops.textContent = sortOops(clothesName(basket.who, current), current, bin);
        ctx.play("klik", { volume: 0.35, pitch: 0.7 });
        // Rzecz „odskakuje” od złego koszyka (potrząśnięcie — bez niego przy „Mniej ruchu”, w style.css).
        item.classList.remove("is-wrong");
        void item.offsetWidth;
        item.classList.add("is-wrong");
        showProgress();
        return;
      }
      counts[bin].textContent = String(Number(counts[bin].textContent) + 1);
      oops.textContent = "";
      ctx.play("klik", { volume: 0.35, pitch: 1.3 });
      game.at += 1;
      if (game.at < basket.items.length) showItem();
      else finish();
    }

    const showProgress = () =>
      (progress.textContent = `Rzecz ${game.at + 1} z ${basket.items.length} · ${game.errors} ${plural(game.errors, ["błąd", "błędy", "błędów"])}`);

    function finish() {
      const state = ctx.state();
      const result = sortBasket(state, id, game.errors);
      if (result.ok) ctx.toast(sortSummary(game.errors, who, Boolean(washerOf(state).rainbow)));
      ctx.done("sort", basket, result);
    }

    showItem();
    return ctx.sheets.show({
      title: `Sortowanie — kosz ${who}`,
      content,
      className: "is-kitchen is-laundry is-laundry-game",
      actions: [{ label: "Wróć", onClick: (close) => (close(), ctx.back()) }],
    });
  }

  /** Minigra prasowania kosza `id` (suchy, klient chce prasowania; nie z maglem). → arkusz albo null. */
  function iron(id) {
    const state = ctx.state();
    const basket = basketById(state, id);
    if (!basket || !basket.wants.iron || basket.done.iron || !["suche", "gotowe"].includes(basket.stage)) return null;
    const swipes = Math.max(1, ironSwipes(state));
    const steamy = swipes === 1;
    const who = clientGenitive(basket.who);
    const creases = creasesFor(basket, swipes);
    const content = el("div", "farma-iron");
    content.dataset.gameBasket = id;
    const left = el("p", "farma-note farma-iron-left");
    const canvas = document.createElement("canvas");
    canvas.className = "farma-iron-canvas";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", `Prasowanie: ${clothesName(basket.who, ironedItem(basket))}`);
    // Zagniecenia dla testów i czytników: [x, y] jako ułamki szerokości płótna.
    canvas.dataset.creases = JSON.stringify(
      creases.map((crease) => [round(crease.x / IRON_W), round(crease.y / IRON_W)]),
    );
    content.append(
      el(
        "p",
        "farma-note",
        steamy
          ? "Przeciągnij żelazko parowe po zagnieceniach — każde zniknie po jednym przejściu."
          : "Przeciągnij żelazko po zagnieceniach — każde zniknie po dwóch przejściach (po pierwszym już blednie).",
      ),
      canvas,
      left,
    );
    let pointer = null;
    let finished = false;

    const point = (event) => {
      const box = canvas.getBoundingClientRect();
      const scale = IRON_W / Math.max(1, box.width);
      return { x: (event.clientX - box.left) * scale, y: (event.clientY - box.top) * scale };
    };

    function draw() {
      const box = canvas.getBoundingClientRect();
      const ratio = iconRatio();
      const width = Math.max(1, Math.round(box.width * ratio));
      const height = Math.max(1, Math.round(box.height * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(width / IRON_W, 0, 0, width / IRON_W, 0, 0);
      context.clearRect(0, 0, IRON_W, IRON_H);
      // Deska: różowy pokrowiec w białe kropki.
      context.fillStyle = "#ffd1e3";
      context.fillRect(0, 0, IRON_W, IRON_H);
      context.fillStyle = "#ffffff";
      for (let y = 0.15; y < IRON_H; y += 0.3)
        for (let x = (y * 10) % 0.6 < 0.3 ? 0.15 : 0.3; x < IRON_W; x += 0.3) {
          context.beginPath();
          context.arc(x, y, 0.025, 0, Math.PI * 2);
          context.fill();
        }
      drawClothing(context, ironedItem(basket), IRON_W / 2, IRON_H / 2, 1.6);
      for (const crease of creases)
        drawCrease(context, crease.x, crease.y, 0.36, crease.angle, crease.left / Math.max(1, swipes));
      const at = pointer || { x: IRON_W - 0.5, y: IRON_H - 0.2 };
      drawIron(context, at.x + 0.1, at.y + 0.12, 0.55, {
        steamy,
        steam: steamy && Boolean(pointer) && !ctx.reducedMotion(),
      });
      const rest = creases.filter((crease) => crease.left > 0).length;
      left.textContent = rest
        ? `Zostało zagnieceń: ${rest} z ${creases.length}`
        : `Gładkie jak kartka — pranie ${who} wyprasowane!`;
    }

    function move(event, first = false) {
      if (finished) return;
      const at = point(event);
      ironStroke(creases, first || !pointer ? at : pointer, at);
      pointer = at;
      draw();
      if (ironDone(creases)) finish();
    }

    function finish() {
      if (finished) return;
      finished = true;
      const result = ironBasket(ctx.state(), id);
      if (result.ok) {
        ctx.play("lisc", { volume: 0.4, pitch: 1.2 });
        ctx.toast(`Wyprasowane — pranie ${who} gładkie jak kartka.`);
      }
      ctx.done("iron", basket, result);
    }

    canvas.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      canvas.setPointerCapture?.(event.pointerId);
      move(event, true);
    });
    canvas.addEventListener("pointermove", (event) => {
      if (pointer && event.buttons !== 0) move(event);
    });
    const lift = () => {
      ironRelease(creases);
      pointer = null;
      if (!finished) draw();
    };
    canvas.addEventListener("pointerup", lift);
    canvas.addEventListener("pointercancel", lift);

    const sheet = ctx.sheets.show({
      title: `Prasowanie — kosz ${who}`,
      content,
      className: "is-kitchen is-laundry is-laundry-game",
      actions: [{ label: "Wróć", onClick: (close) => (close(), ctx.back()) }],
    });
    requestAnimationFrame(draw);
    return sheet;
  }

  return { sort, iron };
}

const round = (value) => Math.round(value * 1000) / 1000;
