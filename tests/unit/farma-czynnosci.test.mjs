// Sowia Farma — czynności na kafelkach (Analiza 8, rozdz. 6.2, 8.1, 8.5, 8.7, 12, 13.1 i 17.1): przekop, siew tylko
// na przekopanej, podlewanie (pojemność konewki), zbiór jednorazowej i wielokrotnej, pełny plecak → ostrzeżenie
// i zatrzymany zbiór (roślina czeka), nawozy jakości (Wypluffkowy jak Złoty), jeden nawóz na grządce, obszar narzędzi
// według poziomu, przeciągnięcie po 5 grządkach = 5 czynności, automatyczne narzędzie, „Wykop”, urządzenia i skrzynia.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BAG_SIZES, CHEST_SIZES } from "../../SowiaFarma/config.js";
import {
  autoAct,
  autoTool,
  canCapacity,
  deviceCoverage,
  fertilize,
  grantPremium,
  harvest,
  hoe,
  moveDevice,
  pickUp,
  place,
  premiumFor,
  qualityChances,
  refill,
  rollQuality,
  setPremium,
  sow,
  storeAllCrops,
  thirstyCount,
  uproot,
  useTool,
  water,
} from "../../SowiaFarma/sim/actions.js";
import { tileAt } from "../../SowiaFarma/sim/areas.js";
import {
  bagCapacity,
  bagStatus,
  canAdd,
  chestCapacity,
  chestFree,
  countAnyQuality,
  slotsUsed,
  takeAnyQuality,
} from "../../SowiaFarma/sim/bag.js";
import { applyPending, orderUpgrade, upgradeName } from "../../SowiaFarma/sim/economy.js";
import { maxLevel } from "../../SowiaFarma/data/upgrades.js";
import { deviceText, tileInfo } from "../../SowiaFarma/ui/texts.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";

// Świeży stan Farmy z ustalonym ziarnem.
const fresh = () => defaultState("f-test1");
// Pole 4 × 4: kafelek (x, y) → indeks.
const at = (x, y) => y * 4 + x;

// Grządki pola z dojrzałą rośliną.
function readyField(state, plant = "rzodkiewka", indices = [0]) {
  for (const index of indices) {
    Object.assign(tileAt(state, "pole", index), { t: "grzadka", plant, age: 99, harvests: 0, sown: 1, dry: 0 });
  }
}

test("przekop → siew tylko na przekopanej → podlanie → zbiór; nasiono z plecaka, plon do plecaka", () => {
  const state = fresh();
  const tile = tileAt(state, "pole", 0);
  tile.t = "trawa";
  assert.equal(sow(state, "pole", 0, "rzodkiewka").reason, "nie-przekopane");
  assert.equal(hoe(state, "pole", 0).ok, true);
  assert.equal(tile.t, "grzadka");
  assert.equal(hoe(state, "pole", 0).reason, "nic-do-przekopania");
  assert.equal(sow(state, "pole", 0, "rzodkiewka").ok, true);
  assert.equal(state.bag["nasiona:rzodkiewka"], 14);
  assert.equal(sow(state, "pole", 0, "rzodkiewka").reason, "zajete");
  assert.equal(harvest(state, "pole", 0).reason, "nie-gotowa");
  assert.equal(water(state, "pole", 0).ok, true);
  assert.equal(tile.wet, 1);
  assert.equal(water(state, "pole", 0).reason, "juz-mokre");
  tile.age = 3;
  const result = harvest(state, "pole", 0);
  assert.equal(result.ok, true);
  assert.equal(countAnyQuality(state.bag, "plon:rzodkiewka"), 1);
  assert.equal(tile.plant, undefined);
  assert.equal(tile.t, "grzadka", "grządka zostaje przekopana");
  assert.deepEqual(state.stats.species, ["rzodkiewka"]);
  // Kamień i pieniek → trawa (krótka czynność motyką).
  tileAt(state, "pole", 1).t = "kamien";
  assert.equal(hoe(state, "pole", 1).to, "trawa");
});

