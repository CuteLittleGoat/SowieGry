// Sowia Farma — układ farmy (Analiza 8, rozdz. 7, makieta A). Jednostka świata = 1 kafelek. Farma ma 26 × 26
// kafelków (2–3 ekrany telefonu w pionie): u góry skraj lasu (stąd przychodzą dziki) i płot, niżej ogród kwiatowy
// (z lewej) i pole (z prawej; rośnie w prawo i w górę do 18 × 10), ścieżka, dom i szklarnia, studnia, skrzynka na
// listy, a na dole droga do miasteczka Sowiogród. Kafelek (x, y): x w prawo, y w dół; (0, 0) — lewy górny róg.
// Uwaga użytkownika z 2026-12-02 („Użytkownik chce więcej rozwinąć wielkości pola…”): mapa szersza o 4 kolumny
// z prawej (było 18), a pole sięga aż pod płot — beczka i dzikie nasiona przesunięte w prawo, drzemiące dziki — nad
// ogród. Analiza 12, etap R1 (2026-12-13): znów o 4 kolumny szersza (było 22) na pole 16 × 10 i 18 × 10 — beczka
// i dzikie nasiona spod płotu przesunięte o 4 w prawo, trzy nowe drzewa w nowym pasie trawy, tabliczka „Powiększ”
// między ogrodem a polem. Etap 4, Z2 (2026-12-14, Analiza 11): w prawym dolnym rogu, obok szklarni, Zagroda
// z roślinkami-zwierzątkami (miejsca w dwóch rzędach, kolumny 19–24, rzędy 18–19), tabliczka „Zagroda” i korytko;
// trzy drzewka z tego miejsca stoją teraz obok.
// Wnętrza domu i szklarni oraz ulica miasteczka — etapy F4 i F5 (na razie arkusze z listą).

