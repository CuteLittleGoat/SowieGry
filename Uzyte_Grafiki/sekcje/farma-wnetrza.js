// Atlas grafik — dział 14: Sowia Farma — wnętrza. Meble i rzeczy w domu, miejsca na rośliny (dom i szklarnia)
// i ozdoby domu z Przytulnego Gniazdka — wycinki prawdziwej sceny wnętrza (render/world.js → render/interior.js).
import { DECOR } from "../../SowiaFarma/data/items.js";
import { FOSSIL_IDS } from "../../SowiaFarma/data/mine.js";
import { greenhouseScene, houseScene } from "../../SowiaFarma/data/scenes.js";
import { PEOPLE_IDS, PETALS_PER_FLOWER } from "../../SowiaFarma/data/friends.js";
import { BUD_IDS } from "../../SowiaFarma/data/tree.js";
import { befriend } from "../../SowiaFarma/sim/friends.js";
import { openBud } from "../../SowiaFarma/sim/tree.js";
import { item } from "../kit.js";
import { DAY, FARMA, farmState, farmaScene } from "./farma-kit.js";

const HOUSE = houseScene(4);
const GREENHOUSE = greenhouseScene({ szklarnia: 3, palmiarnia: 1, akwarium: 1 });
const HOUSE_LEVELS = { dom: 4, gablota: 1 };
const GREENHOUSE_LEVELS = { szklarnia: 3, palmiarnia: 1, akwarium: 1 };

/** Wycinek wnętrza: środek kadru `look`, `size` — ile kafelków widać, `change(state)` — zmiany stanu. */
const inside =
  (look, size, change = null, { scene = HOUSE, levels = HOUSE_LEVELS } = {}) =>
  (context, w, h) =>
    farmaScene(context, w, h, {
      scene,
      look,
      minWorld: { width: size[0], height: size[1] },
      state: farmState(levels, change),
    });
// Rozmiar karty w pikselach z rozmiaru w kafelkach (60 px na kafelek).
const cardOf = (size, scale = 60) => [Math.round(size[0] * scale), Math.round(size[1] * scale)];

// Obiekt domu po `id`; `centerOf` — środek kadru na obiekt (`dy` — przesunięcie w dół).
const object = (id) => HOUSE.objects.find((entry) => entry.id === id);
const centerOf = (entry, dy = 0.3) => ({ x: entry.x + (entry.w || 1) / 2, y: entry.y + (entry.h || 1) / 2 + dy - 0.5 });

/**
 * Sowie Drzewko (P8): `friends` osób z 10 kwiatkami (po 5 listków), potem pąki rozwijane po kolei, póki się da
 * (`open: false` — bez pąków, ze złotym listkiem „pąk czeka”).
 */
const growTree =
  (friends, open = true) =>
  (state) => {
    for (const id of PEOPLE_IDS.slice(0, friends)) befriend(state, id, 10 * PETALS_PER_FLOWER, "atlas");
    if (!open) return;
    let opened = true;
    while (opened) {
      opened = false;
      for (const id of BUD_IDS) if (openBud(state, id).ok) opened = true;
    }
  };
const TREE_STAGES_VIEW = [
  [
    "sadzonka",
    "Sowie Drzewko — sadzonka",
    "Mała sadzonka z dwoma listkami w terakotowej doniczce.",
    "W chatce, zanim Sówka dostanie pierwszy listek przyjaźni.",
    0,
  ],
  [
    "male",
    "Sowie Drzewko — małe",
    "Małe drzewko z okrągłą koroną i kilkoma kwiatkami rozwiniętych pąków.",
    "W chatce od 1 do 9 listków (tu: 5 listków, wszystkie w pąkach).",
    1,
  ],
  [
    "srednie",
    "Sowie Drzewko — średnie",
    "Drzewko z większą koroną, bocznymi gałązkami i kwiatkami w kolorach gałęzi.",
    "W chatce od 10 do 24 listków (tu: 15).",
    3,
  ],
  [
    "duze",
    "Sowie Drzewko — duże",
    "Duże drzewko z bujną koroną pełną kolorowych kwiatków.",
    "W chatce od 25 do 44 listków (tu: 30).",
    6,
  ],
  [
    "rozlozyste",
    "Sowie Drzewko — rozłożyste",
    "Rozłożyste drzewo z szeroką koroną i kwiatkami wszystkich 28 pąków.",
    "W chatce od 45 listków (tu: 85 — wszystkie przyjaźnie, całe drzewko rozwinięte).",
    17,
  ],
];