test("siew: miejsce i pora roku — warzywo nie w ogrodzie, letnie nie wiosną (ale w szklarni tak), brak nasion", () => {
  const state = fresh();
  Object.assign(tileAt(state, "pole", 0), { t: "grzadka" });
  Object.assign(tileAt(state, "ogrod", 0), { t: "grzadka" });
  state.bag["nasiona:pomidor"] = 2;
  state.bag["nasiona:marchew"] = 2;
  assert.equal(sow(state, "ogrod", 0, "marchew").reason, "nie-tu");
  assert.equal(sow(state, "pole", 0, "pomidor").reason, "nie-ta-pora");
  assert.equal(sow(state, "pole", 0, "dynia").reason, "nie-ta-pora");
  state.levels.szklarnia = 1;
  state.areas.szklarnia = { w: 4, h: 2, tiles: Array.from({ length: 8 }, () => ({ t: "stol" })) };
  assert.equal(sow(state, "szklarnia", 0, "pomidor").ok, true, "w szklarni pory roku nie obowiązują");
  assert.equal(sow(state, "szklarnia", 1, "ananas").reason, "brak-nasion");
  assert.equal(sow(state, "dom", 1, "marchew").reason, "nie-tu");
});

test("konewka: pojemność według poziomu, pusta → „Napełnij przy studni”, tęczowa bez dna", () => {
  const state = fresh();
  for (let index = 0; index < 16; index += 1) tileAt(state, "pole", index).t = "grzadka";
  assert.equal(canCapacity(state), 10);
  let watered = 0;
  for (let index = 0; index < 16; index += 1) if (water(state, "pole", index).ok) watered += 1;
  assert.equal(watered, 10);
  assert.equal(water(state, "pole", 15).reason, "pusta-konewka");
  refill(state);
  assert.equal(state.can, 10);
  assert.equal(water(state, "pole", 15).ok, true);
  state.levels.konewka = 4;
  refill(state);
  for (let index = 0; index < 40; index += 1) {
    tileAt(state, "pole", index % 16).wet = 0;
    assert.equal(water(state, "pole", index % 16).ok, true);
  }
  // Doniczka w domu: podlanie starcza na 3 noce, z podstawkami — na 4.
  assert.equal(water(state, "dom", 0).ok, true);
  assert.equal(state.areas.dom.slots[0].wet, 3);
  state.levels.podstawki = 1;
  state.areas.dom.slots[0].wet = 0;
  water(state, "dom", 0);
  assert.equal(state.areas.dom.slots[0].wet, 4);
  assert.equal(water(state, "dom", 1).reason, "nic-do-podlania", "pusta doniczka");
});

test("zbiór wielokrotnej rośliny: zostaje i odlicza do kolejnego plonu; złoty sierp czasem daje podwójny plon", () => {
  const state = fresh();
  readyField(state, "groszek", [0]);
  const tile = tileAt(state, "pole", 0);
  tile.age = 6;
  assert.equal(harvest(state, "pole", 0).ok, true);
  assert.equal(tile.plant, "groszek");
  assert.equal(tile.age, 3, "6 dni − co 3 dni");
  assert.equal(tile.harvests, 1);
  assert.equal(harvest(state, "pole", 0).reason, "nie-gotowa");
  state.levels.sierp = 4;
  let doubles = 0;
  for (let round = 0; round < 200; round += 1) {
    tile.age = 6;
    state.day = round + 1;
    const result = harvest(state, "pole", 0);
    if (result.double) doubles += 1;
    takeAnyQuality(state.bag, "plon:groszek", countAnyQuality(state.bag, "plon:groszek"));
  }
  assert.ok(doubles > 5 && doubles < 50, `podwójne: ${doubles}`);
});

