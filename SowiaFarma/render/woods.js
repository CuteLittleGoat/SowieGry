// Sowia Farma — scena Lasu za farmą na płótnie (Analiza 13, etapy L2–L4; scena — data/forest-map.js). `drawWoods`
// rysuje RAZ do płótna z pamięci (render/world.js, jak ulica Sowiogrodu): ciemne tło lasu, polany z trawą pory roku
// (te same kępki i kwiatki co na farmie), ścieżkę przez las od furtki do Ćmiej polanki, drzewa (obwódka, rzędy między
// polanami, drzewa na polanach), wejście do starej kopalni (zamknięta — zabite deskami), furtkę „Na farmę”, krzaki,
// legowisko dzików i korytko, mgiełkę nad nieodzyskanymi polanami i stosy zaległych maili na ścieżce do nich.
// Wszystko z rysunków render/art/woods.js i render/ground.js; kolejność od góry do dołu (niższe zasłaniają wyższe).
// `woodsKey` — co zmienia obrazek tła (klucz pamięci). Runo, trufla, dziki, chochliki i trzęsący się krzak rysują się
// co klatkę (render/world.js).
import { seasonOf } from "../config.js";
import { gladeAtRow } from "../data/forest-map.js";
import { mineOpen } from "../sim/economy.js";
import { boarsFed, gladeOpen } from "../sim/forest.js";
import { hash, shade } from "./art/kit.js";
import { boarDen, boarTrough, bush, farmGate, gladeMist, mailPile, mineEntrance } from "./art/woods.js";
import { grassDecor, mushroom, pathBand, pineTree, roundTree, setSeasonLook } from "./ground.js";

/** Krzak z zabłąkaną kózką (dziś) — rysuje go klatka (trzęsie się), a nie tło. */
export function goatBush(scene, state) {
  const lost = state.las?.lostGoat;
  if (!lost || lost.day !== state.day) return null;
  return scene.objects.find(
    (object) => object.kind === "bush" && object.glade === lost.glade && object.bush === lost.bush,
  );
}

/** Klucz tła Lasu: odzyskane polany, stos maili, kopalnia, korytko, krzak z kózką i pora roku. */
export function woodsKey(scene, state) {
  const las = state.las || {};
  return [
    (las.glades || []).join(","),
    las.pile ? `${las.pile.glade}:${las.pile.hits}` : "",
    mineOpen(state) ? 1 : 0,
    boarsFed(state) ? 1 : 0,
    goatBush(scene, state)?.id || "",
    seasonOf(state.day || 1),
  ].join(";");
}

/** Całe tło sceny Lasu (bez runa, chochlików i dzików). */
export function drawWoods(context, scene, state) {
  const season = seasonOf(state.day || 1);
  const look = setSeasonLook(season);
  const { glades, path, piles } = scene.forest;
  context.fillStyle = look.forestBack;
  context.fillRect(0, 0, scene.w, scene.h);
  // Polany: trawa z kępkami i kwiatkami.
  for (const [from, to] of Object.values(glades)) {
    context.fillStyle = look.grass;
    context.fillRect(0.7, from - 0.15, scene.w - 1.4, to - from + 1.3);
    for (let y = from; y <= to; y += 1) for (let x = 1; x < scene.w - 1; x += 1) grassDecor(context, x, y);
  }
  pathBand(context, path[0] + 0.12, 0.7, path[path.length - 1] + 0.88, scene.h + 0.5, false);
  // Rzeczy od góry do dołu: drzewa i obiekty (podstawa niżej — rysuje się później i zasłania wyższe).
  const items = [];
  const shaking = goatBush(scene, state);
  for (const [x, y] of scene.trees) {
    const inner = Boolean(gladeAtRow(y)) && x > 0 && x < scene.w - 1;
    items.push({ y: y + 0.95, draw: () => (inner ? gladeTree(context, x, y, look) : wallTree(context, x, y, look)) });
  }
  for (const object of scene.objects) {
    if (object === shaking) continue;
    const base = object.y + (object.h || 1);
    if (object.kind === "mineEntrance")
      items.push({
        y: base,
        draw: () => mineEntrance(context, object.x, object.y, object.w, object.h, { open: mineOpen(state) }),
      });
    else if (object.kind === "farmGate")
      items.push({ y: base, draw: () => farmGate(context, object.x, object.y, object.w) });
    else if (object.kind === "bush") items.push({ y: base, draw: () => bush(context, object.x, object.y, season) });
    else if (object.kind === "den")
      items.push({ y: base, draw: () => boarDen(context, object.x, object.y, object.w, object.h) });
    else if (object.kind === "boarTrough")
      items.push({ y: base, draw: () => boarTrough(context, object.x, object.y, { fed: boarsFed(state) }) });
  }
  items.sort((a, b) => a.y - b.y);
  for (const item of items) item.draw();
  // Grzybki u stóp drzew na skraju polan (nie zimą).
  if (!look.snow)
    for (const [from] of Object.values(glades))
      for (let x = 1; x < scene.w - 1; x += 1)
        if (!path.includes(x) && hash(x, from, 51) < 0.16)
          mushroom(context, x + 0.3 + hash(x, from, 52) * 0.4, from + 0.1, 0.08);
  // Mgiełka nad nieodzyskanymi polanami (na wierzchu — zasłania wszystko, co tam jest), a pod nią, na ścieżce, stosy
  // zaległych maili (po huknięciach mniejsze) — widać je w całości.
  for (const [glade, [from, to]] of Object.entries(glades))
    if (!gladeOpen(state, glade)) gladeMist(context, 0.6, from - 0.25, scene.w - 0.6, to + 0.8);
  for (const [glade, row] of Object.entries(piles)) {
    if (gladeOpen(state, glade)) continue;
    const hits = state.las?.pile?.glade === glade ? state.las.pile.hits : 0;
    mailPile(context, path[0], row, path.length, { hits });
  }
}

// Drzewo ściany lasu (obwódka, rzędy między polanami): świerk albo drzewo liściaste z przesunięciem.
function wallTree(context, x, y, look) {
  const jitter = (hash(x, y, 21) - 0.5) * 0.3;
  const scale = 1 + hash(x, y, 22) * 0.25;
  if (hash(x, y, 23) < 0.45)
    pineTree(context, x + 0.5 + jitter, y + 0.95, scale * 1.1, y % 2 ? shade(look.pine, -0.1) : look.pine);
  else roundTree(context, x + 0.5 + jitter, y + 0.95, scale, y % 2 ? look.tree : look.treeDark);
}

// Drzewo na polanie (jak drzewa-ozdoby farmy — czasem z owocami albo kwiatkami).
function gladeTree(context, x, y, look) {
  const roll = hash(x, y, 41);
  const fruit = look.fruit ? (roll < 0.4 ? look.fruit[0] : roll < 0.6 ? look.fruit[1] : null) : null;
  roundTree(context, x + 0.5, y + 0.92, 1.05, look.tree, fruit);
}
