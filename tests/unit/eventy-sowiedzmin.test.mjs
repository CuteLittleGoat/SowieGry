// Testy jednostkowe eventu „Sowiedźmin i Potwór z Grządek” (Analiza 21): dane i zadania po kolei (ekwipunek, eliksiry, ślady,
// zasadzka), Księga Potworów, zasadzka, portal na Farmie (kafelki, scena, amulet, oblizane grządki), plansze eliksirów
// w Sowich Fiolkach i strach na wróble „Leszy”.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { eventById } from "../../SowieEventy/rejestr.js";
import { createTropy } from "../../SowieEventy/silnik/gra.js";
import { postepEdycji, przyjmij, rozwiaz, stanSprawy } from "../../SowieEventy/silnik/stan.js";
import { SOWIEDZMIN } from "../../SowieEventy/sowiedzmin/event.js";
import { FABULA } from "../../SowieEventy/sowiedzmin/fabula.js";
import * as grafiki from "../../SowieEventy/sowiedzmin/grafiki.js";
import { ksiegaHtml, skresleni } from "../../SowieEventy/sowiedzmin/ksiega.js";
import { SWIAT } from "../../SowieEventy/sowiedzmin/swiat.js";
import { MIEJSCA, createZasadzka } from "../../SowieEventy/sowiedzmin/zasadzka.js";
import { REWARD_LETTERS, REWARD_SCARECROWS, SCARECROWS, isKeepsake } from "../../SowiaFarma/data/items.js";
import { FARM, isTree } from "../../SowiaFarma/data/maps.js";
import { TOWN } from "../../SowiaFarma/data/town.js";
import { discardFromChest, moveDevice, place } from "../../SowiaFarma/sim/actions.js";
import { tilesOf } from "../../SowiaFarma/sim/areas.js";
import { deliver, ownsDevice } from "../../SowiaFarma/sim/bag.js";
import { shopOffers } from "../../SowiaFarma/sim/economy.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { CRATE_ROOFS, CRATE_TILES, TRAIL_TILES, cratesOn, roofCrateAt } from "../../SowiaFarma/world/event-crates.js";
import {
  HICCUPS,
  INTRO_TIME,
  PORTAL,
  amuletPower,
  hiccup,
  introAt,
  lickedTiles,
  nearestClue,
  onPortal,
} from "../../SowiaFarma/world/event-portal.js";
import { spotAt, walkable } from "../../SowiaFarma/world/tilemap.js";
import { isSolved, isValidStart, replay } from "../../SowieFiolki/board.js";
import { solve } from "../../SowieFiolki/solver.js";
import { ZLECENIA, ruchyZlecenia, zlecenieHtml } from "../../SowieFiolki/zlecenie.js";

const require = createRequire(import.meta.url);
const { MemoryBackend, createCloud, DEVICE_KEY, GAME_IDS } = require("../../shared/sowie-cloud.js");

const zadania = (typ) => SOWIEDZMIN.wskazowki.filter((entry) => entry.typ === typ);
const EKWIPUNEK = ["stalowy", "ksiega", "srebrny", "konik"];
const ELIKSIRY = ["wzrok", "krok", "czujka"];
const SLADY = zadania("slad").map(({ id }) => id);

async function phone(backend, admin = false) {
  const items = new Map([[DEVICE_KEY, JSON.stringify({ unlocked: true, admin, deviceId: `d-${Math.random()}` })]]);
  const cloud = createCloud({
    platform: {
      GAME_REGISTRY: GAME_IDS.map((id) => ({ id })),
      COSMETICS: { none: {} },
      DEFAULT_SETTINGS: {},
      DEFAULT_MISSIONS: {},
      DEFAULT_STATS: {},
    },
    storage: {
      getItem: (key) => items.get(key) ?? null,
      setItem: (key, value) => items.set(key, value),
      removeItem: (key) => items.delete(key),
    },
    connect: async () => backend,
    logError: (...args) => {
      throw new Error(args.map(String).join(" "));
    },
  });
  await cloud.ready;
  return cloud;
}

