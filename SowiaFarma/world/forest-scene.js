// Sowia Farma — Las za farmą na mapie kafelków (Analiza 13, etapy L2–L4): co leży na kafelku sceny Lasu
// (data/forest-map.js) poza drzewami i obiektami — nieodzyskana polana za mgiełką i stos zaległych maili na ścieżce
// do niej — oraz gdzie stoją dzisiejsze runo, chochliki Pracu Pracu i trufla (stan `state.las`, sim/forest.js).
// `world/tilemap.js` pyta te funkcje dla sceny `kind: "las"` (lądowanie, droga przeciągnięcia, klawiatura, szkodniki).
// Czyste funkcje (testy jednostkowe).
import { gladeAtRow, pileGladeAtRow } from "../data/forest-map.js";
import { gladeOpen } from "../sim/forest.js";

const same = (tile, x, y) => Boolean(tile) && tile[0] === x && tile[1] === y;

/**
 * Kafelek Lasu, który zależy od stanu: { kind: "closed", glade } (nieodzyskana polana — mgiełka, nie da się wylądować)
 * | { kind: "pile", glade } (stos maili na ścieżce do nieodzyskanej polany `glade`) | null (reszta — jak na farmie:
 * drzewa, obiekty, ściółka). Obwódka lasu (kolumny 0 i ostatnia) zostaje drzewami.
 */
export function woodsSpotAt(scene, state, x, y) {
  if (x <= 0 || x >= scene.w - 1) return null;
  const glade = gladeAtRow(y);
  if (glade && !gladeOpen(state, glade)) return { kind: "closed", glade };
  const pile = pileGladeAtRow(y);
  if (pile && scene.forest.path.includes(x) && !gladeOpen(state, pile)) return { kind: "pile", glade: pile };
  return null;
}

/** Kafelek runa `slot` na polanie `glade` (miejsca z data/forest-map.js) albo null. */
export function forageTileOf(scene, glade, slot) {
  const tile = scene.forest?.spots?.[glade]?.[slot];
  return tile ? { x: tile[0], y: tile[1] } : null;
}

/** Dzisiejsze runo na kafelku (x, y): { glade, slot, key } albo null. */
export function forageAt(scene, state, x, y) {
  if (scene.kind !== "las") return null;
  return (state.las?.spots || []).find((spot) => same(scene.forest.spots[spot.glade]?.[spot.slot], x, y)) || null;
}

/**
 * Kafelek chochlika: zasłania runo — na miejscu runa; pilnuje stosu maili — stałe miejsce strażnika `perch` przed
 * stosem (`forest.guards` polany za stosem); psotnik — krzak albo pień `perch` polany. → { x, y } albo null.
 */
export function impTile(scene, state, imp) {
  const forest = scene.forest;
  if (!forest) return null;
  let tile = null;
  if (imp.spot !== null && imp.spot !== undefined) tile = forest.spots[imp.glade]?.[imp.spot];
  else if (imp.pile) tile = forest.guards[state.las?.pile?.glade]?.[imp.perch];
  else tile = forest.perches[imp.glade]?.[imp.perch];
  return tile ? { x: tile[0], y: tile[1] } : null;
}

/** Chochlik na kafelku (x, y) albo null. */
export function impAt(scene, state, x, y) {
  if (scene.kind !== "las") return null;
  return (
    (state.las?.imps || []).find((imp) => {
      const tile = impTile(scene, state, imp);
      return tile && tile.x === x && tile.y === y;
    }) || null
  );
}

/**
 * Do huknięcia z ulepszonym hu-hu (sim/forest.js, `shooImp`): czy chochlik `imp` jest najwyżej `range` kafelków
 * (w pionie, poziomie i po skosie) od chochlika `target` — jak gołębie na grządkach.
 */
export const impsNear = (scene, state) => (imp, target, range) => {
  const a = impTile(scene, state, imp);
  const b = impTile(scene, state, target);
  return Boolean(a && b) && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) <= range;
};

/** Kafelek trufli w Dziczym zakątku (gdy leży — `state.las.truffles`) albo null. */
export function truffleTile(scene, state) {
  if (scene.kind !== "las" || !(state.las?.truffles > 0) || !gladeOpen(state, "zakatek")) return null;
  const [x, y] = scene.forest.truffle;
  return { x, y };
}
