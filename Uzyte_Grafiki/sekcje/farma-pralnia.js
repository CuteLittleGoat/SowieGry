// Atlas grafik — dział 20: Sowia Farma — Pralnia pod Bąbelkiem (etap 4, Analiza 10: PR2–PR7 i uwagi właściciela
// z 2026-12-15). Odnowiona pralnia na ulicy Sowiogrodu (render/art/laundry.js → drawLaundry), wnętrze ze sklepem,
// ścianą z drzwiami tarasowymi i podwórkiem ze sznurkami (prawdziwy renderer świata: render/interior.js →
// drawLaundryRoom i render/laundry.js), rysunki pralni z render/art/laundry.js (rzeczy do prania, kosze, balia,
// pralka, deska, sowy-roboty, znaczki), minigra prasowania (ui/laundry-games.js), ikony urządzeń w sklepach
// (render/items.js → paintLaundryGear) i rysowane ikonki SVG (ui/svg-icons.js) — te same obrazki co w grze.
// Zamkniętej fasady z kartką „Wkrótce otwarcie” nie ma w atlasie (grafika tymczasowa). Ikonki osiągnięć Pralnia pod
// Bąbelkiem i Bąbelkowa mistrzyni oraz ikonka Drugiego sznurka z Sowiego Butiku — w dziale „Dziupla, menu i Butik”.
import { CLOTHES, CLOTHES_IDS, DRYERS, IRONS, ROBOTS, ROBOT_IDS, WASHERS } from "../../SowiaFarma/data/laundry.js";
import { HOUSE_H, LAUNDRY_W, LAUNDRY_YARD, laundryScene } from "../../SowiaFarma/data/scenes.js";
import { LAUNDRY, TOWN } from "../../SowiaFarma/data/town.js";
import { UPGRADES } from "../../SowiaFarma/data/upgrades.js";
import {
  bubble,
  drawBasket,
  drawClothing,
  drawCrease,
  drawIron,
  drawIroningBoard,
  drawRobot,
  drawTub,
  drawWasher,
  progressRing,
  readyBadge,
} from "../../SowiaFarma/render/art/laundry.js";
import { emptyLaundry, laundryOf } from "../../SowiaFarma/sim/laundry.js";
import { laundryIcon, sortBinIcon, wishIcon } from "../../SowiaFarma/ui/svg-icons.js";
import { drawSvg, fill, item } from "../kit.js";
import { DAY, FARMA, drawIcon, farmState, farmaScene, inTiles, items } from "./farma-kit.js";

const SQUARE = [130, 130];
const BACK = "#fff6e3";
// Podłoga pralni (biało-miętowa kratka) — tło pojedynczych rysunków ze sklepu.
const FLOOR = "#eefaf5";
const GRASS = "#a6dc86";

// ---------- Stan pralni do scen ----------

/** Kosz `id` klienta `who` z rzeczami `items` (domyślnie na ladzie, termin za 2 dni). */
const basket = (id, who, items, extra = {}) => ({
  id,
  who,
  day: DAY.lato,
  due: DAY.lato + 2,
  items,
  wants: { iron: false, scent: null, mend: false },
  sorted: 0,
  stage: "lada",
  done: { iron: false, scent: false, mend: false },
  big: false,
  rainbow: false,
  ...extra,
});

/**
 * Stan farmy z odnowioną pralnią: `levels` — urządzenia, `change(laundry, state)` — kosze i maszyny (po dopasowaniu
 * miejsc maszyn do poziomów), `weather` — pogoda dnia (widać ją w oknach i na podwórku), `second` — Drugi sznurek.
 */
const laundryFarm = (levels = {}, change = null, { weather = "slonce", day = DAY.lato, second = false } = {}) =>
  farmState({ dom: 2, pralnia: 1, ...levels }, (state) => {
    state.day = day;
    state.weather.today = weather;
    state.pralnia = { ...emptyLaundry(), secondLine: second };
    const laundry = laundryOf(state);
    change?.(laundry, state);
    laundry.next = laundry.baskets.length + 1;
    laundryOf(state);
  });

/** Kosz w maszynie: `machine` ("pralka" | "sznurek" | "suszarka"), miejsce `index`, `left` — ile sekund zostało. */
const put = (laundry, machine, index, id, left) => {
  laundry.machines[machine][index] = { basket: id, left };
};

const ALL_LEVELS = Object.freeze({
  pralka: 4,
  pralki: 2,
  suszarka: 2,
  maszyna: 1,
  lada: 2,
  zelazko: 2,
  szyld: 1,
  sznurek: 2,
  trybik: 1,
  zebatka: 1,
  srubka: 1,
});

/** Wycinek pralni: `look` — środek kadru (null — cała pralnia z Sówką przy drzwiach), `size` — ile kafelków widać. */
const inside =
  (state, look = null, size = [LAUNDRY_W, HOUSE_H]) =>
  (context, w, h) =>
    farmaScene(context, w, h, {
      scene: laundryScene(state.levels, { lines: state.pralnia.secondLine ? 2 : 1 }),
      state,
      look,
      at: look ? null : { x: 2, y: HOUSE_H - 2 },
      minWorld: { width: size[0], height: size[1] },
    });
// Rozmiar karty w pikselach z rozmiaru w kafelkach (30 px na kafelek); `WHOLE` — cała Pralnia.
const cardOf = (size, scale = 30) => [Math.round(size[0] * scale), Math.round(size[1] * scale)];
const WHOLE = cardOf([LAUNDRY_W, HOUSE_H]);

