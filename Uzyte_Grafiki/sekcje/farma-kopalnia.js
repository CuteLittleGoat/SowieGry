// Atlas grafik — dział 15: Sowia Farma — wyprawy (Stara kopalnia, Ciemny Las, Górska Grota, Lochy, Neonowo). Przedsionek
// i poziomy stref (generator poziomów sim/mine.js + prawdziwy renderer świata), a pojedyncze kamienie, przeszkody,
// rzeczy, znaleziska, przeciwnicy, bossowie i efekty walki — wprost funkcjami gry (render/art/mine.js, forest.js,
// grotto.js, dungeon.js, neon.js) na podłodze swojej strefy.
import {
  BOSS,
  DUNGEON_ZONES,
  FOES,
  FOREST_MUSHROOMS,
  FOREST_ZONES,
  GROTTO_ZONES,
  MUSHROOMS,
  NEON_ZONES,
  PLACES,
  PLACE_BOSS,
  PUZZLE_SYMBOLS,
  ROCKS,
  ZONES,
  ZONE_LEVELS,
} from "../../SowiaFarma/data/mine.js";
import { MINE_ITEMS } from "../../SowiaFarma/data/items.js";
import * as art from "../../SowiaFarma/render/art/mine.js";
import * as forest from "../../SowiaFarma/render/art/forest.js";
import * as grotto from "../../SowiaFarma/render/art/grotto.js";
import * as dungeon from "../../SowiaFarma/render/art/dungeon.js";
import * as neon from "../../SowiaFarma/render/art/neon.js";
import { generateLevel } from "../../SowiaFarma/sim/mine.js";
import { LOBBY, lobbyScene } from "../../SowiaFarma/world/mine-scene.js";
import { item } from "../kit.js";
import { FARMA, farmState, farmaScene, inTiles } from "./farma-kit.js";

const SQUARE = [130, 130];
const BIG = [220, 220];

// ---------- Tło: podłoga strefy ----------

const FLOORS = {
  kopalnia: art.paintFloorTile,
  las: forest.paintForestFloor,
  grota: grotto.paintGrottoFloor,
  lochy: dungeon.paintDungeonFloor,
  neonowo: neon.paintNeonFloor,
};
const FIRST_ZONE = { kopalnia: "kamienna", las: "paprocie", grota: "polki", lochy: "piwnice", neonowo: "aleja" };
// Neonowo istnieje tylko w czasie eventu „Bunt Tostera 3000”.
const W_EVENCIE = " Tylko w czasie eventu „Bunt Tostera 3000”.";

/**
 * Rzecz na podłodze strefy: kafelki podłogi `place` / `zone` wypełniają okienko, `draw(context, cx, cy)` rysuje
 * w jednostkach kafelka (cx, cy — środek okienka), `unit` — piksele na kafelek.
 */
function onFloor(context, w, h, place, zone, draw, unit = 64) {
  const cols = Math.ceil(w / unit) + 1;
  const rows = Math.ceil(h / unit) + 1;
  inTiles(context, (w - cols * unit) / 2, (h - rows * unit) / 2, unit, () => {
    for (let y = 0; y < rows; y += 1) for (let x = 0; x < cols; x += 1) FLOORS[place](context, x, y, zone);
    draw(context, cols / 2, rows / 2);
  });
}

// Karta rzeczy na podłodze miejsca wyprawy (strefa `zone`, `unit` pikseli na kafelek).
const thing = (key, name, what, when, place, draw, { zone = FIRST_ZONE[place], unit = 64, size = SQUARE } = {}) =>
  item(key, name, what, when, FARMA, (context, w, h) => onFloor(context, w, h, place, zone, draw, unit), { size });

// ---------- Poziomy ----------

const PLACE_ZONES = {
  kopalnia: ZONES,
  las: FOREST_ZONES,
  grota: GROTTO_ZONES,
  lochy: DUNGEON_ZONES,
  neonowo: NEON_ZONES,
};

/** Scena poziomu z generatora gry (jak world/mine-scene.js → levelScene) i Sówka na starcie. */
function levelOf(place, levelNo) {
  const level = generateLevel(`atlas:${place}:${levelNo}`, levelNo, null, { place });
  return {
    ...level,
    id: `kopalnia:${level.key}`,
    kind: "kopalnia",
    mine: true,
    name: PLACES[place]?.name || "Kopalnia",
    entry: level.start,
    areas: {},
    slots: [],
    buildings: [],
    objects: [],
    trees: [],
    version: level.key,
  };
}

