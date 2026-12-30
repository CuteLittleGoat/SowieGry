// Testy jednostkowe eventu „Listy z Wysokiej Dziupli” (Analiza 18): dane ośmiu listów, własne nazwy (bez cudzych), rysunki
// adresatów w grach, opieka nad Pupilem jako licznik, treść listów w Dziupli i zaklęcia rysowane po gwiazdkach.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { ADRESACI, SKRZYNKA, obrazekGry } from "../../SowieEventy/czarodziej/adresaci.js";
import { KOPERTA_SVG } from "../../SowieEventy/czarodziej/event.js";
import { PLANSZE, ZASIEG, createZaklecie, odOdcinka } from "../../SowieEventy/czarodziej/final.js";
import { eventById } from "../../SowieEventy/rejestr.js";
import { scenyEventu } from "../../SowieEventy/sceny.js";
import { createTropy } from "../../SowieEventy/silnik/gra.js";
import { eventyHtml } from "../../SowieEventy/silnik/panel.js";
import { czasNagrody, czyPowtorka, przyjmij, rozwiaz, stanSprawy } from "../../SowieEventy/silnik/stan.js";

const require = createRequire(import.meta.url);
const { MemoryBackend, createCloud, DEVICE_KEY, GAME_IDS } = require("../../shared/sowie-cloud.js");

const CZARODZIEJ = eventById("czarodziej");
const IDS = ["dymek", "dzik", "chmurka", "kozka", "sasiadki", "myszka", "roman", "babcia"];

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

// Gracz z torbą listów i gra `gameId`; `napisy` — pokazane napisy.
async function gra(gameId, event = "czarodziej") {
  const backend = new MemoryBackend();
  await (await phone(backend, true)).eventy.wlacz(event);
  const cloud = await phone(backend);
  if (event) cloud.updateProfile((profil) => przyjmij(profil, event, 1, 5));
  const napisy = [];
  const toasts = { show: (tekst) => napisy.push(tekst) };
  const tropy = createTropy({ gameId, cloud, toasts, play: () => {} });
  return { cloud, napisy, tropy, znalezione: () => stanSprawy(eventById(event), cloud.profile(), 1).znalezione };
}

test("osiem listów: po jednym w każdej grze oprócz Sowich Fiolek, które są nagrodą innego eventu", () => {
  assert.deepEqual(
    CZARODZIEJ.wskazowki.map((entry) => entry.id),
    IDS,
  );
  const gry = CZARODZIEJ.wskazowki.map((entry) => entry.gra);
  assert.deepEqual([...gry].sort(), GAME_IDS.filter((id) => id !== "fiolki").sort());
  assert.deepEqual(CZARODZIEJ.nagrody, ["skorka:czarodziej"]);
  for (const entry of CZARODZIEJ.wskazowki) {
    assert.ok(entry.tytul && entry.tresc && entry.podpowiedz, entry.id);
    assert.equal(Boolean(entry.przypomnienie), entry.typ === "bieg", `${entry.id}: linijka na starcie`);
    if (entry.typ === "bieg") {
      const { o, min } = entry.ulga;
      assert.ok(o > 0 && min > 0 && min < entry.od, entry.id);
    } else assert.ok(entry.cel > 0, entry.id);
  }
});

test("treść listów i zaklęcia pasują do danych, a każda postać ma rysunek", () => {
  const { fabula, grafiki } = scenyEventu("czarodziej");
  assert.deepEqual(Object.keys(fabula.listy).sort(), [...IDS].sort());
  for (const [id, list] of Object.entries(fabula.listy)) assert.ok(list.do && list.tekst && list.od, id);
  assert.deepEqual(
    fabula.zaklecia.lista.map((entry) => entry.id),
    Object.keys(PLANSZE),
  );
  assert.deepEqual(Object.keys(grafiki.OBRAZY), Object.keys(PLANSZE));
  assert.deepEqual(Object.keys(ADRESACI).sort(), [...IDS].sort());
  const rysunki = [
    ...Object.values(ADRESACI).map(obrazekGry),
    obrazekGry(SKRZYNKA),
    KOPERTA_SVG,
    ...[0, 1, 2, 3].map(grafiki.koperta),
    grafiki.rozdzka(),
    ...Object.values(grafiki.OBRAZY),
    ...Object.values(grafiki.DOWODY),
  ];
  for (const svg of rysunki) assert.doesNotMatch(svg, /undefined|NaN/);
  assert.equal(new Set(rysunki).size, rysunki.length, "każdy rysunek jest inny");
  // Rysunki do gier ładują się z tekstu jako obrazek, więc muszą mieć przestrzeń nazw.
  for (const svg of [...Object.values(ADRESACI).map(obrazekGry), obrazekGry(SKRZYNKA), KOPERTA_SVG])
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  const sceny = [...fabula.zlecenie, ...fabula.final].map((entry) => entry.scena);
  assert.equal(new Set(sceny.map((nazwa) => grafiki.scena(nazwa))).size, 7);
});

