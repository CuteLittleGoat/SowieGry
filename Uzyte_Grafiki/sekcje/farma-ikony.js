// Atlas grafik — dział 12: Sowia Farma — ikony przedmiotów. Narzędzia paska i kilof na każdym poziomie, narzędzia
// za Wypluffki, plecak, nawozy, rzeczy specjalne, łupy z kopalni, skamieniałości, gwiazdki jakości
// i ikony pogody — malarz ikon gry (render/items.js, render/art/items.js), te same obrazki z pamięci co w grze;
// od P9 także rysowane ikonki SVG Farmy zamiast emoji (SowiaFarma/ui/svg-icons.js): Poranek, mapa, serduszka, kopalnia.
// Ikony nasion, sadzonek i plonów — w dziale „Sowia Farma — rośliny”.
import { FERTILIZERS, MINE_ITEMS, PREMIUM_TOOLS, TOOLS } from "../../SowiaFarma/data/items.js";
import { FOSSILS, PICK_NAMES } from "../../SowiaFarma/data/mine.js";
import { WEATHERS, WEATHER_IDS } from "../../SowiaFarma/sim/weather.js";
import {
  abilityIcon,
  boarIcon,
  classIcon,
  compostIcon,
  coverIcon,
  crateIcon,
  forestIcon,
  frozenIcon,
  gemIcon,
  goatIcon,
  greenhouseIcon,
  hammerIcon,
  houseIcon,
  hpHeartIcon,
  lockIcon,
  mapIcon,
  mothIcon,
  pigeonIcon,
  pinIcon,
  placeIcon,
  scarecrowIcon,
  seasonIcon,
  sleepIcon,
  sparkleIcon,
  sproutIcon,
  targetIcon,
  tentIcon,
  townIcon,
  wheatIcon,
  windIcon,
} from "../../SowiaFarma/ui/svg-icons.js";
import { drawSvg, fill, item } from "../kit.js";
import { FARMA, drawIcon, items } from "./farma-kit.js";

const CARD = [130, 130];
const BACK = "#fff6e3";
const PX = 200;

// Karta ikony z malarza przedmiotów gry (`source()` daje płótno) na kremowym tle.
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

/** Rysowana ikonka SVG Farmy (etap P9 — zamiast emoji, `SowiaFarma/ui/svg-icons.js`): `[klucz, nazwa, co, kiedy, svg]`. */
const svgIcon = ([key, name, what, when, text]) =>
  item(
    `farma:ikonka:${key}`,
    name,
    what,
    when,
    FARMA,
    async (context, w, h) => {
      fill(context, w, h, BACK);
      await drawSvg(context, text, w, h, { pad: 22 });
    },
    { size: CARD },
  );