export const FARM = Object.freeze({
  id: "farma",
  kind: "farma",
  name: "Farma",
  w: 26,
  h: 26,
  // Miejsca uprawy na mapie: lewa kolumna `x` i DOLNY rząd `bottom` (pole i ogród rosną w górę od ścieżki, więc
  // startowe grządki są tuż nad nią — widać je razem z domem na ekranie telefonu). Pole: kolumny 6–23, rzędy 4–13 przy
  // największym rozmiarze (18 × 10); ogród: kolumny 1–4, rzędy 8–13. Zagroda (etap 4, Z2): dwa rzędy (18–19), od
  // kolumny 19 w prawo — 2, 4 albo 6 kolumn według poziomu (siatka nie rośnie w górę, bo ma zawsze 2 rzędy).
  areas: Object.freeze({
    ogrod: Object.freeze({ x: 1, bottom: 13 }),
    pole: Object.freeze({ x: 6, bottom: 13 }),
    zagroda: Object.freeze({ x: 19, bottom: 19 }),
  }),
  // Rzędy lasu (0–2) i płot (rząd 3) z zamkniętą bramą do Lasu (furtka na przyszłe przygody — rozdz. 10.5).
  forestRows: 3,
  fenceY: 3,
  gateX: 9,
  // Ścieżka (rzędy 14–15) i droga do miasteczka (kolumny 8–9 od rzędu 20 w dół).
  pathRows: Object.freeze([14, 15]),
  roadColumns: Object.freeze([8, 9]),
  roadFrom: 16,
  buildings: Object.freeze([
    Object.freeze({ id: "dom", name: "Dom", x: 1, y: 16, w: 5, h: 4, door: Object.freeze([3, 19]) }),
    Object.freeze({ id: "szklarnia", name: "Szklarnia", x: 11, y: 16, w: 6, h: 4, door: Object.freeze([13, 19]) }),
  ]),
  // Pojedyncze obiekty (jeden kafelek). `requires` — widoczny dopiero po ulepszeniu.
  objects: Object.freeze([
    Object.freeze({ id: "studnia", kind: "well", name: "Studnia", x: 7, y: 17 }),
    Object.freeze({ id: "poczta", kind: "mailbox", name: "Skrzynka na listy", x: 6, y: 20 }),
    Object.freeze({ id: "sprzedaz", kind: "shipbox", name: "Skrzynka sprzedaży", x: 11, y: 21, requires: "skrzynka" }),
    Object.freeze({ id: "kompost", kind: "composter", name: "Kompostownik", x: 16, y: 21, requires: "kompostownik" }),
    Object.freeze({ id: "beczka", kind: "barrel", name: "Beczka na deszczówkę", x: 25, y: 6, requires: "beczka" }),
    // Tabliczka „Powiększ” (Analiza 12, R1) między ogrodem a polem, tuż nad ścieżką: rozbudowa pola i ogrodu oraz
    // zadania od Puchacza Bartka (ui/expansion.js).
    Object.freeze({ id: "powieksz", kind: "expandSign", name: "Powiększ", x: 5, y: 13 }),
    Object.freeze({ id: "drogowskaz", kind: "townSign", name: "Do Sowiogrodu", x: 10, y: 24 }),
    // Zagroda (etap 4, Z2): tabliczka przy lewym górnym rogu płotka — przed budową „Tu będzie zagroda” (co trzeba),
    // potem arkusz Zagrody z „Pogłaszcz wszystkie” (ui/pen.js). Korytko (poziom 2) pod płotkiem — `level` to
    // najniższy poziom ulepszenia `requires`, od którego obiekt stoi (bez `level` — od 1).
    Object.freeze({ id: "zagroda", kind: "penSign", name: "Zagroda", x: 18, y: 17 }),
    Object.freeze({
      id: "korytko",
      kind: "trough",
      name: "Korytko",
      x: 19,
      y: 20,
      w: 2,
      requires: "zagroda",
      level: 2,
    }),
    // Wyjątkowe nagrody za 10 kwiatków (etap 3, P4b-2) przy skrzynce sprzedaży: `reward` — widoczne po liście
    // z nagrodą (sim/friends.js, `ownedUniques`).
    Object.freeze({
      id: "kozka-pomocnica",
      kind: "helperGoat",
      name: "Kózka-pomocnica",
      x: 10,
      y: 21,
      reward: "kozka-pomocnica",
    }),
    Object.freeze({ id: "wozek", kind: "wagon", name: "Wózek dostawczy Bartka", x: 12, y: 21, reward: "wozek" }),
  ]),
  // Drzewa i krzaki (ozdoba, nie do przejścia) poza lasem.
  trees: Object.freeze([
    [0, 13],
    [17, 15],
    [0, 23],
    [16, 24],
    [4, 24],
    [13, 23],
    // Z2: drzewko spod Zagrody (było 21, 17) — teraz pod nią.
    [19, 24],
    [20, 22],
    [21, 25],
    // R1: nowy pas trawy z prawej (kolumny 22–25, pod ścieżką); Z2 — dwa drzewka spod Zagrody (były 24, 17 i 25, 21)
    // przesunięte niżej.
    [25, 24],
    [24, 22],
    [23, 24],
  ]),
  // Rodzinka dzików drzemie pod płotem (rozdz. 10.3): mama i 2–3 warchlaki w rządku (do 4 kafelków) — od 2026-12-02
  // nad ogrodem (kolumny 1–4, rząd 4), bo największe pole sięga już pod płot.
  boarsAt: Object.freeze({ x: 1, y: 4 }),
  // Dzikie nasiona przywiane przez wiatr leżą na skraju farmy (rozdz. 9.1).
  forageAt: Object.freeze([
    [25, 10],
    [0, 15],
    [15, 22],
    [2, 22],
  ]),
  // Sówka rano wychodzi z domu na ścieżkę między domem a polem (widać stąd pole, ogród i drzwi domu).
  start: Object.freeze({ x: 5, y: 15 }),
  // Goście (etap 3, P4b — odwiedziny za 8 kwiatków): stoją na górnym rzędzie ścieżki, pod polem, kolejno na tych
  // kafelkach (dolny rząd ścieżki zostaje wolny dla Sówki).
  visitSpots: Object.freeze([Object.freeze([7, 14]), Object.freeze([11, 14]), Object.freeze([15, 14])]),
});

/** Budynek na kafelku (x, y) albo null. */
export function buildingAt(scene, x, y) {
  return (
    scene.buildings.find((item) => x >= item.x && x < item.x + item.w && y >= item.y && y < item.y + item.h) || null
  );
}

/**
 * Czy obiekt widać: `requires` — po ulepszeniu (poziom w `levels`, co najmniej `level`, domyślnie 1 — etap 4, Z2),
 * `reward` — po wyjątkowej nagrodzie za przyjaźń (lista `owned`, etap 3 P4b-2).
 */
export const objectShown = (item, levels = {}, owned = []) =>
  (!item.requires || (Number(levels[item.requires]) || 0) >= (item.level || 1)) &&
  (!item.reward || owned.includes(item.reward));

/** Obiekt na kafelku (x, y) widoczny przy poziomach `levels` albo null (meble wnętrz mogą mieć `w` × `h` kafelków). */
export function objectAt(scene, x, y, levels = {}, owned = []) {
  return (
    scene.objects.find(
      (item) =>
        x >= item.x &&
        x < item.x + (item.w || 1) &&
        y >= item.y &&
        y < item.y + (item.h || 1) &&
        objectShown(item, levels, owned),
    ) || null
  );
}

// Czy na kafelku (x, y) sceny stoi drzewo.
export const isTree = (scene, x, y) => scene.trees.some(([tx, ty]) => tx === x && ty === y);