test("event ma własny świat: żadnych nazw z cudzych książek i filmów", () => {
  const cudze =
    /harry|potter|hogwart|dumbledor|hermion|ron(?:em)? weasley|voldemort|gryffindor|slytherin|hufflepuff|ravenclaw|hedwig|quidditch|muggle|mugol|hagrid|expecto|lumos|alohomora|wingardium|horkruks/i;
  for (const file of fs.readdirSync("SowieEventy/czarodziej"))
    assert.doesNotMatch(fs.readFileSync(`SowieEventy/czarodziej/${file}`, "utf8"), cudze, file);
});

test("gra pokazuje swojego adresata: na trasie, pod kafelkiem i jako skrzynkę na Farmie; kózka niesie kopertę", async () => {
  const rysunek = async (gameId) => (await gra(gameId)).tropy.rysunek();
  assert.equal(await rysunek("runner"), obrazekGry(ADRESACI.dymek));
  assert.equal(await rysunek("sowa3"), obrazekGry(ADRESACI.dzik));
  assert.equal(await rysunek("jumper"), obrazekGry(ADRESACI.chmurka));
  assert.equal(await rysunek("trojki"), obrazekGry(ADRESACI.myszka));
  assert.equal(await rysunek("farma"), obrazekGry(SKRZYNKA));
  assert.equal(await rysunek("ogrody"), KOPERTA_SVG);
  assert.equal(await rysunek("szklarnia"), KOPERTA_SVG);
  const { tropy } = await gra("farma");
  assert.deepEqual(tropy.napisy(), { nazwa: "Skrzynka na listy Wujka Romana", opis: "Ktoś tu czeka na list!" });

  // Złapany w biegu adresat zostaje na rysunku do końca biegu, a w Noir wszędzie jest lupa.
  const { tropy: bieg } = await gra("runner");
  bieg.nowyBieg();
  bieg.zlapana();
  assert.equal(bieg.rysunek(), obrazekGry(ADRESACI.dymek));
  const noir = eventById("noir");
  const { tropy: lupa } = await gra("farma", "noir");
  assert.equal(lupa.rysunek(), noir.znajdzka.svg);
  assert.deepEqual(lupa.napisy(), { nazwa: "Wskazówka!", opis: "Jest tu wskazówka!" });
});

test("Sowi Pupil: list Babci Uszatki doręcza się po czterech czynnościach od przyjęcia torby", async () => {
  const { tropy, napisy, znalezione } = await gra("pupil");
  assert.equal(tropy.licznik({ opieka: 57 }), false);
  tropy.licznik({ opieka: 58 });
  assert.deepEqual(napisy, []);
  tropy.licznik({ opieka: 59 });
  assert.deepEqual(napisy, ["Ktoś już idzie po list! Babcia Uszatka: 2 z 4."]);
  tropy.licznik({ opieka: 60 });
  assert.equal(znalezione().length, 0);
  tropy.licznik({ opieka: 61 });
  assert.deepEqual(
    znalezione().map((entry) => entry.id),
    ["babcia"],
  );
  assert.match(napisy.at(-1), /^List doręczony! Babcia Uszatka\. „Zbroje\?/);
  const razem = napisy.length;
  tropy.licznik({ opieka: 80 });
  assert.equal(napisy.length, razem, "doręczony list już nic nie mówi");
});