const MORNING = "W podsumowaniu dnia (karta „Poranek”)";
const MORNING_SVG = [
  [
    "kielek",
    "Kiełek",
    "Zielony kiełek z dwoma listkami nad kopczykiem ziemi.",
    `${MORNING}: rośliny urosły.`,
    sproutIcon(),
  ],
  [
    "ksiezyc",
    "Księżyc z „zzz”",
    "Lawendowy księżyc i dwie literki „z”.",
    `${MORNING}: rośliny śpią, bo to nie ich pora roku.`,
    sleepIcon(),
  ],
  [
    "namiot",
    "Namiot festynu",
    "Namiot w różowe pasy z fioletowymi drzwiami i chorągiewką.",
    `${MORNING} w dzień festynu; w kalendarzu w chatce (dzień festynu i notka o festynie).`,
    tentIcon(),
  ],
  ...[
    ["wiosna", "tulipan", "Różowy tulipan z listkiem."],
    ["lato", "słońce", "Złote słońce z ośmioma promieniami."],
    ["jesien", "liść", "Pomarańczowy liść z nerwami."],
    ["zima", "śnieżynka", "Błękitna śnieżynka z białym środkiem."],
  ].map(([id, word, what]) => [
    `pora-${id}`,
    `Nowa pora roku: ${word}`,
    what,
    `${MORNING}, gdy zaczyna się ${{ wiosna: "wiosna", lato: "lato", jesien: "jesień", zima: "zima" }[id]}.${
      id === "zima"
        ? " Od mrozów (Analiza 14) także przy przypomnieniach o mrozie (od 26. dnia jesieni i 1. dnia zimy), a mała — przy nazwie nasion roślin, które przetrwają zimę na polu i w ogrodzie (Kozi Sklepik, plecak)."
        : ""
    }`,
    seasonIcon(id),
  ]),
  [
    "mroz",
    "Mróz w nocy",
    "Zmarznięta roślinka: opadnięte błękitne listki w szronie na kopczyku ziemi, obok biała śnieżynka.",
    `${MORNING}: rano po mroźnej nocy — co zmarzło na polu i w ogrodzie.`,
    frozenIcon(),
  ],
  [
    "kapturek",
    "Słomiany kapturek",
    "Złoty dzwonek ze słomy z dwiema przewiązkami i supełkiem na czubku, z cieniem.",
    `${MORNING}: 1. dnia wiosny — Słomiane kapturki spadły z roślin, które przespały pod nimi zimę.`,
    coverIcon(),
  ],
  [
    "golab",
    "Gołąb",
    "Szary gołąb z opalizującą szyją i pomarańczowymi nóżkami.",
    `${MORNING}: gołębie wydziobały nasiona albo siedzą na polu.`,
    pigeonIcon(),
  ],
  [
    "strach-sowa",
    "Strach-sowa",
    "Brązowa sówka z uszkami na kiju z poprzeczką.",
    `${MORNING}: strach-sowa przegonił gołębie.`,
    scarecrowIcon(),
  ],
  [
    "dzik",
    "Dzik",
    "Głowa dzika z ryjkiem, kłami i grzywką.",
    `${MORNING}: dziki pod płotem albo zaryte grządki.`,
    boarIcon(),
  ],
  [
    "skrzynka",
    "Skrzynka sprzedaży",
    "Drewniana skrzynka ze złotą monetą.",
    `${MORNING}: zarobek ze skrzynki sprzedaży.`,
    crateIcon(),
  ],
  ["mlotek", "Młotek", "Młotek ze złotą iskierką.", `${MORNING}: ulepszenie gotowe.`, hammerIcon()],
  [
    "kompost",
    "Worek kompostu",
    "Brązowy worek ze złotym sznurkiem i zielonym listkiem.",
    `${MORNING}: kompost do odebrania.`,
    compostIcon(),
  ],
  [
    "iskierka",
    "Iskierka",
    "Duża i mała złota gwiazdka-iskierka.",
    `${MORNING}: nowe rośliny w sklepie; w kopalni — wybór Iskierki wyprawy.`,
    sparkleIcon(),
  ],
  [
    "pinezka",
    "Karteczka z pinezką",
    "Karteczka przypięta czerwoną pinezką.",
    `${MORNING}: nowe zamówienia na tablicy w Sowiogrodzie.`,
    pinIcon(),
  ],
  [
    "wiatr",
    "Wiatr z listkami",
    "Dwa błękitne podmuchy wiatru i dwa zielone listki.",
    `${MORNING}: wiatr przywiał dzikie nasiona kwiatów.`,
    windIcon(),
  ],
  [
    "kozka",
    "Kózka Klementyna",
    "Biała główka kózki z różkami, uszkami, bródką i różowym noskiem.",
    `${MORNING}: Klementyna daje coś „na koszt firmy”.`,
    goatIcon(),
  ],
  [
    "tarcza",
    "Tarcza z rzutką",
    "Biało-różowa tarcza z rzutką.",
    "Zadanie od Wujka Romana — w „Poranku” i na mapie (bieżące zadanie).",
    targetIcon(),
  ],
  [
    "las",
    "Las za farmą",
    "Zielony świerczek z brązowym pniem, a obok czerwony grzybek w białe kropki.",
    `${MORNING}: runo i chochliki w Lesie za farmą, odzyskana polana (Tryb Przytulny). Ten sam rysunek na mapie — przycisk „Las za farmą” (od L6).`,
    forestIcon(),
  ],
  [
    "cma",
    "Ćma przy latarence",
    "Błękitna Ćma Piżamowa w białe paski, a obok niej mała żółta latarenka.",
    `${MORNING}: ćmy, które przyleciały w nocy do latarenki w Lesie (Album ciem).`,
    mothIcon(),
  ],
];

const MAP_SVG = [
  ["klos", "Kłos (Farma)", "Złoty kłos pszenicy z listkiem.", "Na mapie — przycisk „Farma”.", wheatIcon()],
  [
    "domek",
    "Domek (Dom)",
    "Domek z czerwonym dachem, kominem, drzwiami i okienkiem.",
    "Na mapie — przycisk „Dom”.",
    houseIcon(),
  ],
  [
    "szklarnia",
    "Szklarnia",
    "Oszklony łuk z ramą i zielonym krzaczkiem w środku.",
    "Na mapie — przycisk „Szklarnia”.",
    greenhouseIcon(),
  ],
  [
    "miasteczko",
    "Domki Sowiogrodu",
    "Dwa domki z fioletowym i czerwonym dachem, z chorągiewką.",
    "Na mapie — przycisk „Sowiogród”.",
    townIcon(),
  ],
  [
    "mapa",
    "Mapa",
    "Złożona mapa z kropkowaną drogą i czerwonym krzyżykiem.",
    "Przycisk mapy w górnym pasku Farmy.",
    mapIcon(),
  ],
];

