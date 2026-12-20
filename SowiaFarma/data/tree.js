// Sowia Farma — Sowie Drzewko: drzewko rozwoju Sówki z listkami przyjaźni (Analiza 9, rozdz. 10.6; etap P7 — logika,
// P8 — drzewko w Sowim Domu i arkusz). Listek przychodzi za każdy próg przyjaźni 2 / 4 / 6 / 8 / 10 kwiatków u każdej
// osoby (także wędrownych gości) — `leavesOf` w sim/friends.js, z najlepszej przyjaźni, więc listki nie przepadają.
// Wydany listek rozwija **pąk** (węzeł drzewka); przesadzenie drzewka (zwrot wszystkich listków) jest za darmo, poza
// wyprawą. Pąki działają jak Iskierki wyprawy — lista wzmocnień w `heroStats` (sim/mine.js) — i na farmie (Gałązka
// Farmy). Umiarkowanie: całe drzewko ≈ jeden–dwa poziomy ekwipunku z Kuźni (strojenie: scripts/farma-kopalnia-symulacja.mjs
// z „drzewko”); kopalnię da się przechodzić bez drzewka. Moduł bez importów z sim/ — korzysta z niego sim/mine.js.

// Gałęzie: `keeper` — opiekun z Sowiogrodu (podpowiada w arkuszu, jego przyjaźń otwiera pąki specjalne), `cls` —
// konar tylko jednej klasy.
export const BRANCHES = Object.freeze({
  korzenie: Object.freeze({ name: "Korzenie — Wytrwałość", keeper: "klementyna" }),
  pien: Object.freeze({ name: "Pień — Walka", keeper: "bogna" }),
  wojowniczka: Object.freeze({ name: "Konar Wojowniczki", cls: "wojowniczka" }),
  czarodziejka: Object.freeze({ name: "Konar Czarodziejki", cls: "czarodziejka" }),
  poszukiwaczka: Object.freeze({ name: "Konar Poszukiwaczki skarbów", cls: "poszukiwaczka" }),
  korona: Object.freeze({ name: "Korona — Skarby", keeper: "henio" }),
  farma: Object.freeze({ name: "Gałązka Farmy", keeper: "flora" }),
});
export const BRANCH_IDS = Object.freeze(Object.keys(BRANCHES));

// Pąk drzewka (gałąź, nazwa, opis, koszt w listkach, efekt; `extra` — wymagany pąk albo przyjaciel).
const bud = (id, branch, name, text, cost, effect, extra = {}) =>
  Object.freeze({
    id,
    branch,
    name,
    text,
    cost,
    effect: Object.freeze(effect),
    requires: null,
    friend: null,
    ...extra,
  });

