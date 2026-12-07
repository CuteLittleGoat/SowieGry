// Atlas grafik — dział 12: Sowia Farma — ikony przedmiotów. Narzędzia paska i kilof na każdym poziomie, narzędzia
// za Wypluffki, plecak, nawozy, rzeczy specjalne, łupy z kopalni, skamieniałości, gwiazdki jakości
// i ikony pogody — malarz ikon gry (render/items.js, render/art/items.js), te same obrazki z pamięci co w grze.
// Ikony nasion, sadzonek i plonów — w dziale „Sowia Farma — rośliny”.
import { FERTILIZERS, MINE_ITEMS, PREMIUM_TOOLS, TOOLS } from "../../SowiaFarma/data/items.js";
import { FOSSILS, PICK_NAMES } from "../../SowiaFarma/data/mine.js";
import { WEATHERS, WEATHER_IDS } from "../../SowiaFarma/sim/weather.js";
import { fill, item } from "../kit.js";
import { FARMA, drawIcon, items } from "./farma-kit.js";

const CARD = [130, 130];
const BACK = "#fff6e3";
const PX = 200;

const icon = (key, name, what, when, source) =>
  item(
    `farma:ikona:${key}`,
    name,
    what,
    when,
    FARMA,
    (context, w, h) => {
      fill(context, w, h, BACK);
      drawIcon(context, w, h, source(), 104);
    },
    { size: CARD },
  );

const LEVEL_WORDS = ["zwykły", "miedziany", "srebrny", "złoty", "tęczowy"];
const TOOL_TEXT = {
  konewka: "Konewka z dzióbkiem",
  motyka: "Motyka na trzonku",
  sierp: "Sierp z drewnianą rączką",
  kilof: "Kilof na trzonku",
};
const TOOL_WHEN = {
  konewka: "Na pasku narzędzi i w Warsztacie Pójdźki (ulepszenia).",
  motyka: "Na pasku narzędzi i w Warsztacie Pójdźki (ulepszenia).",
  sierp: "Na pasku narzędzi i w Warsztacie Pójdźki (ulepszenia).",
  kilof: "W kopalni (pasek wyprawy) i w Kuźni Kozy Bogny (ulepszenia).",
};

function toolItems(tool, names) {
  return names.map((name, level) =>
    icon(
      `narzedzie:${tool}:${level}`,
      name,
      `${TOOL_TEXT[tool]} — ${level ? `${LEVEL_WORDS[level]} poziom` : "podstawowy wygląd"}.`,
      level ? `${TOOL_WHEN[tool]} Po ulepszeniu do poziomu ${level}.` : `${TOOL_WHEN[tool]} Od początku gry.`,
      () => items.toolCanvas(tool, level, null, PX),
    ),
  );
}

const PREMIUM_TEXT = {
  "konewka-czajniczek": "Konewka w kształcie czajniczka z iskierką.",
  "konewka-humbak": "Konewka w kształcie humbaka z iskierką.",
  "motyka-zlota": "Złota łopatka-motyka z iskierką.",
  "sierp-ksiezyc": "Sierp w kształcie księżyca z iskierką.",
};

const FERTILIZER_TEXT = {
  kompost: "Worek kompostu z listkiem na etykiecie.",
  ziemia: "Worek ziemi z kropelką na etykiecie.",
  jakosc: "Worek nawozu jakości z gwiazdką.",
  zloty: "Złoty worek nawozu z gwiazdką.",
  wypluffkowy: "Worek nawozu z Sowiego Butiku.",
  teczowy: "Worek z tęczowymi paskami.",
};
const FERTILIZER_WHEN = {
  kompost: "Z kompostownika.",
  wypluffkowy: "Z Sowiego Butiku (Wypluffki).",
  teczowy: "Nagroda (nie do kupienia w sklepie).",
};

const MINE_TEXT = {
  ruda: ["Bryłka rudy", "Z kamieni w kopalni; do Kuźni (ulepszenia kilofa i rzeczy)."],
  krysztal: ["Błyszczący kryształ", "Z kamieni w kopalni; do Kuźni albo na sprzedaż w Kwiaciarni."],
  grzyb: ["Grzyb", "Zbierany na wyprawach (Grzybowa strefa, Ciemny Las); na sprzedaż w Kwiaciarni."],
  pylek: ["Złoty pyłek w woreczku", "Rzadki łup z kopalni; składnik do Kuźni."],
  las: ["Leśny skarb", "Zbierany w Ciemnym Lesie; na sprzedaż w Kwiaciarni."],
  ziele: ["Zioło z groty", "Zbierane w Grocie; na sprzedaż w Kwiaciarni."],
  zamek: ["Zamkowy skarb", "Z lochów zamku; na sprzedaż na targu."],
};

