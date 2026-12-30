// Testy jednostkowe eventu „Noc Żywych Warzyw”: osiem zadań jedno po drugim (obrona pola, badania, lek w Fiolkach), noce
// i pora na wartę, własne nazwy i rysunki, zasady obrony pola (boty), mikroskop, ziewnięcia, plansza leku i namiot na Farmie.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { eventById } from "../../SowieEventy/rejestr.js";
import { scenyEventu } from "../../SowieEventy/sceny.js";
import { createTropy } from "../../SowieEventy/silnik/gra.js";
import { eventyHtml } from "../../SowieEventy/silnik/panel.js";
import { czasNagrody, czyPowtorka, przyjmij, rozwiaz, stanSprawy } from "../../SowieEventy/silnik/stan.js";
import { KROPLE, ZIEWNIECIA, createZiewanie, losujKrople, miejscaWKropli } from "../../SowieEventy/zombie/badania.js";
import { ZOMBIE } from "../../SowieEventy/zombie/event.js";
import { FABULA } from "../../SowieEventy/zombie/fabula.js";
import * as grafiki from "../../SowieEventy/zombie/grafiki.js";
import { LEKARZE } from "../../SowieEventy/zombie/lekarze.js";
import { KAMERDYNER } from "../../SowieEventy/zombie/lokator.js";
import { NOCE, POBUDKA, POLE, WARZYWA, createObrona } from "../../SowieEventy/zombie/obrona.js";
import { DZWIEKI } from "../../SowieEventy/zombie/pole.js";
import { SWIAT } from "../../SowieEventy/zombie/swiat.js";
import { RODZAJE, warzywo } from "../../SowieEventy/zombie/warzywa.js";
import { DOCTORS } from "../../SowiaFarma/data/clinic.js";
import { FARM, isTree } from "../../SowiaFarma/data/maps.js";
import { defaultState } from "../../SowiaFarma/state.js";
import { NAMIOT, SPACER, onNamiot, spacerAt } from "../../SowiaFarma/world/event-namiot.js";
import { spotAt, walkable } from "../../SowiaFarma/world/tilemap.js";
import { isSolved, isValidStart, replay } from "../../SowieFiolki/board.js";
import { solve } from "../../SowieFiolki/solver.js";
import { ZLECENIA } from "../../SowieFiolki/zlecenie.js";
import { itemById } from "../../shared/meta/wypluffki.js";

const require = createRequire(import.meta.url);
const { MemoryBackend, createCloud, DEVICE_KEY, GAME_IDS } = require("../../shared/sowie-cloud.js");

const IDS = ["noc-1", "mikroskop", "noc-2", "slina", "lek", "noc-3", "ziewniecie", "leczenie"];
const zadania = (typ) => ZOMBIE.wskazowki.filter((entry) => entry.typ === typ).map(({ id }) => id);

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

// Event włączony z panelu admina; Farma i Fiolki na tym samym profilu, `napisy` — co gry pokazały.
async function wEvencie() {
  const backend = new MemoryBackend();
  await (await phone(backend, true)).eventy.wlacz("zombie");
  const cloud = await phone(backend);
  const napisy = [];
  const gra = (gameId) =>
    createTropy({ gameId, cloud, toasts: { show: (tekst) => napisy.push(tekst) }, play() {}, now: () => 1000 });
  return { cloud, farma: gra("farma"), fiolki: gra("fiolki"), napisy };
}

test("dane eventu: osiem zadań jedno po drugim, dwie nagrody na zawsze i strój w Butiku", () => {
  assert.equal(eventById("zombie"), ZOMBIE);
  assert.deepEqual(
    ZOMBIE.wskazowki.map(({ id }) => id),
    IDS,
  );
  ZOMBIE.wskazowki.forEach(({ id, po }, numer) => assert.deepEqual(po, numer ? [IDS[numer - 1]] : undefined, id));
  assert.deepEqual(zadania("warta"), Object.keys(NOCE));
  assert.deepEqual(zadania("badanie"), ["mikroskop", "slina", "ziewniecie"]);
  assert.deepEqual(zadania("eliksir"), ["lek"]);
  assert.deepEqual(ZOMBIE.nagrody, ["lokator:kamerdyner", "skorka:zombie"]);
  assert.equal(itemById("skorka:zombie").event, "zombie");
  assert.deepEqual(
    FABULA.rozdzialy.flatMap((rozdzial) => rozdzial.zadania),
    IDS,
  );
});

