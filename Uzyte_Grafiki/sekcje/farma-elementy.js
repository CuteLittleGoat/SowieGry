// Atlas grafik — dział 11: Sowia Farma — elementy farmy. Kafelki uprawy, urządzenia i obiekty rysowane wprost
// funkcjami gry (render/ground.js), szkodniki (render/creatures.js), a budynki, płot, drzewa i ozdoby z Przytulnego
// Gniazdka — wycinkiem prawdziwej sceny (render/world.js) ustawionym na tej jednej rzeczy.
import { DECOR, SCARECROWS, SPRINKLERS } from "../../SowiaFarma/data/items.js";
import { GOAT_IDS } from "../../SowiaFarma/data/friends.js";
import { FARM } from "../../SowiaFarma/data/maps.js";
import { greenhouseScene } from "../../SowiaFarma/data/scenes.js";
import { TOWN } from "../../SowiaFarma/data/town.js";
import { DOM_NAMES, FENCE_NAMES } from "../../SowiaFarma/data/upgrades.js";
import { paintBoar, paintPigeon } from "../../SowiaFarma/render/creatures.js";
import {
  COLORS,
  drawAreaTile,
  drawDevice,
  drawObject,
  drawPlantBadges,
  setSeasonLook,
} from "../../SowiaFarma/render/ground.js";
import { CROP_BOX, GROUND_LINE } from "../../SowiaFarma/render/crops.js";
import { fill, item } from "../kit.js";
import { DAY, FARMA, crops, farmState, farmaScene, inTiles } from "./farma-kit.js";

const SQUARE = [130, 130];
const TALL = [130, 160];

/**
 * Jedna rzecz na trawie: `draw()` w jednostkach kafelka (0, 0 — lewy górny róg kafelka), kafelek na dole okienka.
 * Wygląd lata (rysunki podłoża zależą od pory roku ustawionej ostatnio — tu zawsze ta sama).
 */
function onGrass(context, w, h, draw, unit = 84, season = "lato") {
  setSeasonLook(season);
  fill(context, w, h, COLORS.grass);
  inTiles(context, (w - unit) / 2, h - unit - 8, unit, draw);
}

/** Wycinek sceny: środek kadru `look` (jednostki świata), `size` — ile kafelków widać, stan po `levels` i `fill`. */
const crop =
  (look, size, levels = {}, change = null, { scene = FARM, day = DAY.lato } = {}) =>
  (context, w, h) =>
    farmaScene(context, w, h, {
      scene,
      look,
      minWorld: { width: size[0], height: size[1] },
      state: farmState(levels, (state) => {
        state.day = day;
        change?.(state);
      }),
    });

// Rozmiar karty w pikselach z rozmiaru w kafelkach (`scale` pikseli na kafelek).
const cardOf = (size, scale = 50) => [Math.round(size[0] * scale), Math.round(size[1] * scale)];

// ---------- Kafelki uprawy ----------

const TILES = [
  [
    "trawa",
    "Trawa do przekopania",
    "Kafelek trawy w miejscu uprawy (jaśniejsza ramka — tu można kopać motyką).",
    "Na polu, w ogrodzie i na nowych kafelkach po rozbudowie.",
    { t: "trawa" },
  ],
  [
    "kamien",
    "Kamień",
    "Szary kamień na trawie.",
    "Na nowych kafelkach pola i ogrodu — trzeba go rozbić motyką.",
    { t: "kamien" },
  ],
  [
    "pien",
    "Pieniek",
    "Ścięty pieniek z korzeniami.",
    "Na nowych kafelkach pola i ogrodu — trzeba go wykopać motyką.",
    { t: "pien" },
  ],
  [
    "grzadka",
    "Grządka sucha",
    "Przekopana grządka: brązowa ziemia z trzema bruzdami.",
    "Po przekopaniu motyką — sucha, dopóki jej nie podlejesz.",
    { t: "grzadka" },
  ],
  [
    "grzadka-mokra",
    "Grządka podlana",
    "Ciemna, mokra ziemia z połyskiem i niebieską kropelką.",
    "Po podlaniu konewką (albo przez zraszacz, beczkę, deszcz) — do następnego ranka.",
    { t: "grzadka", wet: 1 },
  ],
  [
    "nawoz-kompost",
    "Grządka z kompostem",
    "Grządka z zielonymi grudkami kompostu.",
    "Po nawiezieniu kompostem.",
    { t: "grzadka", fert: "kompost" },
  ],
  [
    "nawoz-zloty",
    "Grządka ze złotym nawozem",
    "Grządka ze złotymi grudkami.",
    "Po nawiezieniu Złotym nawozem albo Wypluffkowym nawozem jakości.",
    { t: "grzadka", fert: "zloty" },
  ],
  [
    "nawoz-inny",
    "Grządka z nawozem",
    "Grządka z jasnymi, kremowymi grudkami.",
    "Po nawiezieniu: Ziemia, która trzyma wodę, Nawóz jakości albo Tęczowy nawóz.",
    { t: "grzadka", fert: "jakosc" },
  ],
  [
    "stol",
    "Stół uprawny",
    "Drewniana rama na nóżkach ze skrzynką ziemi.",
    "W szklarni (zamiast grządek na ziemi).",
    { t: "stol" },
  ],
  [
    "stol-mokry",
    "Stół uprawny podlany",
    "Ten sam stół z mokrą ziemią i kropelką.",
    "W szklarni po podlaniu.",
    { t: "stol", wet: 1 },
  ],
];