// Event włączony z panelu admina; Farma i Fiolki na tym samym profilu, `napisy` — co gry pokazały.
async function wEvencie() {
  const backend = new MemoryBackend();
  const admin = await phone(backend, true);
  await admin.eventy.wlacz("sowiedzmin");
  const cloud = await phone(backend);
  const napisy = [];
  const gra = (gameId) =>
    createTropy({ gameId, cloud, toasts: { show: (tekst) => napisy.push(tekst) }, play() {}, now: () => 1000 });
  return { cloud, farma: gra("farma"), fiolki: gra("fiolki"), napisy };
}

const lezy = (farma) => farma.skrzynki().map(({ id }) => id);

test("dane eventu: czternaście zadań, dwie nagrody na zawsze i teksty do każdego śladu", () => {
  assert.equal(eventById("sowiedzmin"), SOWIEDZMIN);
  assert.equal(SOWIEDZMIN.wskazowki.length, 14);
  assert.deepEqual(
    zadania("skrzynka").map(({ id }) => id),
    EKWIPUNEK,
  );
  assert.deepEqual(
    zadania("eliksir").map(({ id }) => id),
    ELIKSIRY,
  );
  assert.equal(SLADY.length, 6);
  assert.deepEqual(SOWIEDZMIN.nagrody, ["strach:leszy", "skorka:sowiedzmin"]);
  // Nazwa z gier nie pojawia się w evencie, a kozy mają raciczki.
  const teksty = JSON.stringify([SOWIEDZMIN, FABULA]);
  assert.doesNotMatch(teksty, /(^|[^o])wiedźmin/i);
  assert.doesNotMatch(teksty, /kopyt/i);
  for (const { id } of SOWIEDZMIN.wskazowki) assert.match(grafiki.DOWODY[id], /^<svg/, id);
  assert.deepEqual(
    FABULA.rozdzialy.flatMap((rozdzial) => rozdzial.zadania),
    SOWIEDZMIN.wskazowki.map(({ id }) => id),
  );
});

test("zlecenie z portalu, ekwipunek po nocach, eliksiry po przepisach i koniec części pierwszej", async () => {
  const { cloud, farma, fiolki, napisy } = await wEvencie();
  // Przed przyjęciem: portal już stoi, ale nic nie leży.
  assert.equal(farma.portal().sprawa.start, 0);
  farma.licznik({ noce: 30 });
  assert.deepEqual(lezy(farma), []);
  assert.equal(fiolki.zadania("eliksir"), null);
  assert.ok(farma.przyjmij());
  assert.equal(farma.przyjmij(), false, "drugi raz nic nie zmienia");
  farma.licznik({ noce: 30 });
  assert.deepEqual(lezy(farma), ["stalowy", "ksiega"]);
  assert.deepEqual(
    fiolki.zadania("eliksir").map(({ id, otwarte, gotowe }) => [id, otwarte, gotowe]),
    ELIKSIRY.map((id) => [id, false, false]),
  );
  assert.equal(fiolki.zrobione("wzrok"), null, "bez przepisu nie ma eliksiru");
  farma.znajdz("stalowy");
  farma.znajdz("ksiega");
  assert.equal(fiolki.zadania("eliksir")[0].otwarte, true);
  farma.licznik({ noce: 32 });
  assert.match(napisy.at(-1), /Portal wypluł/);
  farma.znajdz("srebrny");
  farma.znajdz("konik");
  const wynik = fiolki.zrobione("wzrok", { pelny: false });
  assert.equal(napisy.at(-1), "Eliksir gotowy!");
  assert.equal(wynik.dalej, "");
  assert.equal(fiolki.zrobione("wzrok"), null, "drugi raz się nie da");
  fiolki.zrobione("krok");
  // Ostatnia rzecz części pierwszej mówi, co dalej.
  assert.match(fiolki.zrobione("czujka").dalej, /Sowiedźmin czeka na farmie/);
  // Noce drugiej części liczą się od teraz.
  farma.licznik({ noce: 32 });
  assert.deepEqual(lezy(farma), []);
  assert.equal(stanSprawy(SOWIEDZMIN, cloud.profile(), 1).komplet, false);
});