test("dyżur po kolei: pierwsza noc od razu, następne po przespanej nocy, a lek miesza się w Fiolkach", async () => {
  const { cloud, farma, fiolki, napisy } = await wEvencie();
  farma.licznik({ noce: 20 });
  assert.equal(farma.portal().sprawa.start, 0);
  assert.equal(farma.zrobione("noc-1"), null, "bez przyjętego dyżuru nic się nie liczy");
  assert.ok(farma.przyjmij());
  farma.licznik({ noce: 20 });
  assert.equal(farma.pora("noc-1"), true, "na pierwszą noc nie trzeba czekać");
  assert.equal(farma.zrobione("mikroskop"), null, "najpierw noc");
  assert.ok(farma.zrobione("noc-1"));
  assert.match(napisy.at(-1), /^Pole obronione!/);
  assert.ok(farma.zrobione("mikroskop"));
  farma.licznik({ noce: 20 });
  assert.equal(farma.pora("noc-2"), false);
  assert.equal(farma.zrobione("noc-2"), null, "zombiaki chodzą tylko w nocy");
  farma.licznik({ noce: 21 });
  assert.equal(farma.pora("noc-2"), true);
  assert.equal(napisy.at(-1), ZOMBIE.znajdzka.nowaWarta);
  assert.ok(farma.zrobione("noc-2"));
  assert.equal(fiolki.zadania("eliksir")[0].otwarte, false, "bez śliny nie ma leku");
  assert.ok(farma.zrobione("slina"));
  assert.equal(farma.zrobione("noc-3"), null);
  assert.equal(fiolki.zadania("eliksir")[0].otwarte, true);
  const lek = fiolki.zrobione("lek", { pelny: false });
  assert.match(lek.dalej, /do namiotu na Farmie/);
  farma.licznik({ noce: 21 });
  farma.licznik({ noce: 22 });
  assert.ok(farma.zrobione("noc-3"));
  assert.ok(farma.zrobione("ziewniecie"));
  farma.licznik({ noce: 22 });
  farma.licznik({ noce: 23 });
  assert.ok(farma.zrobione("leczenie"));
  const sprawa = stanSprawy(ZOMBIE, cloud.profile(), 1);
  assert.deepEqual([sprawa.ile, sprawa.komplet], [8, true]);
  assert.equal(farma.zrobione("leczenie"), null, "drugi raz nic nie zmienia");
});

test("nagrody zostają po powtórce, a panel admina mówi, co się stanie", () => {
  const profil = {};
  przyjmij(profil, "zombie", 1, 5);
  rozwiaz(profil, ZOMBIE, 1, 20);
  assert.equal(czyPowtorka(profil, ZOMBIE, 20), false);
  przyjmij(profil, "zombie", 2, 30);
  assert.equal(stanSprawy(ZOMBIE, profil, 2).ile, 0);
  assert.equal(czyPowtorka(profil, ZOMBIE, 40), true);
  for (const nagroda of ZOMBIE.nagrody) assert.equal(czasNagrody(profil, nagroda), 20);
  const chmura = {
    mode: () => "emulator",
    profile: () => profil,
    eventy: { stan: () => ({ aktywny: "zombie", edycje: { zombie: 2 }, od: {} }) },
  };
  const wiersz = eventyHtml(chmura)
    .split("<li ")
    .find((part) => part.includes('data-event-wiersz="zombie"'));
  assert.match(wiersz, /Noc Żywych Warzyw/);
  assert.match(wiersz, /Gracz ma 0 z 8 zadań/);
});