// Znaczki nad grządką: iskierka (gotowe do zbioru) i „z” (roślina śpi poza swoją porą roku).
function badge(context, w, h, ready) {
  onGrass(context, w, h, () => {
    drawAreaTile(context, 0, 0, { t: "grzadka" });
    const image = crops.canvasFor("truskawka", ready ? 4 : 2, 168);
    context.drawImage(
      image,
      0.5 - CROP_BOX.width / 2,
      GROUND_LINE + CROP_BOX.base - CROP_BOX.height,
      CROP_BOX.width,
      CROP_BOX.height,
    );
    const state = farmState({}, (s) => (s.day = ready ? DAY.lato : DAY.zima));
    drawPlantBadges(context, state, "pole", { t: "grzadka", plant: "truskawka", age: 9 }, 0, 0, 0, ready);
  });
}

// Mrozy (Analiza 14): Słomiany kapturek na grządce (roślina pod nim schowana) — jesienią na trawie, zimą w śniegu.
function covered(context, w, h, snow) {
  onGrass(
    context,
    w,
    h,
    () => {
      drawAreaTile(context, 0, 0, { t: "grzadka" });
      crops.drawCover(context, 0, 0, 168, snow);
    },
    84,
    snow ? "zima" : "jesien",
  );
  setSeasonLook("lato");
}

// ---------- Szkodniki ----------

const PIGEON_POSE = { bob: 0, peck: 0, blink: false, coo: 0 };
const CREATURES = [
  [
    "golab",
    "Gołąb",
    "Pulchny szaroniebieski gołąb z opalizującą szyjką i różowymi policzkami.",
    "Rano na polu — wyjada nasiona i kiełki (przepędza go „Hu-hu!” albo strach).",
    (c) => paintPigeon(c, 0.5, 0.9, PIGEON_POSE, { size: 0.7 }),
  ],
  [
    "golab-gru",
    "Gołąb gruchający",
    "Ten sam gołąb z dymkiem „Gru!”.",
    "Co jakiś czas, gdy gołąb siedzi na polu.",
    (c) => paintPigeon(c, 0.5, 0.9, { ...PIGEON_POSE, coo: 1 }, { size: 0.7 }),
  ],
  [
    "golab-strach",
    "Gołąb przestraszony",
    "Gołąb podskakuje z uniesionymi skrzydłami.",
    "Po „Hu-hu!” Sówki — zaraz odlatuje.",
    (c) => paintPigeon(c, 0.5, 0.9, PIGEON_POSE, { size: 0.7, scared: 1 }),
  ],
  [
    "dzik",
    "Dzik",
    "Okrągła mama-dziczyca z grzywką szczeciny, różowym ryjkiem i małymi kłami; drzemie („Zzz”).",
    "Rano przy polu — dziki ryją grządki (przepędza je „Hu-hu!”).",
    (c) => paintBoar(c, 0.5, 0.92, { breath: 0, trot: 0, zzz: 0.5 }, { size: 0.75 }),
  ],
  [
    "dzik-bieg",
    "Dzik ucieka",
    "Obudzona dziczyca truchta (przebiera nóżkami).",
    "Po „Hu-hu!” — dziki uciekają do lasu.",
    (c) => paintBoar(c, 0.5, 0.92, { breath: 0, trot: 0.5, zzz: null }, { size: 0.75, sleeping: false }),
  ],
  [
    "warchlak",
    "Warchlak",
    "Mały dzik w kremowe paski.",
    "Razem z mamą-dziczycą.",
    (c) => paintBoar(c, 0.5, 0.92, { breath: 0, trot: 0, zzz: null }, { size: 0.5, piglet: true }),
  ],
];

// ---------- Budynki, płot, drzewa ----------