export const SECTION = {
  id: "farma-ikony",
  title: "Sowia Farma — ikony przedmiotów",
  range: [11500, 11999],
  note: "Ikony z plecaka, skrzyni, paska narzędzi, sklepów i targu. Ikony nasion, sadzonek i plonów — w dziale „Sowia Farma — rośliny”; zraszacze i strachy (ta sama grafika co na polu) — w dziale „Sowia Farma — elementy farmy”; rzeczy kopalni (broń, stroje, mikstury) — w dziale „Sowia Farma — stroje i rzeczy wypraw”.",
  groups: [
    {
      title: "Narzędzia",
      note: "Każde narzędzie ma 5 poziomów: zwykły, miedziany, srebrny, złoty i tęczowy.",
      items: [
        ...["konewka", "motyka", "sierp"].flatMap((tool) => toolItems(tool, TOOLS[tool].names)),
        ...toolItems("kilof", PICK_NAMES),
      ],
    },
    {
      title: "Narzędzia z Sowiego Butiku",
      note: "Działają jak lepsze narzędzie przez określoną liczbę użyć.",
      items: Object.entries(PREMIUM_TOOLS).map(([id, info]) =>
        icon(
          `narzedzie:${id}`,
          info.name,
          PREMIUM_TEXT[id],
          `Na pasku narzędzi (zamiast zwykłego narzędzia), po zakupie w Sowim Butiku — przez ${info.uses} użyć.`,
          () => items.toolCanvas(info.tool, info.level, id, PX),
        ),
      ),
    },
    {
      title: "Plecak",
      items: [
        icon(
          "plecak",
          "Plecak",
          "Pomarańczowy plecak z klapą, sprzączką i kieszonką.",
          "Na pasku — otwiera plecak.",
          () => items.bagCanvas("ok", PX),
        ),
        icon(
          "plecak-pelny",
          "Pełny plecak",
          "Ten sam plecak z wystającymi plonami (pęka w szwach).",
          "Gdy plecak jest pełny.",
          () => items.bagCanvas("pelny", PX),
        ),
      ],
    },
    {
      title: "Nawozy",
      items: Object.entries(FERTILIZERS).map(([id, info]) =>
        icon(
          `nawoz:${id}`,
          info.name,
          FERTILIZER_TEXT[id],
          `W plecaku i skrzyni. ${FERTILIZER_WHEN[id] || "Kupowany w Kozim Sklepiku."}`,
          () => items.canvasFor(`nawoz:${id}`, PX),
        ),
      ),
    },
    {
      title: "Rzeczy specjalne",
      items: [
        icon(
          "piorko",
          "Gołębie piórko",
          "Szaroniebieskie piórko.",
          "Zostaje po przepędzeniu gołębia; płaci się nim w Warsztacie za „Hu-hu!”.",
          () => items.canvasFor("piorko", PX),
        ),
        icon(
          "trufla",
          "Trufla",
          "Ciemna, grudkowata trufla.",
          "Zostaje po przepędzeniu dzików; drogo się sprzedaje.",
          () => items.canvasFor("trufla", PX),
        ),
        icon(
          "miod",
          "Słoik miodu",
          "Słoik bursztynowego miodu z białą pokrywką w czerwoną kratkę, etykietką z pszczółką i kroplą miodu na brzegu.",
          "Kupowany na kramie Borsuka Bazylego na Placu wędrowców; dobry prezent (lubią go wszyscy), sprzedaje się na targu.",
          () => items.canvasFor("miod", PX),
        ),
      ],
    },
    {
      title: "Łupy z wypraw",
      items: Object.entries(MINE_ITEMS).map(([key, info]) => {
        const [what, when] = MINE_TEXT[key.split(":")[0]] || ["Łup z wyprawy", "W plecaku po wyprawie."];
        return icon(key, info.name, `${what}: ${info.name.toLowerCase()}.`, when, () => items.canvasFor(key, PX));
      }),
    },
    {
      title: "Skamieniałości",
      note: "Każda skamieniałość trafia się raz i idzie do gabloty w domu. W plecaku i w opisach mają wspólne ikony: kamień ze spiralą albo bursztyn.",
      items: [
        [false, "kamien", "Skamieniałość w kamieniu", "Szary kamień z wyrytą spiralą."],
        [true, "bursztyn", "Skamieniałość w bursztynie", "Złota kropla bursztynu z ciemnym kształtem w środku."],
      ].map(([amber, key, name, what]) => {
        const ids = Object.keys(FOSSILS).filter((id) => Boolean(FOSSILS[id].amber) === amber);
        return icon(
          `skamienialosc:${key}`,
          name,
          `${what} Ikona tych skamieniałości: ${ids.map((id) => FOSSILS[id].name).join(", ")}.`,
          "Po znalezieniu skamieniałości w kopalni (komunikat, kolekcja).",
          () => items.canvasFor(`skamienialosc:${ids[0]}`, PX),
        );
      }),
    },
    {
      title: "Jakość plonów",
      note: "Plon lepszej jakości ma w rogu ikony srebrne albo złote gwiazdki.",
      items: [2, 3].map((quality) =>
        icon(
          `jakosc:${quality}`,
          `Plon ${"★".repeat(quality)}`,
          `Ikona plonu z ${quality === 2 ? "dwiema srebrnymi" : "trzema złotymi"} gwiazdkami (tu: truskawka).`,
          "W plecaku, skrzyni i na targu — gdy plon ma lepszą jakość (nawóz jakości, dobra pogoda).",
          () => items.canvasFor(`plon:truskawka:${quality}`, PX),
        ),
      ),
    },
    {
      title: "Pogoda (ikony)",
      note: "Kółko w kolorze nieba z rysunkiem pogody.",
      items: WEATHER_IDS.map((id) =>
        icon(
          `pogoda:${id}`,
          `Ikona pogody: ${WEATHERS[id].name}`,
          `Rysunek pogody „${WEATHERS[id].name}” na kółku nieba.`,
          "W górnym pasku (pogoda dnia) i w prognozie z anteny.",
          () => items.weatherCanvas(id, PX),
        ),
      ),
    },
  ],
};
