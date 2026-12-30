// Testy jednostkowe eventu „Bunt Tostera 3000” (Analiza 19): Neonowo jako miejsce wypraw tylko na czas eventu, stały skład
// mieszkańców i Prezes Toster co pięć poziomów, liczniki przegonionych, dane i teksty eventu oraz hasło tostera.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { CYBERPUNK } from "../../SowieEventy/cyberpunk/event.js";
import { losujHaslo, wyswietl } from "../../SowieEventy/cyberpunk/final.js";
import { eventById } from "../../SowieEventy/rejestr.js";
import { scenyEventu } from "../../SowieEventy/sceny.js";
import { createTropy } from "../../SowieEventy/silnik/gra.js";
import { eventyHtml } from "../../SowieEventy/silnik/panel.js";
import { czyPowtorka, przyjmij, rozwiaz, stanSprawy } from "../../SowieEventy/silnik/stan.js";
import { FOES, NEON_CREW, NEON_ZONES, PLACES, PLACE_BOSS, PLACE_TEXTS, ROCKS } from "../../SowiaFarma/data/mine.js";
import { TOWN_THING, townWithKettle } from "../../SowiaFarma/data/town.js";
import {
  canStartRun,
  choosePlace,
  defeatBoss,
  descend,
  generateLevel,
  mineOf,
  mineOpen,
  openPlaces,
  setEventPlace,
  shooFoe,
  startRun,
} from "../../SowiaFarma/sim/mine.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";

const require = createRequire(import.meta.url);
const { MemoryBackend, createCloud, DEVICE_KEY, GAME_IDS } = require("../../shared/sowie-cloud.js");

const LICZNIK = {
  reklamy: "reklama",
  ciasteczka: "ciasteczko",
  odkurzacze: "odkurzacz",
  drony: "dron",
  toster: "boss",
};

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

// Farma od pierwszego dnia, z Neonowem otwartym jak w czasie eventu.
function farma(t) {
  setEventPlace("neonowo");
  t.after(() => setEventPlace(null));
  return defaultState("test-neonowo");
}

test("Neonowo jest otwarte tylko w czasie eventu, także zanim Wujek Roman otworzy kopalnię", (t) => {
  const state = defaultState("test-neonowo");
  assert.equal(mineOpen(state), false);
  assert.deepEqual(openPlaces(state), []);
  assert.equal(canStartRun(state, "wojowniczka").ok, false);
  setEventPlace("neonowo");
  t.after(() => setEventPlace(null));
  assert.deepEqual(openPlaces(state), ["neonowo"]);
  assert.ok(startRun(state, "wojowniczka").ok);
  assert.equal(mineOf(state).run.place, "neonowo");
  // Zjazd windą nie otwiera kopalni.
  assert.equal(mineOpen(state), false);
  assert.ok(!mineOf(state).unlocked);
  // Koniec eventu w trakcie wyprawy: wyprawa trwa, a nowej do Neonowa już nie ma.
  setEventPlace(null);
  descend(state);
  assert.equal(mineOf(state).run.level, 2);
  assert.equal(mineOf(state).run.place, "neonowo");
  assert.deepEqual(openPlaces(state), []);
});

test("nieznane miejsce z danych eventu niczego nie otwiera, a wybór Neonowa po evencie wraca do kopalni", (t) => {
  const state = defaultState("test-neonowo");
  t.after(() => setEventPlace(null));
  setEventPlace("las");
  assert.deepEqual(openPlaces(state), []);
  setEventPlace("neonowo");
  choosePlace(state, "neonowo");
  assert.equal(mineOf(state).place, "neonowo");
  setEventPlace(null);
  const wczytany = loadState(JSON.parse(JSON.stringify(state)));
  assert.ok(wczytany.adventure.mine);
  assert.equal(canStartRun(wczytany, "wojowniczka").ok, false);
});