const house = FARM.buildings.find((building) => building.id === "dom");
const greenhouse = FARM.buildings.find((building) => building.id === "szklarnia");
const HOUSE_LOOK = { x: house.x + house.w / 2, y: house.y + 1.6 };
const HOUSE_SIZE = [7, 5.6];
const GREENHOUSE_LOOK = { x: greenhouse.x + greenhouse.w / 2, y: greenhouse.y + 1.6 };
const GREENHOUSE_SIZE = [8, 5.6];
const FENCE_LOOK = { x: FARM.gateX + 0.5, y: FARM.fenceY - 0.2 };
const FENCE_SIZE = [8, 4.4];
const HOUSE_TEXT = [
  "Drewniana chatka z czerwonym dachem, dwoma oknami i kominem (po dobudowaniu Dużego pokoju z zewnątrz wygląda tak samo).",
  "",
  "Dom z kuchnią — pod oknem rosną zioła.",
  "Dom ze strychem — w dachu okienko strychu.",
  "Dom z przeszkloną oranżerią z boku.",
];

const [treeX, treeY] = FARM.trees[1];
const SEASONS = [
  ["wiosna", "wiosną", DAY.wiosna, "Zielona korona z różowymi i białymi kwiatkami."],
  ["lato", "latem", DAY.lato, "Zielona korona z czerwonymi owocami."],
  ["jesien", "jesienią", DAY.jesien, "Pomarańczowo-czerwone liście, czerwone i żółte owoce."],
  ["zima", "zimą", DAY.zima, "Gołe gałęzie przyprószone śniegiem."],
];

// ---------- Ozdoby z Przytulnego Gniazdka (farma, szklarnia, Sowiogród) ----------

const PATH_LOOK = { x: 4.5, y: FARM.pathRows[0] + 0.9 };
const mailbox = FARM.objects.find((object) => object.kind === "mailbox");
const [budkaX, budkaY] = FARM.trees[0];
const feederTree = FARM.trees.find(([x, y]) => x === 0 && y === 23) || FARM.trees[1];
const indoor = greenhouseScene({ szklarnia: 3 });

