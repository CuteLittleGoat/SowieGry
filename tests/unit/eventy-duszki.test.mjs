// Testy jednostkowe eventu „Pogotowie Duszkowe”: osiem duszków w dwóch krokach (wytropić w grze, złapać na strychu),
// postęp liczony tylko ze złapanych, własne nazwy i rysunki, łapanie światłem (lowy.js), Buurmistrz i lampka do Dziupli.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { BUULECZKI, DUCHY, KALOSZ, obrazekDuszka } from "../../SowieEventy/duszki/duchy.js";
import { zdanieDla } from "../../SowieEventy/duszki/final.js";
import { NA_STRYCHU, STRYCH, createLowy } from "../../SowieEventy/duszki/lowy.js";
import { eventById } from "../../SowieEventy/rejestr.js";
import { scenyEventu } from "../../SowieEventy/sceny.js";
import { createTropy } from "../../SowieEventy/silnik/gra.js";
import { eventyHtml } from "../../SowieEventy/silnik/panel.js";
import {
  czasNagrody,
  czyPowtorka,
  dopiszWskazowke,
  liczone,
  przyjmij,
  rozwiaz,
  stanSprawy,
  zastosujPodglad,
} from "../../SowieEventy/silnik/stan.js";
import { ceilingSvg } from "../../shared/dziupla/art.js";
import { decorOptions } from "../../shared/dziupla/dekorator.js";
import { decorById } from "../../shared/dziupla/items.js";
import { placeDecor, resolvePlaced, unlockContext } from "../../shared/dziupla/state.js";
import { itemById } from "../../shared/meta/wypluffki.js";

const require = createRequire(import.meta.url);
const { MemoryBackend, createCloud, DEVICE_KEY, GAME_IDS } = require("../../shared/sowie-cloud.js");

const DUSZKI = eventById("duszki");
const IDS = ["budzik", "busola", "burza", "burak", "bukiet", "buleczki", "buty", "buziak"];
const lowy = (id) => `lowy-${id}`;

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
  return { ...cloud, mode: () => "memory" };
}

// Gracz ze zgłoszeniem i gra `gameId`; `napisy` — pokazane napisy.
async function gra(gameId) {
  const backend = new MemoryBackend();
  await (await phone(backend, true)).eventy.wlacz("duszki");
  const cloud = await phone(backend);
  cloud.updateProfile((profil) => przyjmij(profil, "duszki", 1, 5));
  const napisy = [];
  const tropy = createTropy({ gameId, cloud, toasts: { show: (tekst) => napisy.push(tekst) }, play: () => {} });
  return { cloud, napisy, tropy, sprawa: () => stanSprawy(DUSZKI, cloud.profile(), 1) };
}

test("osiem duszków: tropi się je w ośmiu grach, a łapie na strychu — dopiero po wytropieniu", () => {
  const kroki = DUSZKI.wskazowki.filter((entry) => entry.krok);
  const zlapane = liczone(DUSZKI.wskazowki);
  assert.deepEqual(
    kroki.map((entry) => entry.id),
    IDS,
  );
  assert.deepEqual(kroki.map((entry) => entry.gra).sort(), GAME_IDS.filter((id) => id !== "fiolki").sort());
  assert.deepEqual(
    zlapane.map((entry) => entry.id),
    IDS.map(lowy),
  );
  for (const entry of kroki) {
    assert.ok(entry.podpowiedz.length > 10 && entry.tresc.includes("strychu"), entry.id);
    assert.equal(Boolean(entry.przypomnienie), entry.typ === "bieg", `${entry.id}: linijka na starcie`);
    if (entry.typ === "bieg") assert.ok(entry.ulga.min < entry.od && entry.ulga.odWyniku < entry.ulga.min, entry.id);
    else assert.ok(entry.cel > 0, entry.id);
  }
  for (const entry of zlapane) {
    assert.deepEqual([entry.typ, entry.gra, entry.po], ["lowy", "", [entry.duszek]]);
    assert.match(entry.tytul, /^Buu/, "każdy duszek zaczyna się od „Buu”");
    assert.ok(entry.tresc);
  }
  assert.deepEqual(DUSZKI.nagrody, ["skorka:duszkolap", "ozdoba:sufit:duszki"]);
  assert.equal(itemById("skorka:duszkolap").event, "duszki");
});