// Karta poziomu strefy: trzeci poziom strefy z generatora gry (światło 7 kafelków).
const levelItem = (place, zone, index) => {
  const levelNo = index * ZONE_LEVELS + 3;
  return item(
    `farma:wyprawa:${place}:${zone.id}`,
    `${PLACES[place].name}: ${zone.name}`,
    `Poziom strefy „${zone.name}”: ściany i podłoga strefy, kamienie, przeciwnicy i drabina w dół (Sówka na starcie, u dołu).`,
    `Na wyprawie do miejsca „${PLACES[place].name}”, poziomy ${index * ZONE_LEVELS || 1}–${index * ZONE_LEVELS + ZONE_LEVELS - 1} (i dalej po kolei w kolejnych okrążeniach).${place === "neonowo" ? W_EVENCIE : ""}`,
    FARMA,
    (context, w, h) => {
      const scene = levelOf(place, levelNo);
      return farmaScene(context, w, h, {
        scene,
        state: farmState(),
        at: scene.start,
        minWorld: { width: scene.w, height: scene.h },
        mine: { light: 7 },
      });
    },
    { size: [200, 270] },
  );
};

// ---------- Kamienie i przeszkody ----------

// Pierwsza strefa, w której kamień się trafia (tam go rysujemy).
const zoneWith = (zones, kind) => zones.find((zone) => zone.rocks?.[kind])?.id || zones[0].id;
// Rodzaje kamieni ze wszystkich stref miejsca (bez powtórzeń).
const rocksOf = (zones) => [...new Set(zones.flatMap((zone) => Object.keys(zone.rocks || {})))];

const ROCK_DRAW = {
  kopalnia: art.drawRock,
  las: forest.drawObstacle,
  grota: grotto.drawGrottoRock,
  lochy: dungeon.drawDungeonRock,
  neonowo: neon.drawNeonRock,
};
const ROCK_WORD = { kopalnia: "Kamień", las: "Przeszkoda", grota: "Skała", lochy: "Przeszkoda" };
// Rzeczy z ulic Neonowa do rozbicia kilofem.
const NEON_TEXT = {
  karton: "Tekturowe pudło z taśmą i dwiema strzałkami.",
  kable: "Kłębek kolorowych kabli z wtyczką, która ma oczy.",
  serwer: "Szafka z ekranem i trzema rzędami kolorowych lampek.",
  "neon-rozowy": "Świecące różowe serce na stojaku.",
  "neon-blekitny": "Świecąca błękitna gwiazda na stojaku.",
  antena: "Żółty telewizor z uśmiechniętym ekranem i dwiema gwiazdkami na antenach.",
};

// Karty kamieni i przeszkód miejsca (rysowane w pierwszej strefie, w której się trafiają).
const rockItems = (place) =>
  rocksOf(PLACE_ZONES[place]).map((kind) => {
    const zone = zoneWith(PLACE_ZONES[place], kind);
    return thing(
      `farma:wyprawa:kamien:${place}:${kind}`,
      `${ROCKS[kind]?.name || kind}${place === "kopalnia" ? "" : ` (${PLACES[place].name})`}`,
      place === "neonowo"
        ? `${NEON_TEXT[kind]} Można to rozbić kilofem.`
        : `${ROCK_WORD[place]} do rozbicia kilofem: ${(ROCKS[kind]?.name || kind).toLowerCase()}.`,
      `Na poziomach: ${PLACE_ZONES[place]
        .filter((entry) => entry.rocks?.[kind])
        .map((entry) => entry.name)
        .join(", ")}.${place === "neonowo" ? W_EVENCIE : ""}`,
      place,
      (context, cx, cy) => ROCK_DRAW[place](context, cx, cy, kind, { zone }),
      { zone },
    );
  });

// ---------- Przeciwnicy i bossowie ----------

