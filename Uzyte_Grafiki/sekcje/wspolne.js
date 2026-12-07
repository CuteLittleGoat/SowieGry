// Atlas grafik — dział 1: Sówka i postacie Sowiego Świata (shared/world/, assets/svg/) — wspólne dla wielu gier.
import { SPRITES } from "../../shared/world/catalog.js";
import { drawOwl } from "../../shared/world/owl.js";
import { SPECIES } from "../../shared/world/species.js";
import { drawSprite, item, speciesAtlas, worldAtlas } from "../kit.js";

const OWL_GAMES = [
  "Sowia Ucieczka",
  "Sowie Tory",
  "Sowa w Chmurach",
  "Sowie Ogrody",
  "Sowia Farma",
  "Sowie Trójki",
  "Sowia Dziupla i menu",
];
const RUNNERS = ["Sowia Ucieczka", "Sowie Tory", "Sowa w Chmurach"];

const sprite = (name, options) => async (context, w, h) => drawSprite(context, await worldAtlas(), name, w, h, options);

/** Sówka (stoi) z dodatkiem z garderoby — tak jak w grach. */
const owlWith = (cosmetic) => async (context, w, h) => {
  const atlas = await worldAtlas();
  drawOwl(context, atlas, w / 2, h - 14, { size: Math.min(w, h) * 0.78, cosmetic });
};

const POSES = [
  [
    "sowa-stoi",
    "Sówka stoi",
    "Sówka stoi spokojnie i patrzy przed siebie. To też wygląd zwykłej Sówki — gatunku, który gracz ma od początku (Sowi Butik).",
    "Gdy Sówka czeka albo nic nie robi (np. przed startem, w Dziupli, na farmie).",
    OWL_GAMES,
  ],
  [
    "sowa-mruga",
    "Sówka mruga",
    "Sówka z zamkniętymi oczkami — klatka mrugnięcia.",
    "Co kilka sekund, gdy Sówka stoi (na chwilę zamyka oczy).",
    OWL_GAMES,
  ],
  ...[1, 2, 3, 4, 5, 6].map((frame) => [
    `sowa-bieg-${frame}`,
    `Sówka biegnie — klatka ${frame} z 6`,
    "Jedna z sześciu klatek biegu (nóżki i skrzydełka w ruchu).",
    "W czasie biegu — klatki zmieniają się szybko jedna po drugiej.",
    [...RUNNERS, "Sowia Farma"],
  ]),
  [
    "sowa-skok",
    "Sówka skacze",
    "Sówka w skoku: skrzydełka w górze, nóżki podkulone.",
    "Gdy Sówka podskakuje (skok w grach zręcznościowych).",
    RUNNERS,
  ],
  [
    "sowa-szybuje",
    "Sówka szybuje",
    "Sówka z rozłożonymi skrzydłami.",
    "Gdy Sówka szybuje albo leci (przytrzymanie palca w skoku, lot w Chmurach).",
    RUNNERS,
  ],
  [
    "sowa-oszolomiona",
    "Sówka oszołomiona",
    "Sówka z zawrotem głowy (oczy-spiralki).",
    "Gdy Sówka zderzy się z przeszkodą.",
    RUNNERS,
  ],
  [
    "sowa-gwiazdki",
    "Gwiazdki nad głową",
    "Wirujące gwiazdki nad oszołomioną Sówką.",
    "Razem z pozą „oszołomiona”, po zderzeniu.",
    RUNNERS,
  ],
  [
    "sowa-radosc",
    "Sówka się cieszy",
    "Sówka z uniesionymi skrzydłami i radosnymi oczkami.",
    "Po sukcesie: meta, nagroda, nowy rekord, zebrany plon.",
    OWL_GAMES,
  ],
];

const GARDEROBA = [
  ["bow", "Kokardka", "kokardka"],
  ["glasses", "Okulary", "okulary"],
  ["flowerCrown", "Wianek", "wianek"],
  ["gardenerHat", "Kapelusz ogrodnika", "kapelusz-ogrodnika"],
  ["cap", "Czapka z daszkiem", "czapka"],
  ["scarf", "Szalik", "szalik"],
  ["backpack", "Plecak", "plecak"],
  ["bubbleTrail", "Ślad bąbelków", "babelki"],
  ["crown", "Korona", "korona"],
  ["bowTie", "Muszka", "muszka"],
  ["headphones", "Słuchawki", "sluchawki"],
  ["beanie", "Czapka z pomponem", "czapka-zimowa"],
];