const HEART_SVG = [
  [
    "serduszko",
    "Serduszko",
    "Czerwone serduszko z białym błyskiem.",
    "Zdrowie Sówki w kopalni (górny pasek), serduszka klasy w Przedsionku, serduszka kózki i serduszka Rangi (festyn, tablica zamówień).",
    hpHeartIcon("full"),
  ],
  [
    "serduszko-polowa",
    "Pół serduszka",
    "Serduszko z czerwoną lewą połową i bladą prawą.",
    "Zdrowie w kopalni i zestaw klasy w Przedsionku, gdy zostaje pół serduszka (np. premia z Sowiego Drzewka).",
    hpHeartIcon("half"),
  ],
  [
    "serduszko-puste",
    "Puste serduszko",
    "Blade serduszko z konturem.",
    "Zdrowie w kopalni — serduszka zgubione na wyprawie.",
    hpHeartIcon("empty"),
  ],
];

const CLASS_SVG = [
  ["wojowniczka", "Wojowniczka", "Błękitna tarcza ze złotym krzyżem."],
  ["czarodziejka", "Czarodziejka", "Fioletowa różdżka ze złotą gwiazdką i iskierką."],
  ["poszukiwaczka", "Poszukiwaczka skarbów", "Złoty kompas z czerwono-szarą igłą."],
  ["astronautka", "Sowa-Astronautka", "Biało-czerwona rakieta z okienkiem i płomieniem."],
  ["piratka", "Sowa-Piratka", "Czarna piracka flaga z czaszką na maszcie."],
  ["ogrodniczka", "Sowa-Ogrodniczka-Ninja", "Ciemna maska ninja z jasnym pasem na oczy i zieloną opaską."],
  ["postapo", "Sowa z Pustkowia", "Strzelba z drewnianą kolbą i lejkowatą lufą, z której wystaje skarpetka."],
];
const PLACE_SVG = [
  ["kopalnia", "Kopalnia", "Kilof z szarym obuchem."],
  ["las", "Ciemny Las", "Zielona choinka."],
  ["grota", "Górska Grota", "Góra ze śnieżnymi czubkami i ciemnym wejściem."],
  ["lochy", "Lochy", "Zamek z dwiema wieżami, bramą i flagą."],
  ["neonowo", "Neonowo", "Trzy nocne wieżowce z kolorowymi oknami."],
];
const ABILITY_SVG = [
  ["huragan", "Huragan", "Szary wir."],
  ["gwiezdny-deszcz", "Gwiezdny deszcz", "Złota gwiazda ze smugami."],
  ["nosek", "Nosek", "Lupa."],
  ["orbita", "Orbita", "Lawendowa planeta ze złotym pierścieniem."],
  ["deszczyk", "Deszczyk", "Chmurka z trzema kroplami."],
  ["wirowanie", "Wirowanie MAX", "Mała pralka z niebieskim wirem w okienku."],
];

const MINE_SVG = [
  [
    "klejnot",
    "Klejnot łupów",
    "Błękitny klejnot z fasetkami.",
    "W górnym pasku kopalni — obok liczby łupów z wyprawy.",
    gemIcon(),
  ],
  [
    "klodka",
    "Kłódka",
    "Złota kłódka z szarym pałąkiem.",
    "Na drogowskazie w Przedsionku — przy miejscu wyprawy, które jeszcze jest zamknięte.",
    lockIcon(),
  ],
  ...CLASS_SVG.map(([id, name, what]) => [
    `klasa-${id}`,
    `Klasa: ${name}`,
    what,
    `Na karcie klasy w Przedsionku kopalni${id === "piratka" ? "; ta sama flaga — przycisk umiejętności Abordaż" : ""}.`,
    classIcon(id),
  ]),
  ...PLACE_SVG.map(([id, name, what]) => [
    `miejsce-${id}`,
    `Miejsce wyprawy: ${name}`,
    what,
    "Na karcie miejsca na drogowskazie w Przedsionku kopalni.",
    placeIcon(id),
  ]),
  ...ABILITY_SVG.map(([id, name, what]) => [
    `umiejetnosc-${id}`,
    `Umiejętność: ${name}`,
    what,
    "Na okrągłym przycisku umiejętności w pasku walki (kopalnia, las, grota, lochy).",
    abilityIcon(id),
  ]),
];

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

