// Sowi Pupil — żywe zwierzątko na stronie (Analiza 17, rozdz. 5.7): jeden SVG złożony z części (kozka.js, sowka.js,
// humbak.js), którym co klatkę poruszają pozy z ruch.js. `createPetView` — ruch, mruganie, patrzenie za palcem i ubranko;
// `stillPet` — nieruchomy obrazek do Albumu, Kramiku, koszyków i Atlasu. Zegar daje pętla gry (`update(dt)`). Rekwizyty
// popisów i sztuczek (obręcz, bańka, fontanna) dokłada rekwizyty.js.
import * as goat from "./kozka.js";
import * as whale from "./humbak.js";
import * as owl from "./sowka.js";
import { blinkAt, durationOf, poseAt } from "./ruch.js";
import { placeProps, propsFor } from "./rekwizyty.js";
import { BOX } from "./rysunek.js";

const ART = Object.freeze({ koza: goat, sowa: owl, humbak: whale });
export const colorsOf = (species) => ART[species].COLORS;
export const drawPet = (species, stage, colors, only) => ART[species].draw(stage, colors, only);

// Margines wokół pudełka: rogi, ogon i podskoki nie mogą się uciąć (SVG ma i tak `overflow: visible`).
const VIEW = `-10 -14 ${BOX + 20} ${BOX + 20}`;
const REST = Object.freeze([0, 0, 0, 1, 1]);
const BLEND = 0.18;

// Ubranko w odpowiedniej warstwie: na głowie i na oczach — wewnątrz głowy, na szyi — przed tułowiem, plecak — z tyłu.
// `outfit` — `{ svg, warstwa, przod }` albo lista takich rzeczy (znak charakteru i ubranko, rzeczy.js: `wornBy`).
function dress(svg, outfit) {
  return [].concat(outfit || []).reduce((dressed, piece) => {
    const worn = putOn(dressed, piece);
    return piece.przod ? worn.replace(/<\/g>$/, `<g data-ubranko>${piece.przod}</g></g>`) : worn;
  }, svg);
}

function putOn(svg, outfit) {
  const item = `<g data-ubranko>${outfit.svg}</g>`;
  if (outfit.warstwa === "plecy") return svg.replace(/(<g data-cz="cialo">)/, `$1${item}`);
  if (outfit.warstwa === "szyja") return svg.replace(/<\/g>$/, `${item}</g>`);
  // Koniec grupy „glowa”: liczymy zagnieżdżenie od jej początku.
  const start = svg.indexOf('<g data-cz="glowa">');
  let depth = 0;
  for (const match of svg.slice(start).matchAll(/<g[ >]|<\/g>/g)) {
    depth += match[0] === "</g>" ? -1 : 1;
    if (!depth) {
      const end = start + match.index;
      return svg.slice(0, end) + item + svg.slice(end);
    }
  }
  return svg;
}

/**
 * Nieruchomy obrazek. `outfit` — `{ svg, warstwa }` już dopasowane do etapu (rzeczy.js: `outfitFor`).
 */
export function stillPet({ species, stage, colors, outfit = null, eyes = "otwarte", mouth = "usmiech", label = "" }) {
  const art = drawPet(species, stage, colors, { oczy: eyes, buzia: mouth });
  const name = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="pupil-obrazek" viewBox="${VIEW}" ${name}>${art.tyl || ""}${dress(art.svg, outfit)}${art.przod || ""}</svg>`;
}

// Humbaczek, który się zanurza, nie może wystawać spod naczynia: ciało widać tylko do wysokości `dno`.
let clipCounter = 0;
function aboveBottom(svg, bottom) {
  if (!bottom) return svg;
  const id = `pupil-dno-${(clipCounter += 1)}`;
  return `<clipPath id="${id}"><rect x="-400" y="-400" width="1040" height="${400 + bottom}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
}

