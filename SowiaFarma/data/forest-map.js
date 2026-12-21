// Sowia Farma — mapa Lasu za farmą (Analiza 13, etap L2): 12 × 26 kafelków (na telefonie w pionie widać ok. 9
// kafelków szerokości, kamera podąża za Sówką jak na farmie). Cztery polany od dołu do góry, połączone ścieżką
// (kolumny 5–6) przez rzędy drzew; na ścieżce do nieodzyskanej polany leży stos zaległych maili, a sama polana jest za
// mgiełką (nie da się na niej wylądować). Na dole furtka „Na farmę” (Sówka wraca przed bramę w płocie), na Polanie przy
// bramie — wejście do starej kopalni Wujka Romana (Przedsionek), na Ćmiej polance — gałąź na latarenkę (etap L5).
// Kafelek (x, y): x w prawo, y w dół. Scena ma ten sam kształt co farma (data/maps.js): `objects`, `trees`, puste
// `areas` i `buildings` — reszta (polany, runo, chochliki) to pola `forest`.

const tiles = (list) => Object.freeze(list.map(([x, y]) => Object.freeze([x, y])));

// Rzędy polan (od–do) i rzędy drzew ze ścieżką między nimi (`path` — kolumny ścieżki).
const GLADE_ROWS = Object.freeze({
  polanka: Object.freeze([1, 4]),
  zakatek: Object.freeze([6, 10]),
  zagajnik: Object.freeze([12, 17]),
  brama: Object.freeze([19, 24]),
});
const PATH = Object.freeze([5, 6]);
// Rząd stosu maili na ścieżce DO polany (polana nad nim).
const PILE_ROWS = Object.freeze({ polanka: 5, zakatek: 11, zagajnik: 18 });

export const FOREST_W = 12;
export const FOREST_H = 26;

// Drzewa w środku polan (ozdoba, nie do przejścia) — poza obwódką lasu i rzędami między polanami.
const INNER_TREES = tiles([
  [9, 22],
  [4, 13],
  [7, 15],
  [10, 9],
  [8, 6],
  [4, 2],
  [9, 1],
]);

// Wszystkie drzewa: obwódka (kolumny 0 i 11, rząd 0 i 25 — poza furtką), rzędy między polanami (poza ścieżką)
// i drzewa w środku polan.
function forestTrees() {
  const list = [];
  for (let y = 0; y < FOREST_H; y += 1) {
    list.push([0, y], [FOREST_W - 1, y]);
  }
  for (let x = 1; x < FOREST_W - 1; x += 1) {
    list.push([x, 0]);
    if (!PATH.includes(x)) list.push([x, FOREST_H - 1]);
    for (const row of Object.values(PILE_ROWS)) if (!PATH.includes(x)) list.push([x, row]);
  }
  return tiles([...list, ...INNER_TREES]);
}