// Karty narzędzia na każdym poziomie ulepszenia (0 — podstawowy wygląd).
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
  grzyb: [
    "Grzyb",
    "Zbierany na wyprawach (Grzybowa strefa, Ciemny Las) i w runie Lasu za farmą; na sprzedaż w Kwiaciarni.",
  ],
  pylek: ["Złoty pyłek w woreczku", "Rzadki łup z kopalni; składnik do Kuźni."],
  las: ["Leśny skarb", "Zbierany w Ciemnym Lesie i w runie Lasu za farmą; na sprzedaż w Kwiaciarni."],
  ziele: ["Zioło z groty", "Zbierane w Grocie; na sprzedaż w Kwiaciarni."],
  zamek: ["Zamkowy skarb", "Z lochów zamku; na sprzedaż na targu."],
};

// Runo tylko z Lasu za farmą (Analiza 13, L2): wygląd ikony i pora roku, w której leży w runie.
const WOODS_TEXT = {
  "las:czosnek": ["Szerokie zielone liście i baldach białych kwiatków-gwiazdek", "wiosną"],
  "grzyb:smardz": ["Stożkowy brązowy kapelusz z dołkami jak plaster miodu na jasnej nóżce", "wiosną"],
  "las:poziomki": ["Trzy małe czerwone poziomki z pestkami na łodyżkach i listki", "latem"],
  "las:jagody": ["Kiść granatowych jagód z koronkami i dwa listki", "latem"],
  "las:maliny": ["Dwie różowo-czerwone maliny z drobnych kuleczek i liście", "latem"],
  "las:orzechy": ["Dwa brązowe orzechy laskowe pod postrzępioną zieloną okrywą", "jesienią"],
  "las:jezyny": ["Czarno-fioletowa jeżyna, obok jedna jeszcze czerwona, i liść", "jesienią"],
  "las:roza": ["Trzy podłużne czerwone owoce dzikiej róży na brązowej gałązce", "zimą"],
  "las:jemiola": ["Rozwidlona gałązka jemioły z parami listków, białymi owocami i czerwoną kokardką", "zimą"],
};

/** Opis łupu z kopalni albo runa Lasu za farmą → [co przedstawia, kiedy się wyświetla]. */
function lootText(key, name) {
  const woods = WOODS_TEXT[key];
  if (woods)
    return [`${woods[0]}.`, `W runie Lasu za farmą (${woods[1]}), potem w plecaku; na sprzedaż w Kwiaciarni u Flory.`];
  const [what, when] = MINE_TEXT[key.split(":")[0]] || ["Łup z wyprawy", "W plecaku po wyprawie."];
  return [`${what}: ${name.toLowerCase()}.`, when];
}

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
          "okrycie:kapturek",
          "Słomiany kapturek",
          "Złoty dzwonek ze słomy z pionowymi źdźbłami, dwiema przewiązkami, supełkiem i pęczkiem słomy na czubku.",
          "W plecaku (grupa „Na mróz”) i na pasku: 2 w liście Wujka Romana „Idą mrozy” (24. dzień jesieni), potem w Kozim Sklepiku jesienią i zimą (15 Dziupaków). Zakłada się na roślinę przed mrozem.",
          () => items.canvasFor("okrycie:kapturek", PX),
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
      title: "Łupy z wypraw i runo Lasu",
      items: Object.entries(MINE_ITEMS).map(([key, info]) => {
        const [what, when] = lootText(key, info.name);
        return icon(key, info.name, what, when, () => items.canvasFor(key, PX));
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
          "W górnym pasku (pogoda dnia), w prognozie z anteny, w „Poranku” (pogoda dnia) i przed snem (prognoza Humbaka).",
          () => items.weatherCanvas(id, PX),
        ),
      ),
    },
    {
      title: "Ikonki „Poranka” (rysowane, bez emoji)",
      note: "Od 13 grudnia 2026 (etap P9) wszystkie ikonki w tekstach Farmy są rysowane — kontur, pastelowe kolory, biały błysk. List — dział „Sowia Farma — ikonki przyjaźni”.",
      items: MORNING_SVG.map(svgIcon),
    },
    { title: "Mapa i górny pasek", items: MAP_SVG.map(svgIcon) },
    { title: "Serduszka", items: HEART_SVG.map(svgIcon) },
    { title: "Kopalnia — klasy, miejsca wypraw i umiejętności", items: MINE_SVG.map(svgIcon) },
  ],
};