test("śledztwo: ślady po nocach, zasadzka dopiero po wszystkich, nagrody zostają po powtórce", async () => {
  const { cloud, farma, fiolki, napisy } = await wEvencie();
  farma.przyjmij();
  farma.licznik({ noce: 0 });
  farma.licznik({ noce: 2 });
  for (const id of EKWIPUNEK) assert.ok(farma.znajdz(id), id);
  for (const id of ELIKSIRY) assert.ok(fiolki.zrobione(id), id);
  farma.licznik({ noce: 2 });
  farma.licznik({ noce: 3 });
  assert.match(napisy.at(-1), /nowy ślad/);
  assert.deepEqual(lezy(farma), ["raciczka", "lisc"]);
  assert.ok(farma.skrzynki().every((entry) => entry.slad));
  assert.equal(farma.zrobione("zasadzka"), null);
  farma.licznik({ noce: 9 });
  assert.deepEqual(lezy(farma), SLADY);
  for (const id of SLADY) assert.ok(farma.znajdz(id), id);
  assert.ok(farma.zrobione("zasadzka").komplet);
  assert.ok(stanSprawy(SOWIEDZMIN, cloud.profile(), 1).komplet);
  assert.ok(farma.portal(), "portal stoi do finału");
  cloud.updateProfile((profil) => rozwiaz(profil, SOWIEDZMIN, 1, 2000), { delayMs: 0 });
  assert.equal(farma.portal(), null);
  cloud.updateProfile((profil) => przyjmij(profil, "sowiedzmin", 2, 3000), { delayMs: 0 });
  assert.deepEqual(postepEdycji(cloud.profile(), "sowiedzmin", 2).wskazowki, {});
  assert.deepEqual(Object.keys(cloud.profile().eventy.nagrody).sort(), ["skorka:sowiedzmin", "strach:leszy"]);
});

// ---------- Księga i zasadzka ----------

test("Księga Potworów: każdy ślad skreśla innego potwora, a po sześciu zostaje pusta strona", () => {
  const { ksiega } = FABULA;
  assert.deepEqual(Object.keys(ksiega.slady).sort(), [...SLADY].sort());
  const potwory = ksiega.potwory.map(({ id }) => id);
  assert.deepEqual([...new Set(SLADY.map((id) => ksiega.slady[id].potwor))].sort(), [...potwory].sort());
  for (const potwor of ksiega.potwory) {
    assert.match(grafiki.POTWORY[potwor.id], /^<svg/);
    assert.ok(potwor.protest && potwor.opis && potwor.nogi, potwor.id);
  }
  assert.deepEqual([...skresleni(ksiega, ["stalowy", "lisc", "sloik"])], ["kikimora", "strzyga"]);
  const html = (dane) => ksiegaHtml({ fabula: FABULA, grafiki, ...dane });
  // Ze śladem: przyciski mają tylko nieskreślone potwory.
  const sledztwo = html({ zbadane: ["raciczka"], slad: "lisc" });
  assert.equal(sledztwo.match(/<button[^>]*data-potwor=/g).length, 5);
  assert.match(sledztwo, /data-potwor-strona="utopiec"/);
  assert.doesNotMatch(sledztwo, /data-potwor-strona="pusta"/);
  assert.doesNotMatch(html({ zbadane: [] }), /<button/);
  assert.match(html({ zbadane: SLADY }), /data-potwor-strona="pusta"/);
  const nowy = html({ zbadane: ["raciczka"], nowy: "utopiec", odpowiedz: "Tak!" });
  assert.equal(nowy.match(/data-potwor-strona=/g).length, 1);
  assert.doesNotMatch(sledztwo + nowy, /undefined|NaN/);
});