test("pełny plecak: ostrzeżenie „prawie pełny” przy 2 wolnych, zbiór się zatrzymuje, roślina czeka (nic nie ginie)", () => {
  const state = fresh();
  assert.equal(BAG_SIZES[0], 12);
  for (let index = 0; index < 9; index += 1) state.bag[`nasiona:x${index}`] = 1;
  assert.equal(slotsUsed(state.bag), 10);
  assert.equal(bagStatus(state), "prawie");
  state.bag["nasiona:y"] = 1;
  state.bag["nasiona:z"] = 1;
  assert.equal(bagStatus(state), "pelny");
  readyField(state, "marchew", [0, 1, 2]);
  const result = harvest(state, "pole", 0);
  assert.equal(result.ok, false);
  assert.equal(result.reason, "pelny");
  assert.equal(tileAt(state, "pole", 0).plant, "marchew", "roślina czeka na grządce");
  // Stos do 99 sztuk: plon, którego stos już jest w plecaku, zmieści się nawet przy pełnym plecaku.
  delete state.bag["nasiona:z"];
  assert.equal(harvest(state, "pole", 0).ok, true);
  assert.equal(canAdd(state, "plon:marchew", 5), true);
  // Przeciągnięcie: Sówka zbiera, dopóki się mieści, potem pomija resztę (zbiór zatrzymany z powodem „pelny”).
  state.bag["plon:marchew"] = 99;
  const drag = [1, 2].map((index) => harvest(state, "pole", index));
  assert.ok(drag.every((entry) => entry.reason === "pelny"));
  assert.equal(tileAt(state, "pole", 2).plant, "marchew");
});

test("plecak i skrzynia: tyle nazw, ile rozmiarów, każdy poziom większy, zamówienie działa rano i zostaje w zapisie (K35)", () => {
  assert.deepEqual([...BAG_SIZES], [12, 18, 24, 36, 48, 64, 80]);
  assert.deepEqual([...CHEST_SIZES], [36, 72, 120, 200, 300]);
  for (const [id, sizes] of [
    ["plecak", BAG_SIZES],
    ["skrzynia", CHEST_SIZES],
  ]) {
    assert.equal(maxLevel(id), sizes.length - 1, id);
    for (const [level, size] of sizes.entries()) {
      assert.ok(level === 0 || size > sizes[level - 1], `${id} ${level}`);
      assert.ok(upgradeName(id, level).endsWith(`(${size})`), upgradeName(id, level));
    }
  }
  // Farma z dawnym największym plecakiem i skrzynią: następny poziom da się od razu zamówić.
  let state = fresh();
  state.town.hearts = 40;
  state.levels.plecak = 3;
  state.levels.skrzynia = 1;
  state.money = 200000;
  for (const [bag, chest] of [
    [48, 120],
    [64, 200],
    [80, 300],
  ]) {
    assert.equal(orderUpgrade(state, "plecak").ok, true);
    assert.equal(orderUpgrade(state, "skrzynia").ok, true);
    assert.equal(orderUpgrade(state, "plecak").reason, "w-drodze");
    applyPending(state);
    state = loadState(JSON.stringify(state));
    assert.equal(bagCapacity(state), bag);
    assert.equal(chestCapacity(state), chest);
  }
  assert.equal(orderUpgrade(state, "plecak").reason, "juz-jest");
  assert.equal(orderUpgrade(state, "skrzynia").reason, "juz-jest");
});

test("„Odłóż wszystkie plony” przy pełnej skrzyni: nic nie ginie, wiadomo, ile zostało w plecaku (K35)", () => {
  const state = fresh();
  for (let index = 0; index < 35; index += 1) state.chest[`nasiona:x${index}`] = 1;
  assert.equal(chestFree(state), 1);
  state.bag["plon:marchew"] = 4;
  state.bag["plon:rzodkiewka"] = 3;
  const first = storeAllCrops(state);
  assert.deepEqual([first.ok, first.moved, first.left], [true, 4, 3]);
  assert.equal(state.bag["plon:rzodkiewka"], 3);
  const second = storeAllCrops(state);
  assert.deepEqual([second.ok, second.moved, second.left, second.reason], [false, 0, 3, "skrzynia-pelna"]);
  delete state.bag["plon:rzodkiewka"];
  assert.equal(storeAllCrops(state).reason, "brak-przedmiotu");
});