// Klucz ozdoby → [co przedstawia, kadr (środek, rozmiar w kafelkach), dodatkowe poziomy rozbudowy, scena].
const DECOR_VIEW = {
  "dach:niebieski": ["Dach domu w kolorze niebieskim.", HOUSE_LOOK, HOUSE_SIZE],
  "dach:zielony": ["Dach domu w kolorze zielonym.", HOUSE_LOOK, HOUSE_SIZE],
  "dach:fioletowy": ["Dach domu w kolorze fioletowym.", HOUSE_LOOK, HOUSE_SIZE],
  "dach:grzybek": ["Czerwony dach w białe kropki jak kapelusz muchomora.", HOUSE_LOOK, HOUSE_SIZE],
  "sciezka:kamyki": ["Ścieżka przez farmę wyłożona okrągłymi kamykami.", PATH_LOOK, [6, 3.6]],
  "sciezka:deski": ["Ścieżka przez farmę z drewnianych desek.", PATH_LOOK, [6, 3.6]],
  "latarenki:sowy": ["Latarenki na słupkach wzdłuż ścieżki (co 3 kafelki, po obu stronach).", PATH_LOOK, [6, 3.6]],
  "latarenki:cmy": ["Latarenki ze świecącymi ćmami wzdłuż ścieżki.", PATH_LOOK, [6, 3.6]],
  "wiatraczki:kolorowe": ["Kolorowe wiatraczki na płocie (co 4 kafelki).", FENCE_LOOK, FENCE_SIZE],
  "budka:ptaki": [
    "Żółta budka dla ptaków z czerwonym daszkiem na drzewie przy domu.",
    { x: budkaX + 0.8, y: budkaY + 0.4 },
    [3.6, 3],
  ],
  "plot:bialy": ["Płot pomalowany na biało.", FENCE_LOOK, FENCE_SIZE, { plot: 2 }],
  "plot:niebieski": ["Płot pomalowany na niebiesko.", FENCE_LOOK, FENCE_SIZE, { plot: 2 }],
  "plot:rozowy": ["Płot pomalowany na różowo.", FENCE_LOOK, FENCE_SIZE, { plot: 2 }],
  "plot:krysztalowy": ["Jasnobłękitne sztachety z kryształkami.", FENCE_LOOK, FENCE_SIZE, { plot: 2 }],
  "plot:teczowy": ["Płotek, w którym każda sztacheta ma inny kolor.", FENCE_LOOK, FENCE_SIZE, { plot: 2 }],
  "skrzynka:czerwona": ["Czerwona skrzynka na listy.", { x: mailbox.x + 0.5, y: mailbox.y + 0.3 }, [3, 2.6]],
  "skrzynka:sowa": ["Skrzynka na listy w kształcie sówki.", { x: mailbox.x + 0.5, y: mailbox.y + 0.3 }, [3, 2.6]],
  "lawka:drewniana": ["Drewniana ławka na trawie przy domu.", { x: 2.6, y: 20.3 }, [3.6, 2.6]],
  "karmnik:sikorki": [
    "Karmnik dla sikorek zawieszony na drzewie.",
    { x: feederTree[0] + 1, y: feederTree[1] + 0.4 },
    [3.6, 3],
  ],
  "plac:fontanna": ["Fontanna na placyku przy szklarni.", { x: 17.9, y: 20.2 }, [4, 3.4]],
  "plac:posag": ["Posąg sowy na placyku przy szklarni.", { x: 17.9, y: 20.2 }, [4, 3.4]],
  "plac:wagonik": ["Wagonik z kopalni na placyku przy szklarni.", { x: 17.9, y: 20.2 }, [4, 3.4]],
  "hustawka:drzewo": ["Huśtawka zawieszona na gałęzi drzewa.", { x: 17.5, y: 16 }, [4, 3.4]],
  "girlanda:swiatla": ["Girlanda kolorowych światełek wzdłuż płotu.", FENCE_LOOK, FENCE_SIZE],
  "rabatka:kwiaty": ["Rabatka z kwiatami przy ścieżce do szklarni.", { x: 10.5, y: 18.6 }, [3.6, 4]],
  "wycieraczka:sowa": [
    "Wycieraczka z sówką przed drzwiami domu.",
    { x: house.door[0] + 0.5, y: house.door[1] + 0.6 },
    [3.6, 3],
  ],
  "konewka:zlota": [
    "Złota konewka z różowym kwiatkiem w środku i złotą iskierką — na trawie między domem a studnią.",
    { x: 6.8, y: 17.4 },
    [3.4, 2.8],
  ],
  "choragiewki:farma": [
    "Kolorowe chorągiewki nad ścieżką przez całą farmę.",
    { x: 4.5, y: FARM.pathRows[0] },
    [6, 3.6],
  ],
  "rama:mietowa": ["Szklarnia z ramami szyb w kolorze miętowym.", GREENHOUSE_LOOK, GREENHOUSE_SIZE, { szklarnia: 1 }],
  "rama:rozowa": ["Szklarnia z różowymi ramami szyb.", GREENHOUSE_LOOK, GREENHOUSE_SIZE, { szklarnia: 1 }],
  "rama:zlota": [
    "Szklarnia ze złotymi ramami i złotą gwiazdką na dachu.",
    GREENHOUSE_LOOK,
    GREENHOUSE_SIZE,
    { szklarnia: 1 },
  ],
  "tabliczka:szklarnia": [
    "Tabliczka „Szklarnia Sówki” przed szklarnią.",
    { x: greenhouse.x + 1, y: greenhouse.y + greenhouse.h + 0.3 },
    [4, 3],
    { szklarnia: 1 },
  ],
  "lampki:szklarnia": ["Wnętrze szklarni z girlandą lampek.", null, null, { szklarnia: 3 }, indoor],
  "podloga:deski": ["Wnętrze szklarni z podłogą z desek.", null, null, { szklarnia: 3 }, indoor],
  "podloga:kafelki": ["Wnętrze szklarni z podłogą z kafelków.", null, null, { szklarnia: 3 }, indoor],
  "zegar:szklarnia": ["Wnętrze szklarni z zegarem na ścianie.", null, null, { szklarnia: 3 }, indoor],
  "donice:rozowe": ["Donice Sowiogrodu z różowymi kwiatami.", { x: 10, y: TOWN.h - 0.9 }, [6, 2.6], {}, TOWN],
  "donice:niebieskie": ["Donice Sowiogrodu z niebieskimi kwiatami.", { x: 10, y: TOWN.h - 0.9 }, [6, 2.6], {}, TOWN],
  "donice:zolte": ["Donice Sowiogrodu z żółtymi kwiatami.", { x: 10, y: TOWN.h - 0.9 }, [6, 2.6], {}, TOWN],
  "donice:krysztaly": [
    "Kryształy zamiast kwiatów w donicach Sowiogrodu.",
    { x: 10, y: TOWN.h - 0.9 },
    [6, 2.6],
    {},
    TOWN,
  ],
  "choragiewki-miasto:kolorowe": [
    "Chorągiewki nad ulicą Sowiogrodu (między latarniami).",
    { x: 10.5, y: 3.4 },
    [8, 5],
    {},
    TOWN,
  ],
  "lawka-port:sowka": [
    "Ławka Sówki na pomoście w porcie.",
    { x: TOWN.pier.x + 1.5, y: TOWN.pier.y + 0.4 },
    [5, 3.4],
    {},
    TOWN,
  ],
  "latarnie:kwiaty": ["Kosze kwiatów zawieszone na latarniach Sowiogrodu.", { x: 13.5, y: 3.4 }, [5, 4], {}, TOWN],
  // Etap 3 (P5b-2): ozdoby wędrownych kupców.
  "lawka:krysztalowa": [
    "Ławka z kryształowymi nóżkami, lawendowym oparciem, błękitnym siedziskiem i kępkami kryształów na końcach.",
    { x: 2.6, y: 20.3 },
    [3.6, 2.6],
  ],
  "rabatka:lawenda": [
    "Rabatka fioletowej lawendy z pszczółką przy ścieżce do szklarni.",
    { x: 10.5, y: 18.6 },
    [3.6, 4],
  ],
  "wiatrowskaz:skrzypce": [
    "Wiatrowskaz na szczycie dachu: pręt z krzyżykiem, na górze skrzypce ze smyczkiem-strzałką i fioletowa nutka.",
    { x: house.x + house.w / 2, y: house.y + 0.6 },
    [3.6, 3],
  ],
  "choragiewki:nutki": [
    "Zielono-żółte chorągiewki z białymi nutkami nad ścieżką przez całą farmę.",
    { x: 4.5, y: FARM.pathRows[0] },
    [6, 3.6],
  ],
  "latarenki:lampiony": [
    "Okrągłe papierowe lampiony (różowe, pomarańczowe, fioletowe) na bambusowych słupkach wzdłuż ścieżki.",
    PATH_LOOK,
    [6, 3.6],
  ],
  "lawka-port:parasol": [
    "Ławka Sówki na pomoście pod parasolem w niebiesko-białe pasy z frędzlami.",
    { x: TOWN.pier.x + 1.5, y: TOWN.pier.y + 0.2 },
    [5, 3.8],
    {},
    TOWN,
  ],
  // Etap 3 (P5c-2): wyjątkowe ozdoby od wędrownych gości za 10 kwiatków.
  "wozek-kreta:krysztaly": [
    "Drewniany wózek na dwóch kołach pełen kryształów, z latarenką górniczą na słupku i kilofem — na dole farmy między drzewami.",
    { x: 18.5, y: 23.3 },
    [3.6, 3],
  ],
  "ul:zloty": [
    "Złoty ul-domek na drewnianych nóżkach z miodowym daszkiem, plastrem miodu i pszczółkami — pod płotem w prawym rogu farmy.",
    { x: 20.3, y: 4.4 },
    [3.6, 3],
  ],
  "balon:aurora": [
    "Balon w pastelowe pasy (lila, krem, błękit) z wiklinowym koszem, workami z piaskiem i czerwoną chorągiewką — nad lasem za płotem.",
    { x: 16.2, y: 1.6 },
    [4, 3.6],
  ],
  "gniazdo:sroki": [
    "Gniazdo z gałązek w koronie drzewa przy szklarni, a w nim kryształek, złota moneta, pierścionek, czerwony koralik i iskierki.",
    { x: 17.6, y: 15.3 },
    [3, 2.6],
  ],
};