test("zasadzka: koza wychodzi ostatnia, światło trafia tylko w tego, kto siedzi obok", () => {
  const stan = createZasadzka();
  assert.deepEqual(
    MIEJSCA.map(({ id }) => id),
    Object.keys(FABULA.zasadzka.postacie),
  );
  const koza = MIEJSCA.at(-1);
  assert.equal(stan.swiec(koza.x, koza.y), "", "kozy jeszcze nie ma");
  assert.equal(stan.swiec(0, 0), "");
  assert.equal(stan.swiec(MIEJSCA[1].x + 10, MIEJSCA[1].y), "dzik");
  assert.equal(stan.swiec(MIEJSCA[1].x, MIEJSCA[1].y), "", "drugi raz ta sama postać się nie liczy");
  assert.equal(stan.widoczni().length, 3);
  for (const kto of ["jez", "leszy", "koza"]) {
    const { id, x, y } = stan.nastepny();
    assert.equal(id, kto);
    assert.equal(stan.swiec(x, y), kto);
  }
  assert.ok(stan.koniec());
  assert.equal(stan.nastepny(), null);
});

// ---------- Farma ----------

test("rzeczy eventu na mapie: własne kafelki, dach Kuźni i trop odcisk po odcisku", () => {
  const rzeczy = SOWIEDZMIN.wskazowki.filter(({ typ }) => typ === "skrzynka" || typ === "slad");
  for (const { id, miejsce, kafelek } of rzeczy) assert.ok(kafelek === "trop" || CRATE_TILES[miejsce][kafelek], id);
  assert.equal(new Set(rzeczy.map(({ typ, miejsce, kafelek }) => typ + miejsce + kafelek)).size, rzeczy.length);
  const konik = { id: "konik", miejsce: "miasto", kafelek: 2 };
  const [dach] = Object.values(CRATE_ROOFS.miasto);
  assert.deepEqual(cratesOn(TOWN, [konik]), [{ id: "konik", x: 30, y: 5, dach }]);
  assert.equal(roofCrateAt(TOWN, [konik], dach[0] + 1, dach[1]).id, "konik");
  assert.equal(roofCrateAt(TOWN, [konik], 30, 5), null);
  assert.equal(roofCrateAt(FARM, [konik], ...dach), null);
  const trop = { id: "trop", miejsce: "farma", kafelek: "trop", slad: true };
  TRAIL_TILES.forEach(([x, y], krok) =>
    assert.deepEqual(cratesOn(FARM, [trop], { krok }), [{ id: "trop", x, y, slad: true, trop: krok }]),
  );
  assert.equal(cratesOn(FARM, [trop], { krok: 99 })[0].trop, TRAIL_TILES.length - 1);
  assert.equal(FABULA.farma.odcisk.length, TRAIL_TILES.length - 1);
});

test("portal i trop stoją na wolnej trawie, a Sówka ma gdzie wylądować", () => {
  const state = defaultState("test-sowiedzmin");
  for (const [x, y] of [...PORTAL.tiles, PORTAL.stand, ...TRAIL_TILES]) {
    assert.equal(spotAt(FARM, state, x, y).kind, "ground", `${x},${y}`);
    assert.ok(walkable(FARM, state, x, y), `${x},${y}`);
  }
  const zajete = CRATE_TILES.farma.slice(2).map(String);
  for (const tile of [...PORTAL.tiles, PORTAL.stand]) assert.ok(!zajete.includes(String(tile)), String(tile));
  assert.ok(onPortal(FARM, 4, 22));
  assert.ok(!onPortal(FARM, 6, 22));
  assert.ok(!onPortal(TOWN, 4, 22));
  for (const [x, y] of PORTAL.tiles) assert.ok(!isTree(FARM, x, y));
});

