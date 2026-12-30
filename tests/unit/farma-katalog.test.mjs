// Sowia Farma — katalogi (Analiza 8, rozdz. 8.3–8.7, 11, 13 i 17.1): 53 rośliny + 2 rośliny premium (Kalafior, Kozi kalafior)
// + 2 rośliny od przyjaciół (etap 3, P4b-2c: Kokosowa palemka, Kryształowy kwiat) + nowe rośliny z Analizy 12 (etap R3:
// 11 roślin wiosny i zimy, etap R4: 10 roślin lata i jesieni) z poprawnymi danymi i rysunkiem,
// unikalne identyfikatory, rośliny wielokrotne z czasem odrastania, ulepszenia w kolejności (każdy poziom droższy),
// każdy koszt wskazuje istniejący przedmiot albo kategorię, sklepy i mieszkańcy, listy wujka z prawdziwymi prezentami.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createPlantShapes } from "../../SowieOgrody/ogrod/plants.js";
import { AREAS, FEATURES, SEASONS, START, calendarOf, dziupaki, plural, seasonOf } from "../../SowiaFarma/config.js";
import { CREATURES, canHurtOwl, hootOf } from "../../SowiaFarma/creatures.js";
import { CATALOG } from "../../shared/meta/wypluffki.js";
import {
  DECOR,
  FERTILIZERS,
  PREMIUM_SEEDS,
  PREMIUM_TOOLS,
  SCARECROWS,
  SPRINKLERS,
  TOOL_IDS,
  itemInfo,
  sprinklerCells,
  toolArea,
} from "../../SowiaFarma/data/items.js";
import { LETTERS } from "../../SowiaFarma/data/letters.js";
import { CUSTOMERS, SHOPS } from "../../SowiaFarma/data/npcs.js";
import {
  PLANTS,
  SURPRISES,
  cropKey,
  plantById,
  profitPerDay,
  seedKey,
  stageOf,
  validatePlants,
} from "../../SowiaFarma/data/plants.js";
import { UPGRADES, maxLevel } from "../../SowiaFarma/data/upgrades.js";

// Analiza 14, etap M3 — kozie odmiany (niespodzianka): [id, z jakiej rośliny wyrasta, cena plonu (zwykła +12%)].
const GOAT_VARIANTS = [
  ["koziaRzodkiewka", "rzodkiewka", 32],
  ["koziTulipan", "tulipan", 72],
  ["koziaTruskawka", "truskawka", 39],
  ["koziSlonecznik", "slonecznik", 196],
  ["koziaDynia", "dynia", 392],
  ["koziaKapusta", "kapusta", 235],
];