const FOE_TEXT = {
  pylek: "Mała różowa ćma w ciemniejsze plamki — lata w gromadkach.",
  lampion: "Pomarańczowa ćma, która świeci jak lampion.",
  pancerna: "Szaroniebieska ćma w twardych płytkach pancerza.",
  usypiajaca: "Liliowa ćma z zaspanymi oczkami — usypia pyłkiem.",
  cienia: "Ciemnofioletowa, półprzezroczysta ćma z żółtymi oczami.",
  "zlota-cma": "Błyszcząca złota ćma.",
  pajak: "Ciemnofioletowy pająk.",
  mszyca: "Zielona mszyca.",
  slimak: "Ślimak z muszelką — chowa się w niej.",
  gasienica: "Zielona gąsienica bielinka.",
  "cma-bukszpanowa": "Ćma z białymi skrzydłami z brązową falbanką.",
  turkuc: "Turkuć podjadek — kopie pod ziemią (widać kopczyk).",
  opuchlak: "Opuchlak — mały ryjkowiec.",
  chrabaszcz: "Chrabąszcz majowy z brązowymi pokrywami.",
  stonka: "Stonka w żółto-czarne paski — celuje i szarżuje.",
  przedziorek: "Przędziorek — maleńki pajączek, który snuje lepką sieć.",
  maczlik: "Mączlik — biała muszka.",
  wciornastek: "Wciornastek — wąski owad z frędzlowymi skrzydełkami.",
  reklama: "Latający różowy ekranik ze znakiem „%”, śmigiełkiem i głośnikiem.",
  ciasteczko: "Okrągłe ciastko z kawałkami czekolady. Trzyma tabliczkę z ptaszkiem i patrzy prosząco.",
  odkurzacz: "Okrągły odkurzacz ze zmarszczonymi brewkami, który ciągnie za sobą różową skarpetkę.",
  dron: "Miętowy dron z dwoma śmigłami i paczką z czerwoną wstążką.",
};

// Przeciwnik rysunkiem gry (jak render/mine.js): pająk, pełzające szkodniki lasu, grota, lochy, reszta — ćmy.
function drawFoe(context, kind, x, y) {
  const options = { time: 0.4, reducedMotion: true };
  if (kind === "pajak") art.drawSpider(context, x, y, options);
  else if (["mszyca", "slimak", "gasienica"].includes(kind)) forest.drawPest(context, x, y, kind, options);
  else if (grotto.GROTTO_PESTS.includes(kind)) grotto.drawGrottoPest(context, x, y, kind, options);
  else if (neon.NEON_FOES.includes(kind)) neon.drawNeonFoe(context, x, y, kind, options);
  else if (dungeon.DUNGEON_PESTS.includes(kind)) dungeon.drawDungeonPest(context, x, y, kind, options);
  else art.drawMoth(context, x, y, kind, options);
}

// Miejsce wyprawy przeciwnika (bez `place` w data/mine.js — kopalnia).
const FOE_PLACE = (kind) => FOES[kind]?.place || "kopalnia";

const BOSS_DRAW = {
  kopalnia: art.drawBossMoth,
  las: forest.drawQueen,
  grota: grotto.drawGiantMoleCricket,
  lochy: dungeon.drawAphidQueen,
  neonowo: neon.drawToaster,
};
const BOSS_TEXT = {
  kopalnia: [
    "Wielka ćma z księżycem na skrzydłach.",
    "Wielka ćma ze słońcem na skrzydłach.",
    "Wielka ćma z tęczowymi skrzydłami i gwiazdą.",
    "Wielka granatowa ćma z gwiazdami.",
  ],
  las: [
    "Wielka zielona gąsienica w złotej koronie.",
    "Wielka cytrynowa gąsienica w koronie.",
    "Wielka błękitna gąsienica w koronie.",
    "Wielka pomarańczowa gąsienica w koronie.",
  ],
  grota: [
    "Ogromny brązowy turkuć podjadek w kasku górnika z lampką.",
    "Ogromny turkuć w kolorze miedzi, w kasku górnika.",
    "Ogromny turkuć w kolorze srebra, w kasku górnika.",
    "Ogromny złoty turkuć w kasku górnika.",
  ],
  lochy: [
    "Wielka zielona mszyca w złotej koronie.",
    "Wielka różowa mszyca w koronie.",
    "Wielka fioletowa mszyca w koronie.",
    "Wielka złota mszyca w koronie.",
  ],
  neonowo: [
    "Wielki srebrny toster na kółkach, z oczami, czerwonym krawatem i dwiema grzankami. Obok wisi wtyczka.",
    "Ten sam toster w różowej obudowie, z niebieskim krawatem.",
    "Ten sam toster w miętowej obudowie, z pomarańczowym krawatem.",
    "Ten sam toster w złotej obudowie, z fioletowym krawatem.",
  ],
};

// ---------- Efekty walki ----------