/** Żywe zwierzątko w elemencie `host`. `random` — chwile mrugania (testy podają stałe). */
export function createPetView(host, { random = Math.random } = {}) {
  let model = null;
  let art = null;
  let svg = null;
  let parts = {};
  let current = {};
  let from = {};
  let animation = "stoi";
  let which = 0;
  let time = 0;
  let clock = 0;
  let finish = null;
  let blinkNext = 2;
  let look = [0, 0];
  let gaze = [0, 0];
  let lean = 0;
  let leaning = 0;
  let shown = { oczy: "", buzia: "" };
  let props = null;
  let propParts = {};

  // Pokazuje zwierzątko: `{ species, stage, colors, outfit }`. Ruch zostaje, zmienia się rysunek.
  function show(next) {
    model = { outfit: null, ...next };
    art = drawPet(model.species, model.stage, model.colors);
    const shadow = art.tyl ? "" : '<ellipse data-cien cx="120" cy="222" rx="62" ry="9" fill="#3b2f4a" opacity=".16"/>';
    host.innerHTML = `<svg class="pupil-zwierzak" viewBox="${VIEW}" aria-hidden="true"><g data-rekwizyty="tyl"></g>${art.tyl || ""}${shadow}${aboveBottom(dress(art.svg, model.outfit), art.dno)}${art.przod || ""}<g data-rekwizyty="przod"></g></svg>`;
    svg = host.firstElementChild;
    parts = Object.fromEntries([...svg.querySelectorAll("[data-cz]")].map((node) => [node.dataset.cz, node]));
    shown = { oczy: "", buzia: "" };
    current = {};
    from = {};
    setProps();
    render(0);
  }

  // Rekwizyty bieżącej animacji: rysowane raz, potem tylko przesuwane.
  function setProps() {
    if (!model) return;
    const next = propsFor(model.species, model.stage, animation, which, art);
    if (!next && !props) return;
    props = next;
    for (const layer of ["tyl", "przod"])
      svg.querySelector(`[data-rekwizyty="${layer}"]`).innerHTML = props?.[layer] || "";
    propParts = Object.fromEntries(
      [...svg.querySelectorAll("[data-rekwizyt]")].map((node) => [node.dataset.rekwizyt, node]),
    );
  }

  const pick = (kind, id) => {
    if (shown[kind] === id) return;
    shown[kind] = id;
    for (const node of svg.querySelectorAll(`[data-${kind}]`))
      node.style.display = node.dataset[kind] === id ? "" : "none";
  };

  function render(blend) {
    const pose = poseAt(model.species, model.stage, animation, time, which);
    for (const [id, node] of Object.entries(parts)) {
      const target = pose[id] || REST;
      const start = from[id] || REST;
      const now =
        blend < 1 ? target.map((value, index) => start[index] + (value - start[index]) * blend) : target.slice();
      if (id === "zrenice") {
        now[0] += gaze[0] * 3.4;
        now[1] += gaze[1] * 3;
      }
      if (id === "glowa") {
        now[0] += gaze[0] * 2.5 * (model.stage ? 1 : 0);
        now[2] += leaning * 8;
      }
      if (id === "oczy" && pose.mina.oczy === "otwarte") now[4] *= 1 - 0.92 * blinkAt(clock, blinkNext);
      current[id] = now;
      const [ax, ay] = art.axes[id];
      const [dx, dy, turn, sx, sy] = now.map((value) => Math.round(value * 1000) / 1000);
      node.setAttribute(
        "transform",
        `translate(${ax + dx} ${ay + dy}) rotate(${turn}) scale(${sx} ${sy}) translate(${-ax} ${-ay})`,
      );
    }
    pick("oczy", pose.mina.oczy);
    pick("buzia", pose.mina.buzia);
    if (props)
      for (const [id, transform, opacity] of placeProps(props, time)) {
        propParts[id].setAttribute("transform", transform);
        propParts[id].setAttribute("opacity", opacity);
      }
    const height = Math.max(0, -(current.cialo?.[1] || 0));
    svg.querySelector("[data-cien]")?.setAttribute("rx", String(62 - Math.min(34, height * 0.45)));
    svg
      .querySelector("[data-fala]")
      ?.setAttribute("transform", `translate(${(Math.sin(clock * 1.7) * 4).toFixed(2)} 0)`);
  }

  // Zmiana animacji z miękkim przejściem. Skończona animacja (z czasem trwania) wraca do `then`.
  function play(id, { trick = 0, then = "stoi", onEnd = null, restart = false } = {}) {
    if (animation === id && !restart && which === trick) return;
    // Przerwana animacja też woła swoje zakończenie: gra nigdy nie czeka na coś, co już się nie wydarzy.
    const interrupted = finish;
    finish = durationOf(id) ? { then, onEnd } : null;
    from = current;
    current = {};
    animation = id;
    which = trick;
    time = 0;
    setProps();
    interrupted?.onEnd?.();
  }

  function update(dt) {
    if (!model) return;
    clock += dt;
    time += dt;
    const follow = 1 - Math.exp(-dt * [5, 9, 12, 8][model.stage]);
    gaze = gaze.map((value, index) => value + (look[index] - value) * follow);
    leaning += (lean - leaning) * follow;
    if (clock > blinkNext + 0.2) blinkNext = clock + 1.6 + random() * 3.4;
    const limit = durationOf(animation);
    if (limit && time >= limit && finish) {
      const { then, onEnd } = finish;
      finish = null;
      play(then);
      onEnd?.();
    }
    render(Math.min(1, time / BLEND));
  }

  return {
    show,
    play,
    update,
    // Gdzie patrzy: −1…1 w poziomie i w pionie; [0, 0] — prosto na gracza.
    lookAt: (x, y) => (look = [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))]),
    // Przechylenie do głaszczącego palca: −1…1.
    leanTo: (value) => (lean = Math.max(-1, Math.min(1, value))),
    animation: () => animation,
    model: () => model,
    art: () => art,
    node: () => svg,
    /** Punkt strony → miejsce głaskania z rysunku albo null (poza zwierzątkiem). */
    placeAt(clientX, clientY) {
      const point = toBox(svg, clientX, clientY);
      if (!point) return null;
      let best = null;
      for (const [id, [x, y, r]] of Object.entries(art.miejsca)) {
        const share = Math.hypot(point.x - x, point.y - y) / r;
        if (share <= 1.15 && (!best || share < best.share)) best = { id, share };
      }
      return best?.id || (Math.hypot(point.x - 120, point.y - 140) < 95 ? "" : null);
    },
  };
}

// Współrzędne strony → pudełko rysunku.
function toBox(svg, clientX, clientY) {
  const matrix = svg?.getScreenCTM?.();
  if (!matrix) return null;
  return new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
}