test("53 rośliny w sześciu miejscach uprawy + 2 premium + 2 od przyjaciół + 11 z etapu R3 + 10 z etapu R4 + 6 z etapu R5 + 12 z etapu R6 + 5 roślin-zwierzątek (etap 4, Z1) + 6 kozich odmian (Analiza 14, M3), katalog bez błędów, identyfikatory unikalne", () => {
  assert.deepEqual(validatePlants(), []);
  assert.equal(PLANTS.length, 107);
  const byPlace = {};
  for (const entry of PLANTS) byPlace[entry.place] = (byPlace[entry.place] || 0) + 1;
  assert.deepEqual(byPlace, { pole: 49, ogrod: 20, szklarnia: 12, palma: 4, dom: 15, staw: 3, zagroda: 4 });
  // Etap 4 (Z1): rośliny-zwierzątka za roślinami R6, a za nimi — kozie odmiany z Analizy 14 (etap M3).
  assert.deepEqual(
    PLANTS.slice(96, 101).map((entry) => entry.id),
    ["krowka", "kurka", "swinka", "owieczka", "kaczuszka"],
  );
  assert.deepEqual(
    PLANTS.slice(101).map((entry) => entry.id),
    GOAT_VARIANTS.map(([id]) => id),
  );
  // Analiza 12, etap R3 — 11 roślin wiosny i zimy dopisanych na końcu listy (identyfikatory są na zawsze).
  const r3 = [
    "szpinak",
    "cebula",
    "rabarbar",
    "szparagi",
    "roszponka",
    "rzodkiewZimowa",
    "por",
    "brukselka",
    "krokus",
    "hiacynt",
    "przebisnieg",
  ];
  assert.deepEqual(
    PLANTS.slice(57, 68).map((entry) => entry.id),
    r3,
  );
  // Etap R4 — 10 roślin lata i jesieni, za roślinami z R3.
  const r4 = [
    "fasolka",
    "baklazan",
    "melon",
    "borowki",
    "pasternak",
    "kalarepa",
    "seler",
    "winogrona",
    "malwa",
    "aster",
  ];
  assert.deepEqual(
    PLANTS.slice(68, 78).map((entry) => entry.id),
    r4,
  );
  // Etap R5 — 6 roślin szklarni, palmiarni i domu, za roślinami z R4.
  const r5 = ["marakuja", "kiwi", "mango", "awokado", "aloes", "grubosz"];
  assert.deepEqual(
    PLANTS.slice(78, 84).map((entry) => entry.id),
    r5,
  );
  assert.deepEqual(
    r5.map((id) => {
      const entry = plantById(id);
      return [id, entry.place, entry.seed, entry.sell, entry.days, entry.regrow, entry.yield, entry.unlock];
    }),
    [
      ["marakuja", "szklarnia", 120, 90, 9, 4, 1, { greenhouse: 3 }],
      ["kiwi", "szklarnia", 140, 34, 10, 4, 3, { greenhouse: 4 }],
      ["mango", "szklarnia", 200, 130, 14, 5, 1, { greenhouse: 5 }],
      ["awokado", "palma", 320, 62, 20, 5, 3, { palm: true }],
      ["aloes", "dom", 110, 55, 9, 5, 1, { rank: 2 }],
      ["grubosz", "dom", 160, 95, 12, 6, 1, { rank: 3 }],
    ],
  );
  assert.equal(plantById("grubosz").name, "Drzewko szczęścia");
  assert.deepEqual(
    ["aloes", "grubosz"].map((id) => plantById(id).product),
    ["sadzonka", "sadzonka"],
  );
  for (const id of r5) {
    const entry = plantById(id);
    assert.ok(!entry.unlock.premium && !entry.unlock.friend && !entry.from && !entry.look.owl, id);
  }
  assert.deepEqual(
    r4.map((id) => [id, plantById(id).seed, plantById(id).sell, plantById(id).days, plantById(id).regrow]),
    [
      ["fasolka", 45, 22, 6, 2],
      ["baklazan", 60, 40, 8, 3],
      ["melon", 90, 400, 11, null],
      ["borowki", 80, 22, 9, 3],
      ["pasternak", 30, 120, 6, null],
      ["kalarepa", 25, 90, 5, null],
      ["seler", 45, 185, 8, null],
      ["winogrona", 100, 26, 10, 3],
      ["malwa", 40, 150, 7, null],
      ["aster", 35, 128, 6, null],
    ],
  );
  assert.deepEqual(
    ["melon", "borowki", "winogrona"].map((id) => [plantById(id).category, plantById(id).yield]),
    [
      ["owoc", 1],
      ["owoc", 3],
      ["owoc", 3],
    ],
  );
  assert.deepEqual([...plantById("winogrona").seasons], ["lato", "jesien"]);
  assert.ok(plantById("pasternak").root && plantById("seler").root, "korzeniowe — dziki ryją");
  for (const id of [...r3, ...r4]) {
    const entry = plantById(id);
    assert.ok(["pole", "ogrod"].includes(entry.place), id);
    assert.ok(!entry.unlock.premium && !entry.unlock.friend && !entry.from && !entry.look.owl, id);
  }
  assert.deepEqual(
    r3.map((id) => [id, plantById(id).seed, plantById(id).sell, plantById(id).days, plantById(id).regrow]),
    [
      ["szpinak", 12, 36, 3, null],
      ["cebula", 20, 75, 5, null],
      ["rabarbar", 70, 46, 8, 4],
      ["szparagi", 90, 52, 9, 3],
      ["roszponka", 15, 52, 4, null],
      ["rzodkiewZimowa", 25, 95, 5, null],
      ["por", 45, 190, 8, null],
      ["brukselka", 80, 20, 9, 3],
      ["krokus", 15, 48, 3, null],
      ["hiacynt", 35, 125, 6, null],
      ["przebisnieg", 25, 90, 5, null],
    ],
  );
  assert.equal(plantById("brukselka").yield, 3);
  assert.deepEqual([...plantById("rabarbar").seasons], ["wiosna", "lato"]);
  assert.deepEqual([...plantById("por").seasons], ["jesien", "zima"]);
  assert.ok(plantById("cebula").root && plantById("rzodkiewZimowa").root, "korzeniowe — dziki ryją");
  // Rośliny od przyjaciół (P4b-2c) — dopisane na samym końcu: tylko z listu za 10 kwiatków (nigdy w sklepie).
  const friends = PLANTS.filter((entry) => entry.unlock.friend);
  assert.deepEqual(
    friends.map((entry) => [entry.id, entry.place, entry.unlock.friend]),
    [
      ["kokosowaPalemka", "palma", "henio"],
      ["krysztalowyKwiat", "dom", "flora"],
    ],
  );
  assert.deepEqual(PLANTS.slice(55, 57), friends);
  assert.deepEqual(plantById("krysztalowyKwiat").bonus, { item: "krysztal:rozowy", chance: 0.25 });
  assert.ok(validatePlants([{ ...plantById("krysztalowyKwiat"), bonus: { item: "", chance: 2 } }]).length >= 1);
  // Rośliny premium dopisane na końcu listy (identyfikatory są na zawsze): Kalafior o każdej porze roku i Kozi kalafior,
  // który nie ma własnych nasion — wyrasta z nasion Kalafiora (`from`, SURPRISES: 20% siewów), z tym samym czasem wzrostu.
  const premium = PLANTS.filter((entry) => entry.unlock.premium);
  assert.deepEqual(
    premium.map((entry) => entry.id),
    ["kalafior", "koziKalafior"],
  );
  assert.deepEqual(PLANTS.slice(53, 55), premium);
  for (const entry of premium) assert.deepEqual([...entry.seasons], SEASONS, entry.id);
  assert.equal(plantById("koziKalafior").from, "kalafior");
  assert.equal(plantById("kalafior").from, null);
  assert.equal(plantById("koziKalafior").days, plantById("kalafior").days, "te same etapy — niespodzianka");
  assert.deepEqual(SURPRISES.kalafior, { plant: "koziKalafior", chance: 0.2 });
  assert.ok(validatePlants([{ ...plantById("koziKalafior"), from: "nieznana" }]).length >= 1, "nieznane „from”");
  assert.equal(new Set(PLANTS.map((entry) => entry.id)).size, PLANTS.length);
  // Styl ulubiony przez gracza: rośliny mrugające (pięć z „mrugającą sówką jako kwiat” i Kozi kalafior; od etapu R6
  // także Kozirożek z główką kózki i Sowie oczka).
  assert.deepEqual(
    PLANTS.filter((entry) => entry.look.owl).map((entry) => entry.id),
    [
      "sowiSlonecznik",
      "sowiStorczyk",
      "koziLisc",
      "humbakowiec",
      "pisklecePaki",
      "koziKalafior",
      "kozirozek",
      "sowieOczka",
      ...GOAT_VARIANTS.map(([id]) => id),
    ],
  );
  // Błędne dane są wykrywane.
  const broken = { ...PLANTS[0], days: 0, unlock: { cos: 1 }, forms: ["a"] };
  assert.ok(validatePlants([broken, PLANTS[0]]).length >= 3);
});