test("fabuła, strych i rysunki pasują do danych, a każdy duszek wygląda inaczej", () => {
  const { fabula, grafiki } = scenyEventu("duszki");
  assert.deepEqual(Object.keys(DUCHY).sort(), [...IDS].sort());
  assert.deepEqual(Object.keys(fabula.strych.duszki).sort(), [...IDS].sort());
  assert.deepEqual([...NA_STRYCHU].sort(), [...IDS, "burmistrz"].sort());
  for (const [id, { start, znak }] of Object.entries(fabula.strych.duszki)) assert.ok(start && znak !== undefined, id);
  const postep = (ids) => ({ sprawa: { znalezione: ids.map((id) => ({ id })) } });
  const rysunki = [
    ...IDS.map(obrazekDuszka),
    ...IDS.map(grafiki.sloik),
    ...Object.values(BUULECZKI),
    KALOSZ,
    DUSZKI.znajdzka.svg,
    grafiki.strych(),
    grafiki.skrzynki(),
    grafiki.nadLista(postep([])),
    grafiki.nadLista(postep(["burak"])),
    grafiki.nadLista(postep(["burak", "lowy-burak"])),
    ceilingSvg("sufit:duszki"),
    ceilingSvg("sufit:zarowka"),
  ];
  for (const svg of rysunki) assert.doesNotMatch(svg, /undefined|NaN/);
  assert.equal(new Set(rysunki).size, rysunki.length, "każdy rysunek jest inny");
  // Rysunki do gier ładują się z tekstu jako obrazek, więc muszą mieć przestrzeń nazw.
  for (const svg of [...IDS.map(obrazekDuszka), DUSZKI.znajdzka.svg])
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  const sceny = [...fabula.zlecenie, ...fabula.buurmistrz.rozmowa, ...fabula.final].map((entry) => entry.scena);
  assert.equal(new Set([...sceny, "cien"].map((nazwa) => grafiki.scena(nazwa))).size, new Set(sceny).size + 1);
});

test("event ma własny świat: żadnych nazw z cudzych filmów i nic strasznego", () => {
  const cudze =
    /ghostbust|pogromc|slimer|stay.?puft|marshmallow|zuul|gozer|vinkman|venkman|spengler|stantz|zeddemore|\becto|proton|kasper|casper|pac.?man/i;
  const straszne = /trup|zmar[łl]|cmentarz|śmier|grób|krew|upiór|szkielet/i;
  for (const file of fs.readdirSync("SowieEventy/duszki")) {
    const tekst = fs.readFileSync(`SowieEventy/duszki/${file}`, "utf8");
    assert.doesNotMatch(tekst, cudze, file);
    assert.doesNotMatch(tekst, straszne, file);
  }
});

test("wytropiony duszek nie liczy się do postępu, dopóki nie siedzi w słoiku", async () => {
  const { cloud, napisy, tropy, sprawa } = await gra("runner");
  assert.equal(tropy.rysunek(), obrazekDuszka("budzik"));
  assert.equal(tropy.przypomnienie(), "Pogotowie Duszkowe: coś dzwoni w Mieście");
  assert.deepEqual(tropy.nowyBieg(), { od: 1200, co: 300 });
  tropy.zlapana();
  assert.equal(tropy.koniecBiegu(1300), "Duszek! Buudzik. Zadzwonił i zwiał. Złap go na strychu Dziupli!");
  assert.deepEqual(napisy, ["Duszek!"]);
  assert.equal(tropy.nowyBieg(), null, "drugi raz już go tu nie ma");
  let { ile, wszystkie, komplet, dostepne } = sprawa();
  assert.deepEqual([ile, wszystkie, komplet], [0, 8, false]);
  assert.ok(dostepne.some((entry) => entry.id === lowy("budzik")));
  assert.ok(!dostepne.some((entry) => entry.id === lowy("busola")), "niewytropionego nie da się łapać");
  cloud.updateProfile((profil) => dopiszWskazowke(profil, "duszki", 1, lowy("budzik"), 9));
  ({ ile, komplet } = sprawa());
  assert.deepEqual([ile, komplet], [1, false]);
  cloud.updateProfile((profil) => {
    for (const { id } of DUSZKI.wskazowki) dopiszWskazowke(profil, "duszki", 1, id, 10);
  });
  ({ ile, komplet } = sprawa());
  assert.deepEqual([ile, komplet], [8, true]);
});

