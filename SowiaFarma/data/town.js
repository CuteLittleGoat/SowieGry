// Sowia Farma — ulica miasteczka Sowiogród jako scena na płótnie (Analiza 8, rozdz. 11.1–11.3, makieta C; etap F5).
// Ten sam silnik co farma i wnętrza (world/tilemap.js): Sówka lata po ulicy, ląduje tylko na bruku i pomoście,
// stuknięcie sklepu — Sówka staje przed drzwiami i otwiera arkusz sklepu (ui/sheets.js). Ulica przewija się w bok:
// z lewej drogowskaz na farmę, potem sklepy, tablica ogłoszeń, a na końcu port z pomostem, straganem i humbakiem
// Heniem w wodzie. Sklepy zamknięte przez Rangę Miasteczka mają kłódkę (render/town.js).
//
// Rzędy: 0–2 niebo i dachy (zajęte), 3–4 fasady sklepów (drzwi w rzędzie 4), 5–7 bruk (wolny), 8 skrzynki z kwiatami
// (zajęte). Budynki mają `shop` — identyfikator sklepu z SHOPS (data/npcs.js); obiekty: farmSign (drogowskaz na farmę),
// board (tablica ogłoszeń), stall (stragan targu), whale (humbak Henio — też targ).
//
// Etap K6 (Kuźnia Kozy Bogny): Kuźnia stoi za Gniazdkiem (kolumny 29–32), a port przesunął się o 5 kolumn w prawo —
// nabrzeże zaczyna się w kolumnie PORT_X (rysunki portu w render/town.js liczą wszystko od PORT_X).
//
// Etap P5 (wędrowni goście, Analiza 9 rozdz. 10.7): między Kuźnią a portem jest **Plac wędrowców** (kolumny
// PLAZA.x … PLAZA.x + PLAZA.w − 1: parasol, latarenki na sznurku, tabliczka) — ulica wydłużyła się o 4 kolumny, port
// przesunął się w prawo. Gdy w mieście jest gość (sim/visitors.js), na placu stoi jego wóz (obiekt `kram`, rzędy 3–4
// — widoczny i do stuknięcia tylko z gościem), a gość stoi na bruku obok (VISITOR_SPOT).
//
// Etap 4, PR2 (Pralnia pod Bąbelkiem, Analiza 10 rozdz. 5.1): między Kuźnią a Placem wędrowców stoi budynek pralni
// (kolumny LAUNDRY.x … LAUNDRY.x + LAUNDRY.w − 1, drzwi pośrodku) — ulica wydłużyła się o 5 kolumn, Plac wędrowców
// i port przesunęły się w prawo. Budynek nie jest sklepem (`kind: "laundry"`, bez `shop`): przed odnowieniem (PR3)
// stuknięcie pokazuje „Wkrótce otwarcie”.
//
// Przychodnia „Anty-Bul” (prośba właściciela z 2026-12-23; błąd w nazwie jest celowy): zaraz za pralnią (kolumny
// CLINIC.x … CLINIC.x + CLINIC.w − 1, drzwi pośrodku) — ulica wydłużyła się o 5 kolumn, Plac wędrowców i port
// przesunęły się w prawo. `kind: "clinic"`, bez `shop`; do listu Wujka Romana — zabita deskami.

export const TOWN_H = 9;
export const TOWN_W = 55;
// Pralnia pod Bąbelkiem (PR2): kolumny 33–37, zaraz za Kuźnią.
export const LAUNDRY = Object.freeze({ x: 33, w: 5 });
// Przychodnia „Anty-Bul”: kolumny 38–42, zaraz za pralnią.
export const CLINIC = Object.freeze({ x: LAUNDRY.x + LAUNDRY.w, w: 5 });
// Plac wędrowców (P5): kolumny 43–47 (od lewej: latarnia, parasol, wóz gościa, gość).
export const PLAZA = Object.freeze({ x: CLINIC.x + CLINIC.w, w: 5 });
// Pierwsza kolumna nabrzeża (2 kolumny kamienia), dalej woda z pomostem.
export const PORT_X = PLAZA.x + PLAZA.w;
// Gość stoi na bruku po prawej stronie swojego wozu (kafelek zajęty jak u mieszkańców; rząd 6 zostaje wolną drogą).
export const VISITOR_SPOT = Object.freeze([PLAZA.x + PLAZA.w - 1, 5]);