const PLACE_GROUPS = [
  ["farma", "Ozdoby farmy (Przytulne Gniazdko)", "Na farmie"],
  ["szklarnia", "Ozdoby szklarni (Przytulne Gniazdko)", "W szklarni"],
  ["miasto", "Ozdoby Sowiogrodu (Przytulne Gniazdko)", "W Sowiogrodzie"],
];

const SOURCE_TEXT = {
  dziupaki: "kupiona w Przytulnym Gniazdku za Dziupaki",
  walka: "nagroda z wypraw",
  wypluffki: "z Sowiego Butiku (Wypluffki)",
  wedrowiec: "od wędrownych kupców",
};
// Ozdoby wędrowców (P5b-2): czyj kram (dopełniacz).
const KRAM_OF = {
  wieslaw: "Kreta Wiesława",
  bazyli: "Borsuka Bazylego",
  aurora: "Sowy-podróżniczki Aurory",
  fryderyk: "Świerszcza Fryderyka",
  gabrysia: "Sroki Gabrysi",
};
// Ozdoby za przyjaźń (P4b-2b) — przychodzą listem i od razu stoją na farmie.
// Ozdoby wędrowców (P5b-2) — od razu po zakupie na kramie gościa.
const whenOf = (info) =>
  info.source === "przyjazn"
    ? `Na farmie po liście z nagrodą za ${info.hint} (można ją schować w Przytulnym Gniazdku).`
    : info.source === "wedrowiec"
      ? `Po zakupie na kramie ${KRAM_OF[info.visitor]} na Placu wędrowców (można ją schować w Przytulnym Gniazdku).`
      : `Gdy ozdoba jest wybrana w Przytulnym Gniazdku (${SOURCE_TEXT[info.source || "dziupaki"]}).`;

// Karta ozdoby z Przytulnego Gniazdka (wybranej w stanie, lato): wycinek sceny wokół `look` albo cała scena (wnętrze).
function decorItem(key) {
  const info = DECOR[key];
  const [what, look, size, levels = {}, scene = FARM] = DECOR_VIEW[key];
  const inside = !look;
  const view = inside ? [scene.w, scene.h] : size;
  return item(
    `farma:ozdoba:${key}`,
    info.name,
    what,
    whenOf(info),
    FARMA,
    (context, w, h) =>
      farmaScene(context, w, h, {
        scene,
        look: inside ? null : look,
        at: inside ? { x: Math.floor(scene.w / 2), y: scene.h - 2 } : null,
        minWorld: { width: view[0], height: view[1] },
        state: farmState(levels, (state) => {
          state.day = DAY.lato;
          state.decor[info.slot] = key;
        }),
      }),
    { size: inside ? [260, 230] : cardOf(size, size[0] > 5 ? 45 : 60) },
  );
}