test("każdy poziom Neonowa ma stały skład mieszkańców, a prezes czeka co pięć poziomów po fontannie", (t) => {
  const state = farma(t);
  assert.ok(startRun(state, "wojowniczka").ok);
  const mine = mineOf(state);
  for (let numer = 1; numer <= 20; numer += 1) {
    const { level, event } = mine.run;
    assert.equal(level, numer);
    if (numer % 5 === 0) assert.equal(event?.kind, "boss", `poziom ${numer}`);
    if (numer % 5 === 4) assert.equal(event?.kind, "zrodelko", `poziom ${numer}`);
    const scena = generateLevel(mine.run.seed, level, event, { place: "neonowo" });
    const strefa = NEON_ZONES[Math.floor(numer / 10) % NEON_ZONES.length];
    assert.equal(scena.zone.id, strefa.id);
    for (const rock of scena.rocks) assert.ok(strefa.rocks[rock.kind], `${rock.kind} w strefie ${strefa.id}`);
    const rodzaje = scena.foes.map((foe) => foe.kind).filter((kind) => kind !== "boss");
    for (const kind of rodzaje) assert.equal(FOES[kind].place, "neonowo");
    if (event?.kind !== "boss")
      for (const kind of new Set(NEON_CREW)) assert.ok(rodzaje.includes(kind), `${kind} na poziomie ${numer}`);
    descend(state);
  }
});

test("przegonieni mieszkańcy i prezes liczą się do zadań; ćmy z kopalni nie", (t) => {
  const state = farma(t);
  assert.ok(startRun(state, "wojowniczka").ok);
  const mine = mineOf(state);
  const scena = generateLevel(mine.run.seed, 1, mine.run.event, { place: "neonowo" });
  const oczekiwane = {};
  scena.foes.forEach(({ kind }, index) => {
    shooFoe(state, index);
    oczekiwane[kind] = (oczekiwane[kind] || 0) + 1;
  });
  assert.deepEqual(mine.shooed, oczekiwane);
  mine.run.event = { kind: "boss", done: false };
  assert.ok(defeatBoss(state).ok);
  assert.equal(mine.shooed.boss, 1);
  // Zapis i odczyt farmy nie gubi liczników, a zła wartość to zero.
  const zapis = JSON.parse(JSON.stringify(state));
  assert.deepEqual(loadState(zapis).adventure.mine.shooed, mine.shooed);
  zapis.adventure.mine.shooed = { reklama: "dużo", dron: 4 };
  assert.deepEqual(loadState(zapis).adventure.mine.shooed, { dron: 4 });
  // Kopalnia Wujka Romana nie rusza liczników eventu.
  setEventPlace(null);
  const kopalnia = defaultState("test-neonowo-2");
  Object.assign(mineOf(kopalnia), { unlocked: true });
  kopalnia.day = 40;
  assert.ok(startRun(kopalnia, "wojowniczka").ok);
  const cmy = generateLevel(mineOf(kopalnia).run.seed, 1, null, {}).foes.length;
  assert.ok(cmy > 0);
  for (let index = 0; index < cmy; index += 1) shooFoe(kopalnia, index);
  assert.deepEqual(mineOf(kopalnia).shooed, {});
});

test("dane eventu: pięć zadań na Farmie, każde z własnym licznikiem, i miejsce wypraw ze wszystkimi tekstami", () => {
  assert.deepEqual(
    CYBERPUNK.wskazowki.map(({ id, gra, typ, licznik }) => [id, gra, typ, licznik]),
    Object.keys(LICZNIK).map((id) => [id, "farma", "zbior", id]),
  );
  for (const kind of Object.values(LICZNIK)) if (kind !== "boss") assert.ok(NEON_CREW.includes(kind) && FOES[kind].bye);
  const { miejsce } = CYBERPUNK.przedmiot;
  assert.equal(PLACES[miejsce].event, CYBERPUNK.id);
  assert.equal(PLACE_BOSS[miejsce].variants.length, 4);
  for (const pole of ["go", "ladder", "phase2", "phase3", "away", "hint"]) assert.ok(PLACE_TEXTS[miejsce][pole], pole);
  for (const strefa of NEON_ZONES) for (const kind of Object.keys(strefa.rocks)) assert.ok(ROCKS[kind].name);
  // Winda stoi tam, gdzie kociołek Alchemika: wolny kafelek z dojściem.
  const miasto = townWithKettle(CYBERPUNK.przedmiot.nazwa);
  const winda = miasto.objects.find((item) => item.kind === "kettle");
  assert.deepEqual([winda.x, winda.y, winda.name], [TOWN_THING.x, TOWN_THING.y, "Winda do Neonowa"]);
});