// Pralnia na start (zaraz po odnowieniu): balia, deska z żelazkiem z duszą, mała lada, sznurek z 3 miejscami.
const startFarm = laundryFarm({}, (laundry) => {
  laundry.baskets.push(
    basket("k1", "klementyna", ["fartuch", "chusta", "skarpetki"], { due: DAY.lato + 3 }),
    basket("k2", "henio", ["czapka", "koszula", "recznik"], { due: DAY.lato }),
    basket("k3", "pola", ["kombinezon", "skarpetki", "podkoszulek"], { stage: "pranie", sorted: 0 }),
    basket("k4", "flora", ["sukienka", "szalik", "poszewka"], { stage: "suszenie", sorted: 0 }),
  );
  put(laundry, "pralka", 0, "k3", 9);
  put(laundry, "sznurek", 1, "k4", 4);
});

// Pralnia w połowie rozbudowy: Szybka pralka i druga pralka, Suszarka bębnowa, Większa lada, maszyna do szycia,
// żelazko parowe na desce, szyld, Dłuższy sznurek.
const middleFarm = laundryFarm(
  { pralka: 2, pralki: 1, suszarka: 1, maszyna: 1, lada: 1, zelazko: 1, szyld: 1, sznurek: 1 },
  (laundry) => {
    laundry.baskets.push(
      basket("k1", "bartek", ["koszula", "fartuch", "obrus"]),
      basket("k2", "ola", ["szalik", "sweterek", "chusta"], { due: DAY.lato - 1 }),
      basket("k3", "bogna", ["fartuch", "chusta", "kombinezon"], { stage: "gotowe", sorted: 0 }),
      basket("k4", "klementyna", ["obrusKwiaty", "recznik", "skarpetki"], { stage: "pranie", sorted: 0 }),
      basket("k5", "henio", ["czapka", "koszula", "podkoszulek"], { stage: "mokre", sorted: 0 }),
      basket("k6", "pola", ["kombinezon", "czapka", "skarpetki"], { stage: "suszenie", sorted: 0 }),
      basket("k7", "flora", ["sukienka", "poszewka", "szalik"], { stage: "suszenie", sorted: 0 }),
    );
    put(laundry, "pralka", 0, "k4", 5);
    put(laundry, "pralka", 1, "k5", 0);
    put(laundry, "suszarka", 0, "k6", 4);
    put(laundry, "sznurek", 2, "k7", 6);
  },
);

// Pralnia w pełni rozbudowana: trzy Tęczowe pralki, Szafa suszarnicza, Lada z półkami (8 koszy), magiel, maszyna,
// najdłuższy sznurek i Drugi sznurek, trzy sowy-roboty (Trybik pracuje, Zębatka się zacięła, Śrubka śpi).
const fullFarm = laundryFarm(
  ALL_LEVELS,
  (laundry) => {
    const who = ["klementyna", "henio", "pola", "bartek", "flora", "ola", "bogna"];
    const looks = [
      ["obrus", "obrusKwiaty", "obrus"],
      ["czapka", "koszula", "recznik"],
      ["kombinezon", "skarpetki", "podkoszulek"],
      ["koszula", "fartuch", "poszewka"],
      ["sukienka", "szalik", "chusta"],
      ["szalik", "sweterek", "skarpetki"],
      ["fartuch", "chusta", "kombinezon"],
    ];
    who.forEach((id, index) =>
      laundry.baskets.push(
        basket(`k${index + 1}`, id, looks[index], {
          due: DAY.lato + (index % 3) - 1,
          big: index === 0,
          stage: index === 1 ? "gotowe" : "lada",
        }),
      ),
    );
    laundry.baskets.push(
      basket("k8", "henio", ["podkoszulek", "recznik", "koszula"], { stage: "pranie", sorted: 0 }),
      basket("k9", "pola", ["sweterek", "szalik", "chusta"], { stage: "suszenie", sorted: 0 }),
      basket("k10", "flora", ["sukienka", "poszewka", "recznik"], { stage: "suszenie", sorted: 0 }),
      basket("k11", "ola", ["szalik", "skarpetki", "czapka"], { stage: "suszenie", sorted: 0 }),
      basket("k12", "bartek", ["koszula", "fartuch", "obrus"], { stage: "suszenie", sorted: 0 }),
    );
    put(laundry, "pralka", 0, "k8", 2);
    put(laundry, "suszarka", 0, "k9", 3);
    put(laundry, "suszarka", 1, "k10", 2);
    put(laundry, "sznurek", 0, "k11", 6);
    put(laundry, "sznurek", 7, "k12", 3);
  },
  { second: true },
);
fullFarm.pralnia.robots = {
  trybik: { wound: DAY.lato, jam: 0 },
  zebatka: { wound: DAY.lato, jam: 1 },
};