// Pąki: `cost` — listki, `requires` — pąk, który musi być już rozwinięty (kolejność na gałęzi), `friend` —
// [osoba, kwiatki] (pąk specjalny — otwiera go przyjaźń), `effect` — wzmocnienie (klucze jak w `TREE_EFFECTS`).
export const BUDS = Object.freeze(
  Object.fromEntries(
    [
      // Korzenie — Wytrwałość (Klementyna): po ½ serduszka (3 stopnie), mikstury, łupy przy omdleniu, kózka.
      bud("korzenie-1", "korzenie", "Mocne korzenie", "+½ serduszka na wyprawach.", 1, { hp: 1 }),
      bud(
        "korzenie-2",
        "korzenie",
        "Głębokie korzenie",
        "Jeszcze +½ serduszka.",
        2,
        { hp: 1 },
        { requires: "korzenie-1" },
      ),
      bud(
        "korzenie-3",
        "korzenie",
        "Najgłębsze korzenie",
        "Jeszcze +½ serduszka.",
        3,
        { hp: 1 },
        { requires: "korzenie-2" },
      ),
      bud(
        "korzenie-mikstura",
        "korzenie",
        "Ziołowa mikstura",
        "Mikstury leczą o ½ serduszka więcej.",
        2,
        { potion: 1 },
        { requires: "korzenie-1" },
      ),
      bud(
        "korzenie-kieszonki",
        "korzenie",
        "Pewne kieszonki",
        "Po omdleniu zostaje więcej łupów (65% zamiast połowy).",
        3,
        { keep: 0.15 },
        { requires: "korzenie-2" },
      ),
      bud(
        "kozi-spryt",
        "korzenie",
        "Kozi spryt",
        "Kózka w wydarzeniu z pająkami ma +1 serduszko.",
        2,
        { goat: 2 },
        { friend: Object.freeze(["tarcza", 10]) },
      ),
      // Pień — Walka (Bogna): po 10% obrażeń (3 stopnie), krótsze odnowienie, szybszy lot (łatwiejszy unik).
      bud("pien-1", "pien", "Silny pień", "Obrażenia +10%.", 1, { damage: 0.1 }),
      bud("pien-2", "pien", "Gruby pień", "Obrażenia jeszcze +10%.", 2, { damage: 0.1 }, { requires: "pien-1" }),
      bud("pien-3", "pien", "Dębowy pień", "Obrażenia jeszcze +10%.", 3, { damage: 0.1 }, { requires: "pien-2" }),
      bud(
        "pien-oddech",
        "pien",
        "Spokojny oddech",
        "Umiejętność odnawia się o 10% szybciej.",
        2,
        { cooldown: 0.1 },
        { requires: "pien-1" },
      ),
      bud(
        "pien-skrzydla",
        "pien",
        "Zwinne skrzydła",
        "Szybszy lot — łatwiej uciec przed świecącą ćmą.",
        2,
        { speed: 0.1 },
        { requires: "pien-1" },
      ),
      bud(
        "lekcja-bogny",
        "pien",
        "Lekcja Bogny",
        "Obrażenia jeszcze +10% — kozie sztuczki z Kuźni.",
        2,
        { damage: 0.1 },
        { friend: Object.freeze(["bogna", 6]) },
      ),
      // Konary klas — działają tylko tą klasą.
      bud("woj-skorupka", "wojowniczka", "Twarda skorupka", "Pierwszy cios na każdym poziomie nie boli.", 3, {
        firstHitFree: 1,
      }),
      bud("woj-serce", "wojowniczka", "Lwie serce", "+½ serduszka Wojowniczce.", 2, { hp: 1 }),
      bud("woj-huragan", "wojowniczka", "Szeroki huragan", "Huragan skrzydeł sięga o pół kafelka dalej.", 2, {
        radius: 0.5,
      }),
      bud("czar-odbicie", "czarodziejka", "Odbita gwiazdka", "Gwiazdka odbija się raz od ściany.", 3, { bounce: 1 }),
      bud("czar-gwiazdki", "czarodziejka", "Gęsty deszcz", "Gwiezdny deszcz ma o 1 gwiazdkę więcej.", 2, { stars: 1 }),
      bud("czar-zasieg", "czarodziejka", "Daleki błysk", "Różdżka sięga o 1 kafelek dalej.", 2, { range: 1 }),
      bud("posz-bicz", "poszukiwaczka", "Długi bicz", "Bicz przyciąga łupy z 4 kafelków.", 3, { pull: 4 }),
      bud("posz-nosek", "poszukiwaczka", "Czuły nosek", "Nosek do skarbów działa dwa razy na poziom.", 3, {
        perLevel: 1,
      }),
      bud("posz-kieszen", "poszukiwaczka", "Kieszeń na skarby", "Łupy z wyprawy +10%.", 2, { loot: 0.1 }),
      // Korona — Skarby (Henio): ruda, skrzynki, Kret Wiesław taniej, czwarta Iskierka do wyboru.
      bud("korona-ruda", "korona", "Bogate żyły", "Kamienie z rudą dają +1 rudy.", 2, { ore: 1 }),
      bud(
        "korona-skrzynki",
        "korona",
        "Szczęśliwa korona",
        "Częściej skrzynki na poziomach.",
        2,
        { chest: 0.15 },
        {
          requires: "korona-ruda",
        },
      ),
      bud(
        "korona-kret",
        "korona",
        "Znajomy Kreta",
        "Kret Wiesław w kopalni sprzedaje o 20% taniej.",
        2,
        {
          merchant: 0.2,
        },
        { requires: "korona-ruda" },
      ),
      bud(
        "korona-iskierka",
        "korona",
        "Czwarta Iskierka",
        "Przy Iskierkach wyprawy wybierasz z czterech zamiast z trzech.",
        4,
        { sparks: 1 },
        { requires: "korona-skrzynki" },
      ),
      // Gałązka Farmy (Flora): drobne ułatwienia na farmie.
      bud("farma-konewka", "farma", "Pojemna konewka", "Konewka mieści o 5 porcji wody więcej.", 1, { can: 5 }),
      bud(
        "farma-skrzynka",
        "farma",
        "Uczciwa skrzynka",
        "Skrzynka sprzedaży płaci o 3% więcej.",
        2,
        { box: 0.03 },
        {
          requires: "farma-konewka",
        },
      ),
      bud(
        "farma-nasiona",
        "farma",
        "Wietrzna gałązka",
        "Przy wietrze o 1 dzikie nasiono więcej.",
        2,
        { wind: 1 },
        {
          requires: "farma-konewka",
        },
      ),
    ].map((entry) => [entry.id, entry]),
  ),
);
export const BUD_IDS = Object.freeze(Object.keys(BUDS));