test("M3 kozie odmiany: 6 roślin z nasion zwykłych (10% siewów), rosną jak zwykła roślina, plon +12%, bez własnych nasion", () => {
  for (const [id, from, sell] of GOAT_VARIANTS) {
    const entry = plantById(id);
    const base = plantById(from);
    assert.equal(entry.from, from, id);
    assert.deepEqual(SURPRISES[from], { plant: id, chance: 0.1 }, id);
    assert.equal(entry.sell, sell, id);
    assert.equal(entry.sell, Math.round(base.sell * 1.12), `${id}: plon o 12% droższy`);
    assert.deepEqual(entry.unlock, { surprise: true }, id);
    for (const field of ["place", "category", "days", "regrow", "yield", "seed", "zimuje", "root", "product"])
      assert.equal(entry[field], base[field], `${id}.${field}`);
    assert.deepEqual([...entry.seasons], [...base.seasons], `${id}: pory roku`);
    // Do 2. etapu wygląda jak zwykła roślina (ten sam kopczyk i kształt), a od 3. etapu kózka mruga.
    assert.deepEqual({ ...entry.look, owl: undefined }, { ...base.look, owl: undefined }, `${id}: wygląd`);
    assert.equal(entry.look.owl, true, id);
    assert.equal(entry.noSurprise, false);
    assert.equal(SURPRISES[id], undefined, `${id}: kozia odmiana nie ma własnej niespodzianki`);
  }
  // Roślinki-zwierzątka nigdy nie mają kozich odmian; kozią odmianę mają tylko rośliny z listy (i Kalafior).
  assert.deepEqual(Object.keys(SURPRISES).sort(), ["kalafior", ...GOAT_VARIANTS.map(([, from]) => from)].sort());
  // Katalog pilnuje zasad kozich odmian.
  const goat = plantById("koziaDynia");
  assert.ok(validatePlants([...PLANTS, { ...goat, id: "x", days: 3 }]).some((text) => text.startsWith("x:")));
  assert.ok(
    validatePlants([...PLANTS, { ...goat, id: "y", unlock: { start: true } }]).some((text) => text.startsWith("y:")),
  );
  assert.ok(validatePlants([...PLANTS, { ...plantById("dynia"), id: "z", unlock: { surprise: true } }]).length >= 1);
});