test("jakość: codzienne podlewanie, nawozy jakości (Wypluffkowy = Złoty), trzmiele; bez kary — najgorzej zwykła", () => {
  const state = fresh();
  const tile = { t: "grzadka", dry: 0 };
  assert.deepEqual(qualityChances(state, "pole", tile), { silver: 0.15, gold: 0.03 });
  assert.deepEqual(qualityChances(state, "pole", { ...tile, dry: 2 }), { silver: 0, gold: 0 });
  const golden = qualityChances(state, "pole", { ...tile, fert: "zloty" });
  assert.deepEqual(qualityChances(state, "pole", { ...tile, fert: "wypluffkowy" }), golden);
  assert.ok(golden.silver > qualityChances(state, "pole", { ...tile, fert: "jakosc" }).silver);
  state.levels.trzmiele = 1;
  assert.ok(qualityChances(state, "szklarnia", tile).silver > qualityChances(state, "pole", tile).silver);
  assert.deepEqual(qualityChances(state, "dom", tile), { silver: 0, gold: 0 });
  assert.equal(rollQuality({ silver: 0.3, gold: 0.1 }, 0.05), 3);
  assert.equal(rollQuality({ silver: 0.3, gold: 0.1 }, 0.2), 2);
  assert.equal(rollQuality({ silver: 0.3, gold: 0.1 }, 0.9), 1);
  // Z Wypluffkowym nawozem w 400 zbiorach więcej ★★ i ★★★ niż bez nawozu.
  const count = (fert) => {
    const copy = fresh();
    let good = 0;
    for (let round = 0; round < 400; round += 1) {
      copy.day = round + 1;
      Object.assign(tileAt(copy, "pole", 0), { t: "grzadka", plant: "marchew", age: 4, dry: 0, fert });
      const result = harvest(copy, "pole", 0);
      if (result.quality > 1) good += 1;
      copy.bag = {};
    }
    return good;
  };
  assert.ok(count("wypluffkowy") > count(undefined) * 2);
});

test("nawozy: jeden na grządce, przed siewem albo zaraz po nim; kompost przyspiesza, ziemia trzyma wodę 2 noce", () => {
  const state = fresh();
  Object.assign(tileAt(state, "pole", 0), { t: "grzadka" });
  state.bag["nawoz:jakosc"] = 2;
  state.bag["nawoz:kompost"] = 1;
  state.bag["nawoz:ziemia"] = 1;
  assert.equal(fertilize(state, "pole", 0, "jakosc").ok, true);
  assert.equal(fertilize(state, "pole", 0, "kompost").reason, "jest-nawoz");
  Object.assign(tileAt(state, "pole", 1), { t: "grzadka", plant: "marchew", age: 2 });
  assert.equal(fertilize(state, "pole", 1, "kompost").reason, "za-pozno-na-nawoz");
  Object.assign(tileAt(state, "pole", 2), { t: "grzadka" });
  assert.equal(fertilize(state, "pole", 2, "kompost").ok, true);
  assert.equal(tileAt(state, "pole", 2).boost, 1);
  assert.equal(fertilize(state, "pole", 3, "ziemia").reason, "nie-przekopane");
  Object.assign(tileAt(state, "pole", 3), { t: "grzadka" });
  fertilize(state, "pole", 3, "ziemia");
  water(state, "pole", 3);
  assert.equal(tileAt(state, "pole", 3).wet, 2);
  assert.equal(fertilize(state, "pole", 4, "jakosc").ok, false, "na trawie nie");
});