test("fabuła: scena do każdej rozmowy, Niekciej mówi tylko jedno zdanie, a rysunki są całe", () => {
  const { fabula } = scenyEventu("zombie");
  const rozmowy = [];
  const zbierz = (wartosc) => {
    if (!wartosc || typeof wartosc !== "object") return;
    if (wartosc.kto && wartosc.tekst) rozmowy.push(wartosc);
    for (const pole of Object.values(wartosc)) zbierz(pole);
  };
  zbierz(fabula);
  assert.ok(rozmowy.length > 30);
  const zlecenie = grafiki.scena("nie ma takiej");
  for (const { scena, kto, tekst } of rozmowy) {
    const svg = grafiki.scena(scena);
    assert.match(svg, /^<svg viewBox="0 0 320 168"/, scena);
    assert.doesNotMatch(svg, /undefined|NaN/, scena);
    if (scena !== fabula.zlecenie[0].scena) assert.notEqual(svg, zlecenie, `brak sceny ${scena}`);
    if (kto === "Niekciej") assert.equal(tekst, "Nie kce mi się.");
  }
  for (const id of IDS) assert.ok(fabula.namiot.zadania[id].przed.length, id);
  for (const id of zadania("warta").slice(1)) assert.ok(fabula.namiot.zadania[id].noc, `${id}: rozmowa w dzień`);
  for (const id of Object.keys(NOCE)) assert.ok(fabula.pole.start[id] && fabula.pole.koniec[id], id);
  for (const mina of Object.values(KAMERDYNER)) assert.doesNotMatch(mina, /undefined|NaN/);
  assert.equal(new Set(Object.values(KAMERDYNER)).size, 6);
  for (const rodzaj of Object.keys(WARZYWA).filter((entry) => entry !== "sowa"))
    for (const stan of ["zombie", "spi", "zdrowe"]) assert.doesNotMatch(warzywo(rodzaj, stan), /undefined|NaN/);
  // Rysunki na płótno Farmy ładują się z tekstu jako obrazek, więc muszą mieć przestrzeń nazw i wymiary.
  const naPlotnie = [
    SWIAT.namiot,
    SWIAT.lekarz,
    SWIAT.koza({ komplet: false }),
    SWIAT.koza({ komplet: true }),
    SWIAT.gosc({ ile: 0 }),
    SWIAT.gosc({ ile: 8, komplet: true }),
    ...SWIAT.zombie,
    ...SWIAT.zdrowe,
    ZOMBIE.znajdzka.svg,
  ];
  for (const svg of naPlotnie) assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"[^>]* width="/);
  assert.equal(new Set(naPlotnie).size, naPlotnie.length);
  assert.equal(SWIAT.zombie.length, RODZAJE.length);
  // Sześcioro lekarzy z Przychodni „Anty-Bul”, narysowanych jak na Farmie.
  assert.deepEqual(Object.keys(LEKARZE).sort(), Object.keys(DOCTORS).sort());
});

test("Koza Kamerdyner jest jedyną czarno-białą postacią, mówi w rodzaju żeńskim i ma raciczki", () => {
  for (const [poza, svg] of Object.entries(KAMERDYNER))
    for (const [, kolor] of svg.matchAll(/(?:fill|stroke)="(#[0-9a-f]{6})"/gi)) {
      const [r, g, b] = [1, 3, 5].map((od) => parseInt(kolor.slice(od, od + 2), 16));
      const rozrzut = Math.max(r, g, b) - Math.min(r, g, b);
      // Kolorowe są tylko ślinka i roślinka na znaczku.
      assert.ok(rozrzut < 32 || ["slini", "znaczek"].includes(poza), `${poza}: ${kolor}`);
    }
  assert.doesNotMatch(JSON.stringify([ZOMBIE, FABULA]), /kopyt/i);
});

test("event ma własny świat: żadnych nazw z cudzych filmów i gier, nic strasznego i bez emoji", () => {
  const cudze =
    /walking dead|umbrella|resident|racoon|raccoon|romero|zombieland|last of us|clicker|plants? vs|peashooter|crazy dave|world war|28 (dni|days)|negan|dying light|walker/i;
  const straszne = /trup|zmar[łl]|cmentarz|śmier|grób|krew|krwi|mózg|\bgnij|zgni|horda/i;
  for (const file of fs.readdirSync("SowieEventy/zombie")) {
    const tekst = fs.readFileSync(`SowieEventy/zombie/${file}`, "utf8");
    assert.doesNotMatch(tekst, cudze, file);
    assert.doesNotMatch(tekst, straszne, file);
    assert.doesNotMatch(tekst, /\p{Extended_Pictographic}/u, file);
  }
});