const GOATS = [
  ["sprezynka", "Sprężynka", "żółta", "super-skok"],
  ["tarcza", "Tarcza", "niebieska", "chroni przed jednym zderzeniem"],
  ["magnes", "Magnes", "fioletowa", "przyciąga liście"],
  ["turbo", "Turbo", "pomarańczowa", "sprint, w czasie którego nic nie szkodzi"],
  ["podwajaczka", "Podwajaczka", "zielona", "podwójne liście"],
];

const PRACU = [
  ["pracu-dymek", "Dymek Pracu", "Czerwony chochlik Pracu w kształcie dymka z kreskami „pracy”."],
  ["pracu-telefon", "Telefon Pracu", "Dzwoniący telefon z buźką Pracu."],
  ["pracu-telefon-magda", "Telefon od Magdy", "Telefon Pracu z napisem „Magda” na ekranie."],
  ["pracu-teczka", "Stos papierów Pracu", "Teczka z wysypującymi się papierami."],
  ["pracu-mail", "Rój maili Pracu", "Latające koperty z mailami."],
  ["pracu-tablica", "Tablica Pracu", "Tablica z wykresami i zadaniami."],
  ["pracu-budzik", "Budzik Pracu", "Dzwoniący budzik."],
];

const AMIC = [
  ["amic-dystrybutor", "Dystrybutor Amic", "Zielono-czerwony dystrybutor paliwa z napisem „Amic”."],
  ["amic-cysterna", "Cysterna Amic", "Duża cysterna na kołach."],
  ["amic-znak-cen", "Znak z cenami Amic", "Wysoki znak stacji z cenami paliwa."],
  ["amic-wozek", "Wózek z kanistrami Amic", "Wózek pełen kanistrów."],
  ["amic-barierka", "Barierka Amic", "Biało-czerwona barierka."],
  ["amic-kanister", "Kanister Amic", "Czerwony kanister."],
  ["amic-sterowiec", "Sterowiec Amic", "Sterowiec reklamowy stacji Amic."],
];