// Wzmocnienia i ich sufity (całe drzewko jednej klasy nie przekroczy tych wartości — test pilnuje). Klucz → opis:
// hp (połówki serduszka), damage (+część obrażeń), potion (połówki serduszka z mikstury), keep (+część łupów przy
// omdleniu), goat (połówki serduszka kózki), cooldown (−część odnowienia), speed (+lot), firstHitFree / bounce
// (tak / nie), radius (kafelki Huraganu), stars (gwiazdki), range (kafelki), pull (kafelki bicza — co najmniej tyle),
// perLevel (+użycia umiejętności „raz na poziom”), loot (+łupy), ore (+ruda z kamienia), chest (+skrzynki), merchant
// (−część ceny u Kreta), sparks (+Iskierki do wyboru), can (+woda w konewce), box (+część ceny w skrzynce), wind
// (+dzikie nasiona przy wietrze).
export const TREE_LIMITS = Object.freeze({
  hp: 4,
  damage: 0.4,
  potion: 1,
  keep: 0.15,
  goat: 2,
  cooldown: 0.1,
  speed: 0.1,
  firstHitFree: 1,
  bounce: 1,
  radius: 0.5,
  stars: 1,
  range: 1,
  pull: 4,
  perLevel: 1,
  loot: 0.1,
  ore: 1,
  chest: 0.15,
  merchant: 0.2,
  sparks: 1,
  can: 5,
  box: 0.03,
  wind: 1,
});

/** Czy pąk działa klasą `cls` (pąki konarów — tylko swoją klasą; bez klasy — tylko pąki bez konaru klasy). */
export const budWorksFor = (id, cls) => {
  const branch = BRANCHES[BUDS[id]?.branch];
  return Boolean(branch) && (!branch.cls || branch.cls === cls);
};

/**
 * Wzmocnienia z rozwiniętych pąków `buds` dla klasy `cls` (null — tylko ogólne, np. farma): suma efektów, `pull` —
 * największy. → obiekt z kluczami `TREE_LIMITS` (zera, gdy nic).
 */
export function treeBoosts(buds = [], cls = null) {
  const result = Object.fromEntries(Object.keys(TREE_LIMITS).map((key) => [key, 0]));
  for (const id of new Set(Array.isArray(buds) ? buds : [])) {
    if (!BUDS[id] || !budWorksFor(id, cls)) continue;
    for (const [key, value] of Object.entries(BUDS[id].effect)) {
      result[key] = key === "pull" ? Math.max(result[key], value) : result[key] + value;
    }
  }
  return result;
}

/** Wzmocnienia na farmie z drzewka stanu (Gałązka Farmy: `can`, `box`, `wind`). */
export const farmBoosts = (state) => treeBoosts(state?.tree?.buds, null);

/** Ile listków kosztuje całe drzewko (wszystkie pąki — także konary wszystkich klas). */
export const TREE_COST = BUD_IDS.reduce((sum, id) => sum + BUDS[id].cost, 0);