// Rysunek powiększony albo pomniejszony, żeby cały mieścił się na karcie.
const inScale = (scale, draw) => (context, x, y) => {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  draw(context);
  context.restore();
};

const EFFECTS = [
  [
    "chmurka",
    "Chmurka pyłku",
    "Liliowa chmurka pyłku — tak znika przepędzona ćma (wraca do domu).",
    "W kopalni, po przepędzeniu ćmy.",
    "kopalnia",
    (c, x, y) => art.drawDustCloud(c, x, y, { reducedMotion: true }),
  ],
  [
    "lisc",
    "Liść — pocisk",
    "Lecący zielony liść.",
    "W Ciemnym Lesie — tak znika przepędzony szkodnik.",
    "las",
    (c, x, y) => forest.drawLeafShot(c, x, y, { reducedMotion: true }),
  ],
  [
    "grudka",
    "Grudka ziemi",
    "Lecąca grudka ziemi.",
    "W Górskiej Grocie — turkuć rzuca grudkami (i tak znika przepędzony szkodnik).",
    "grota",
    (c, x, y) => grotto.drawClodShot(c, x, y, { reducedMotion: true }),
  ],
  [
    "miod",
    "Kropla miodu",
    "Lepka kropla miodu.",
    "W Lochach — po przepędzeniu szkodnika.",
    "lochy",
    (c, x, y) => dungeon.drawHoneyShot(c, x, y, { reducedMotion: true }),
  ],
  [
    "sluz",
    "Śluz ślimaka",
    "Błyszcząca plama śluzu na podłodze (spowalnia Sówkę).",
    "W Ciemnym Lesie, za ślimakiem.",
    "las",
    (c, x, y) => forest.drawSlime(c, x, y, 1),
  ],
  [
    "siec",
    "Lepka sieć",
    "Plama lepkiej sieci przędziorka na podłodze.",
    "W Lochach, za przędziorkiem.",
    "lochy",
    (c, x, y) => dungeon.drawWebSpot(c, x, y, 1),
  ],
  [
    "kopczyk",
    "Kopczyk",
    "Kopczyk ziemi — pod nim kopie turkuć.",
    "W Górskiej Grocie.",
    "grota",
    (c, x, y) => grotto.drawMound(c, x, y + 0.3, { reducedMotion: true }),
  ],
  [
    "grzanka",
    "Grzanka",
    "Lecąca grzanka z oczami.",
    "W Neonowie — wyskakuje z Prezesa Tostera w stronę Sówki.",
    "neonowo",
    (c, x, y) => neon.drawToastShot(c, x, y, { reducedMotion: true }),
  ],
  [
    "szarza",
    "Ostrzeżenie przed szarżą",
    "Świecąca strzałka — tędy zaraz pobiegnie boss, stonka albo odkurzacz.",
    "Tuż przed szarżą (uciekaj z drogi!).",
    "kopalnia",
    (c, x, y) => art.drawChargeWarning(c, x - 0.9, y, x + 0.9, y, 1),
  ],
  [
    "uwaga",
    "Wykrzyknik",
    "Wykrzyknik w kółku nad przeciwnikiem.",
    "Gdy przeciwnik zaraz zaatakuje.",
    "kopalnia",
    (c, x, y) => art.warnMark(c, x, y, 0.3),
  ],
  [
    "iskierka",
    "Iskierka-ostrzeżenie",
    "Migająca iskierka.",
    "Nad miejscem, w które zaraz coś uderzy.",
    "kopalnia",
    (c, x, y) => art.warnSparkle(c, x, y, 0.3),
  ],
  [
    "sen",
    "Znak snu „zzz”",
    "Literki „zzz” nad głową.",
    "Nad przeciwnikiem uśpionym Deszczykiem (klasa premium).",
    "kopalnia",
    (c, x, y) => art.drawSleepMark(c, x - 0.1, y + 0.1, 0),
  ],
  [
    "orbita",
    "Orbita",
    "Świecący pierścień gwiazdek wokół Sówki.",
    "Umiejętność klasy premium — chroni Sówkę przez chwilę.",
    "kopalnia",
    (c, x, y) => art.drawOrbit(c, x, y, 1, 0),
  ],
  [
    "deszczyk",
    "Deszczyk",
    "Mała chmurka z deszczem nad Sówką.",
    "Umiejętność klasy premium — usypia przeciwników.",
    "kopalnia",
    (c, x, y) => art.drawRainCloud(c, x, y + 0.3, 1, 0),
  ],
  // Klasa-nagroda Sowa z Pustkowia (Analiza 20).
  [
    "wirowanie",
    "Wirowanie MAX",
    "Biało-błękitny wir wokół Sówki, a w nim kolorowe zwinięte skarpetki i bąbelki.",
    "Umiejętność Sowy z Pustkowia — wciąga przeciwników i kręci im w głowach.",
    "kopalnia",
    inScale(0.5, (c) => art.drawWhirl(c, 0, 0, 1, 0.2)),
  ],
  [
    "zawrot",
    "Zawrót głowy",
    "Trzy żółte gwiazdki krążące nad głową.",
    "Nad przeciwnikiem zakręconym Wirowaniem MAX.",
    "kopalnia",
    inScale(1.8, (c) => art.drawDizzyMark(c, 0.25, 0.05, 0.4)),
  ],
  // Bronie na wyprawę za Dziupaki (punkt 6.13, 2026-12-20): zamach z bliska.
  [
    "zamach-walek",
    "Zamach Wałkiem",
    "Biały łuk zamachu od Sówki przez cel i trzy obłoczki mąki.",
    "Przez chwilę po ciosie Wałkiem do ciasta Klementyny (broń za Dziupaki Wojowniczki).",
    "kopalnia",
    (c, x, y) => art.drawSwing(c, { look: "walek", x: x + 0.3, y: y - 0.1, ox: x - 0.7, oy: y + 0.5 }, 1),
  ],
  [
    "zamach-sznurek",
    "Sznurek od prania",
    "Kremowe sznurki od Sówki do dwóch ćm, na każdym kolorowa klamerka.",
    "Przez chwilę po smagnięciu Sznurkiem od prania (broń za Dziupaki Poszukiwaczki skarbów).",
    "kopalnia",
    (c, x, y) =>
      art.drawSwing(
        c,
        { look: "sznurek", x: x + 0.5, y: y - 0.4, ox: x - 0.8, oy: y + 0.6, x2: x + 0.7, y2: y + 0.5 },
        1,
      ),
  ],
];

