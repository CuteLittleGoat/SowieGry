// Testy jednostkowe eventu „Eliksir Dobrego Hu-hu” (Analiza 16): dane, postęp zbierania na Farmie, okno kociołka, nagrody
// w profilu na zawsze, powtórka, stałe plansze finału, strój Sowy Alchemik i liczniki w stanie Farmy.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { eventById } from "../../SowieEventy/rejestr.js";
import { scenyEventu } from "../../SowieEventy/sceny.js";
import { PALETA, PLANSZE } from "../../SowieEventy/alchemik/final.js";
import { createTropy } from "../../SowieEventy/silnik/gra.js";
import { eventyHtml } from "../../SowieEventy/silnik/panel.js";
import { zbiorHtml } from "../../SowieEventy/silnik/zbiory.js";
import {
  brakujaceNagrody,
  czasNagrody,
  czyPowtorka,
  moznaWlaczyc,
  postepEdycji,
  przyjmij,
  rozwiaz,
  stanSprawy,
} from "../../SowieEventy/silnik/stan.js";
import { isComplete, isSolved, isValidStart, pour, replay } from "../../SowieFiolki/board.js";
import { colorById } from "../../SowieFiolki/config.js";
import { createHints, solve } from "../../SowieFiolki/solver.js";

const require = createRequire(import.meta.url);
const { MemoryBackend, createCloud, DEVICE_KEY, GAME_IDS, PATHS } = require("../../shared/sowie-cloud.js");

const ALCHEMIK = eventById("alchemik");
const IDS = ["zielona", "rozowa", "bursztynowa", "granatowa", "zlota"];
const ZERO = { noce: 0, plony: 0, kwiaty: 0, las: 0, sprzedaz: 0 };

async function phone(backend = new MemoryBackend(), { admin = false, mode = "memory" } = {}) {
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
  return { ...cloud, mode: () => mode };
}

function game() {
  const shown = [];
  const sounds = [];
  return { shown, sounds, toasts: { show: (text) => shown.push(text) }, play: (name) => sounds.push(name) };
}

// Farma gracza, który przyjął zlecenie.
async function farma({ przyjete = true } = {}) {
  const backend = new MemoryBackend();
  const admin = await phone(backend, { admin: true });
  await admin.eventy.wlacz("alchemik");
  const cloud = await phone(backend);
  if (przyjete) cloud.updateProfile((profil) => przyjmij(profil, "alchemik", 1, 5));
  const ui = game();
  return { backend, admin, cloud, ui, tropy: createTropy({ gameId: "farma", cloud, ...ui }) };
}

test("dane eventu Alchemik: pięć zadań tylko na Farmie, każde z własnym licznikiem i kolorem z Sowich Fiolek", () => {
  assert.deepEqual(
    ALCHEMIK.wskazowki.map((entry) => entry.id),
    IDS,
  );
  assert.deepEqual(Object.fromEntries(ALCHEMIK.wskazowki.map((entry) => [entry.licznik, entry.cel])), {
    plony: 12,
    kwiaty: 5,
    las: 8,
    noce: 3,
    sprzedaz: 15,
  });
  for (const entry of ALCHEMIK.wskazowki) {
    assert.deepEqual([entry.gra, entry.typ], ["farma", "zbior"]);
    assert.ok(colorById(entry.kolor), entry.id);
    for (const field of ["tytul", "tresc", "podpowiedz"]) assert.ok(entry[field].length > 5, `${entry.id}: ${field}`);
  }
  assert.equal(new Set(ALCHEMIK.wskazowki.map((entry) => entry.kolor)).size, 5);
  assert.deepEqual(ALCHEMIK.nagrody, ["gra:fiolki", "skorka:alchemik"]);
  for (const svg of [ALCHEMIK.znajdzka.svg, ALCHEMIK.przedmiot.svg]) assert.doesNotMatch(svg, /<(text|image|style)/);
});