// Powtarzalne „losowanie” 0–1.
function ziarno(start) {
  let stan = start;
  return () => {
    stan = (stan * 16807) % 2147483647;
    return (stan - 1) / 2147483646;
  };
}

// Bot: rzuca co `co` sekund w zombiaka najbliżej grządek z błędem `blad`, a Niekcieja szturcha, gdy na polu jest dynia.
function obron(id, { co = 1, blad = 22, ziewa = true, proba = 0, pomoc = 0, start = 7, limit = 300 } = {}) {
  const obrona = createObrona(id, { proba });
  const losuj = ziarno(start);
  const { stan } = obrona;
  const zdarzenia = [];
  const dt = 1 / 30;
  let odRzutu = 0;
  for (let n = 0; n < pomoc; n += 1) obrona.pomoz();
  while (!stan.wynik && stan.czas < limit) {
    odRzutu += dt;
    const cel = obrona.najblizszy();
    if (cel && odRzutu >= co) {
      odRzutu = 0;
      obrona.rzuc(cel.x + (losuj() - 0.5) * 2 * blad, cel.y + (losuj() - 0.5) * 2 * blad);
    }
    if (ziewa && stan.zombiaki.some(({ rodzaj, stoi }) => rodzaj === "dynia" && !stoi)) obrona.ziewnij();
    zdarzenia.push(...obrona.krok(dt));
    for (const { x, y } of stan.zombiaki) assert.ok(x > -40 && x < POLE.w + 40 && y <= POLE.h, `${id}: poza polem`);
  }
  return { stan, zdarzenia, obrona };
}

test("obrona pola: każdą noc wygrywa szybki i spokojny gracz, w mniej niż minutę", () => {
  for (const id of Object.keys(NOCE))
    for (const [co, blad] of [
      [0.5, 8],
      [1, 22],
      [1.8, 34],
    ])
      for (const start of [3, 77, 1234]) {
        const { stan, zdarzenia } = obron(id, { co, blad, start });
        assert.equal(stan.wynik, "koniec", `${id}: rzut co ${co} s`);
        assert.ok(stan.czas > 15 && stan.czas < 60, `${id}: ${stan.czas.toFixed(0)} s`);
        assert.equal(stan.uspione, stan.wszystkich);
        assert.equal(zdarzenia.at(-1), "koniec");
      }
});

test("obrona pola: bez rzucania wszystkie grządki chrapią, a leczenia nie da się przegrać", () => {
  for (const id of ["noc-1", "noc-2", "noc-3"]) {
    const { stan, zdarzenia } = obron(id, { co: Infinity, ziewa: false });
    assert.equal(stan.wynik, "chrapanie", id);
    assert.equal(zdarzenia.filter((nazwa) => nazwa === "zajeta").length, POLE.grzadki.length);
  }
  assert.equal(obron("leczenie", { co: Infinity, limit: 90 }).stan.wynik, "", "można próbować bez końca");
  // Kto nie rzuca wcale, ale prosi o pomoc: dr Klekot robi to sam, a druga prośba zwalnia zombiaki.
  for (const id of Object.keys(NOCE))
    assert.equal(obron(id, { co: Infinity, ziewa: false, pomoc: 2 }).stan.wynik, "koniec", `${id}: z pomocą`);
  // Każda następna próba jest wolniejsza, ale nie w nieskończoność.
  const tempa = [0, 1, 2, 3, 9].map((proba) => createObrona("noc-2", { proba }).stan.tempo);
  assert.ok(tempa[0] === 1 && tempa[1] < 1 && tempa[2] < tempa[1] && tempa[4] >= 0.5, String(tempa));
});