const SHOTS = [
  ["rozdzka", "Gwiazdka z różdżki", "Lecąca żółta gwiazdka.", "Strzał różdżką (i bronią bez własnego pocisku)."],
  ["pyl", "Gwiezdny pył", "Smuga błyszczącego pyłu.", "Strzał z pistoletu na gwiezdny pył."],
  ["armatka", "Konfetti", "Kolorowe konfetti.", "Strzał z armatki z konfetti."],
  ["konewka", "Kropla wody", "Lecąca kropla wody.", "Strzał z konewki-wyrzutni."],
  ["kapec", "Kapeć", "Lecący, obracający się kapeć.", "Rzut kapciem."],
  // Bronie na wyprawę za Dziupaki (punkt 6.13, 2026-12-20).
  [
    "bankownica",
    "Bańka mydlana",
    "Przezroczysta bańka z różowym łukiem tęczy i połyskiem.",
    "Strzał z Różdżki-bańkownicy (broń za Dziupaki Czarodziejki).",
  ],
  [
    "piana",
    "Bańka piany",
    "Mniejsza bańka lecąca od trafionej ćmy.",
    "Po pęknięciu bańki z Różdżki-bańkownicy — leci w najbliższą ćmę.",
  ],
  [
    "brokat",
    "Kulka brokatu",
    "Różowa kulka, a wokół niej krążą złote, fioletowe, białe i błękitne drobinki.",
    "Strzał z Pistoletu na brokat (broń za Dziupaki Sowy-Astronautki).",
  ],
  [
    "popcorn",
    "Kula popcornu",
    "Trzy kremowe kłębuszki popcornu ze złotym środkiem.",
    "Strzał z Armatki na popcorn (broń za Dziupaki Sowy-Piratki).",
  ],
  [
    "ziarenko",
    "Ziarenko popcornu",
    "Małe ziarenko popcornu z dwóch kłębuszków.",
    "Po trafieniu kulą popcornu — dwa ziarenka lecą w najbliższe ćmy.",
  ],
  [
    "shuriken",
    "Liść-shuriken",
    "Kręcąca się zielona gwiazdka z liścia Monstery.",
    "Rzut Shurikenem z liścia Monstery (broń za Dziupaki Sowy-Ogrodniczki-Ninja) — leci dalej albo wraca do Sówki.",
  ],
  [
    "strzelba",
    "Czysta skarpetka",
    "Zwinięta w kłębek różowa skarpetka z białym paskiem.",
    "Strzał Strzelby na skarpetki (Sowa z Pustkowia) — lecą trzy naraz, każda w innym kolorze.",
  ],
];