test("strój zostaje po powtórce, a druga wygrana daje piórka", () => {
  const profil = {};
  przyjmij(profil, "czarodziej", 1, 10);
  rozwiaz(profil, CZARODZIEJ, 1, 20);
  assert.equal(czasNagrody(profil, "skorka:czarodziej"), 20);
  assert.equal(czyPowtorka(profil, CZARODZIEJ, 20), false);
  przyjmij(profil, "czarodziej", 2, 30);
  assert.equal(stanSprawy(CZARODZIEJ, profil, 2).ile, 0);
  assert.equal(czyPowtorka(profil, CZARODZIEJ, 40), true);
  assert.equal(czasNagrody(profil, "skorka:czarodziej"), 20);
});

test("panel admina mówi o listach i torbie", () => {
  const profil = {};
  const chmura = {
    mode: () => "emulator",
    profile: () => profil,
    eventy: { stan: () => ({ aktywny: "czarodziej", edycje: { czarodziej: 1 }, od: {} }) },
  };
  const wiersz = () =>
    eventyHtml(chmura)
      .split("<li ")
      .find((part) => part.includes('data-event-wiersz="czarodziej"'));
  assert.match(wiersz(), /Gracz jeszcze nie wziął torby z listami\./);
  przyjmij(profil, "czarodziej", 1, 5);
  assert.match(wiersz(), /Gracz ma 0 z 8 doręczonych listów\./);
});

test("zaklęcia: gwiazdki mieszczą się na niebie, a palec prowadzony po linii łapie je po kolei, żadnej dwa razy", () => {
  for (const [id, plansza] of Object.entries(PLANSZE)) {
    const { gwiazdki, droga } = plansza;
    assert.equal(droga[0], droga.at(-1), `${id}: kształt się zamyka`);
    assert.deepEqual([...new Set(droga)].sort(), gwiazdki.map((_, index) => index).sort());
    for (const [x, y] of gwiazdki) assert.ok(x >= 9 && x <= 91 && y >= 9 && y <= 92, `${id}: ${x}, ${y}`);
    // Przyciski 52 px na niebie 300 px nie zachodzą na siebie środkami.
    gwiazdki.forEach((a, i) =>
      gwiazdki.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) >= 2 * ZASIEG, id)),
    );
    const zaklecie = createZaklecie(plansza);
    zaklecie.ruch(gwiazdki[0], gwiazdki[0]);
    assert.equal(zaklecie.zrobione(), 1);
    for (let krok = 1; krok < droga.length; krok += 1) {
      const [a, b] = [gwiazdki[droga[krok - 1]], gwiazdki[droga[krok]]];
      for (let t = 0; t < 10; t += 1) {
        const punkt = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
        zaklecie.ruch(punkt(t / 10), punkt((t + 1) / 10));
      }
      assert.equal(zaklecie.zrobione(), krok + 1, `${id}: gwiazdka ${krok + 1}`);
    }
    assert.ok(zaklecie.gotowe());
  }
});

test("zaklęcia: pomyłka i stuknięcie w puste niebo nic nie psują, a szybki ruch nie gubi gwiazdki", () => {
  const plansza = PLANSZE.pokaz;
  const zaklecie = createZaklecie(plansza);
  assert.equal(zaklecie.ruch([50, 50], [50, 50]), 0);
  assert.equal(zaklecie.ruch(plansza.gwiazdki[3], plansza.gwiazdki[3]), 0, "nie ta gwiazdka");
  assert.equal(zaklecie.cel(), 0);
  // Jeden długi ruch przez dwie kolejne gwiazdki.
  zaklecie.ruch(plansza.gwiazdki[0], plansza.gwiazdki[0]);
  assert.equal(zaklecie.ruch([28, 27], [72, 27]), 2);
  assert.equal(zaklecie.cel(), 3);
  zaklecie.dalej();
  assert.equal(zaklecie.zrobione(), 4);
  assert.equal(odOdcinka([0, 5], [0, 0], [10, 0]), 5);
  assert.equal(odOdcinka([13, 4], [0, 0], [10, 0]), 5);
  assert.equal(odOdcinka([3, 4], [0, 0], [0, 0]), 5);
});