// Podwórko: sznurki z praniem w deszczu, w śniegu i w słońcu (dwa najdłuższe sznurki), porwana skarpetka.
const yardFarm = (weather, day = DAY.lato, extra = {}) =>
  laundryFarm(
    { sznurek: 2, ...extra.levels },
    (laundry) => {
      laundry.baskets.push(
        basket("k1", "flora", ["sukienka", "poszewka"], { stage: "suszenie", sorted: 0 }),
        basket("k2", "henio", ["czapka", "koszula"], { stage: "suszenie", sorted: 0 }),
        basket("k3", "ola", ["szalik", "skarpetki"], { stage: "suszenie", sorted: 0 }),
        basket("k4", "bartek", ["fartuch", "recznik"], { stage: "suszenie", sorted: 0 }),
      );
      const dries = !["deszcz", "burza", "snieg"].includes(weather);
      put(laundry, "sznurek", 0, "k1", dries ? 7 : null);
      put(laundry, "sznurek", 1, "k2", dries ? 4 : null);
      put(laundry, "sznurek", 3, "k3", dries ? 2 : null);
      if (extra.second) put(laundry, "sznurek", 6, "k4", dries ? 8 : null);
      extra.change?.(laundry);
    },
    { weather, day, second: Boolean(extra.second) },
  );
const YARD_LOOK = { x: LAUNDRY_YARD + 3.9, y: 4.7 };
const YARD_SIZE = [8.2, 6.4];
// Sam sklep pralni (bez podwórka) — rozbudowa urządzeń.
const SHOP_SIZE = [LAUNDRY_YARD + 0.6, HOUSE_H];
const SHOP_LOOK = { x: SHOP_SIZE[0] / 2, y: HOUSE_H / 2 };
const DOOR_LOOK = { x: LAUNDRY_YARD + 0.4, y: 4.9 };
const DOOR_SIZE = [5.2, 5.6];

// ---------- Pojedyncze rysunki ----------

/** Rysunek w kafelku `unit` px na środku okienka (tło `back`), `lift` — przesunięcie kafelka w górę (px). */
const tile =
  (draw, { back = FLOOR, unit = 100, lift = 0 } = {}) =>
  (context, w, h) => {
    fill(context, w, h, back);
    inTiles(context, (w - unit) / 2, (h - unit) / 2 - lift, unit, () => draw(context));
  };

// Karta działu Pralni (klucz `farma:pralnia:…`).
const picture = (key, name, what, when, draw, size = SQUARE) =>
  item(`farma:pralnia:${key}`, name, what, when, FARMA, draw, { size });

/** Ikona z malarza przedmiotów (klucz gry `source`) na kremowym tle. */
const iconItem = (key, source, name, what, when) =>
  picture(key, name, what, when, (context, w, h) => {
    fill(context, w, h, BACK);
    drawIcon(context, w, h, items.canvasFor(source, 200), 104);
  });

/** Rysowana ikonka SVG pralni (ui/svg-icons.js). */
const svgItem = (key, name, what, when, text) =>
  picture(key, name, what, when, async (context, w, h) => {
    fill(context, w, h, BACK);
    await drawSvg(context, text, w, h, { pad: 22 });
  });

// Wygląd rzeczy do prania (render/art/laundry.js — CLOTHES_LOOK).
const CLOTHES_WHAT = Object.freeze({
  koszula: "Kremowa koszula z krótkimi rękawami i rzędem guziczków.",
  podkoszulek: "Biały podkoszulek z krótkimi rękawkami i jasnoliliowym kołnierzykiem.",
  recznik: "Biały ręcznik w dwa błękitne paski.",
  obrus: "Kremowy obrus z jasnoliliowym brzegiem.",
  poszewka: "Biała poszewka na poduszkę w dwie złote gwiazdki.",
  skarpetki: "Para różowych skarpetek w białe paski.",
  obrusKwiaty: "Żółty obrus w różowe kwiatki.",
  fartuch: "Zielony fartuch z szelką na szyję i białą kieszonką.",
  czapka: "Niebieska czapka z okrągłym rondem i guziczkiem na czubku.",
  kombinezon: "Pomarańczowy kombinezon roboczy z żółtą kieszonką na piersi.",
  sweterek: "Lawendowy sweterek w ciemniejsze lawendowe paski.",
  szalik: "Długi różowy szalik w białe paski.",
  chusta: "Błękitna trójkątna chusta w białe kropki.",
  sukienka: "Jasnoróżowa sukienka rozszerzana ku dołowi.",
});
const WASH_NAMES = Object.freeze({ biale: "białe", kolorowe: "kolorowe", delikatne: "delikatne" });
const CLOTHES_WHEN =
  "W Pralni pod Bąbelkiem: na wierzchu kosza na ladzie, w balii albo pralce (mokra), na sznurku, w suszarce, w minigrze sortowania i na desce do prasowania (największa płaska rzecz z kosza).";

/** Kosz na ladzie (tło podłogi): `options` jak w grze — karteczka, gotowe pranie, Wielkie pranie. */
const basketPicture = (items, options) => (context, w, h) => {
  fill(context, w, h, FLOOR);
  inTiles(context, (w - 110) / 2, (h - 110) / 2 - 6, 110, () =>
    drawBasket(context, 0.5, 0.92, 0.82, { items, ...options }),
  );
};

// Wygląd sów-robotów (render/art/laundry.js — drawRobot).
const ROBOT_WHEN = Object.freeze({
  trybik: "przy suszarce",
  zebatka: "przy desce do prasowania",
  srubka: "przy ladzie",
});
const ROBOT_COLOR = Object.freeze({ trybik: "miętowa", zebatka: "różowa", srubka: "lawendowa" });

// ---------- Ikony urządzeń w sklepach ----------