// Budynek sklepu na ulicy: 4 × 5 kafelków od kolumny `x`, drzwi w dolnym rzędzie.
const shop = (id, x, name, doorX = x + 2) =>
  Object.freeze({ id, shop: id, name, x, y: 0, w: 4, h: 5, door: Object.freeze([doorX, 4]) });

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
    // Drzwi Kuźni są po prawej stronie fasady (rysunek `drawForge` — render/art/mine.js), z lewej palenisko w oknie.
    shop("kuznia", 29, "Kuźnia Kozy Bogny", 32),
    // Pralnia pod Bąbelkiem (PR2) — drzwi pośrodku fasady (rysunek `drawLaundry` — render/art/laundry.js).
    Object.freeze({
      id: "pralnia",
      kind: "laundry",
      name: "Pralnia pod Bąbelkiem",
      x: LAUNDRY.x,
      y: 0,
      w: LAUNDRY.w,
      h: 5,
      door: Object.freeze([LAUNDRY.x + 2, 4]),
    }),
    // Przychodnia „Anty-Bul” — drzwi pośrodku fasady (rysunek `drawClinic` — render/art/clinic.js).
    Object.freeze({
      id: "przychodnia",
      kind: "clinic",
      name: "Przychodnia „Anty-Bul”",
      x: CLINIC.x,
      y: 0,
      w: CLINIC.w,
      h: 5,
      door: Object.freeze([CLINIC.x + 2, 4]),
    }),
  ]),
  objects: Object.freeze([
    Object.freeze({ id: "na-farme", kind: "farmSign", name: "Na farmę", x: 0, y: 5, w: 1, h: 1 }),
    Object.freeze({ id: "tablica", kind: "board", name: "Tablica ogłoszeń", x: 6, y: 3, w: 2, h: 2 }),
    // Wóz gościa na Placu wędrowców (P5) — tylko gdy gość jest w mieście (world/tilemap.js, render/town.js).
    Object.freeze({ id: "kram", kind: "kram", name: "Kram wędrowca", x: PLAZA.x + 1, y: 3, w: 3, h: 2, visitor: true }),
    Object.freeze({ id: "stragan", kind: "stall", name: "Targ w porcie", x: PORT_X, y: 3, w: 2, h: 2 }),
    Object.freeze({ id: "henio", kind: "whale", name: "Humbak Henio", x: PORT_X + 5, y: 5, w: 2, h: 2 }),
  ]),
  // Woda w porcie (zajęta) — wokół pomostu (rzędy 5–6, kolumny PORT_X + 2 … PORT_X + 4).
  water: Object.freeze([
    Object.freeze({ x: PORT_X + 2, y: 3, w: 5, h: 2 }),
    Object.freeze({ x: PORT_X + 2, y: 7, w: 5, h: 1 }),
    Object.freeze({ x: PORT_X + 5, y: 5, w: 2, h: 2 }),
  ]),
  pier: Object.freeze({ x: PORT_X + 2, y: 5, w: 3, h: 2 }),
  trees: Object.freeze([]),
  entry: Object.freeze({ x: 1, y: 6 }),
  // Drogowskaz „Do Sowiogrodu” na farmie — po powrocie Sówka staje przed nim.
  door: Object.freeze([10, 24]),
});

/** Kafelek rzeczy eventu na ulicy (znajdźka, kociołek albo winda). */
export const TOWN_THING = Object.freeze({ x: 5, y: 7 });
// Sowie Eventy (Analizy 15, 16, 18 i 19): ta sama ulica z rzeczą eventu na bruku, w wolnym kafelku dolnego rzędu obok Koziego
// Sklepiku — wskazówka Sowy Noir, skrzynka na listy (Sowa Czarodziej), kociołek Sowy Alchemik albo winda do Neonowa (Sowa Cyberpunk). Main.js wybiera te
// sceny tylko wtedy, gdy event działa.
const townWith = (object) =>
  Object.freeze({
    ...TOWN,
    objects: Object.freeze([...TOWN.objects, Object.freeze({ ...TOWN_THING, w: 1, h: 1, ...object })]),
  });
// Rzecz do podniesienia nosi nazwę z danych eventu; dla tej samej nazwy to zawsze ta sama scena.
const CLUE_TOWNS = new Map();
export function townWithClue(name = "Wskazówka!") {
  if (!CLUE_TOWNS.has(name)) CLUE_TOWNS.set(name, townWith({ id: "wskazowka", kind: "clue", name }));
  return CLUE_TOWNS.get(name);
}
// Rzecz eventu z postępem zadań (kociołek, winda do Neonowa) — w tym samym miejscu, z nazwą z danych eventu.
const KETTLE_TOWNS = new Map();
export function townWithKettle(name = "Kociołek Sowy Alchemik") {
  if (!KETTLE_TOWNS.has(name)) KETTLE_TOWNS.set(name, townWith({ id: "kociolek", kind: "kettle", name }));
  return KETTLE_TOWNS.get(name);
}

// Przyjaciele na ulicy (etap 3, P2; Analiza 9, rozdz. 10.1): sklepikarze stoją na bruku tuż obok drzwi swojego sklepu
// (kolumna na lewo od drzwi, rząd 5) — stuknięcie budynku otwiera sklep (jak dotąd), stuknięcie postaci — rozmowę.
// Kafelek przed drzwiami (rząd 5 pod drzwiami) zostaje wolny. Kózki z tablicy zamówień (dwie dziennie) stoją w dolnym
// rzędzie bruku (rząd 7) — środkowy rząd (6) zostaje wolną drogą przez całą ulicę. Henio zostaje w wodzie (obiekt
// `whale`). Kafelki przyjaciół są zajęte (Sówka staje obok — world/tilemap.js).
export const NPC_SPOTS = Object.freeze({
  klementyna: Object.freeze([2, 5]),
  pola: Object.freeze([10, 5]),
  bartek: Object.freeze([15, 5]),
  flora: Object.freeze([20, 5]),
  ola: Object.freeze([25, 5]),
  bogna: Object.freeze([31, 5]),
});
export const GOAT_SPOTS = Object.freeze([Object.freeze([9, 7]), Object.freeze([22, 7]), Object.freeze([28, 7])]);

/** Budynek Pralni pod Bąbelkiem na ulicy (PR2). */
export const laundryBuilding = () => TOWN.buildings.find((building) => building.kind === "laundry");

/** Budynek Przychodni „Anty-Bul” na ulicy. */
export const clinicBuilding = () => TOWN.buildings.find((building) => building.kind === "clinic");

/** Sklep (budynek ulicy) o identyfikatorze `shopId` albo null. */
export const shopBuilding = (shopId) => TOWN.buildings.find((building) => building.shop === shopId) || null;