export const SECTION = {
  id: "farma-elementy",
  title: "Sowia Farma — elementy farmy",
  range: [11000, 11499],
  note: "Kafelki, urządzenia, obiekty, budynki, płot, drzewa, szkodniki i ozdoby z Przytulnego Gniazdka. Ozdoby domu — w dziale „Sowia Farma — wnętrza”.",
  groups: [
    {
      title: "Kafelki uprawy",
      items: [
        ...TILES.map(([key, name, what, when, tile]) =>
          item(
            `farma:kafelek:${key}`,
            name,
            what,
            when,
            FARMA,
            (context, w, h) => onGrass(context, w, h, () => drawAreaTile(context, 0, 0, tile)),
            {
              size: SQUARE,
            },
          ),
        ),
        item(
          "farma:znaczek:gotowe",
          "Iskierka: gotowe do zbioru",
          "Złota iskierka w rogu grządki z dojrzałą rośliną (podskakuje).",
          "Gdy roślina jest gotowa do zbioru.",
          FARMA,
          (context, w, h) => badge(context, w, h, true),
          { size: TALL },
        ),
        item(
          "farma:znaczek:spi",
          "„z” — roślina śpi",
          "Biała literka „z” nad rośliną.",
          "Gdy roślina na polu albo w ogrodzie jest poza swoją porą roku — nie rośnie.",
          FARMA,
          (context, w, h) => badge(context, w, h, false),
          { size: TALL },
        ),
        item(
          "farma:kapturek",
          "Słomiany kapturek na grządce",
          "Złoty dzwonek ze słomy z przewiązkami, supełkiem i pęczkiem słomy — roślina pod nim jest schowana.",
          "Na polu albo w ogrodzie po założeniu kapturka na roślinę (przed mrozem, jesienią); spada 1. dnia wiosny.",
          FARMA,
          (context, w, h) => covered(context, w, h, false),
          { size: TALL },
        ),
        item(
          "farma:kapturek-snieg",
          "Słomiany kapturek w śniegu",
          "Ten sam kapturek z białą czapką śniegu na czubku i zaspami przy ziemi.",
          "Zimą — roślina przesypia pod nim mróz.",
          FARMA,
          (context, w, h) => covered(context, w, h, true),
          { size: TALL },
        ),
        item(
          "farma:dzikie-nasiona",
          "Dzikie nasiona",
          "Kremowy woreczek z iskierką na trawie.",
          "Po wietrznym dniu — wiatr przywiewa nasiona na farmę (stuknij, żeby zebrać).",
          FARMA,
          crop(
            { x: FARM.forageAt[2][0] + 0.5, y: FARM.forageAt[2][1] + 0.5 },
            [3, 2.6],
            {},
            (state) => (state.forage = [{}, {}, {}]),
          ),
          { size: cardOf([3, 2.6], 60) },
        ),
      ],
    },
    {
      title: "Urządzenia",
      note: "Zraszacze i strachy z Warsztatu stawia się na polu i w ogrodzie (w plecaku — ta sama grafika jako ikona).",
      items: [
        ...Object.entries(SPRINKLERS).map(([level, info]) =>
          item(
            `farma:urzadzenie:zraszacz-${level}`,
            info.name,
            [
              "Mały zraszacz z dyszą.",
              "Srebrny zraszacz z ramionami-dyszami na krzyż.",
              "Złoty zraszacz z obracającymi się ramionami.",
              "Niebieski humbak z płetwą i fontanną z nozdrza.",
            ][level - 1],
            `Na polu albo w ogrodzie — co rano podlewa ${info.pattern === "plus" ? "4 kafelki obok" : `kafelki w promieniu ${info.radius}`}. Ten sam rysunek jest ikoną w plecaku, skrzyni i Warsztacie.`,
            FARMA,
            (context, w, h) => onGrass(context, w, h, () => drawDevice(context, 0, 0, `zraszacz:${level}`, 1)),
            { size: SQUARE },
          ),
        ),
        ...Object.entries(SCARECROWS).map(([level, info]) =>
          item(
            `farma:urzadzenie:strach-${level}`,
            info.name,
            [
              "Słomiany strach z guzikami zamiast oczu i słomkowym kapeluszem.",
              "Strach w kształcie sowy na poprzeczce.",
              "Sowa-strach, która powoli obraca głową i mruga.",
              "Duży Puchacz z uszkami i pomarańczowymi oczami.",
              "Leszy: chodzące drzewko z czaszką jelenia, porożem i rumieńcami. Zimą ma śnieg na porożu, jesienią rude liście. Co jakiś czas macha.",
            ][level - 1],
            `Na polu albo w ogrodzie — odstrasza gołębie w promieniu ${info.radius} kafelków. Ten sam rysunek jest ikoną w plecaku, skrzyni ${info.nagroda ? "i w liście z nagrodą. Leszy jest nagrodą za event „Sowiedźmin i Potwór z Grządek”, nie ma go w sklepie" : "i Warsztacie"}.`,
            FARMA,
            (context, w, h) => onGrass(context, w, h, () => drawDevice(context, 0, 0, `strach:${level}`, 1), 80),
            { size: TALL },
          ),
        ),
      ],
    },
    {
      title: "Obiekty na farmie",
      items: [
        [
          "studnia",
          "Studnia",
          "Kamienna studnia z daszkiem i wiaderkiem.",
          "Na farmie od początku — tu napełniasz konewkę.",
          { kind: "well" },
        ],
        [
          "poczta",
          "Skrzynka na listy",
          "Niebieska skrzynka na słupku z opuszczoną chorągiewką.",
          "Na farmie przy domu — gdy nie ma nowych listów.",
          { kind: "mailbox" },
        ],
        [
          "poczta-list",
          "Skrzynka z listem",
          "Ta sama skrzynka z podniesioną czerwoną chorągiewką.",
          "Gdy przyszedł nowy list.",
          { kind: "mailbox" },
          true,
        ],
        [
          "sprzedaz",
          "Skrzynka sprzedaży",
          "Drewniana skrzynia z wiekiem.",
          "Po kupnie w Warsztacie — wrzucone plony sprzedają się nocą.",
          { kind: "shipbox" },
        ],
        [
          "wozek",
          "Wózek dostawczy Bartka",
          "Drewniany wózek na dwóch kołach z dyszlem, z przodu wyrzeźbiona sowia buzia, na pace kapusta i dynia.",
          "Przy skrzynce sprzedaży na farmie — nagroda od Puchacza Bartka za 10 kwiatków przyjaźni. Stuknięcie: zamówienia z tablicy ogłoszeń prosto z farmy.",
          { kind: "wagon" },
        ],
        [
          "kozka-pomocnica",
          "Kózka-pomocnica",
          "Mała biała kózka w zielonej chustce, bez fartucha, obok wiklinowy koszyk z kapustą, marchewką i pomidorem.",
          "Przy skrzynce sprzedaży na farmie — nagroda od Kozy Klementyny za 10 kwiatków przyjaźni. Co rano zbiera dojrzałe plony z pola do skrzyni w domu.",
          { kind: "helperGoat" },
        ],
        [
          "kompost",
          "Kompostownik",
          "Drewniany kompostownik z liśćmi.",
          "Po kupnie w Warsztacie — z resztek roślin robi kompost.",
          { kind: "composter" },
        ],
        [
          "beczka",
          "Beczka na deszczówkę",
          "Drewniana beczka z obręczami i wodą.",
          "Po kupnie w Warsztacie — po deszczu podlewa grządki wokół.",
          { kind: "barrel" },
        ],
        [
          "powieksz",
          "Tabliczka „Powiększ”",
          "Drewniana tabliczka na paliku: zielone kółko z białym plusem i ciemne strzałki w prawo i w górę (tak rośnie pole).",
          "Na farmie między ogrodem a polem, tuż nad ścieżką (od 13 grudnia 2026) — stuknięcie otwiera okno rozbudowy pola i ogrodu z zadaniami Bartka. Ta sama tabliczka stoi w szklarni przy drzwiach (rozbudowa szklarni).",
          { kind: "expandSign" },
        ],
        [
          "drogowskaz",
          "Drogowskaz do Sowiogrodu",
          "Drewniany drogowskaz ze strzałką.",
          "Na dole farmy, przy drodze do miasteczka.",
          { kind: "townSign" },
        ],
      ].map(([key, name, what, when, object, mail = false]) =>
        item(
          `farma:obiekt:${key}`,
          name,
          what,
          when,
          FARMA,
          (context, w, h) => onGrass(context, w, h, () => drawObject(context, { ...object, x: 0, y: 0 }, { mail }), 80),
          { size: TALL },
        ),
      ),
    },
    {
      title: "Budynki",
      items: [
        // Poziom 1 (Duży pokój) z zewnątrz wygląda jak chatka — bez osobnej grafiki.
        ...DOM_NAMES.map((name, level) => [name, level])
          .filter(([, level]) => level !== 1)
          .map(([name, level]) =>
            item(
              `farma:budynek:dom-${level}`,
              `Dom: ${name}`,
              HOUSE_TEXT[level],
              level ? `Po rozbudowie domu do poziomu ${level}.` : "Na start gry (i po rozbudowie do poziomu 1).",
              FARMA,
              crop(HOUSE_LOOK, HOUSE_SIZE, { dom: level }),
              { size: cardOf(HOUSE_SIZE) },
            ),
          ),
        item(
          "farma:budynek:dom-antena",
          "Dom z anteną",
          "Dom z anteną na dachu.",
          "Po kupnie anteny (prognoza pogody na 3 dni).",
          FARMA,
          crop(HOUSE_LOOK, HOUSE_SIZE, { dom: 1, antena: 1 }),
          { size: cardOf(HOUSE_SIZE) },
        ),
        // Etap 3 (P4b-2b): dzwoneczki kózek pod okapem — girlanda rośnie z każdym dzwoneczkiem.
        ...[
          [
            "dzwoneczek",
            "Dom z dzwoneczkiem kózki",
            "Chatka z czerwonym sznureczkiem pod okapem, na nim jeden żółty dzwoneczek ze złotym serduszkiem i białym błyskiem.",
            "Na farmie po liście od pierwszej kózki z 10 kwiatkami przyjaźni (tu: Sprężynka — żółty).",
            ["sprezynka"],
          ],
          [
            "dzwoneczki",
            "Dom z girlandą dzwoneczków",
            "Chatka z dłuższą girlandą pod okapem i pięcioma dzwoneczkami: żółtym (Sprężynka), niebieskim (Tarcza), fioletowym (Magnes), pomarańczowym (Turbo) i zielonym (Podwajaczka).",
            "Na farmie, gdy wszystkie pięć kózek z tablicy zamówień ma 10 kwiatków przyjaźni (dzwoneczki zostają na zawsze).",
            GOAT_IDS,
          ],
        ].map(([key, name, what, when, goats]) =>
          item(
            `farma:budynek:dom-${key}`,
            name,
            what,
            when,
            FARMA,
            crop(HOUSE_LOOK, HOUSE_SIZE, {}, (state) => {
              for (const who of goats) state.friends[who] = { ...state.friends[who], got: [`${who}:10`] };
            }),
            { size: cardOf(HOUSE_SIZE) },
          ),
        ),
        ...[
          [
            0,
            "Szklarnia — ruina",
            "Zarośnięta szklarnia z szarymi ramami i potłuczonymi szybami.",
            "Na start gry (do naprawy).",
          ],
          [1, "Szklarnia", "Naprawiona szklarnia: białe ramy, czyste szyby, łukowy dach.", "Po naprawie szklarni."],
          [
            3,
            "Szklarnia z wiatrowskazem",
            "Rozbudowana szklarnia z wiatrowskazem-sówką na szczycie dachu.",
            "Po rozbudowie szklarni do poziomu 3 (i wyżej).",
          ],
        ].map(([level, name, what, when]) =>
          item(
            `farma:budynek:szklarnia-${level}`,
            name,
            what,
            when,
            FARMA,
            crop(GREENHOUSE_LOOK, GREENHOUSE_SIZE, { szklarnia: level }),
            {
              size: cardOf(GREENHOUSE_SIZE),
            },
          ),
        ),
      ],
    },
    {
      title: "Płot i las",
      note: "Płot oddziela farmę od lasu (u góry), brama prowadzi do lasu.",
      items: FENCE_NAMES.map((name, level) =>
        item(
          `farma:plot-${level}`,
          name,
          [
            "Stary, połamany płotek z jedną poprzeczką i las za nim.",
            "Płot z patyków z dwiema poprzeczkami.",
            "Płot z wikliny.",
            "Kamienny murek porośnięty kwiatami.",
          ][level],
          level
            ? `Po ulepszeniu płotu w Warsztacie (poziom ${level}).`
            : "Na start gry — dziki łatwo przez niego przechodzą.",
          FARMA,
          crop(FENCE_LOOK, FENCE_SIZE, { plot: level }),
          { size: cardOf(FENCE_SIZE) },
        ),
      ),
    },
    {
      title: "Drzewa",
      items: SEASONS.map(([season, when, day, what]) =>
        item(
          `farma:drzewo-${season}`,
          `Drzewo ${when}`,
          what,
          `Na farmie ${when}.`,
          FARMA,
          crop({ x: treeX + 0.5, y: treeY + 0.15 }, [2.2, 2.2], {}, null, { day }),
          { size: [150, 150] },
        ),
      ),
    },
    {
      title: "Szkodniki",
      items: CREATURES.map(([key, name, what, when, draw]) =>
        item(
          `farma:szkodnik:${key}`,
          name,
          what,
          when,
          FARMA,
          (context, w, h) => onGrass(context, w, h, () => draw(context), key === "warchlak" ? 170 : 100),
          {
            size: SQUARE,
          },
        ),
      ),
    },
    ...PLACE_GROUPS.map(([place, title]) => ({
      title,
      items: Object.keys(DECOR)
        .filter((key) => (DECOR[key].place || "dom") === place && DECOR_VIEW[key])
        .map(decorItem),
    })),
  ],
};