test("pierwsza scena: portal rośnie, czka trzy razy i wypluwa garnek, but i Sowiedźmina", () => {
  assert.equal(introAt(0).portal, 0);
  assert.equal(introAt(1).portal, 1);
  assert.deepEqual(introAt(1).rzeczy, []);
  assert.equal(HICCUPS.length, 3);
  for (const od of HICCUPS) assert.ok(hiccup(od) > 0.9);
  assert.equal(hiccup(0.5), 0);
  const [garnek, but, gosc] = HICCUPS;
  const kto = (t) => introAt(t).rzeczy.map(({ id }) => id);
  assert.deepEqual(kto(garnek + 0.1), ["garnek"]);
  assert.deepEqual(kto(but + 0.1), ["garnek", "but"]);
  assert.deepEqual(kto(gosc + 0.1), ["garnek", "but", "gosc"]);
  // Po lądowaniu Sowiedźmin stoi z garnkiem na głowie, a but leży dalej.
  assert.deepEqual([introAt(INTRO_TIME - 0.1).stoi, introAt(INTRO_TIME - 0.1).koniec], [true, false]);
  assert.deepEqual(kto(INTRO_TIME), ["but"]);
  assert.ok(introAt(INTRO_TIME).koniec);
  for (let t = 0; t <= INTRO_TIME; t += 0.05)
    for (const { x, y, w, obrot } of introAt(t).rzeczy) assert.ok([x, y, w, obrot].every(Number.isFinite), t);
  for (const id of ["garnek", "but", "gosc"]) assert.match(SWIAT.wypada[id], /^<svg xmlns/);
});

test("amulet: drży mocniej bliżej śladu i mówi, w którą stronę lecieć", () => {
  const owl = { tx: 10, ty: 10 };
  assert.equal(amuletPower(owl, []), 0);
  assert.equal(amuletPower(owl, [{ x: 24, y: 10 }]), 1);
  assert.equal(amuletPower(owl, [{ x: 15, y: 10 }]), 2);
  assert.equal(
    amuletPower(owl, [
      { x: 24, y: 10 },
      { x: 11, y: 11 },
    ]),
    3,
  );
  assert.equal(nearestClue(owl, []), null);
  assert.deepEqual(nearestClue(owl, [{ x: 11, y: 11 }]).strony, []);
  assert.deepEqual(nearestClue(owl, [{ x: 20, y: 3 }]).strony, ["gora", "prawo"]);
  assert.deepEqual(nearestClue(owl, [{ x: 3, y: 11 }]).strony, ["lewo"]);
  for (const strona of ["gora", "dol", "lewo", "prawo"]) assert.ok(FABULA.farma.strony[strona]);
});

test("oblizane grządki: najwyżej trzy obsiane i suche, co dzień inne, bez zmian w zapisie", () => {
  const state = defaultState("test-sowiedzmin");
  assert.deepEqual(lickedTiles(state), []);
  const pole = tilesOf(state.areas.pole);
  pole.forEach((tile, index) => Object.assign(tile, { t: "grzadka", plant: "rzodkiewka", wet: index % 2 }));
  const przed = JSON.stringify(state);
  const dzis = lickedTiles(state);
  assert.equal(dzis.length, 3);
  assert.ok(dzis.every((index) => !pole[index].wet));
  assert.deepEqual(lickedTiles(state), dzis);
  assert.equal(JSON.stringify(state), przed);
  const inne = [2, 3, 4, 5].map((day) => String(lickedTiles({ ...state, day })));
  assert.ok(new Set(inne).size > 1);
});

// ---------- Sowie Fiolki ----------

test("eliksiry w Fiolkach: trzy plansze do ułożenia, coraz więcej kolorów", () => {
  assert.deepEqual(Object.keys(ZLECENIA), ELIKSIRY);
  assert.deepEqual(
    Object.values(ZLECENIA).map(({ options }) => options.kolory),
    [4, 5, 6],
  );
  for (const [id, { start, options }] of Object.entries(ZLECENIA)) {
    assert.ok(isValidStart([...start], options), id);
    const { solved, path } = solve([...start], options.pojemnosc);
    assert.ok(solved, id);
    assert.ok(isSolved(replay([...start], path, options.pojemnosc), options.pojemnosc), id);
  }
});