test("Wielka Dynia: poduszki się odbijają, usypia ją dopiero Niekciej, a lek pije za trzech", () => {
  const bez = obron("noc-3", { ziewa: false, limit: 120 });
  assert.equal(bez.stan.wynik, "", "bez Niekcieja dynia nie zaśnie");
  const { stan, zdarzenia } = obron("noc-3");
  assert.ok(zdarzenia.includes("spi:dynia"));
  assert.ok(stan.niekciej.ziewniecia >= WARZYWA.dynia.hp);
  assert.equal(createObrona("noc-1").ziewnij(), false, "tylko trzeciej nocy śpi przy polu");
  const leczenie = createObrona("leczenie");
  const zdarzeniaLeku = [];
  while (!leczenie.stan.zombiaki.some(({ rodzaj }) => rodzaj === "dynia")) leczenie.krok(1 / 30);
  const dynia = leczenie.stan.zombiaki.find(({ rodzaj }) => rodzaj === "dynia");
  let polan = 0;
  for (let n = 0; n < 200 && !dynia.stoi; n += 1) {
    if (leczenie.rzuc(dynia.x, dynia.y)) polan += 1;
    zdarzeniaLeku.push(...leczenie.krok(1 / 30));
  }
  assert.equal(dynia.stoi, "zdrowy");
  assert.ok(polan >= 3 && zdarzeniaLeku.filter((nazwa) => nazwa === "trafiony:dynia").length === 2);
});

test("śpioch na grządce: dwie poduszki i grządka znowu wolna", () => {
  const obrona = createObrona("noc-1");
  while (!obrona.stan.grzadki.some(Boolean)) obrona.krok(1 / 30);
  const numer = obrona.stan.grzadki.findIndex(Boolean);
  const zdarzenia = [];
  const uspione = obrona.stan.uspione;
  for (let n = 0; n < POBUDKA; n += 1) {
    assert.ok(obrona.rzuc(POLE.grzadki[numer], POLE.grzadkaY));
    assert.equal(obrona.rzuc(10, 10), false, "między rzutami jest przerwa");
    for (let k = 0; k < 10; k += 1) zdarzenia.push(...obrona.krok(1 / 30));
  }
  assert.ok(zdarzenia.includes("trafiony:spioch") && zdarzenia.includes("wolna"), String(zdarzenia));
  assert.equal(obrona.stan.grzadki[numer], null);
  assert.equal(obrona.stan.uspione, uspione + 1);
});

test("mikroskop: w każdej kropli dokładnie jeden zarazek w muszce, nigdy w środku i nikt na nikim nie siedzi", () => {
  const rodzaje = Object.keys(FABULA.mikroskop.zarazki);
  assert.deepEqual(Object.keys(grafiki.ZARAZKI).sort(), [...rodzaje, "muszka"].sort());
  for (const { ile } of KROPLE) {
    const miejsca = miejscaWKropli(ile);
    assert.equal(miejsca.length, ile);
    for (const a of miejsca)
      for (const b of miejsca) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 22, `${ile} zarazków`);
    const gdzie = new Set();
    for (let n = 1; n < 60; n += 1) {
      const kropla = losujKrople(ile, rodzaje, ziarno(n * 91193));
      assert.equal(kropla.filter((rodzaj) => rodzaj === "muszka").length, 1);
      gdzie.add(kropla.indexOf("muszka"));
    }
    assert.ok(!gdzie.has(0) && gdzie.size > 3, `miejsca: ${[...gdzie]}`);
  }
  assert.equal(FABULA.mikroskop.dobrze.length, KROPLE.length);
});

test("bank śliny: w każdej próbie jedna dobra rzecz, a każda ma rysunek i odpowiedź", () => {
  assert.equal(FABULA.slina.proby.length, 3);
  for (const proba of FABULA.slina.proby) {
    assert.equal(proba.filter((rzecz) => rzecz.dobry).length, 1);
    for (const { id, nazwa, odpowiedz } of proba) {
      assert.match(grafiki.PROBY[id], /^</, id);
      assert.ok(nazwa && odpowiedz.length > 10, id);
    }
  }
  for (const { id, wybor } of FABULA.umowa.punkty)
    assert.ok(wybor.length === 2 && wybor.every((opcja) => opcja.nazwa && opcja.odpowiedz), id);
});