test("obszar narzędzi według poziomu; przeciągnięcie po 5 grządkach = 5 czynności", () => {
  const state = fresh();
  state.levels.konewka = 2;
  refill(state);
  for (let index = 0; index < 16; index += 1) tileAt(state, "pole", index).t = "grzadka";
  // Srebrna konewka: 3 × 3 wokół (1, 1) = 9 kafelków.
  const result = useTool(state, "konewka", "pole", at(1, 1));
  assert.equal(result.results.length, 9);
  // W rogu obszar przycina się do pola: (0, 0) → 4 kafelki, z czego część już mokra.
  state.areas.pole.tiles.forEach((tile) => delete tile.wet);
  assert.equal(useTool(state, "konewka", "pole", at(0, 0)).results.length, 4);
  // Zwykłe narzędzia: przeciągnięcie przez 5 grządek = 5 siewów.
  const plain = fresh();
  for (let index = 0; index < 16; index += 1) tileAt(plain, "pole", index).t = "grzadka";
  const path = [at(0, 0), at(1, 0), at(2, 0), at(3, 0), at(3, 1)];
  const sown = path.map((index) => autoAct(plain, "pole", index, { seed: "rzodkiewka" }));
  assert.ok(sown.every((entry) => entry.ok && entry.tool === "worek"));
  assert.equal(plain.bag["nasiona:rzodkiewka"], 10);
  // Druga przejażdżka palcem po tych samych grządkach — podlewa (automatyczne narzędzie).
  const watered = path.map((index) => autoAct(plain, "pole", index, { seed: "rzodkiewka" }));
  assert.ok(watered.every((entry) => entry.ok && entry.tool === "konewka"));
  // Siew obszarem kończy się razem z nasionami (powód „brak-nasion”).
  plain.levels.worek = 4;
  plain.bag["nasiona:rzodkiewka"] = 3;
  const area = useTool(plain, "worek", "pole", at(2, 2), { seed: "rzodkiewka" });
  assert.equal(area.results.length, 3);
  assert.equal(area.reason, "brak-nasion");
});

test("automatyczne narzędzie: trawa → motyka, sucha → konewka, gotowa → sierp, pusta + nasiona → siew, gołąb → hu-hu", () => {
  const state = fresh();
  const tile = tileAt(state, "pole", 0);
  tile.t = "trawa";
  assert.equal(autoTool(state, "pole", 0), "motyka");
  tile.t = "grzadka";
  assert.equal(autoTool(state, "pole", 0, { seed: "rzodkiewka" }), "worek");
  assert.equal(autoTool(state, "pole", 0, { seed: "pomidor" }), "konewka", "bez nasion — podlej pustą grządkę");
  Object.assign(tile, { plant: "rzodkiewka", age: 1 });
  assert.equal(autoTool(state, "pole", 0), "konewka");
  tile.wet = 1;
  assert.equal(autoTool(state, "pole", 0), null);
  tile.age = 3;
  assert.equal(autoTool(state, "pole", 0), "sierp");
  state.pests.pigeons.push({ areaId: "pole", index: 0 });
  assert.equal(autoTool(state, "pole", 0), "huhu");
  assert.equal(autoAct(state, "pole", 0).ok, true);
  assert.equal(state.pests.pigeons.length, 0);
  // Ręczny wybór narzędzia (automat wyłączony w ustawieniach).
  assert.equal(autoAct(state, "pole", 0, { tool: "motyka" }).ok, false);
});