test("kalosze na ulicy Sowiogrodu i licznik opieki nad Pupilem działają jak przy listach", async () => {
  const farma = await gra("farma");
  farma.tropy.licznik({ noce: 3 });
  assert.equal(farma.tropy.czeka(), false);
  farma.tropy.licznik({ noce: 5 });
  assert.equal(farma.tropy.czeka(), true);
  assert.deepEqual(farma.tropy.napisy(), { nazwa: "Kalosze, które chodzą same", opis: "Ktoś tu buczy!" });
  assert.match(farma.tropy.podnies().tekst, /^Duszek! Buuty\. Kalosze zrobiły w tył zwrot\./);
  const pupil = await gra("pupil");
  pupil.tropy.licznik({ opieka: 10 });
  pupil.tropy.licznik({ opieka: 14 });
  assert.ok(pupil.sprawa().znalezione.some((entry) => entry.id === "buziak"));
  assert.match(pupil.napisy.at(-1), /Buuziak\. Wycałował całego pupila/);
});

test("podgląd liczy złapane duszki i dopisuje ich kroki", async () => {
  const profil = {};
  const cloud = {
    mode: () => "memory",
    profile: () => profil,
    updateProfile: (zmiana) => zmiana(profil),
    eventy: { aktywny: () => ({ id: "duszki", edycja: 1 }), podglad: () => ({ wskazowki: 2 }) },
  };
  zastosujPodglad(cloud, 7);
  assert.deepEqual(Object.keys(profil.eventy.postep.duszki.e1.wskazowki).sort(), [
    "budzik",
    "busola",
    "lowy-budzik",
    "lowy-busola",
  ]);
  assert.equal(stanSprawy(DUSZKI, profil, 1).ile, 2);
});

test("strój i lampka zostają po powtórce, a panel admina mówi o słoikach", () => {
  const profil = {};
  const chmura = {
    mode: () => "emulator",
    profile: () => profil,
    eventy: { stan: () => ({ aktywny: "duszki", edycje: { duszki: 1 }, od: {} }) },
  };
  const wiersz = () =>
    eventyHtml(chmura)
      .split("<li ")
      .find((part) => part.includes('data-event-wiersz="duszki"'));
  assert.match(wiersz(), /Gracz jeszcze nie odebrał zgłoszenia\./);
  przyjmij(profil, "duszki", 1, 5);
  assert.match(wiersz(), /Gracz ma 0 z 8 duszków w słoiku\./);
  rozwiaz(profil, DUSZKI, 1, 20);
  assert.equal(czyPowtorka(profil, DUSZKI, 20), false);
  przyjmij(profil, "duszki", 2, 30);
  assert.equal(stanSprawy(DUSZKI, profil, 2).ile, 0);
  assert.equal(czyPowtorka(profil, DUSZKI, 40), true);
  for (const nagroda of DUSZKI.nagrody) assert.equal(czasNagrody(profil, nagroda), 20);
});