test("ziewnięcia: w złotym polu łapie się, obok nie, a pomoc zwalnia i poszerza pole", () => {
  const doKreski = (ziewanie, cel) => {
    for (let n = 0; n < 2000 && !(ziewanie.stan.przerwa === 0 && ziewanie.stan.kreska >= cel); n += 1)
      ziewanie.krok(0.01);
  };
  const ziewanie = createZiewanie();
  assert.equal(ziewanie.lap(), "", "akurat nie ziewa");
  doKreski(ziewanie, 0.1);
  assert.equal(ziewanie.lap(), "wczesnie");
  doKreski(ziewanie, 0.9);
  assert.equal(ziewanie.lap(), "pozno");
  for (let n = 0; n < ZIEWNIECIA.pola.length; n += 1) {
    assert.equal(ziewanie.koniec(), false);
    doKreski(ziewanie, ZIEWNIECIA.srodek);
    assert.equal(ziewanie.lap(), "dobrze");
  }
  assert.equal(ziewanie.koniec(), true);
  const zwykle = createZiewanie();
  const latwe = createZiewanie();
  latwe.pomoz();
  const szerokosc = ({ od, do: koniec }) => koniec - od;
  assert.ok(szerokosc(latwe.pole()) > szerokosc(zwykle.pole()) * 1.5);
  assert.equal(FABULA.ziewniecie.dobrze.length, ZIEWNIECIA.pola.length);
});

test("lek w Sowich Fiolkach: pięć kolorów i plansza, którą da się ułożyć", () => {
  const { start, options } = ZLECENIA.lek;
  assert.equal(options.kolory, 5);
  assert.ok(isValidStart([...start], options));
  const { solved, path } = solve([...start], options.pojemnosc);
  assert.ok(solved && path.length > 10);
  assert.ok(isSolved(replay([...start], path, options.pojemnosc), options.pojemnosc));
  assert.match(SWIAT.rzeczy.lek, /^<svg/);
});

test("namiot stoi na wolnych kafelkach trawy, a warzywa spacerują tylko po ścieżce", () => {
  const state = defaultState("test");
  for (const [x, y] of [...NAMIOT.tiles, NAMIOT.stand]) {
    assert.equal(spotAt(FARM, state, x, y).kind, "ground", `${x}, ${y}`);
    assert.equal(isTree(FARM, x, y), false);
    assert.equal(walkable(FARM, state, x, y), true);
  }
  assert.ok(onNamiot(FARM, 4, 22));
  assert.ok(!onNamiot(FARM, ...NAMIOT.stand), "Sówka staje obok, a nie na namiocie");
  assert.ok(!onNamiot({ kind: "miasto" }, 4, 22));
  SPACER.spacerowicze.forEach((_, numer) => {
    let wLewo = 0;
    for (let czas = 0; czas < 120; czas += 0.5)
      for (const zdrowy of [false, true]) {
        const miejsce = spacerAt(numer, czas, { zdrowy });
        assert.ok(miejsce.x >= SPACER.od && miejsce.x <= SPACER.do && Math.abs(miejsce.y - SPACER.y) < 0.5);
        wLewo += miejsce.wLewo ? 1 : 0;
      }
    assert.ok(wLewo > 20 && wLewo < 460, "chodzi tam i z powrotem");
  });
});

test("dźwięki obrony i badań są w grze, a zdarzenia mają swój dźwięk", () => {
  const audio = JSON.parse(fs.readFileSync("assets/audio/audio.json", "utf8"));
  const spis = JSON.stringify(audio);
  const zBadan = [...fs.readFileSync("SowieEventy/zombie/badania.js", "utf8").matchAll(/"([a-z-]+)", \{ volume/g)];
  const nazwy = new Set([...Object.values(DZWIEKI).map(([nazwa]) => nazwa), ...zBadan.map((match) => match[1])]);
  assert.ok(nazwy.size > 10);
  for (const nazwa of nazwy) {
    assert.ok(fs.existsSync(`assets/audio/sfx/${nazwa}.mp3`), nazwa);
    assert.ok(spis.includes(`"${nazwa}"`), `${nazwa} w audio.json`);
  }
});