const THINGS = [
  [
    "skrzynia",
    "Skrzynia",
    "Drewniana skrzynia z okuciami.",
    "W chatce — schowek na przedmioty (stuknij, żeby otworzyć).",
    centerOf(object("skrzynia")),
    [2.6, 2.4],
  ],
  [
    "drzwi",
    "Drzwi na farmę",
    "Drewniane drzwi z wycieraczką w podłodze domu.",
    "W domu, na dole — wyjście na farmę.",
    centerOf(object("wyjscie"), 0.1),
    [3, 2],
  ],
  [
    "telewizor",
    "Telewizor",
    "Telewizor z wypukłym ekranem na szafce.",
    "W Dużym pokoju — pokazuje prognozę pogody.",
    centerOf(object("telewizor")),
    [3.4, 2.6],
  ],
  ["fotel", "Fotel", "Wygodny fotel z poduszką.", "W Dużym pokoju.", centerOf(object("fotel")), [3.4, 2.4]],
  ["kuchenka", "Kuchenka", "Kuchenka z garnkiem.", "W kuchni.", centerOf(object("kuchenka")), [2.6, 2.4]],
  ["stol", "Stół", "Kuchenny stół z obrusem.", "W kuchni.", centerOf(object("stol")), [3.4, 2.4]],
  [
    "portret-wujka",
    "Portret Wujka Romana",
    "Portret Wujka Romana w ramie na ścianie.",
    "Na ścianie chatki przez całą grę.",
    { x: 7, y: 1.1 },
    [2.6, 2.4],
  ],
  [
    "obrazek-sowy",
    "Obrazek z sową",
    "Obrazek z sową w ramce na ścianie.",
    "Na ścianie Dużego pokoju.",
    { x: 14, y: 1 },
    [2.6, 2.2],
  ],
];

const SEASON_WORDS = [
  ["wiosna", "wiosną", "zielony"],
  ["lato", "latem", "żółty"],
  ["jesien", "jesienią", "pomarańczowy"],
  ["zima", "zimą", "błękitny"],
];

const SPOTS = [
  [
    "parapet",
    "Doniczki na parapecie",
    "Puste doniczki stojące na parapecie pod oknem.",
    "W chatce i w kuchni — tu sadzi się rośliny domowe.",
    { x: 4, y: 2.5 },
    [5, 2.6],
    {},
  ],
  [
    "polka",
    "Doniczki na półce",
    "Puste doniczki na drewnianej półce.",
    "W Dużym pokoju i na strychu.",
    { x: 11, y: 1.5 },
    [5, 2.6],
    {},
  ],
  [
    "podstawka",
    "Podstawki w oranżerii",
    "Podstawki z doniczkami na kamiennej podłodze.",
    "W oranżerii (ostatni pokój domu).",
    { x: 35.5, y: 5.2 },
    [6, 4],
    {},
  ],
  [
    "palmiarnia",
    "Donice w palmiarni",
    "Duże donice na terakocie.",
    "W palmiarni szklarni — na cytryny i bananowce.",
    { x: 9.5, y: 4.4 },
    [4.6, 4],
    { scene: GREENHOUSE, levels: GREENHOUSE_LEVELS },
  ],
  [
    "staw",
    "Staw-akwarium",
    "Niebieska woda stawu z miejscami na rośliny wodne.",
    "W szklarni po dobudowaniu akwarium-stawu — na humbakowiec.",
    { x: 9, y: 7.2 },
    [4, 3],
    { scene: GREENHOUSE, levels: GREENHOUSE_LEVELS },
  ],
];