test("„Wykop”: śpiąca roślina wraca jako nasiono (dom — sadzonka), urządzenia, skrzynia i niepodlane rośliny", () => {
  const state = fresh();
  Object.assign(tileAt(state, "pole", 0), { t: "grzadka", plant: "pomidor", age: 8, harvests: 2 });
  assert.equal(uproot(state, "pole", 0).key, "nasiona:pomidor");
  assert.equal(tileAt(state, "pole", 0).plant, undefined);
  assert.equal(uproot(state, "dom", 0).key, "sadzonka:monstera");
  assert.equal(sow(state, "dom", 2, "monstera").ok, true, "przesadzona do innej doniczki");
  // Zraszacz i strach: na kafelku bez rośliny; strach nie w szklarni.
  state.bag["zraszacz:1"] = 1;
  state.bag["strach:2"] = 1;
  assert.equal(place(state, "pole", 0, "zraszacz:1").ok, true);
  assert.equal(sow(state, "pole", 0, "rzodkiewka").reason, "zajete");
  assert.equal(place(state, "pole", 0, "strach:2").reason, "zajete");
  assert.equal(place(state, "pole", 5, "strach:2").ok, true);
  assert.equal(pickUp(state, "pole", 0).key, "zraszacz:1");
  assert.equal(state.bag["zraszacz:1"], 1);
  // Skrzynia: „Odłóż wszystkie plony”.
  state.bag["plon:marchew"] = 5;
  state.bag["plon:marchew:2"] = 2;
  assert.equal(storeAllCrops(state).moved, 7);
  assert.equal(state.chest["plon:marchew"], 5);
  assert.equal(state.bag["nasiona:rzodkiewka"], 15, "nasiona zostają w plecaku");
  // Niepodlane rośliny (arkusz „Kończysz dzień?”): rosnące i suche.
  Object.assign(tileAt(state, "pole", 1), { t: "grzadka", plant: "marchew", age: 1 });
  Object.assign(tileAt(state, "pole", 2), { t: "grzadka", plant: "marchew", age: 1, wet: 1 });
  assert.equal(thirstyCount(state), 2, "marchew na (1, 0) i przesadzona monstera");
});

test("narzędzia za Wypluffki: mocniejsze, z ograniczoną liczbą użyć; zużyte — wraca własne narzędzie (nic nie ginie)", () => {
  const state = fresh();
  for (let index = 0; index < 16; index += 1) tileAt(state, "pole", index).t = "grzadka";
  assert.equal(premiumFor(state, "konewka"), null);
  assert.equal(grantPremium(state, "konewka-humbak", 3).left, 3);
  assert.equal(premiumFor(state, "konewka").id, "konewka-humbak");
  state.can = 0;
  // Konewka-humbak: 5 × 5 i bez dna — podlewa całe pole 4 × 4 jednym stuknięciem mimo pustej konewki.
  const first = useTool(state, "konewka", "pole", at(1, 1));
  assert.equal(first.results.length, 16);
  assert.deepEqual(first.premium, { id: "konewka-humbak", left: 2, warn: false, usedUp: false });
  assert.equal(state.can, 0, "woda z własnej konewki nieużyta");
  // Użycie liczy się tylko, gdy narzędzie coś zrobiło (wszystko już mokre — bez zużycia).
  assert.equal(useTool(state, "konewka", "pole", at(1, 1)).ok, false);
  assert.equal(state.premium.tools["konewka-humbak"], 2);
  // Gracz może wyłączyć narzędzie (oszczędza użycia) — wtedy działa własna konewka.
  setPremium(state, "konewka-humbak", false);
  assert.equal(premiumFor(state, "konewka"), null);
  setPremium(state, "konewka-humbak", true);
  for (const tile of state.areas.pole.tiles) delete tile.wet;
  useTool(state, "konewka", "pole", 0);
  for (const tile of state.areas.pole.tiles) delete tile.wet;
  const last = useTool(state, "konewka", "pole", 0);
  assert.equal(last.premium.usedUp, true);
  assert.equal(state.premium.tools["konewka-humbak"], undefined);
  assert.equal(premiumFor(state, "konewka"), null);
  // Po zużyciu — zwykła konewka z Warsztatu (poziom za Dziupaki nietknięty).
  for (const tile of state.areas.pole.tiles) delete tile.wet;
  assert.equal(useTool(state, "konewka", "pole", 0).reason, "pusta-konewka");
  assert.equal(state.levels.konewka, 0);
  // Słabsze od własnego narzędzie za Wypluffki nie zużywa użyć (złota motyka przy tęczowej).
  state.levels.motyka = 4;
  grantPremium(state, "motyka-zlota");
  assert.equal(premiumFor(state, "motyka"), null);
  assert.equal(state.premium.tools["motyka-zlota"], 50);
  assert.equal(grantPremium(state, "nieznane").ok, false);
});