test("eliksir przerwany w połowie wraca, a zepsuty zapis zaczyna od nowa", () => {
  const { start, options } = ZLECENIA.wzrok;
  const { path } = solve([...start], options.pojemnosc);
  const ruchy = path.slice(0, 3);
  assert.deepEqual(ruchyZlecenia({ id: "wzrok", ruchy }, "wzrok"), ruchy);
  assert.deepEqual(ruchyZlecenia({ id: "wzrok", ruchy }, "krok"), []);
  for (const zly of [null, {}, { id: "wzrok", ruchy: "x" }, { id: "wzrok", ruchy: [[0, 1, 2]] }])
    assert.deepEqual(ruchyZlecenia(zly, "wzrok"), []);
  assert.deepEqual(ruchyZlecenia({ id: "wzrok", ruchy: [[4, 5]] }, "wzrok"), [], "z pustej fiolki się nie przelewa");
  assert.deepEqual(ruchyZlecenia({ id: "wzrok", ruchy: path }, "wzrok"), [], "ułożona nie wraca");
  const html = zlecenieHtml({
    tytul: SOWIEDZMIN.karta,
    znaczek: SOWIEDZMIN.znajdzka.svg,
    zadania: zadania("eliksir").map((entry, index) => ({ ...entry, gotowe: index === 0, otwarte: index < 2 })),
    rysunki: SWIAT.rzeczy,
    zapis: { id: "krok", ruchy: [[0, 5]] },
  });
  assert.equal(html.match(/<button/g).length, 1);
  assert.match(html, /data-eliksir="krok"/);
  assert.match(html, /Wróć do mieszania/);
  assert.match(html, /Najpierw przepis/);
  assert.doesNotMatch(html, /undefined|NaN/);
  // Zanim wczytają się rysunki, ich miejsce trzyma pusty SVG (karta nie zmienia układu).
  const przed = zlecenieHtml({ tytul: "", znaczek: "", zadania: zadania("eliksir"), rysunki: {}, zapis: null });
  assert.equal(przed.match(/<svg/g).length, ELIKSIRY.length);
});

// ---------- Strach „Leszy” ----------

test("strach „Leszy”: z nagrody, nie do kupienia ani wyrzucenia, pilnuje pięciu kratek", () => {
  assert.deepEqual(REWARD_SCARECROWS, [{ key: "strach:5", nagroda: "strach:leszy" }]);
  assert.equal(SCARECROWS[5].radius, 5);
  assert.ok(isKeepsake("strach:5"));
  assert.ok(!isKeepsake("strach:4"));
  assert.ok(REWARD_LETTERS["strach:5"].text);
  const state = defaultState("test-sowiedzmin");
  const oferty = shopOffers(state, "warsztat").map(({ key }) => key);
  assert.ok(oferty.includes("strach:4"));
  assert.ok(!oferty.includes("strach:5"));
  assert.equal(ownsDevice(state, "strach:5"), false);
  assert.equal(deliver(state, "strach:5", 1), "plecak");
  assert.ok(ownsDevice(state, "strach:5"));
  // Na grządce też się liczy, po przestawieniu i po wczytaniu zapisu.
  const pole = tilesOf(state.areas.pole);
  for (const index of [0, 1]) Object.assign(pole[index], { t: "grzadka", plant: "", obj: "" });
  assert.ok(place(state, "pole", 0, "strach:5").ok);
  assert.ok(!state.bag["strach:5"]);
  assert.ok(ownsDevice(state, "strach:5"));
  assert.ok(moveDevice(state, "pole", 0, "pole", 1).ok);
  assert.ok(ownsDevice(loadState(JSON.stringify(state)), "strach:5"));
  state.chest["strach:5"] = 1;
  assert.deepEqual(discardFromChest(state, "strach:5"), { ok: false, reason: "nagroda" });
  assert.equal(state.chest["strach:5"], 1);
});