test("Lampka z duszkami: w Dekoratorze widać ją dopiero po evencie, a potem można ją wieszać i zdejmować", () => {
  const lampka = decorById("sufit:duszki");
  assert.equal(lampka.slot, "sufit");
  const profil = {};
  const kontekst = () => unlockContext({ profile: profil });
  const lista = () => decorOptions("sufit", kontekst(), resolvePlaced(profil.dziupla, kontekst()));
  assert.ok(!lista().some((option) => option.id === "sufit:duszki"), "przed eventem to niespodzianka");
  // Zapisana, a jeszcze niezdobyta — w pokoju zostaje żarówka.
  placeDecor(profil, "sufit", "sufit:duszki");
  assert.equal(resolvePlaced(profil.dziupla, kontekst()).sufit, "sufit:zarowka");
  przyjmij(profil, "duszki", 1, 5);
  rozwiaz(profil, DUSZKI, 1, 20);
  assert.equal(resolvePlaced(profil.dziupla, kontekst()).sufit, "sufit:duszki");
  assert.equal(lista().find((option) => option.id === "sufit:duszki").state, "wybrane");
  placeDecor(profil, "sufit", "sufit:zarowka");
  assert.equal(lista().find((option) => option.id === "sufit:duszki").state, "masz");
});

// Powtarzalne „losowanie” 0–1.
function ziarno(start) {
  let stan = start;
  return () => {
    stan = (stan * 16807) % 2147483647;
    return (stan - 1) / 2147483646;
  };
}

// Ręka gracza: widzi duszka z opóźnieniem 0,3 s i prowadzi światło 260 jednostek na sekundę. → { czas, zdarzenia }.
function zlap(id, { losuj = ziarno(7), pomoc = false, limit = 60 } = {}) {
  const gra = createLowy(id, { losuj });
  if (pomoc) gra.pomoz();
  const slad = [];
  const reka = { x: 160, y: 200 };
  const zdarzenia = [];
  const dt = 1 / 30;
  let czas = 0;
  while (!gra.stan.koniec && czas < limit) {
    const cel = gra.stan.druga || gra.stan.duchy.find((duch) => !duch.zlapany && !duch.schowany);
    slad.push(cel ? { x: cel.x, y: cel.y } : null);
    const widziany = slad[Math.max(0, slad.length - 10)];
    if (widziany) {
      const dystans = Math.hypot(widziany.x - reka.x, widziany.y - reka.y);
      const krok = Math.min(dystans, 260 * dt);
      if (dystans) {
        reka.x += ((widziany.x - reka.x) / dystans) * krok;
        reka.y += ((widziany.y - reka.y) / dystans) * krok;
      }
    }
    gra.swiec(reka.x, reka.y);
    zdarzenia.push(...gra.krok(dt));
    for (const duch of gra.stan.duchy)
      assert.ok(duch.x >= 0 && duch.x <= STRYCH.w && duch.y >= 0 && duch.y <= STRYCH.podloga, `${id}: poza strychem`);
    czas += dt;
  }
  return { czas, zdarzenia, gra };
}

test("każdego duszka da się złapać w kilkanaście sekund, a z pomocą na pewno", () => {
  for (const id of NA_STRYCHU)
    for (const start of [3, 77, 1234]) {
      const { czas, zdarzenia } = zlap(id, { losuj: ziarno(start) });
      assert.ok(czas > 3 && czas < 20, `${id}: ${czas.toFixed(1)} s`);
      assert.equal(zdarzenia.at(-1), "koniec");
      assert.equal(
        new Set(zdarzenia.filter((nazwa) => nazwa.startsWith("zlapany:"))).size,
        zdarzenia.filter((nazwa) => nazwa.startsWith("zlapany:")).length,
      );
      assert.ok(zlap(id, { losuj: ziarno(start), pomoc: true }).czas < 20, `${id}: z pomocą`);
    }
});

test("w ciemności postęp stoi w miejscu i nic nie przepada, a złapany duszek już nie ucieka", () => {
  const gra = createLowy("buziak", { losuj: ziarno(5) });
  for (let krok = 0; krok < 60; krok += 1) gra.krok(1 / 30);
  assert.equal(gra.postep(), 0, "bez światła nic się nie dzieje");
  // Buuziak sam leci do światła.
  gra.swiec(250, 80);
  for (let krok = 0; krok < 90; krok += 1) gra.krok(1 / 30);
  assert.equal(gra.stan.duchy[0].znak, "caluje");
  const przed = gra.postep();
  assert.ok(przed > 0 && przed < 1);
  gra.zgas();
  for (let krok = 0; krok < 300; krok += 1) gra.krok(1 / 30);
  assert.equal(gra.postep(), przed);
  assert.equal(gra.stan.koniec, false);
});