export const SECTION = {
  id: "postacie",
  title: "Sówka i postacie",
  range: [1000, 1999],
  note: "Wspólne grafiki Sowiego Świata (pliki SVG w assets/svg/) — używa ich wiele gier.",
  groups: [
    {
      title: "Sówka — pozy",
      items: POSES.map(([name, title, what, when, games]) =>
        item(`postacie:${name}`, title, what, when, games, sprite(name), { size: [180, 180] }),
      ),
    },
    {
      title: "Gatunki sów (Sowi Butik)",
      note: "Ta sama Sówka w kolorach gatunku — gracz wybiera gatunek w Sowim Butiku. Zwykła Sówka (bez gatunku) to grafika 1000 „Sówka stoi” wyżej.",
      // Zwykła Sówka = „postacie:sowa-stoi” (ID 1000) — bez osobnej karty-kopii.
      items: SPECIES.filter((species) => species.id !== "sowka").map((species) =>
        item(
          `postacie:gatunek:${species.id}`,
          species.label,
          `${species.text}`,
          "Gdy gracz kupi i wybierze ten gatunek w Sowim Butiku.",
          OWL_GAMES,
          async (context, w, h) => drawSprite(context, await speciesAtlas(species.id), "sowa-stoi", w, h),
          { size: [180, 180] },
        ),
      ),
    },
    {
      title: "Garderoba Sówki",
      note: "Dodatki zakładane w Szafie (Sowia Dziupla) — Sówka nosi je w grach.",
      items: [
        ...GARDEROBA.map(([cosmetic, label, file]) =>
          item(
            `postacie:garderoba:${file}`,
            label,
            `Sówka z dodatkiem „${label}”.`,
            "Gdy gracz założy ten dodatek w Szafie.",
            [...RUNNERS, "Sowie Ogrody", "Sowia Farma", "Sowie Trójki", "Sowia Dziupla i menu"],
            owlWith(cosmetic),
            { size: [180, 180] },
          ),
        ),
        item(
          "postacie:babelek",
          "Bąbelek",
          "Jeden przezroczysty bąbelek z błyskiem.",
          "Ślad bąbelków za Sówką; bąbelki w Sowich Torach i moc „Bąbel” w Sowich Trójkach.",
          ["Sowia Ucieczka", "Sowie Tory", "Sowie Trójki"],
          sprite("babelek"),
          { size: [120, 120] },
        ),
      ],
    },
    {
      title: "Kózki",
      note: "Pięć kózek-mocy w kolorowych chustkach.",
      items: GOATS.flatMap(([kind, label, color, effect]) => [
        item(
          `postacie:kozka-${kind}`,
          `Kózka ${label}`,
          `Kózka w ${color} chustce (moc: ${effect}).`,
          "Gdy kózka pojawia się na trasie albo stoi (np. na tablicy ogłoszeń Sowiej Farmy).",
          ["Sowia Ucieczka", "Sowie Tory", "Sowa w Chmurach", "Sowie Ogrody", "Sowia Farma"],
          sprite(`kozka-${kind}`),
          { size: [160, 160] },
        ),
        item(
          `postacie:kozka-${kind}-skok`,
          `Kózka ${label} w skoku`,
          `Kózka ${label} w podskoku.`,
          "Gdy kózka skacze (gry zręcznościowe).",
          RUNNERS,
          sprite(`kozka-${kind}-skok`),
          { size: [160, 160] },
        ),
      ]),
    },
    {
      title: "Humbak",
      items: [
        item(
          "postacie:humbak",
          "Humbak",
          "Wielki, przyjazny wieloryb humbak.",
          "Bonusowy rejs na humbaku, Zatoka Humbaka, fontanna-humbak, kafelek w Trójkach.",
          ["Sowia Ucieczka", "Sowie Tory", "Sowa w Chmurach", "Sowie Ogrody", "Sowie Trójki", "Sowia Farma"],
          sprite("humbak"),
          { size: [240, 150] },
        ),
        item(
          "postacie:plusk",
          "Plusk",
          "Rozbryzg wody.",
          "Gdy humbak wynurza się albo coś wpada do wody.",
          ["Sowia Ucieczka", "Sowie Tory", "Sowie Ogrody", "Sowie Trójki"],
          sprite("plusk"),
          { size: [160, 120] },
        ),
      ],
    },
    {
      title: "Chochliki Pracu",
      note: "Przeszkody-chochliki „pracy”, przed którymi ucieka Sówka.",
      items: PRACU.map(([name, title, what]) =>
        item(
          `postacie:${name}`,
          title,
          what,
          "Przeszkoda na trasie — trzeba ją ominąć albo przeskoczyć (w Trójkach: blokada na planszy).",
          ["Sowia Ucieczka", "Sowie Tory", "Sowa w Chmurach", "Sowie Trójki"],
          sprite(name),
          { size: [160, 160] },
        ),
      ),
    },
    {
      title: "Amic",
      note: "Przeszkody ze stacji Amic.",
      items: AMIC.map(([name, title, what]) =>
        item(
          `postacie:${name}`,
          title,
          what,
          "Przeszkoda na trasie (w Trójkach: kanister i skrzynia jako blokady).",
          ["Sowia Ucieczka", "Sowie Tory", "Sowa w Chmurach", "Sowie Trójki"],
          sprite(name),
          { size: [180, 160] },
        ),
      ),
    },
    {
      title: "Liście i serduszka",
      items: [
        item(
          "postacie:lisc-zielony",
          "Zielony liść Monstery",
          "Zielony liść — podstawowa „moneta”.",
          "Do zbierania na trasie (punkty); kafelek w Trójkach.",
          ["Sowia Ucieczka", "Sowie Tory", "Sowa w Chmurach", "Sowie Trójki"],
          sprite("lisc-zielony"),
          { size: [120, 120] },
        ),
        item(
          "postacie:lisc-zloty",
          "Złoty liść",
          "Złoty liść — więcej punktów.",
          "Rzadziej na trasie; kafelek w Trójkach.",
          ["Sowia Ucieczka", "Sowie Tory", "Sowa w Chmurach", "Sowie Trójki"],
          sprite("lisc-zloty"),
          { size: [120, 120] },
        ),
        item(
          "postacie:lisc-teczowy",
          "Tęczowy liść",
          "Tęczowy liść — najrzadszy i najcenniejszy.",
          "Bardzo rzadko na trasie; moc „Tęczowy liść” w Trójkach.",
          ["Sowia Ucieczka", "Sowie Tory", "Sowa w Chmurach", "Sowie Trójki"],
          sprite("lisc-teczowy"),
          { size: [120, 120] },
        ),
        item(
          "postacie:zycie",
          "Serduszko-doniczka (pełne)",
          "Serduszko w doniczce — jedno życie.",
          "Licznik żyć w grach zręcznościowych (pełne = życie jest).",
          ["Sowia Ucieczka", "Sowie Tory", "Sowa w Chmurach"],
          sprite("zycie"),
          { size: [120, 120] },
        ),
        item(
          "postacie:zycie-puste",
          "Serduszko-doniczka (puste)",
          "Puste serduszko — stracone życie.",
          "Licznik żyć po zderzeniu.",
          ["Sowia Ucieczka", "Sowie Tory", "Sowa w Chmurach"],
          sprite("zycie-puste"),
          { size: [120, 120] },
        ),
      ],
    },
  ],
};

export const SPRITE_NAMES = Object.keys(SPRITES);