// ---------- Znaleziska ----------

const PICKUPS = [
  ...MUSHROOMS.map((key) => [
    key,
    "kopalnia",
    "grzybowa",
    (c, x, y) => art.drawMushroomPickup(c, x, y, key),
    "W Grzybowej strefie kopalni i w czasie Grzybowego deszczu.",
  ]),
  // Na podłodze lasu leżą tylko te grzyby (sim/mine.js); opieńki wypadają z pniaka, szyszki itp. — z przeszkód.
  ...FOREST_MUSHROOMS.map((key) => [
    key,
    "las",
    "paprocie",
    (c, x, y) => forest.drawForestPickup(c, x, y, key),
    "Na podłodze w Ciemnym Lesie (i z przeszkód).",
  ]),
  ...["ziele:szarotka", "ziele:arnika", "ziele:macierzanka"].map((key) => [
    key,
    "grota",
    "polki",
    (c, x, y) => grotto.drawGrottoPickup(c, x, y, key),
    "Na podłodze w Górskiej Grocie (i ze skałek z ziołami).",
  ]),
];

export const SECTION = {
  id: "farma-wyprawy",
  title: "Sowia Farma — wyprawy",
  range: [13000, 13999],
  note: "Stara kopalnia, Ciemny Las, Górska Grota, Lochy i Neonowo (tylko w czasie eventu „Bunt Tostera 3000”). Ikony łupów w plecaku — dział „Sowia Farma — ikony przedmiotów”; stroje Sówki i rzeczy z ekwipunku — dział „Sowia Farma — stroje i rzeczy wypraw”.",
  groups: [
    {
      title: "Przedsionek",
      items: [
        item(
          "farma:wyprawa:przedsionek",
          "Przedsionek",
          "Kamienna komnata: ognisko, Skrzynia górnicza, tablica rekordów, drogowskaz miejsc wypraw, drabina w dół i drabina na farmę.",
          "Po zejściu ze studni-wejścia na farmie (poziom 0 wyprawy).",
          FARMA,
          (context, w, h) => {
            const scene = lobbyScene(farmState());
            return farmaScene(context, w, h, {
              scene,
              state: farmState(),
              at: LOBBY.up,
              minWorld: { width: LOBBY.w, height: LOBBY.h },
            });
          },
          { size: [200, 240] },
        ),
        thing(
          "farma:wyprawa:ognisko",
          "Ognisko",
          "Ognisko z kamieni z płomieniem.",
          "W Przedsionku.",
          "kopalnia",
          (c, x, y) => art.drawCampfire(c, x, y, { time: 0.3 }),
          { unit: 90 },
        ),
        thing(
          "farma:wyprawa:tablica",
          "Tablica rekordów",
          "Drewniana tablica z rekordem głębokości.",
          "W Przedsionku.",
          "kopalnia",
          (c, x, y) => art.drawRecordBoard(c, x, y),
          { unit: 90 },
        ),
        item(
          "farma:wyprawa:drogowskaz",
          "Drogowskaz miejsc wypraw",
          "Słupek z kolorowymi deseczkami-strzałkami miejsc wypraw; miejsca jeszcze zamknięte mają kłódkę.",
          "W Przedsionku.",
          FARMA,
          (context, w, h) =>
            farmaScene(context, w, h, {
              scene: lobbyScene(farmState()),
              state: farmState(),
              look: { x: LOBBY.sign.x + 0.5, y: LOBBY.sign.y + 0.3 },
              minWorld: { width: 2.4, height: 2.4 },
            }),
          { size: SQUARE },
        ),
      ],
    },
    ...Object.entries(PLACE_ZONES).map(([place, zones]) => ({
      title: `Poziomy: ${PLACES[place].name}`,
      note:
        place === "kopalnia"
          ? "Podglądy rysuje generator poziomów i renderer gry; w grze poza zasięgiem sowich oczu jest ciemniej."
          : place === "neonowo"
            ? "Zjeżdża się tu windą z Sowiogrodu, dopóki trwa event „Bunt Tostera 3000”."
            : undefined,
      items: zones.map((zone, index) => levelItem(place, zone, index)),
    })),
    {
      title: "Kamienie",
      note: "Kamień pęka od uderzeń kilofem (pojawiają się rysy), a potem znika i zostawia łup.",
      items: [
        ...rockItems("kopalnia"),
        thing(
          "farma:wyprawa:kamien-pekniety",
          "Pęknięty kamień",
          "Kamień z rysami po uderzeniach kilofem.",
          "Po pierwszych uderzeniach (zanim się rozpadnie).",
          "kopalnia",
          (c, x, y) => art.drawRock(c, x, y, "kamien", { zone: "kamienna", crack: 0.6 }),
        ),
      ],
    },
    { title: "Przeszkody Ciemnego Lasu", items: rockItems("las") },
    { title: "Skały Górskiej Groty", items: rockItems("grota") },
    { title: "Przeszkody Lochów", items: rockItems("lochy") },
    { title: "Rzeczy z ulic Neonowa", items: rockItems("neonowo") },
    {
      title: "Rzeczy na poziomach",
      items: [
        thing(
          "farma:wyprawa:drabina-dol",
          "Drabina w dół",
          "Drabina w otworze w podłodze.",
          "Na każdym poziomie — prowadzi niżej.",
          "kopalnia",
          (c, x, y) => art.drawLadderDown(c, x, y),
        ),
        thing(
          "farma:wyprawa:drabina-dol-swieci",
          "Drabina w dół (świeci)",
          "Ta sama drabina ze złotą poświatą.",
          "Gdy Nosek do skarbów pokazuje drabinę (także ukrytą pod kamieniem).",
          "kopalnia",
          (c, x, y) => art.drawLadderDown(c, x, y, { glow: 1 }),
        ),
        thing(
          "farma:wyprawa:drabina-gora",
          "Drabina w górę",
          "Drabina prowadząca do góry.",
          "W Przedsionku — wyjście na farmę.",
          "kopalnia",
          (c, x, y) => art.drawLadderUp(c, x, y),
        ),
        thing(
          "farma:wyprawa:skrzynka",
          "Skrzynka",
          "Drewniana skrzynka z okuciami.",
          "Czasem na poziomie (w środku łup), jako skrzynia-zagadka i — trochę większa — jako Skrzynia górnicza w Przedsionku.",
          "kopalnia",
          (c, x, y) => art.drawChest(c, x, y),
        ),
        thing(
          "farma:wyprawa:skrzynka-otwarta",
          "Skrzynka otwarta",
          "Otwarta, pusta skrzynka.",
          "Po otwarciu skrzynki.",
          "kopalnia",
          (c, x, y) => art.drawChest(c, x, y, { open: true }),
        ),
        thing(
          "farma:wyprawa:pajeczyna",
          "Pajęczyna",
          "Pajęczyna na podłodze.",
          "Czasem na poziomach kopalni.",
          "kopalnia",
          (c, x, y) => art.drawWeb(c, x, y),
        ),
        thing(
          "farma:wyprawa:szczelina",
          "Szczelina",
          "Ciemna szczelina przy ścianie.",
          "Wydarzenie „Obroń kózkę przed pająkami” — z tych szczelin wychodzą pająki.",
          "kopalnia",
          (c, x, y) => art.drawCrack(c, x, y),
        ),
        thing(
          "farma:wyprawa:zrodelko",
          "Źródełko",
          "Ciepłe źródełko z wodą.",
          "Wydarzenie „Źródełko” — łyk leczy serduszka.",
          "kopalnia",
          (c, x, y) => art.drawSpring(c, x, y),
        ),
        thing(
          "farma:wyprawa:zrodelko-puste",
          "Źródełko wypite",
          "To samo źródełko po użyciu (bez wody).",
          "Po napiciu się ze źródełka.",
          "kopalnia",
          (c, x, y) => art.drawSpring(c, x, y, { used: true }),
        ),
        thing(
          "farma:wyprawa:mural",
          "Rysunek na ścianie",
          "Kamienna tablica z czterema znakami w kolejności (na ścianie albo na dwóch słupkach).",
          "Wydarzenie „Skrzynia-zagadka” — kolejność znaków otwiera skrzynię.",
          "kopalnia",
          (c, x, y) => art.drawMural(c, x, y, [...PUZZLE_SYMBOLS]),
          { unit: 80 },
        ),
        ...PUZZLE_SYMBOLS.map((symbol) =>
          thing(
            `farma:wyprawa:znak:${symbol}`,
            `Znak zagadki: ${{ ksiezyc: "księżyc", gwiazda: "gwiazda", lisc: "liść", krysztal: "kryształ" }[symbol]}`,
            "Znak z rysunku na ścianie i z przycisków skrzyni-zagadki.",
            "Wydarzenie „Skrzynia-zagadka” (rysunek na ścianie i okienko zagadki).",
            "kopalnia",
            (c, x, y) => art.drawSymbol(c, x, y, symbol, 0.3),
          ),
        ),
        thing(
          "farma:wyprawa:kret",
          "Kret z wagonikiem",
          "Kret Wiesław przy swoim wózku.",
          "Wydarzenie „Wędrowny kupiec — Kret Wiesław” (sprzedaje rzeczy na wyprawę).",
          "kopalnia",
          (c, x, y) => art.drawMole(c, x, y + 0.4),
          { unit: 80 },
        ),
        thing(
          "farma:wyprawa:list",
          "List",
          "Koperta przy gołębiu.",
          "Wydarzenie „Zgubiony gołąb pocztowy” (gołąb z farmy z listem).",
          "kopalnia",
          (c, x, y) => art.drawLetter(c, x, y, 0.3),
        ),
        thing(
          "farma:wyprawa:monety",
          "Monety",
          "Kupka złotych monet.",
          "Na podłodze w Lochach (i ze skrzyń).",
          "lochy",
          (c, x, y) => dungeon.drawDungeonPickup(c, x, y),
        ),
      ],
    },
    {
      title: "Znaleziska na podłodze",
      note: "Ikony tych rzeczy w plecaku — dział „Sowia Farma — ikony przedmiotów”.",
      items: PICKUPS.map(([key, place, zone, draw, when]) =>
        thing(
          `farma:wyprawa:znalezisko:${key}`,
          MINE_ITEMS[key]?.name || key,
          `${MINE_ITEMS[key]?.name || key} leżące na podłodze (stuknij, żeby zebrać).`,
          when,
          place,
          draw,
          { zone },
        ),
      ),
    },
    {
      title: "Przeciwnicy",
      note: "Przeciwników się nie pokonuje, tylko przepędza — wracają do domu.",
      items: Object.keys(FOE_TEXT).map((kind) => {
        const place = FOE_PLACE(kind);
        return thing(
          `farma:wyprawa:przeciwnik:${kind}`,
          FOES[kind]?.name || kind,
          FOE_TEXT[kind],
          `Na poziomach: ${PLACES[place].name}${kind === "pajak" ? " (wydarzenie z kózką)" : kind === "zlota-cma" ? " (wydarzenie „Złota ćma”)" : ""}.${place === "neonowo" ? W_EVENCIE : ""}`,
          place,
          (c, x, y) => drawFoe(c, kind, x, y + 0.35),
          { unit: 90 },
        );
      }),
    },
    {
      title: "Bossowie",
      note: `Boss pojawia się co ${BOSS.every} poziomów (z szansą); kolejne zwycięstwa odblokowują kolejne odmiany.`,
      items: Object.entries(PLACE_BOSS).flatMap(([place, boss]) =>
        boss.variants.map((name, variant) =>
          thing(
            `farma:wyprawa:boss:${place}:${variant}`,
            name,
            BOSS_TEXT[place][variant],
            `Boss miejsca „${PLACES[place].name}”${variant ? ` — ${variant + 1}. odmiana (po kolejnych zwycięstwach)` : ""}.${place === "neonowo" ? `${W_EVENCIE} Czeka na poziomie 5 i co ${BOSS.every} poziomów.` : ""}`,
            place,
            (c, x, y) => BOSS_DRAW[place](c, x, y + 1.15, { variant, reducedMotion: true, size: 2.4 }),
            { unit: 64, size: BIG },
          ),
        ),
      ),
    },
    {
      title: "Strzały broni",
      items: SHOTS.map(([look, name, what, when]) =>
        thing(
          `farma:wyprawa:strzal:${look}`,
          name,
          what,
          when,
          "kopalnia",
          (c, x, y) => art.drawStarShot(c, x, y, 1, 0, { look }),
          { unit: 100 },
        ),
      ),
    },
    {
      title: "Efekty walki",
      items: EFFECTS.map(([key, name, what, when, place, draw]) =>
        thing(`farma:wyprawa:efekt:${key}`, name, what, when, place, draw, { unit: 80 }),
      ),
    },
  ],
};