const GEAR = [
  ...WASHERS.slice(1).map((washer, index) => [
    `pralka-${index + 1}`,
    washer.name,
    [
      "Biała pralka z okrągłym bębnem z wodą i panelem z przyciskami.",
      "Błękitna pralka z okrągłym bębnem i żółtym piorunkiem na panelu.",
      "Miętowa pralka z okrągłym bębnem i trzema bańkami mydlanymi na górze.",
      "Kremowa pralka z okrągłym bębnem i kolorowym, tęczowym paskiem na panelu.",
    ][index],
    `W Warsztacie Pójdźki — ulepszenie „pralka” (${index + 1}. poziom, zamiast balii)${index ? "; w Pralni pralki pod tylną ścianą wyglądają tak samo" : ""}.`,
  ]),
  [
    "pralki",
    "Druga i Trzecia pralka",
    "Dwie białe pralki obok siebie, jedna trochę niżej.",
    "W Warsztacie Pójdźki — druga i trzecia pralka (gdy zamiast balii stoi pralka).",
  ],
  ...DRYERS.slice(1).map((dryer, index) => [
    `suszarka-${index + 1}`,
    dryer.name,
    index
      ? "Wysoka brzoskwiniowa szafa z dwiema szklanymi szybkami i kratką na górze."
      : "Lawendowa skrzynka z okrągłymi drzwiczkami jak w pralce, pokrętłem i czerwoną lampką.",
    `W Warsztacie Pójdźki — ulepszenie „suszarka” (${index + 1}. poziom); potem w Pralni pod tylną ścianą.`,
  ]),
  [
    "maszyna",
    "Maszyna do szycia",
    "Różowa maszyna do szycia na stoliku, z kołem z boku, szpulką nici na górze i igłą nad materiałem w kratkę.",
    "W Warsztacie Pójdźki (od 3. Rangi Miasteczka); potem w Pralni na środku sklepu — cerowanie.",
  ],
  ...UPGRADES.lada.names
    .slice(1)
    .map((name, index) => [
      `lada-${index + 1}`,
      name,
      index
        ? "Drewniana lada z dwoma koszami z praniem, nad nią półka z kolejnymi dwoma koszami."
        : "Drewniana lada z frontem z desek i dwoma wiklinowymi koszami z praniem.",
      "W Stolarni Puchacza Bartka — ulepszenie „lada” (więcej koszy naraz).",
    ]),
  [
    "szyld",
    "Szyld z bąbelkiem",
    "Wielka bańka mydlana, a w niej bęben pralki z wodą i złota gwiazdka; obok dwie małe bańki.",
    "W Stolarni Puchacza Bartka (szyld nad drzwiami pralni — +1 kosz dziennie).",
  ],
  ...UPGRADES.sznurek.names
    .slice(1)
    .map((name, index) => [
      `sznurek-${index + 1}`,
      name,
      `Dwa drewniane słupki ze sznurkiem, na nim ${index ? "pięć" : "cztery"} rzeczy przypięte klamerkami (koszula, skarpetki, ręcznik, sukienka${index ? ", czapka" : ""}).`,
      "W Stolarni Puchacza Bartka — ulepszenie „sznurek” (dłuższy sznurek na podwórku pralni, więcej koszy schnie naraz).",
    ]),
  ...IRONS.map((iron, index) => [
    ["zelazko", "zelazko-parowe", "magiel"][index],
    iron.name,
    [
      "Szare żelazko z różową rączką i rozżarzonym pomarańczowym okienkiem z boku.",
      "Szare żelazko z błękitnym zbiorniczkiem wody i trzema obłoczkami pary przy czubku.",
      "Drewniany magiel z dwoma wałkami, korbą z kołem i stosikiem złożonego gładkiego prania.",
    ][index],
    index
      ? "W Kuźni Kozy Bogny — ulepszenie żelaza do Pralni; potem w Pralni na desce do prasowania (magiel — zamiast deski)."
      : "W Kuźni Kozy Bogny (żelazko, od którego zaczyna Pralnia — do porównania z lepszym).",
  ]),
  ...ROBOT_IDS.map((id) => [
    id,
    `Sowa-robot ${ROBOTS[id].name}`,
    `${ROBOT_COLOR[id][0].toUpperCase()}${ROBOT_COLOR[id].slice(1)} blaszana sówka przy pracy: świecące oczy-lampki, nity na brzuszku, sprężynka zamiast czubka, kluczyk z boku i obłoczek pary.`,
    `W Warsztacie Pójdźki (budowa z rudy z kopalni) i w oknie Pralni (wiersz robota z przyciskiem „Nakręć”); ${ROBOTS[id].name} ${ROBOTS[id].task}.`,
  ]),
];

// ---------- Minigra prasowania (ui/laundry-games.js: płótno 3 × 2,1) ----------

const IRON_W = 3;
const IRON_H = 2.1;
const CREASES = [
  [1.2, 0.8, -0.4, 2],
  [1.8, 0.75, 0.3, 2],
  [1.35, 1.3, 0.2, 1],
  [1.85, 1.35, -0.5, 2],
  [1.55, 1.05, 0.55, 0],
];
// Minigra prasowania jak w ui/laundry-games.js: deska w kropki, koszula z zagnieceniami, żelazko (z parą).
function ironGame(context, w, h, { steamy = false } = {}) {
  const unit = w / IRON_W;
  context.save();
  context.scale(unit, unit);
  // Deska: różowy pokrowiec w białe kropki (jak w minigrze).
  context.fillStyle = "#ffd1e3";
  context.fillRect(0, 0, IRON_W, IRON_H);
  context.fillStyle = "#ffffff";
  for (let y = 0.15; y < IRON_H; y += 0.3)
    for (let x = (y * 10) % 0.6 < 0.3 ? 0.15 : 0.3; x < IRON_W; x += 0.3) {
      context.beginPath();
      context.arc(x, y, 0.025, 0, Math.PI * 2);
      context.fill();
    }
  drawClothing(context, "koszula", IRON_W / 2, IRON_H / 2, 1.6);
  for (const [x, y, angle, left] of CREASES) drawCrease(context, x, y, 0.36, angle, left / 2);
  drawIron(context, 2.35, 1.6, 0.55, { steamy, steam: steamy });
  context.restore();
}