test("rośliny: czasy, ceny, odrastanie, pory roku, kształty z Sowich Ogrodów i opłacalność", () => {
  const shapes = createPlantShapes({});
  for (const entry of PLANTS) {
    assert.ok(entry.days > 0 && entry.seed > 0 && entry.sell > 0, entry.id);
    if (entry.regrow !== null) assert.ok(entry.regrow > 0 && entry.regrow < entry.days, entry.id);
    if (entry.place === "pole" || entry.place === "ogrod") assert.ok(entry.seasons.length >= 1, entry.id);
    else assert.deepEqual([...entry.seasons], SEASONS, entry.id);
    if (entry.look.shape) assert.equal(typeof shapes[entry.look.shape], "function", `${entry.id}: ${entry.look.shape}`);
    assert.match(entry.look.color, /^#[0-9a-f]{6}$/, entry.id);
    // Uprawa zawsze się opłaca (zysk na dzień > 0).
    assert.ok(profitPerDay(entry) > 0, entry.id);
  }
  // Etapy wzrostu: 0 — nasionko, 4 — gotowa; po drodze rosną.
  const carrot = plantById("marchew");
  assert.deepEqual(
    [0, 1, 2, 3, 4, 9].map((age) => stageOf(carrot, age)),
    [0, 1, 2, 3, 4, 4],
  );
  // Każda pora roku ma nasiona pola dostępne od startu (zawsze jest co posiać — „bez pułapki”).
  for (const season of SEASONS) {
    assert.ok(
      PLANTS.some((entry) => entry.place === "pole" && entry.unlock.start && entry.seasons.includes(season)),
      season,
    );
  }
  // Rośliny startowe (rozdz. 8.4).
  const spring = PLANTS.filter((entry) => entry.unlock.start && entry.seasons.includes("wiosna")).map(
    (entry) => entry.id,
  );
  assert.deepEqual(spring.sort(), [
    "cebula",
    "krokus",
    "marchew",
    "rzodkiewka",
    "salata",
    "szpinak",
    "tulipan",
    "ziemniak",
  ]);
  // Zima od startu: dawniej tylko Jarmuż, Czosnek i Ciemiernik — od etapu R3 także Roszponka, Rzodkiew zimowa
  // i Przebiśnieg (prośba z 2026-12-13: „więcej rodzajów roślin do upraw”).
  const winter = PLANTS.filter((entry) => entry.unlock.start && entry.seasons.includes("zima")).map(
    (entry) => entry.id,
  );
  assert.deepEqual(winter.sort(), ["ciemiernik", "czosnek", "jarmuz", "przebisnieg", "roszponka", "rzodkiewZimowa"]);
  // Lato i jesień od startu — od etapu R4 także Fasolka szparagowa, Pasternak, Kalarepa i Aster.
  const startIn = (season) =>
    PLANTS.filter((entry) => entry.unlock.start && entry.seasons.includes(season))
      .map((entry) => entry.id)
      .sort();
  assert.deepEqual(startIn("lato"), ["cukinia", "fasolka", "mak", "ogorek", "pomidor"]);
  assert.deepEqual(startIn("jesien"), ["aster", "burak", "dalia", "dynia", "kalarepa", "kapusta", "pasternak"]);
  // Klucze przedmiotów: nasiona, sadzonki (dom), plony z jakością.
  assert.equal(seedKey(carrot), "nasiona:marchew");
  assert.equal(seedKey(plantById("monstera")), "sadzonka:monstera");
  assert.equal(cropKey(carrot, 3), "plon:marchew:3");
  assert.equal(cropKey(plantById("monstera"), 2), "sadzonka:monstera");
  assert.equal(cropKey(plantById("storczyk"), 1), "plon:storczyk");
  assert.equal(itemInfo("plon:marchew:2").name, "Marchew ★★");
  assert.equal(itemInfo("nasiona:rzodkiewka").name, "Nasiona: Rzodkiewka");
});

test("kalendarz: 4 pory roku po 28 dni (od 2026-12-02 — „2x dłużej”), liczby i Dziupaki po polsku", () => {
  assert.deepEqual([1, 28, 29, 56, 57, 85, 112, 113].map(seasonOf), [
    "wiosna",
    "wiosna",
    "lato",
    "lato",
    "jesien",
    "zima",
    "zima",
    "wiosna",
  ]);
  assert.deepEqual(calendarOf(113), { season: "wiosna", seasonDay: 1, year: 2 });
  assert.deepEqual(calendarOf(28), { season: "wiosna", seasonDay: 28, year: 1 });
  assert.deepEqual(calendarOf(29), { season: "lato", seasonDay: 1, year: 1 });
  assert.equal(dziupaki(1), "1 Dziupak");
  assert.equal(dziupaki(3), "3 Dziupaki");
  assert.equal(dziupaki(12), "12 Dziupaków");
  // Polska typografia: odstęp tysięcy od 5 cyfr („1240”, „12 500”).
  assert.match(dziupaki(12500), /^12\s500 Dziupaków$/);
  assert.equal(plural(22, ["a", "b", "c"]), "b");
  assert.equal(START.money, 50);
  assert.deepEqual(Object.keys(AREAS), ["pole", "ogrod", "szklarnia", "palmiarnia", "staw", "dom", "zagroda"]);
  assert.equal(AREAS.dom.waterDays, 3);
  assert.equal(AREAS.szklarnia.rain, false);
});

test("narzędzia, zraszacze i strachy: obszary według poziomu, 4 rodzaje zraszaczy i strachów", () => {
  assert.deepEqual(TOOL_IDS, ["konewka", "motyka", "sierp", "worek", "huhu"]);
  assert.deepEqual(
    [0, 1, 2, 3, 4].map((level) => toolArea(level, 5, 5).length),
    [1, 3, 9, 15, 25],
  );
  assert.deepEqual(toolArea(1, 5, 5)[0], [5, 5]);
  assert.deepEqual(
    [1, 2, 3, 4].map((level) => sprinklerCells(level, 0, 0).length),
    [4, 8, 24, 48],
  );
  assert.equal(SPRINKLERS[4].name, "Fontanna-humbak");
  assert.deepEqual(
    Object.values(SCARECROWS).map((info) => info.radius),
    [2, 3, 4, 6, 5], // piąty to „Leszy” z Sowiego Eventu
  );
  // Wypluffkowy nawóz dokładnie jak Złoty (nie mocniej), nie do kupienia za Dziupaki (Analiza 7b, decyzja 9).
  assert.equal(FERTILIZERS.wypluffkowy.silver, FERTILIZERS.zloty.silver);
  assert.equal(FERTILIZERS.wypluffkowy.gold, FERTILIZERS.zloty.gold);
  assert.equal(FERTILIZERS.wypluffkowy.price, null);
  assert.equal(DECOR["spanie:galaz"].name, "Gałąź do spania");
});

test("ulepszenia: poziomy w kolejności (każdy droższy), koszty wskazują istniejące przedmioty i kategorie", () => {
  const categories = new Set(PLANTS.map((entry) => entry.category));
  for (const [id, upgrade] of Object.entries(UPGRADES)) {
    assert.ok(SHOPS[upgrade.shop], `${id}: sklep ${upgrade.shop}`);
    assert.ok(maxLevel(id) >= 1, id);
    let previous = -1;
    for (const level of upgrade.levels) {
      assert.ok(level.money > previous, `${id}: poziomy coraz droższe`);
      previous = level.money;
      for (const key of Object.keys(level.items)) {
        const info = itemInfo(key);
        // Etap 4 (PR5): urządzenia pralni kosztują też rudę z kopalni.
        assert.ok(info.plant || ["piorko", "trufla"].includes(info.kind) || info.mine, `${id}: ${key}`);
      }
      for (const category of Object.keys(level.anyCategory || {}))
        assert.ok(categories.has(category), `${id}: ${category}`);
    }
    for (const need of Object.keys(upgrade.requires || {})) assert.ok(UPGRADES[need], `${id}: wymaga ${need}`);
  }
  // Narzędzia: 4 ulepszenia (zwykłe → miedziane → srebrne → złote → tęczowe).
  for (const tool of TOOL_IDS) assert.equal(maxLevel(tool), 4, tool);
  // Od 2026-12-02 („więcej rozwinąć wielkości pola i stanowisk szklarni”): pole do 14 × 10, szklarnia do 80 miejsc.
  // Analiza 12, R1 (2026-12-13): pole do 18 × 10 — dwa poziomy za zadaniem Bartka.
  assert.equal(maxLevel("pole"), 10);
  // Analiza 12, R2: szklarnia do 12 × 10 (120 miejsc) — dwa poziomy za zadaniem Bartka.
  assert.equal(maxLevel("szklarnia"), 9);
  assert.equal(maxLevel("dom"), 4);
  assert.equal(maxLevel("plot"), 3);
});

test("miasteczko, listy wujka i stworzenia: sklepy z rangą, prezenty istnieją, furtka walki zamknięta", () => {
  assert.deepEqual(Object.keys(SHOPS), [
    "kozy",
    "targ",
    "warsztat",
    "stolarnia",
    "kwiaciarnia",
    "gniazdko",
    "kuznia",
    "tablica",
  ]);
  assert.equal(SHOPS.kwiaciarnia.rank, 2);
  assert.ok(CUSTOMERS.length >= 10);
  const ids = new Set();
  for (const letter of LETTERS) {
    assert.ok(!ids.has(letter.id), letter.id);
    ids.add(letter.id);
    assert.ok(letter.day >= 1 && letter.text.length > 20, letter.id);
    for (const key of Object.keys(letter.gift)) assert.notEqual(itemInfo(key).name, key, `${letter.id}: ${key}`);
  }
  assert.equal(FEATURES.combat, false);
  // Mrozy (Analiza 14, M1): flaga włączona — mróz i tak czeka na list Wujka „Idą mrozy” (tests/unit/farma-mrozy.test.mjs).
  assert.equal(FEATURES.frost, true);
  for (const kind of Object.keys(CREATURES)) {
    assert.equal(canHurtOwl(kind), false, kind);
    // Nawet z włączoną flagą walki dzisiejsze stworzenia nie ranią Sówki.
    assert.equal(canHurtOwl(kind, { combat: true }), false, kind);
    assert.ok(CREATURES[kind].maxDamage <= 2, kind);
  }
  assert.deepEqual(
    [0, 1, 4].map((level) => hootOf(level).range),
    [0, 2, Infinity],
  );
});

test("nasiona premium za Wypluffki: w Butiku tylko Kalafior (10 nasion, zakup powtarzalny), bez zdradzania niespodzianki", () => {
  const byId = new Map(CATALOG.map((entry) => [entry.id, entry]));
  assert.deepEqual(Object.keys(PREMIUM_SEEDS), ["nasiona-kalafior"]);
  assert.equal(byId.has("farma:nasiona-kozi-kalafior"), false);
  assert.doesNotMatch(byId.get("farma:nasiona-kalafior").text, /koz/i, "Kozi kalafior to niespodzianka");
  for (const [id, info] of Object.entries(PREMIUM_SEEDS)) {
    const entry = byId.get(`farma:${id}`);
    assert.ok(entry, id);
    assert.equal(entry.requires, "farma", `${id}: dopiero po wdrożeniu Farmy`);
    assert.equal(entry.powtarzalny, true, `${id}: można kupować wiele razy`);
    assert.equal(entry.label, info.name, id);
    assert.ok(entry.cena > 0, id);
    assert.match(entry.text, new RegExp(`${info.count} nasion`), id);
    assert.equal(plantById(info.plant)?.unlock.premium, true, `${id}: roślina premium`);
  }
});

test("narzędzia za Wypluffki: każde jest w katalogu Sowiego Butiku (farma:…), z liczbą użyć w opisie", () => {
  const byId = new Map(CATALOG.map((entry) => [entry.id, entry]));
  for (const [id, info] of Object.entries(PREMIUM_TOOLS)) {
    const entry = byId.get(`farma:${id}`);
    assert.ok(entry, id);
    assert.equal(entry.requires, "farma", `${id}: dopiero po wdrożeniu Farmy`);
    assert.equal(entry.label, info.name, id);
    assert.match(entry.text, new RegExp(`${info.uses} użyć`), id);
    assert.ok(TOOL_IDS.includes(info.tool) && info.uses > 0 && info.level >= 1 && info.level <= 4, id);
  }
  // Strachy, gałąź, kózka i dach — tylko wygląd (bez liczby użyć).
  for (const id of ["farma:strach-pirat", "farma:strach-robot", "farma:galaz-zlota", "farma:dom-grzybek"]) {
    assert.doesNotMatch(byId.get(id).text, /użyć/, id);
  }
});