test("Farma: liczniki od przyjęcia zlecenia robią zadania; to, co było wcześniej, się nie liczy", async () => {
  const backend = new MemoryBackend();
  await (await phone(backend, true)).eventy.wlacz("cyberpunk");
  const cloud = await phone(backend);
  const napisy = [];
  const tropy = createTropy({
    gameId: "farma",
    cloud,
    toasts: { show: (tekst) => napisy.push(tekst) },
    play: () => {},
  });
  assert.equal(tropy.przedmiot(), null);
  cloud.updateProfile((profil) => przyjmij(profil, "cyberpunk", 1, 5));
  assert.equal(tropy.przedmiot().miejsce, "neonowo");
  tropy.licznik({ reklamy: 30, ciasteczka: 2, odkurzacze: 0, drony: 0, toster: 0, noce: 9 });
  tropy.licznik({ reklamy: 41, ciasteczka: 2, odkurzacze: 0, drony: 0, toster: 1, noce: 9 });
  const zrobione = () => stanSprawy(CYBERPUNK, cloud.profile(), 1).znalezione.map((entry) => entry.id);
  assert.deepEqual(zrobione(), ["toster"]);
  tropy.licznik({ reklamy: 42, ciasteczka: 10, odkurzacze: 6, drony: 5, toster: 1, noce: 9 });
  assert.deepEqual(zrobione().sort(), Object.keys(LICZNIK).sort());
  assert.ok(napisy.some((tekst) => tekst.startsWith("Zadanie gotowe!")));
});

test("strój zostaje po powtórce, a druga wygrana daje piórka; panel mówi o zadaniach i Prezesie Tosterze", () => {
  const profil = {};
  const chmura = {
    mode: () => "emulator",
    profile: () => profil,
    eventy: { stan: () => ({ aktywny: "cyberpunk", edycje: { cyberpunk: 2 }, od: {} }) },
  };
  przyjmij(profil, "cyberpunk", 1, 10);
  rozwiaz(profil, CYBERPUNK, 1, 20);
  assert.deepEqual(Object.keys(profil.eventy.nagrody), ["skorka:cyberpunk"]);
  przyjmij(profil, "cyberpunk", 2, 30);
  assert.equal(stanSprawy(CYBERPUNK, profil, 2).ile, 0);
  assert.equal(czyPowtorka(profil, CYBERPUNK, 40), true);
  assert.equal(profil.eventy.nagrody["skorka:cyberpunk"], 20);
  const wiersz = () =>
    eventyHtml(chmura)
      .split("<li ")
      .find((part) => part.includes('data-event-wiersz="cyberpunk"'));
  assert.match(wiersz(), /0 z 5 zadań/);
  rozwiaz(profil, CYBERPUNK, 2, 50);
  assert.match(wiersz(), /Gracz odwołał Prezesa Tostera/);
});

test("teksty eventu nie wspominają cudzych marek ani emoji", () => {
  const tekst = JSON.stringify([CYBERPUNK, scenyEventu("cyberpunk").fabula, PLACES.neonowo, PLACE_TEXTS.neonowo]);
  assert.doesNotMatch(tekst, /night city|arasaka|matrix|blade|netrunner|johnny|cd projekt/i);
  assert.doesNotMatch(tekst, /\p{Extended_Pictographic}/u);
  assert.equal(eventById("cyberpunk"), CYBERPUNK);
});

test("hasło tostera: podana długość, znaki 0–3 i nigdy ten sam przycisk dwa razy pod rząd", () => {
  const { kroki } = scenyEventu("cyberpunk").fabula.haslo;
  assert.deepEqual(
    kroki.map((krok) => krok.ile),
    [3, 4, 5],
  );
  for (let proba = 0; proba < 300; proba += 1)
    for (const { ile } of kroki) {
      const haslo = losujHaslo(ile);
      assert.equal(haslo.length, ile);
      haslo.forEach((znak, index) => {
        assert.ok([0, 1, 2, 3].includes(znak));
        assert.notEqual(znak, haslo[index - 1]);
      });
    }
  assert.deepEqual(
    losujHaslo(4, () => 0.999999),
    [3, 2, 3, 2],
  );
  assert.deepEqual(
    losujHaslo(3, () => 1),
    [3, 2, 3],
  );
});

test("wyświetlacz tostera: litery przybywają z każdym dobrym znakiem, na końcu jest całe słowo", () => {
  assert.equal(wyswietl("grzanka", 0, 3), "_______");
  assert.equal(wyswietl("grzanka", 1, 3), "gr_____");
  assert.equal(wyswietl("grzanka", 3, 3), "grzanka");
  assert.equal(wyswietl("grzanka1!", 5, 5), "grzanka1!");
});