test("rysunki: fiolka napełnia się z postępem, każda scena jest inna, bez błędów w liczbach", () => {
  const { grafiki, fabula, style } = scenyEventu("alchemik");
  assert.match(style, /SowieEventy\/alchemik\/alchemik\.css$/);
  for (const id of IDS) {
    const etapy = [0, 0.25, 0.5, 1].map((udzial) => grafiki.DOWODY[id](udzial));
    assert.equal(new Set(etapy).size, 4, id);
    for (const svg of etapy) assert.doesNotMatch(svg, /undefined|NaN/);
  }
  const sceny = [...new Set([...fabula.zlecenie, ...fabula.final].map((entry) => entry.scena))];
  assert.equal(sceny.length, 6);
  assert.equal(new Set(sceny.map((nazwa) => grafiki.scena(nazwa))).size, 6);
  const gotowa = { zrobione: 5, cel: 5, gotowe: true };
  const html = zbiorHtml(ALCHEMIK.wskazowki[1], gotowa, grafiki);
  assert.match(html, /is-znaleziony" data-wskazowka="rozowa"/);
  assert.match(html, /Nie patrz tak na nią/);
  assert.match(zbiorHtml(ALCHEMIK.wskazowki[1], { zrobione: 2, cel: 5, gotowe: false }, grafiki), /2 z 5<\/strong>/);
});

test("Farma bez przyjętego zlecenia: żadnych liczników, kociołka ani napisów", async () => {
  const { cloud, tropy, ui } = await farma({ przyjete: false });
  assert.equal(tropy.licznik({ ...ZERO, plony: 40 }), false);
  assert.equal(tropy.przedmiot(), null);
  assert.equal(tropy.zbiory(), null);
  assert.equal(cloud.profile().eventy, undefined);
  assert.deepEqual(ui.shown, []);
});

test("zbieranie na Farmie: liczy się od przyjęcia zlecenia, połowa i całość mówią raz, komplet woła do Dziupli", async () => {
  const { cloud, tropy, ui, backend } = await farma();
  // Farma z dawnym dorobkiem: nic nie jest z góry zrobione.
  const start = { noce: 40, plony: 300, kwiaty: 60, las: 90, sprzedaz: 500 };
  assert.equal(tropy.licznik(start), false);
  assert.equal(tropy.przedmiot(), ALCHEMIK.przedmiot);
  assert.deepEqual(
    tropy.zbiory().zadania.map((entry) => entry.zrobione),
    [0, 0, 0, 0, 0],
  );
  assert.deepEqual(ui.shown, []);

  tropy.licznik({ ...start, plony: 305 });
  assert.deepEqual(ui.shown, []);
  tropy.licznik({ ...start, plony: 307 });
  tropy.licznik({ ...start, plony: 308 });
  assert.deepEqual(ui.shown, ["Połowa fiolki! Chrupiąca zieleń: 7 z 12."]);
  assert.equal(tropy.zbiory().zadania[0].zrobione, 8);
  // Duży zbiór naraz przeskakuje połowę: tylko napis o gotowej esencji.
  tropy.licznik({ ...start, plony: 330, kwiaty: 70 });
  assert.deepEqual(ui.shown.slice(1), [
    "Esencja gotowa! Chrupiąca zieleń. Pachnie grządką i trochę kapustą.",
    "Esencja gotowa! Kwiatowy rumieniec. Fiolka się zarumieniła. Nie patrz tak na nią.",
  ]);
  tropy.licznik({ noce: 43, plony: 330, kwiaty: 70, las: 98, sprzedaz: 515 });
  assert.match(ui.shown.at(-1), /To już wszystkie! Sowa Alchemik czeka w Dziupli\.$/);
  assert.equal(ui.shown.length, 6);
  const stan = stanSprawy(ALCHEMIK, cloud.profile(), 1);
  assert.deepEqual([stan.ile, stan.wszystkie, stan.komplet], [5, 5, true]);
  // Nic nie czeka na podniesienie, kociołek stoi do finału, a napisy się nie powtarzają.
  assert.equal(tropy.czeka(), false);
  assert.equal(tropy.podnies(), null);
  assert.ok(tropy.zbiory().zadania.every((entry) => entry.gotowe));
  tropy.licznik({ noce: 99, plony: 999, kwiaty: 99, las: 99, sprzedaz: 999 });
  assert.equal(ui.shown.length, 6);
  await cloud.flush();
  const saved = await backend.getDoc(PATHS.profile);
  assert.deepEqual(Object.keys(saved.eventy.postep.alchemik.e1.wskazowki).sort(), [...IDS].sort());
  cloud.updateProfile((profil) => rozwiaz(profil, ALCHEMIK, 1, 900));
  assert.equal(tropy.przedmiot(), null);
});

test("„Zacznij od nowa” na Farmie w trakcie eventu nie cofa zebranych kropelek", async () => {
  const { tropy } = await farma();
  tropy.licznik({ ...ZERO, plony: 100 });
  tropy.licznik({ ...ZERO, plony: 105 });
  tropy.licznik(ZERO);
  assert.equal(tropy.zbiory().zadania[0].zrobione, 5);
  tropy.licznik({ ...ZERO, plony: 2 });
  assert.equal(tropy.zbiory().zadania[0].zrobione, 7);
});

test("Noir na Farmie liczy dalej tylko noce, choć Farma podaje pięć liczników", async () => {
  const backend = new MemoryBackend();
  await (await phone(backend, { admin: true })).eventy.wlacz("noir");
  const cloud = await phone(backend);
  cloud.updateProfile((profil) => przyjmij(profil, "noir", 1, 5));
  const tropy = createTropy({ gameId: "farma", cloud, ...game() });
  tropy.licznik({ ...ZERO, noce: 10, plony: 100 });
  tropy.licznik({ ...ZERO, noce: 12, plony: 200 });
  assert.deepEqual(postepEdycji(cloud.profile(), "noir", 1).liczniki, { paragon: { baza: 10, zrobione: 2 } });
  assert.equal(tropy.przedmiot(), null);
  assert.equal(tropy.czeka(), false);
  assert.equal(tropy.licznik({ ...ZERO, noce: 13 }), true);
  assert.equal(tropy.podnies().id, "paragon");
});

test("nagrody: gra i strój zostają po wyłączeniu i powtórzeniu eventu, a druga wygrana daje piórka", async () => {
  const { admin, cloud } = await farma();
  assert.equal(Boolean(czasNagrody(cloud.profile(), "gra:fiolki")), false);
  cloud.updateProfile((profil) => rozwiaz(profil, ALCHEMIK, 1, 900));
  assert.equal(Boolean(czasNagrody(cloud.profile(), "gra:fiolki")), true);
  assert.equal(czasNagrody(cloud.profile(), "skorka:alchemik"), 900);
  assert.deepEqual(brakujaceNagrody(cloud.profile(), ALCHEMIK), []);
  await admin.eventy.powtorz("alchemik");
  const nowa = stanSprawy(ALCHEMIK, cloud.profile(), 2);
  assert.deepEqual([nowa.start, nowa.ile, nowa.final], [0, 0, 0]);
  assert.equal(Boolean(czasNagrody(cloud.profile(), "gra:fiolki")), true);
  await admin.eventy.wylacz();
  assert.equal(Boolean(czasNagrody(cloud.profile(), "gra:fiolki")), true);
  cloud.updateProfile((profil) => rozwiaz(profil, ALCHEMIK, 2, 2000));
  assert.equal(czyPowtorka(cloud.profile(), ALCHEMIK, 2000), true);
  assert.equal(czasNagrody(cloud.profile(), "gra:fiolki"), 900);
  assert.ok(ALCHEMIK.piorkaZaPowtorke > 0);
});

test("panel admina: własne słowa eventu Alchemik i włączenie zależne od pola gotowy", () => {
  const chmura = (mode, edycje = {}, profil = {}) => ({
    mode: () => mode,
    profile: () => profil,
    eventy: { stan: () => ({ aktywny: edycje.alchemik ? "alchemik" : null, edycje, od: {} }) },
  });
  const wiersz = (cloud) =>
    eventyHtml(cloud)
      .split("<li ")
      .find((part) => part.includes('data-event-wiersz="alchemik"'));
  const profil = {};
  przyjmij(profil, "alchemik", 1, 5);
  assert.match(wiersz(chmura("emulator", { alchemik: 1 }, profil)), /Gracz ma 0 z 5 składników\./);
  assert.match(wiersz(chmura("emulator", { alchemik: 1 })), /Gracz jeszcze nie przyjął zlecenia\./);
  assert.match(ALCHEMIK.panel.powtorka, /Zdobyta gra i strój zostają\./);
  assert.equal(moznaWlaczyc({ ...ALCHEMIK, gotowy: false }, { mode: () => "firestore" }), false);
  assert.equal(/w przygotowaniu/.test(wiersz(chmura("firestore"))), !ALCHEMIK.gotowy);
});

test("finał: obie plansze są poprawne, da się je ułożyć, a „Pomóż mi” prowadzi do końca", () => {
  const { grafiki } = scenyEventu("alchemik");
  assert.ok(grafiki);
  assert.equal(isValidStart(PLANSZE.proba.slice(), { kolory: 3, puste: 2, pojemnosc: 4 }), true);
  assert.equal(isValidStart(PLANSZE.eliksir.slice(), { kolory: 5, puste: 2, pojemnosc: 4 }), true);
  assert.deepEqual(
    Object.values(PALETA).map((color) => color.id),
    ALCHEMIK.wskazowki.map((entry) => entry.kolor),
  );
  for (const [nazwa, plansza] of Object.entries(PLANSZE)) {
    assert.ok(!plansza.some((tube) => isComplete(tube, 4)), nazwa);
    const { solved, path } = solve(plansza.slice(), 4);
    assert.equal(solved, true, nazwa);
    assert.ok(path.length >= 8, nazwa);
    assert.equal(isSolved(replay(plansza.slice(), path, 4), 4), true);
    const hints = createHints(4);
    let tubes = plansza.slice();
    let kroki = 0;
    while (!isSolved(tubes, 4)) {
      const { move } = hints.next(tubes);
      assert.ok(move, `${nazwa}: podpowiedź ${kroki}`);
      tubes = pour(tubes, move[0], move[1], 4);
      assert.ok((kroki += 1) < 40, nazwa);
    }
  }
});

test("Farma liczy warzywa i owoce osobno, a kwiaty osobno; stary zapis dostaje zera", async () => {
  const { harvest } = await import("../../SowiaFarma/sim/actions.js");
  const { tileAt } = await import("../../SowiaFarma/sim/areas.js");
  const { defaultState, loadState } = await import("../../SowiaFarma/state.js");
  const stary = JSON.parse(JSON.stringify(defaultState("alchemik")));
  stary.stats.harvested = 40;
  delete stary.stats.greens;
  delete stary.stats.flowers;
  const state = loadState(stary);
  assert.deepEqual([state.stats.harvested, state.stats.greens, state.stats.flowers], [40, 0, 0]);
  state.levels.plecak = 3;
  const zbierz = (area, plant) => {
    Object.assign(tileAt(state, area, 0), { t: "grzadka", plant, age: 99, harvests: 0, sown: 1, dry: 0 });
    const result = harvest(state, area, 0, { into: "skrzynia" });
    assert.equal(result.ok, true, plant);
    return result.count;
  };
  const warzywa = zbierz("pole", "rzodkiewka") + zbierz("pole", "marchew");
  const owoce = zbierz("pole", "truskawka");
  const kwiaty = zbierz("ogrod", "tulipan");
  assert.deepEqual([state.stats.greens, state.stats.flowers], [warzywa + owoce, kwiaty]);
  // Składnik z Zagrody to ani warzywo, ani kwiat.
  zbierz("pole", "kurka");
  assert.deepEqual([state.stats.greens, state.stats.flowers], [warzywa + owoce, kwiaty]);
  assert.deepEqual(
    [loadState(JSON.parse(JSON.stringify(state))).stats.greens, state.stats.greens],
    [warzywa + owoce, warzywa + owoce],
  );
});

test("Sowiogród: kociołek stoi w tym samym wolnym kafelku co wskazówka Noir i ma do niego dojście", async () => {
  const { TOWN, townWithKettle, townWithClue } = await import("../../SowiaFarma/data/town.js");
  const { spotAt, standTile } = await import("../../SowiaFarma/world/tilemap.js");
  const { defaultState } = await import("../../SowiaFarma/state.js");
  const state = defaultState("kociolek");
  const ulica = townWithKettle("Kociołek Sowy Alchemik");
  const [kociolek] = ulica.objects.filter((object) => !TOWN.objects.includes(object));
  const [lupa] = townWithClue().objects.filter((object) => !TOWN.objects.includes(object));
  assert.deepEqual([kociolek.kind, kociolek.x, kociolek.y], ["kettle", lupa.x, lupa.y]);
  assert.equal(spotAt(ulica, state, kociolek.x, kociolek.y).object.kind, "kettle");
  const stand = standTile(ulica, state, kociolek.x, kociolek.y);
  assert.equal(Math.max(Math.abs(stand.x - kociolek.x), Math.abs(stand.y - kociolek.y)), 1);
});