const sleep = object("spanie");
const DECOR_VIEW = {
  spanie: [{ x: sleep.x + 1.2, y: sleep.y + 0.7 }, [3.2, 3]],
  tapeta: [{ x: 4, y: 2.4 }, [8.4, 4.8]],
  dywan: [{ x: 4, y: 5.9 }, [5, 2.6]],
  lampa: [{ x: 2.6, y: 3.7 }, [2.8, 2.6]],
  // P5b-2: słoiki miodu na parapecie i globus na skrzyni.
  sloiki: [{ x: 2, y: 2.4 }, [3, 2.4]],
  globus: [{ x: 7.3, y: 3.2 }, [2.6, 2.4]],
  // P5c-2: pozytywka od Świerszcza Fryderyka na prawym końcu parapetu.
  pozytywka: [{ x: 6, y: 2.4 }, [3, 2.4]],
};
const DECOR_TEXT = {
  "spanie:lozko": "Łóżko z kołdrą i poduszką.",
  "spanie:galaz": "Gałąź na dwóch podpórkach z liśćmi — Sówka śpi na niej jak prawdziwa sowa.",
  "spanie:hamak": "Hamak rozwieszony między słupkami.",
  "spanie:gniazdo": "Okrągłe gniazdo z mchu.",
  "spanie:chmurka": "Puszysta poduszka w kształcie chmurki.",
  "spanie:galaz-zlota": "Gałąź do spania ze złotymi liśćmi i iskierkami.",
  "spanie:hamak-chmurka":
    "Puchata liliowobiała chmurka zawieszona na sznurkach między dwoma słupkami, z różową poduszką i gwiazdkami.",
  "tapeta:kwiatki": "Ściany w kwiatki.",
  "tapeta:paski": "Ściany w paski.",
  "tapeta:gwiazdki": "Ściany w gwiazdki.",
  "tapeta:krysztalki": "Ściany w kryształki.",
  "tapeta:galaktyka": "Granatowe ściany w gwiazdy i planety.",
  "dywan:marchewki": "Dywan we wzór marchewek.",
  "dywan:okragly": "Okrągły dywan.",
  "dywan:ksiezycowy": "Dywan z księżycem.",
  "dywan:teczowy": "Dywan w tęczowe pasy.",
  "lampa:dynia": "Lampa w kształcie dyni.",
  "lampa:krysztal": "Lampa z kryształem.",
  // L5: nagroda z Lasu za farmą za cały Album ciem.
  "lampa:cmy":
    "Lampka na drewnianej nóżce z kremowym abażurem w sylwetki ciem i różową falbanką; na abażurze przysiadły trzy maleńkie ćmy z albumu, dookoła ciepła poświata.",
  // P5b-2: ozdoby wędrownych kupców.
  "lampa:gornicza":
    "Drewniany stojak z hakiem, na nim stara latarnia górnicza z mosiężnym daszkiem i płomykiem w szybce.",
  "sloiki:miod": "Dwa słoiki bursztynowego miodu z wieczkami w czerwoną kratkę na lewym końcu parapetu.",
  "tapeta:mapa": "Błękitne ściany z mapą świata: zielone lądy, czerwone przerywane trasy i róża wiatrów.",
  "globus:swiat": "Niebieski globus z zielonymi lądami na drewnianej podstawce — stoi na wieku skrzyni.",
  "dywan:orientalny": "Bordowy dywan ze złotą bordiurą, granatowym rombem w środku i frędzlami.",
  // P5c-2: wyjątkowa ozdoba za 10 kwiatków przyjaźni z gościem.
  "pozytywka:sowka":
    "Drewniana pozytywka ze złotymi okuciami, fioletową nutką i korbką; na wieczku tańczy mała sówka w różowej spódniczce.",
};
const SOURCE_TEXT = {
  dziupaki: "kupiona w Przytulnym Gniazdku za Dziupaki",
  walka: "nagroda z wypraw",
  wypluffki: "z Sowiego Butiku (Wypluffki)",
  wedrowiec: "od wędrownych kupców",
  las: "nagroda z Lasu za farmą",
};
// Ozdoby wędrowców (P5b-2): czyj kram (dopełniacz).
const KRAM_OF = {
  wieslaw: "Kreta Wiesława",
  bazyli: "Borsuka Bazylego",
  aurora: "Sowy-podróżniczki Aurory",
  fryderyk: "Świerszcza Fryderyka",
  gabrysia: "Sroki Gabrysi",
};

const houseDecor = Object.keys(DECOR).filter((key) => !DECOR[key].place && DECOR_VIEW[DECOR[key].slot]);