export const FOREST_SCENE = Object.freeze({
  id: "las",
  kind: "las",
  name: "Las za farmą",
  w: FOREST_W,
  h: FOREST_H,
  areas: Object.freeze({}),
  slots: Object.freeze([]),
  rooms: Object.freeze([]),
  buildings: Object.freeze([]),
  objects: Object.freeze([
    // Wejście do starej kopalni Wujka Romana (drewniana rama szybu) — Przedsionek albo wyprawa w toku.
    Object.freeze({
      id: "kopalnia",
      kind: "mineEntrance",
      name: "Stara kopalnia Wujka Romana",
      x: 1,
      y: 19,
      w: 2,
      h: 2,
    }),
    // Furtka na dole — powrót na farmę przed bramę w płocie.
    Object.freeze({ id: "na-farme", kind: "farmGate", name: "Na farmę", x: PATH[0], y: FOREST_H - 1, w: 2, h: 1 }),
    // Krzaki (zabłąkana kózka — etap L4): `glade` i `bush` — numer krzaka na polanie (GLADES.bushes).
    ...[
      ["brama", [10, 20]],
      ["brama", [1, 23]],
      ["zagajnik", [1, 15]],
      ["zagajnik", [10, 12]],
      ["zagajnik", [8, 17]],
      ["zakatek", [10, 7]],
      ["zakatek", [1, 9]],
      ["polanka", [1, 1]],
      ["polanka", [10, 3]],
      ["polanka", [7, 4]],
    ].map(([glade, [x, y]], index, all) =>
      Object.freeze({
        id: `krzak-${index}`,
        kind: "bush",
        name: "Krzak",
        x,
        y,
        glade,
        bush: all.slice(0, index).filter(([other]) => other === glade).length,
      }),
    ),
    // Dziczy zakątek (etap L4): legowisko pod korzeniami starego dębu i korytko na żołędzie.
    Object.freeze({ id: "legowisko", kind: "den", name: "Legowisko dzików", x: 1, y: 6, w: 2, h: 2, glade: "zakatek" }),
    Object.freeze({ id: "korytko-dzikow", kind: "boarTrough", name: "Korytko", x: 4, y: 8, glade: "zakatek" }),
    // Ćmia polanka (etap L5): gałąź na latarenkę — wieczorem Sówka wiesza latarenkę, rano liczy ćmy (Album ciem).
    Object.freeze({ id: "latarenka", kind: "lanternBranch", name: "Gałąź na latarenkę", x: 7, y: 1, glade: "polanka" }),
  ]),
  trees: forestTrees(),
  forest: Object.freeze({
    glades: GLADE_ROWS,
    path: PATH,
    piles: PILE_ROWS,
    // Miejsca z runem: tyle, ile `slots` polany w data/forest.js (numer miejsca = indeks na liście).
    spots: Object.freeze({
      brama: tiles([
        [8, 20],
        [3, 22],
        [7, 23],
      ]),
      zagajnik: tiles([
        [2, 13],
        [8, 13],
        [4, 15],
        [9, 16],
        [2, 17],
      ]),
      zakatek: tiles([
        [7, 7],
        [9, 9],
      ]),
      polanka: tiles([
        [2, 2],
        [8, 3],
        [3, 4],
      ]),
    }),
    // Miejsca chochlików, które nie zasłaniają runa (`perch` 0–2).
    perches: Object.freeze({
      brama: tiles([
        [4, 20],
        [8, 22],
        [2, 24],
      ]),
      zagajnik: tiles([
        [6, 13],
        [3, 16],
        [8, 15],
      ]),
      zakatek: tiles([
        [6, 9],
        [8, 10],
        [2, 10],
      ]),
      polanka: tiles([
        [6, 2],
        [8, 4],
        [2, 3],
      ]),
    }),
    // Strażnicy stosu maili (do 5) — pod stosem, na polanie, z której prowadzi ścieżka.
    guards: Object.freeze({
      zagajnik: tiles([
        [4, 19],
        [7, 19],
        [3, 21],
        [8, 21],
        [6, 21],
      ]),
      zakatek: tiles([
        [4, 12],
        [7, 12],
        [3, 14],
        [8, 14],
        [6, 14],
      ]),
      polanka: tiles([
        [4, 6],
        [7, 6],
        [5, 8],
        [8, 8],
        [3, 9],
      ]),
    }),
    // Trufla w Dziczym zakątku (etap L4) — przy legowisku.
    truffle: Object.freeze([3, 7]),
  }),
  // Sówka wchodzi przez furtkę na dole (z farmy) — staje nad nią.
  entry: Object.freeze({ x: PATH[0], y: FOREST_H - 2 }),
});

/** Polana na rzędzie `y` (identyfikator) albo null (rząd drzew, obwódka). */
export function gladeAtRow(y) {
  for (const [id, [from, to]] of Object.entries(GLADE_ROWS)) if (y >= from && y <= to) return id;
  return null;
}

/** Polana, do której prowadzi ścieżka w rzędzie stosu `y` (albo null). */
export const pileGladeAtRow = (y) => Object.keys(PILE_ROWS).find((id) => PILE_ROWS[id] === y) || null;
