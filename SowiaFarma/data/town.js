// Sowia Farma — ulica miasteczka Sowiogród jako scena na płótnie (Analiza 8, rozdz. 11.1–11.3, makieta C; etap F5).
// Ten sam silnik co farma i wnętrza (world/tilemap.js): Sówka lata po ulicy, ląduje tylko na bruku i pomoście,
// stuknięcie sklepu — Sówka staje przed drzwiami i otwiera arkusz sklepu (ui/sheets.js). Ulica przewija się w bok:
// z lewej drogowskaz na farmę, potem sklepy, tablica ogłoszeń, a na końcu port z pomostem, straganem i humbakiem
// Heniem w wodzie. Sklepy zamknięte przez Rangę Miasteczka mają kłódkę (render/town.js).
//
// Rzędy: 0–2 niebo i dachy (zajęte), 3–4 fasady sklepów (drzwi w rzędzie 4), 5–7 bruk (wolny), 8 skrzynki z kwiatami
// (zajęte). Budynki mają `shop` — identyfikator sklepu z SHOPS (data/npcs.js); obiekty: farmSign (drogowskaz na farmę),
// board (tablica ogłoszeń), stall (stragan targu), whale (humbak Henio — też targ).

export const TOWN_H = 9;
export const TOWN_W = 36;

const shop = (id, x, name) =>
  Object.freeze({ id, shop: id, name, x, y: 0, w: 4, h: 5, door: Object.freeze([x + 2, 4]) });

export const TOWN = Object.freeze({
  id: "miasto",
  kind: "miasto",
  name: "Sowiogród",
  w: TOWN_W,
  h: TOWN_H,
  // Rzędy nieba i dachów (0–2) i skrzynki z kwiatami (ostatni rząd) — zajęte, jak ściany we wnętrzach.
  walls: 3,
  areas: Object.freeze({}),
  slots: Object.freeze([]),
  rooms: Object.freeze([]),
  buildings: Object.freeze([
    shop("kozy", 1, "Kozi Sklepik"),
    shop("warsztat", 9, "Warsztat Pójdźki"),
    shop("stolarnia", 14, "Stolarnia Puchacza"),
    shop("kwiaciarnia", 19, "Kwiaciarnia Płomykówki"),
    shop("gniazdko", 24, "Przytulne Gniazdko"),
  ]),
  objects: Object.freeze([
    Object.freeze({ id: "na-farme", kind: "farmSign", name: "Na farmę", x: 0, y: 5, w: 1, h: 1 }),
    Object.freeze({ id: "tablica", kind: "board", name: "Tablica ogłoszeń", x: 6, y: 3, w: 2, h: 2 }),
    Object.freeze({ id: "stragan", kind: "stall", name: "Targ w porcie", x: 29, y: 3, w: 2, h: 2 }),
    Object.freeze({ id: "henio", kind: "whale", name: "Humbak Henio", x: 34, y: 5, w: 2, h: 2 }),
  ]),
  // Woda w porcie (zajęta) — wokół pomostu (rzędy 5–6, kolumny 31–33).
  water: Object.freeze([
    Object.freeze({ x: 31, y: 3, w: 5, h: 2 }),
    Object.freeze({ x: 31, y: 7, w: 5, h: 1 }),
    Object.freeze({ x: 34, y: 5, w: 2, h: 2 }),
  ]),
  pier: Object.freeze({ x: 31, y: 5, w: 3, h: 2 }),
  trees: Object.freeze([]),
  entry: Object.freeze({ x: 1, y: 6 }),
  // Drogowskaz „Do Sowiogrodu” na farmie — po powrocie Sówka staje przed nim.
  door: Object.freeze([10, 24]),
});

/** Sklep (budynek ulicy) o identyfikatorze `shopId` albo null. */
export const shopBuilding = (shopId) => TOWN.buildings.find((building) => building.shop === shopId) || null;