test("sztuczki duszków: przeskok, zła strzałka, grzmot, skrzynki, kichnięcie i zwalniające Buułeczki", () => {
  const rusz = (id, sekundy, przygotuj = () => {}) => {
    const gra = createLowy(id, { losuj: ziarno(11) });
    przygotuj(gra);
    const zdarzenia = [];
    const slad = [];
    for (let krok = 0; krok < sekundy * 30; krok += 1) {
      zdarzenia.push(...gra.krok(1 / 30));
      slad.push({ x: gra.stan.duchy[0].x, y: gra.stan.duchy[0].y, schowany: gra.stan.duchy[0].schowany });
    }
    return { gra, zdarzenia, slad };
  };
  assert.ok(rusz("budzik", 6).zdarzenia.filter((nazwa) => nazwa === "dzwoni").length >= 2);
  assert.ok(new Set(rusz("budzik", 9).slad.map(({ x }) => Math.round(x))).size > 3);
  // Strzałka Buusoli pokazuje dokładnie odwrotnie, niż leci.
  const { gra: busola } = rusz("busola", 0.1);
  const [duch] = busola.stan.duchy;
  const lot = Math.atan2(duch.cel.y - duch.y, duch.cel.x - duch.x);
  assert.ok(Math.cos(lot - duch.strzalka) < -0.99);
  const burza = rusz("burza", 3.2);
  assert.ok(burza.zdarzenia.includes("grzmi"));
  const burak = rusz("burak", 9);
  assert.ok(burak.slad.some((punkt) => punkt.schowany) && new Set(burak.slad.map(({ x }) => x)).size > 1);
  assert.ok(rusz("bukiet", 6).zdarzenia.filter((nazwa) => nazwa === "kicha").length >= 1);
  assert.ok(rusz("buty", 4).zdarzenia.includes("tupie"));
  // Schowanego Buuraka światło nie widzi.
  const schowany = createLowy("burak", { losuj: ziarno(2) });
  schowany.stan.duchy[0].schowany = true;
  schowany.swiec(schowany.stan.duchy[0].x, schowany.stan.duchy[0].y);
  assert.equal(schowany.wSwietle(schowany.stan.duchy[0]), false);
  // Im mniej Buułeczek krąży, tym wolniej się kręcą.
  const obrot = (zlapane) => {
    const { gra } = rusz("buleczki", 1, ({ stan }) => {
      for (let numer = 0; numer < zlapane; numer += 1) stan.duchy[numer].zlapany = true;
    });
    return gra.stan.duchy[2].t;
  };
  assert.ok(obrot(0) > obrot(1) && obrot(1) > obrot(2));
});

test("Buurmistrz: jedna rura nie wystarcza, liczy się tylko miejsce, w którym światła się krzyżują", () => {
  const gra = createLowy("burmistrz", { losuj: ziarno(3) });
  const [buurmistrz] = gra.stan.duchy;
  gra.krok(1 / 30);
  // Światło na samym Buurmistrzu, daleko od światła Sowy Duszkołap.
  gra.stan.druga.x = buurmistrz.x + 100;
  gra.swiec(buurmistrz.x, buurmistrz.y);
  assert.equal(gra.wSwietle(buurmistrz), false);
  gra.swiec(gra.stan.druga.x, gra.stan.druga.y);
  assert.equal(gra.wSwietle(buurmistrz), true);
  const { zdania } = scenyEventu("duszki").fabula.buurmistrz;
  assert.equal(zdanieDla(zdania, 0), "Jestem urzędem. Urzędów się nie wciąga!");
  assert.equal(zdanieDla(zdania, 1), zdania.at(-1)[1]);
  assert.equal(new Set([0, 0.2, 0.5, 0.7, 0.9].map((postep) => zdanieDla(zdania, postep))).size, zdania.length);
});