export const SECTION = {
  id: "farma-pralnia",
  title: "Sowia Farma — Pralnia pod Bąbelkiem",
  range: [16000, 16499],
  note: "Pralnia pod Bąbelkiem na ulicy Sowiogrodu (etap 4): odnowiona fasada, wnętrze ze sklepem i podwórkiem, rzeczy do prania, kosze, urządzenia i sowy-roboty. Fasady zabitej deskami z kartką „Wkrótce otwarcie” nie ma w atlasie (grafika tymczasowa). Ikonki osiągnięć pralni i Drugiego sznurka z Sowiego Butiku — w dziale „Dziupla, menu i Butik”.",
  groups: [
    {
      title: "Pralnia na ulicy",
      note: "Wycinki prawdziwej sceny Sowiogrodu (lato).",
      items: [
        picture(
          "fasada",
          "Pralnia pod Bąbelkiem",
          "Miętowy budynek w jaśniejsze kafelki jak w łazience, z liliowym dachem i białą pianką bąbelków pod okapem; szyld „Pralnia pod Bąbelkiem” z bańkami, dwa okrągłe okna jak bębny pralki, fioletowe drzwi z okienkiem i złotą klamką, różowe wiaderko z pianą; z rurki-komina na dachu ulatują bańki mydlane.",
          "Na ulicy Sowiogrodu (między Kuźnią a Placem wędrowców) po odnowieniu pralni w Stolarni Bartka — stuknięcie drzwi wchodzi do środka.",
          (context, w, h) =>
            farmaScene(context, w, h, {
              scene: TOWN,
              look: { x: LAUNDRY.x + LAUNDRY.w / 2, y: 2.7 },
              minWorld: { width: 5.2, height: 5.4 },
              state: farmState({ pralnia: 1 }),
            }),
          [260, 270],
        ),
        picture(
          "fasada-szyld",
          "Pralnia z szyldem z bąbelkiem",
          "Ta sama pralnia; na lewym końcu tabliczki z nazwą wielka bańka z bębnem pralki i złotą gwiazdką.",
          "Na ulicy Sowiogrodu po kupieniu szyldu w Stolarni Bartka (+1 kosz dziennie).",
          (context, w, h) =>
            farmaScene(context, w, h, {
              scene: TOWN,
              look: { x: LAUNDRY.x + LAUNDRY.w / 2, y: 2.7 },
              minWorld: { width: 5.2, height: 5.4 },
              state: farmState({ pralnia: 1, szyld: 1 }),
            }),
          [260, 270],
        ),
      ],
    },
    {
      title: "Wnętrze pralni",
      note: "Cała pralnia (22 × 9 kafelków, przewijana w bok) rysowana prawdziwym rendererem świata Farmy: z lewej sklep, w środku ściana z drzwiami tarasowymi, z prawej podwórko ze sznurkami.",
      items: [
        picture(
          "wnetrze",
          "Pralnia na start",
          "Miętowa ściana w kafelki z dwoma okrągłymi oknami (pogoda dnia) i szyldem „Pralnia pod Bąbelkiem”, rura z różowymi kranikami, podłoga w biało-miętową kratkę; z lewej drewniana lada z koszami (karteczki z terminem), balia z tarką z pianą w trakcie prania, deska do prasowania w różowe kropki z żelazkiem z duszą, kwiatek w doniczce; ściana z drzwiami tarasowymi, za nią taras i podwórko z płotkiem i trawą, sznurek z praniem na 3 miejsca (kółko postępu suszenia), Sówka przy drzwiach na ulicę.",
          "Po odnowieniu pralni — wejście drzwiami z ulicy Sowiogrodu.",
          inside(startFarm),
          WHOLE,
        ),
        picture(
          "wnetrze-rozbudowane",
          "Pralnia w połowie rozbudowy",
          "Większa lada z krótką półką, dwie błękitne Szybkie pralki (w jednej piana i kółko postępu, w drugiej mokre pranie i znaczek „gotowe”), lawendowa Suszarka bębnowa z kręcącym się praniem, maszyna do szycia, deska z żelazkiem parowym; kosz po terminie z różową karteczką, gotowy kosz z równym stosikiem i znaczkiem „gotowe”.",
          "Po ulepszeniach w Warsztacie Pójdźki, Stolarni Bartka i Kuźni Kozy Bogny.",
          inside(middleFarm, SHOP_LOOK, SHOP_SIZE),
          cardOf(SHOP_SIZE),
        ),
        picture(
          "wnetrze-pelne",
          "Pralnia w pełni rozbudowana",
          "Lada z półkami pełna koszy (pierwszy — Wielkie pranie z różową wstążką), trzy kremowe Tęczowe pralki z tęczowym paskiem, brzoskwiniowa Szafa suszarnicza z dwoma praniami za szybkami, magiel zamiast deski, maszyna do szycia i trzy sowy-roboty: miętowy Trybik pracuje (świecące oczy, para), różowa Zębatka się zacięła (iskierka nad głową), lawendowa Śrubka śpi („Zzz”).",
          "Gdy Sówka kupi wszystkie urządzenia pralni, trzy sowy-roboty i Drugi sznurek z Sowiego Butiku.",
          inside(fullFarm, SHOP_LOOK, SHOP_SIZE),
          cardOf(SHOP_SIZE),
        ),
        picture(
          "drzwi-tarasowe",
          "Ściana z drzwiami tarasowymi",
          "Pas miętowego muru między sklepem a podwórkiem, w nim stałe szyby w białej ramie i dwa otwarte szklane skrzydła drzwi tarasowych ze złotymi uchwytami; między nimi przejście z szyną w podłodze, w sklepie różowa wycieraczka z bąbelkiem, po stronie podwórka drewniany taras z desek.",
          "W pralni na granicy sklepu i podwórka (od 15 grudnia 2026) — Sówka przechodzi tylko przez drzwi, nie przez ścianę.",
          inside(startFarm, DOOR_LOOK, DOOR_SIZE),
          cardOf(DOOR_SIZE, 50),
        ),
        picture(
          "podworko-slonce",
          "Podwórko z dwoma sznurkami",
          "Podwórko w słońcu: niebieskie niebo nad płotkiem, trawa z kwiatkami, dwa najdłuższe sznurki na słupkach jeden pod drugim; pranie przypięte klamerkami kołysze się na wietrze, nad każdym praniem zielone kółko postępu suszenia.",
          "Na podwórku pralni z Najdłuższym sznurkiem ze Stolarni i Drugim sznurkiem z Sowiego Butiku.",
          inside(yardFarm("slonce", DAY.lato, { second: true }), YARD_LOOK, YARD_SIZE),
          cardOf(YARD_SIZE, 40),
        ),
        picture(
          "podworko-deszcz",
          "Podwórko w deszczu",
          "Szare niebo z chmurami, ukośne błękitne kreski deszczu nad podwórkiem; pranie na sznurku jest ciemniejsze (mokre), a nad nim zamiast kółka postępu niebieska kropelka — nie schnie.",
          "Na podwórku pralni w deszcz i burzę (od 15 grudnia 2026 pranie na sznurku wtedy nie schnie — czeka na pogodę albo na suszarkę).",
          inside(yardFarm("deszcz"), YARD_LOOK, YARD_SIZE),
          cardOf(YARD_SIZE, 40),
        ),
        picture(
          "podworko-snieg",
          "Podwórko w śniegu",
          "Zimowe podwórko: białe płatki śniegu z konturem opadają nad sznurkiem, mokre pranie z niebieską kropelką.",
          "Na podwórku pralni, gdy pada śnieg (pranie na sznurku nie schnie).",
          inside(yardFarm("snieg", DAY.zima), YARD_LOOK, YARD_SIZE),
          cardOf(YARD_SIZE, 40),
        ),
        picture(
          "skarpetka",
          "Porwana skarpetka",
          "Jedna różowa skarpetka leży na trawie podwórka i kołysze się na wietrze, obok migają dwie żółte gwiazdki.",
          "W wietrzny dzień, gdy wiatr porwie skarpetkę ze sznurka — stuknięcie skarpetki i Sówka ją łapie (gdyby została do wieczora, w nocy wraca do kosza sama).",
          inside(
            yardFarm("wiatr", DAY.lato, {
              change: (laundry) => (laundry.sock = { basket: "k3", x: LAUNDRY_YARD + 5, y: 7 }),
            }),
            { x: LAUNDRY_YARD + 5.5, y: 6.9 },
            [3, 2.6],
          ),
          cardOf([3, 2.6], 50),
        ),
      ],
    },
    {
      title: "Rzeczy do prania",
      note: "Każdy kosz ma 4–8 rzeczy z szafy klienta (Wielkie pranie — 8 obrusów). Ten sam rysunek w koszu, w pralce, na sznurku i na desce do prasowania.",
      items: [
        ...CLOTHES_IDS.map((id) =>
          picture(
            `rzecz:${id}`,
            CLOTHES[id].name,
            `${CLOTHES_WHAT[id]} Pranie ${WASH_NAMES[CLOTHES[id].wash]}.`,
            CLOTHES_WHEN,
            tile((context) => drawClothing(context, id, 0.5, 0.5, 0.8)),
          ),
        ),
        picture(
          "rzecz-mokra",
          "Mokre pranie",
          "Ta sama rzecz w ciemniejszym kolorze, z niebieską kropelką (tu koszula).",
          "W balii albo pralce po praniu i na sznurku, dopóki nie wyschnie (w deszcz i śnieg — aż przestanie padać).",
          tile((context) => drawClothing(context, "koszula", 0.5, 0.5, 0.8, { wet: true })),
        ),
        picture(
          "skarpetka-jedna",
          "Jedna skarpetka",
          "Pojedyncza różowa skarpetka z białym ściągaczem.",
          "Skarpetka porwana przez wiatr — na trawie podwórka pralni.",
          tile((context) => drawClothing(context, "skarpetki", 0.5, 0.5, 0.8, { angle: 0.6, single: true }), {
            back: GRASS,
          }),
        ),
      ],
    },
    {
      title: "Kosze",
      note: "Kosze stoją na ladzie (4, 6 albo 8 miejsc); na wierzchu do 3 rzeczy z kosza, z boku karteczka z terminem.",
      items: [
        picture(
          "kosz-czas",
          "Kosz z praniem — na czas",
          "Wiklinowy kosz z trzema rzeczami na wierzchu i zieloną karteczką z boku.",
          "Na ladzie w pralni, gdy do terminu zostało więcej niż dzień.",
          basketPicture(["sweterek", "koszula", "skarpetki"], { tag: "#c8f0c0" }),
        ),
        picture(
          "kosz-dzis",
          "Kosz — termin dziś",
          "Ten sam kosz z żółtą karteczką.",
          "Na ladzie w ostatnim dniu terminu.",
          basketPicture(["czapka", "recznik", "fartuch"], { tag: "#fff1a8" }),
        ),
        picture(
          "kosz-po",
          "Kosz po terminie",
          "Ten sam kosz z różową karteczką.",
          "Na ladzie po terminie (zapłata niższa).",
          basketPicture(["szalik", "chusta", "sukienka"], { tag: "#ffc2d1" }),
        ),
        picture(
          "kosz-gotowy",
          "Kosz gotowy do wydania",
          "Kosz z równym stosikiem złożonego, wyprasowanego prania przewiązanym kokardką; nad nim zielony znaczek „gotowe” z ptaszkiem.",
          "Na ladzie, gdy pranie jest gotowe — „Dalej” wydaje kosz klientowi (albo Bartek zawozi go wózkiem).",
          (context, w, h) => {
            basketPicture(["koszula", "obrus", "recznik"], { tag: "#c8f0c0", ready: true })(context, w, h);
            inTiles(context, (w - 110) / 2, (h - 110) / 2 - 6, 110, () => readyBadge(context, 0.5, 0.2, 0));
          },
        ),
        picture(
          "kosz-wielki",
          "Kosz Wielkiego prania",
          "Kosz pełen obrusów z różową wstążką przez przód i dużą różową kokardą z lewej.",
          "Dzień po festynie, gdy gospodarz festynu przynosi do pralni Wielkie pranie (8 obrusów, termin 2 dni, zapłata podwójna).",
          basketPicture(["obrus", "obrusKwiaty", "obrus"], { tag: "#c8f0c0", big: true }),
        ),
      ],
    },
    {
      title: "Urządzenia i znaczki w pralni",
      items: [
        picture(
          "balia",
          "Balia z tarką",
          "Drewniana balia z metalowymi obręczami i tarką do prania opartą o brzeg.",
          "W pralni pod tylną ścianą na start (zanim Sówka kupi pralkę w Warsztacie Pójdźki).",
          tile((context) => drawTub(context, 0, 0.25), { unit: 64 }),
        ),
        picture(
          "balia-pranie",
          "Balia w trakcie prania",
          "Ta sama balia pełna piany z bańkami mydlanymi.",
          "Gdy w balii pierze się kosz (nad balią kółko postępu).",
          tile((context) => drawTub(context, 0, 0.25, { washing: true, time: 0.6 }), { unit: 64 }),
        ),
        picture(
          "pralka-pranie",
          "Pralka w trakcie prania",
          "Miętowa Bąbelkowa pralka z pianą i bańkami w bębnie.",
          "Gdy w pralce pierze się kosz (każda pralka pierze tak samo, szybsza — krócej).",
          tile((context) => drawWasher(context, 0, 0.25, 3, { washing: true, time: 0.6 }), { unit: 64 }),
        ),
        picture(
          "deska",
          "Deska do prasowania",
          "Deska w różowy pokrowiec w białe kropki na skrzyżowanych nóżkach, na niej żelazko z duszą z rozżarzonym okienkiem.",
          "W pralni na środku sklepu (stuknięcie — minigra prasowania, gdy klient prosi o prasowanie).",
          tile((context) => drawIroningBoard(context, -0.5, 0.15, 2), { unit: 64, lift: -6 }),
          [150, 110],
        ),
        picture(
          "deska-parowa",
          "Deska z żelazkiem parowym",
          "Ta sama deska z żelazkiem parowym: błękitny zbiorniczek i obłoczek pary.",
          "W pralni po kupieniu żelazka parowego w Kuźni Kozy Bogny.",
          tile((context) => drawIroningBoard(context, -0.5, 0.15, 2, { steamy: true }), { unit: 64, lift: -6 }),
          [150, 110],
        ),
        picture(
          "gotowe",
          "Znaczek „gotowe”",
          "Zielone kółko z białym ptaszkiem i konturem (podskakuje).",
          "Nad balią albo pralką z upranym, mokrym praniem i nad gotowym koszem na ladzie.",
          tile((context) => readyBadge(context, 0.5, 0.5, 0)),
        ),
        picture(
          "postep",
          "Kółko postępu",
          "Jasne kółko z konturem i zielonym łukiem — im dalej, tym bliżej końca.",
          "Nad balią i pralką w trakcie prania, nad suszarką i nad praniem na sznurku w trakcie suszenia.",
          tile((context) => progressRing(context, 0.5, 0.5, 0.3, 0.65)),
        ),
        picture(
          "banka",
          "Bańka mydlana",
          "Jasnoniebieskie kółko z konturem i białym błyskiem.",
          "Nad pralnią na ulicy (ulatują z komina), na szyldzie pralni, w balii i pralce w trakcie prania.",
          tile((context) => bubble(context, 0.5, 0.5, 0.3)),
        ),
        ...ROBOT_IDS.flatMap((id) => [
          picture(
            `robot:${id}:spi`,
            `${ROBOTS[id].name} — śpi`,
            `${ROBOT_COLOR[id][0].toUpperCase()}${ROBOT_COLOR[id].slice(1)} blaszana sówka z zamkniętymi oczami-lampkami i literkami „Zzz”.`,
            `W pralni ${ROBOT_WHEN[id]} — rano, zanim Sówka ${ROBOTS[id].she ? "ją" : "go"} nakręci (stuknięcie albo „Nakręć” w oknie Pralni).`,
            tile((context) => drawRobot(context, 0, 0, ROBOTS[id], { mode: "spi" }), { unit: 100, lift: 6 }),
          ),
          picture(
            `robot:${id}:zaciety`,
            `${ROBOTS[id].name} — ${ROBOTS[id].she ? "zacięta" : "zacięty"}`,
            `Ta sama sówka z oczami-krzyżykami i żółtą iskierką nad głową.`,
            `W pralni ${ROBOT_WHEN[id]}, gdy robot się zatnie (raz dziennie może) — stuknięcie albo „Napraw” i pracuje dalej.`,
            tile((context) => drawRobot(context, 0, 0, ROBOTS[id], { mode: "zaciety" }), { unit: 100, lift: 6 }),
          ),
        ]),
      ],
    },
    {
      title: "Minigra prasowania",
      items: [
        picture(
          "prasowanie",
          "Prasowanie — z duszą",
          "Różowy pokrowiec deski w białe kropki, na nim duża koszula z falistymi zagnieceniami (po jednym przejściu żelazka z duszą — bledsze) i żelazko z rozżarzonym okienkiem.",
          "W oknie „Prasowanie” (stuknięcie deski albo „Dalej”, gdy klient prosi o prasowanie) — palec przeciąga żelazko po zagnieceniach.",
          (context, w, h) => ironGame(context, w, h),
          [240, 168],
        ),
        picture(
          "prasowanie-parowe",
          "Prasowanie — żelazko parowe",
          "Ta sama deska z żelazkiem parowym, z którego czubka unoszą się trzy obłoczki pary.",
          "W oknie „Prasowanie” z żelazkiem parowym z Kuźni (jedno przejście na zagniecenie); magiel prasuje sam — bez minigry.",
          (context, w, h) => ironGame(context, w, h, { steamy: true }),
          [240, 168],
        ),
      ],
    },
    {
      title: "Ikony urządzeń pralni",
      note: "Ikony w Warsztacie Pójdźki, Stolarni Bartka i Kuźni Kozy Bogny (lista ulepszeń pralni — dopiero po odnowieniu pralni).",
      items: [
        ...GEAR.map(([id, name, what, when]) => iconItem(`sprzet:${id}`, `sprzet:${id}`, name, what, when)),
        iconItem(
          "nici",
          "nici",
          "Szpulka nici",
          "Drewniana szpulka z błękitną nitką i wbitą igłą.",
          "W Przytulnym Gniazdku (20 Dziupaków), w plecaku i skrzyni — do cerowania maszyną do szycia w pralni.",
        ),
      ],
    },
    {
      title: "Ikonki pralni",
      note: "Rysowane ikonki SVG w oknach pralni (zamiast emoji).",
      items: [
        svgItem(
          "ikonka:pralnia",
          "Pralka (Pralnia pod Bąbelkiem)",
          "Miętowa pralka z okrągłym bębnem z wodą, różowym przyciskiem i dwiema bańkami nad nią.",
          "Na mapie — przycisk „Pralnia” (po odnowieniu) i w karcie „Poranek”: nowe kosze, Wielkie pranie, pranie wyschło w nocy.",
          laundryIcon(),
        ),
        ...[
          ["biale", "Koszyk „Białe”", "Biały wiklinowy koszyk z wystającym białym ręcznikiem w błękitny pasek."],
          [
            "kolorowe",
            "Koszyk „Kolorowe”",
            "Kremowy koszyk w różowe, żółte i błękitne paski z wystającą różową skarpetką.",
          ],
          ["delikatne", "Koszyk „Delikatne”", "Lawendowy koszyk z różową chusteczką i różową kokardką."],
        ].map(([bin, name, what]) =>
          svgItem(
            `ikonka:koszyk-${bin}`,
            name,
            what,
            "W minigrze sortowania (okno „Sortowanie”) — przycisk koszyka, do którego trafia rzecz z kosza.",
            sortBinIcon(bin),
          ),
        ),
        ...[
          ["iron", "Życzenie: prasowanie", "Szare żelazko z duszą z różową rączką i pomarańczowym okienkiem."],
          ["scent", "Życzenie: zapach", "Lawendowy kwiatek z żółtym środkiem na łodyżce i różowe falki zapachu."],
          ["mend", "Życzenie: cerowanie", "Igła z różową nitką."],
        ].map(([wish, name, what]) =>
          svgItem(
            `ikonka:zyczenie-${wish}`,
            name,
            what,
            "Na karcie kosza w oknie Pralni — czego chce klient (prasowanie, kwiat do wody, cerowanie maszyną do szycia).",
            wishIcon(wish),
          ),
        ),
      ],
    },
  ],
};