test("Przestawianie urządzeń (uwaga użytkownika z 2026-12-13): bez plecaka, te same zasady co stawianie, opis w oknie", () => {
  const state = fresh();
  state.bag["zraszacz:1"] = 1;
  state.bag["strach:2"] = 1;
  assert.equal(place(state, "pole", at(1, 1), "zraszacz:1").ok, true);
  assert.equal(place(state, "pole", at(3, 3), "strach:2").ok, true);
  assert.match(tileInfo(state, "pole", at(1, 1)), /Zraszacz — stuknij go, żeby przestawić albo zabrać do plecaka\./);
  // Pełny plecak nie przeszkadza: urządzenie nie wraca do plecaka, tylko zmienia kafelek.
  for (let n = 0; !bagStatus(state).full && n < 40; n += 1) state.bag[`plon:test-${n}`] = 1;
  const moved = moveDevice(state, "pole", at(1, 1), "pole", at(2, 2));
  assert.deepEqual([moved.ok, moved.key], [true, "zraszacz:1"]);
  assert.equal(tileAt(state, "pole", at(1, 1)).obj, undefined);
  assert.equal(tileAt(state, "pole", at(2, 2)).obj, "zraszacz:1");
  assert.equal(state.bag["zraszacz:1"], undefined, "plecak bez zmian");
  // Nowe miejsce — jak przy stawianiu: nie na roślinie, nie na innym urządzeniu, nie na kamieniu.
  Object.assign(tileAt(state, "pole", at(0, 0)), { t: "grzadka", plant: "marchew", age: 1 });
  assert.equal(moveDevice(state, "pole", at(2, 2), "pole", at(0, 0)).reason, "zajete");
  assert.equal(moveDevice(state, "pole", at(2, 2), "pole", at(3, 3)).reason, "zajete");
  tileAt(state, "pole", at(0, 1)).t = "kamien";
  assert.equal(moveDevice(state, "pole", at(2, 2), "pole", at(0, 1)).reason, "zajete");
  assert.equal(tileAt(state, "pole", at(2, 2)).obj, "zraszacz:1", "po odmowie stoi, gdzie stał");
  // Do innego miejsca uprawy: zraszacz do ogrodu tak; strach do szklarni nie (brak kafelków / brak szkodników).
  assert.equal(moveDevice(state, "pole", at(2, 2), "ogrod", 0).ok, true);
  assert.equal(tileAt(state, "ogrod", 0).obj, "zraszacz:1");
  assert.equal(moveDevice(state, "pole", at(3, 3), "szklarnia", 0).ok, false);
  assert.equal(moveDevice(state, "pole", at(0, 2), "pole", at(1, 2)).reason, "brak-przedmiotu");
  // Podgląd zasięgu przy przestawianiu: przestawiane urządzenie nie liczy się na starym miejscu.
  assert.ok(deviceCoverage(state, "strach").pole?.size > 0);
  assert.equal(deviceCoverage(state, "strach", { skip: { areaId: "pole", index: at(3, 3) } }).pole, undefined);
  // Opis w oknie urządzenia.
  assert.equal(deviceText("zraszacz:1"), "Co rano podlewa 4 pola dookoła siebie.");
  assert.equal(deviceText("zraszacz:2"), "Co rano podlewa 8 pól dookoła siebie.");
  assert.equal(deviceText("strach:1"), "Pilnuje pól do 2 kafelków dookoła — gołębie często je omijają.");
  assert.equal(deviceText("strach:2"), "Pilnuje pól do 3 kafelków dookoła — gołębie je omijają.");
});