export const SECTION = {
  id: "farma-wnetrza",
  title: "Sowia Farma — wnętrza",
  range: [12500, 12999],
  note: "Wycinki wnętrz rysowane prawdziwym rendererem. Całe wnętrza domu i szklarni — dział „Sowia Farma — miejsca”.",
  groups: [
    {
      title: "Meble i rzeczy w domu",
      items: THINGS.map(([key, name, what, when, look, size]) =>
        item(`farma:dom:${key}`, name, what, when, FARMA, inside(look, size), { size: cardOf(size) }),
      ),
    },
    {
      title: "Sowie Drzewko",
      note: "Drzewko w doniczce w prawym kącie chatki rośnie z listkami przyjaźni; kwiatek na koronie to rozwinięty pąk w kolorze gałęzi (korzenie — różowy, pień — pomarańczowy, konary klas — błękitny, lawendowy i miętowy, korona — złoty, farma — biały).",
      items: [
        ...TREE_STAGES_VIEW.map(([key, name, what, when, friends]) =>
          item(
            `farma:dom:drzewko-${key}`,
            name,
            what,
            when,
            FARMA,
            inside({ x: 7.5, y: 5.75 }, [2.4, 2.8], growTree(friends)),
            {
              size: cardOf([2.4, 2.8]),
            },
          ),
        ),
        item(
          "farma:dom:drzewko-zloty-listek",
          "Sowie Drzewko ze złotym listkiem",
          "Drzewko ze złotym listkiem i iskierką nad koroną.",
          "W chatce, gdy są wolne listki i jakiś pąk można rozwinąć (tu: 15 listków, żaden pąk jeszcze nie rozwinięty).",
          FARMA,
          inside({ x: 7.5, y: 5.75 }, [2.4, 2.8], growTree(3, false)),
          { size: cardOf([2.4, 2.8]) },
        ),
      ],
    },
    {
      title: "Kalendarz",
      note: "Kartka z paskiem w kolorze pory roku, dużym numerem dnia, „z 28” i kreską postępu pory roku.",
      items: SEASON_WORDS.map(([season, when, color]) =>
        item(
          `farma:dom:kalendarz-${season}`,
          `Kalendarz ${when}`,
          `Kalendarz z ${color === "żółty" ? "żółtym" : color === "zielony" ? "zielonym" : color === "pomarańczowy" ? "pomarańczowym" : "błękitnym"} paskiem (tu: 14. dzień).`,
          `Na ścianie chatki ${when}.`,
          FARMA,
          inside({ x: 0.9, y: 1 }, [2.4, 2.4], (state) => (state.day = DAY[season])),
          { size: cardOf([2.4, 2.4]) },
        ),
      ),
    },
    {
      title: "Gablota na skamieniałości",
      items: [
        [
          "pusta",
          "Gablota",
          "Przeszklona gablota z pustymi miejscami na skamieniałości.",
          "W chatce po kupnie gabloty (Stolarnia).",
          [],
        ],
        [
          "pelna",
          "Gablota pełna",
          "Ta sama gablota ze wszystkimi ośmioma skamieniałościami.",
          "Gdy Sówka znajdzie w kopalni wszystkie skamieniałości.",
          FOSSIL_IDS,
        ],
      ].map(([key, name, what, when, fossils]) =>
        item(
          `farma:dom:gablota-${key}`,
          name,
          what,
          when,
          FARMA,
          inside(centerOf(object("gablota")), [3.4, 2.4], (state) => (state.fossils = [...fossils])),
          { size: cardOf([3.4, 2.4]) },
        ),
      ),
    },
    {
      title: "Miejsca na rośliny",
      items: SPOTS.map(([key, name, what, when, look, size, options]) =>
        item(`farma:miejsce:${key}`, name, what, when, FARMA, inside(look, size, null, options), {
          size: cardOf(size),
        }),
      ),
    },
    {
      title: "Ozdoby domu (Przytulne Gniazdko)",
      note: "Miejsce do spania, tapeta, dywan i lampa — jedna z każdego rodzaju naraz.",
      items: houseDecor.map((key) => {
        const info = DECOR[key];
        const [look, size] = DECOR_VIEW[info.slot];
        return item(
          `farma:ozdoba:${key}`,
          info.name,
          DECOR_TEXT[key] || info.name,
          key === "spanie:lozko"
            ? "Na start gry (miejsce do spania w chatce)."
            : info.source === "przyjazn" && info.slot === "spanie"
              ? `Po liście z nagrodą za ${info.hint} — gdy Sówka wybierze ją przy łóżku albo w Przytulnym Gniazdku.`
              : info.source === "przyjazn"
                ? `W chatce po liście z nagrodą za ${info.hint} (można ją schować w Przytulnym Gniazdku).`
                : info.source === "las"
                  ? `W domu po zebraniu wszystkich ciem w Albumie ciem (${info.hint}); stoi od razu, gdy w domu nie ma jeszcze lampy, i można ją zmienić albo schować w Przytulnym Gniazdku.`
                  : info.source === "wedrowiec"
                    ? `Po zakupie na kramie ${KRAM_OF[info.visitor]} na Placu wędrowców (można ją schować w Przytulnym Gniazdku).`
                    : `Gdy ozdoba jest wybrana w Przytulnym Gniazdku (${SOURCE_TEXT[info.source || "dziupaki"]}).`,
          FARMA,
          inside(look, size, (state) => (state.decor[info.slot] = key)),
          { size: cardOf(size) },
        );
      }),
    },
  ],
};
