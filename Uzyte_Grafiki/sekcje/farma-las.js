// Atlas grafik — dział 21: Sowia Farma — Las za farmą (Analiza 13, etapy L2–L5). Scena Lasu prawdziwym rendererem
// świata (data/forest-map.js → render/woods.js i render/world.js: polany, ścieżka, mgiełka, stosy maili, runo,
// chochliki, dziki, krzak z kózką, gałąź z latarenką), pojedyncze rysunki z render/art/woods.js (chochliki Pracu Pracu
// w spoczynku i w ucieczce, wejście do kopalni, furtka, krzaki według pór roku, legowisko, korytko, stos maili,
// mgiełka) i z render/art/moths.js (12 ciem z Albumu ciem i ich szara sylwetka, gałąź na latarenkę) — te same obrazki
// co w grze. Ikony runa leśnego są w dziale „Sowia Farma — ikony przedmiotów” (łupy), ikonki Lasu i ciem na karcie
// „Poranek” — tamże (Poranek), a Lampka z ćmami — w dziale „Sowia Farma — wnętrza” (ozdoby domu).
import { FOREST_SCENE } from "../../SowiaFarma/data/forest-map.js";
import { IMPS, LANTERN, MOTHS, MOTH_IDS } from "../../SowiaFarma/data/forest.js";
import { drawForestMoth, lanternBranch } from "../../SowiaFarma/render/art/moths.js";
import {
  IMP_BUBBLES,
  boarDen,
  boarTrough,
  bush,
  farmGate,
  gladeMist,
  impPose,
  mailPile,
  mineEntrance,
  paintImp,
} from "../../SowiaFarma/render/art/woods.js";
import { boarPose, paintBoar } from "../../SowiaFarma/render/creatures.js";
import { emptyForest } from "../../SowiaFarma/sim/forest.js";
import { fill, item } from "../kit.js";
import { DAY, FARMA, farmState, farmaScene, inTiles } from "./farma-kit.js";

const SQUARE = [130, 130];
const WIDE = [360, 270];
const TALL = [300, 400];
// Ściółka Lasu (tło pojedynczych rysunków) — jak trawa polany latem.
const FLOOR = "#9fd683";

// ---------- Stan Lasu do scen ----------

/**
 * Stan farmy z otwartym Lasem: `glades` — odzyskane polany, `fields` — reszta pól `state.las` (runo, chochliki, stos,
 * trufla, kózka), `day` — dzień (pora roku; kopalnia otwarta od 29. dnia), `fresh` — początek gry (bez serduszek
 * miasteczka, więc kopalnia jeszcze zamknięta).
 */
const woodsFarm = (glades, fields = {}, { day = DAY.lato, fresh = false } = {}) =>
  farmState({}, (state) => {
    state.day = day;
    if (fresh) state.town.hearts = 0;
    state.las = { ...emptyForest(), open: true, since: 3, glades, ...fields };
  });

// Runo na polanach (miejsca z data/forest-map.js).
const spot = (glade, slot, key) => ({ glade, slot, key });
// Chochlik: na runie (`spot`), strażnik stosu (`pile`, `perch` — numer strażnika) albo psotnik na krzaku (`perch`).
const imp = (id, kind, glade, { spot: on = null, perch = 0, pile = false } = {}) => ({
  id,
  kind,
  glade,
  spot: on,
  perch,
  pile,
});

// Pierwszy dzień w Lesie (3. dzień gry, wiosna): Polana przy bramie, runo, chochlik na runie i strażnicy stosu
// do Grzybowego zagajnika.
const FIRST_DAY = woodsFarm(
  ["brama"],
  {
    spots: [spot("brama", 0, "las:czosnek"), spot("brama", 1, "grzyb:smardz"), spot("brama", 2, "las:szyszka")],
    imps: [
      imp(1, "kalendarz", "brama", { spot: 1 }),
      imp(2, "mail", "brama", { pile: true, perch: 0 }),
      imp(3, "telefon", "brama", { pile: true, perch: 1 }),
      imp(4, "dymek", "brama", { pile: true, perch: 3 }),
    ],
    pile: { glade: "zagajnik", hits: 0 },
  },
  { day: 3, fresh: true },
);

// Cały Las odzyskany (jesień): runo na wszystkich polanach, trufla przy legowisku, kózka w krzaku.
const ALL_GLADES = ["brama", "zagajnik", "zakatek", "polanka"];
const autumnWoods = () =>
  woodsFarm(
    ALL_GLADES,
    {
      spots: [
        spot("brama", 0, "las:orzechy"),
        spot("zagajnik", 0, "grzyb:prawdziwek"),
        spot("zagajnik", 2, "grzyb:podgrzybek"),
        spot("zagajnik", 4, "las:jezyny"),
        spot("zakatek", 0, "las:zoladz"),
        spot("polanka", 1, "las:jezyny"),
      ],
      imps: [imp(1, "tabelka", "polanka", { perch: 0 })],
      truffles: 1,
      lostGoat: { day: DAY.jesien, goat: "sprezynka", glade: "zagajnik", bush: 1, tries: 0 },
    },
    { day: DAY.jesien },
  );

// Ćmia polanka wieczorem: cały Las odzyskany, latarenka wisi dziś na gałęzi (lato).
const lanternWoods = () => woodsFarm(ALL_GLADES, { lantern: { hungDay: DAY.lato } }, { day: DAY.lato });

/**
 * Wycinek sceny Lasu: środek kadru `look`, ile kafelków widać `world`, Sówka w `at` (albo poza kadrem), `evening` —
 * jak bardzo wieczór (0–1, jak w grze).
 */
const woodsScene =
  (state, look, world, at = null, evening = 0) =>
  (context, w, h) =>
    farmaScene(context, w, h, { scene: FOREST_SCENE, state, look, minWorld: world, at, evening });

// ---------- Pojedyncze rysunki ----------

const picture = (key, name, what, when, draw, size = SQUARE) =>
  item(`farma:las:${key}`, name, what, when, FARMA, draw, { size });

/** Rysunek w jednostkach kafelka na ściółce: `tiles` — ile kafelków ma okienko w poziomie, `draw(context)` od (0, 0). */
const onFloor = (tiles, draw) => (context, w, h) => {
  fill(context, w, h, FLOOR);
  const unit = w / tiles;
  inTiles(context, 0, (h - Math.round(h / unit) * unit) / 2, unit, () => draw(context, Math.round(h / unit)));
};

// Opisy chochlików (wygląd) — kwestie i wymówki z data/forest.js (`IMPS`).
const IMP_LOOK = Object.freeze({
  mail: "Biała koperta z czerwoną pieczęcią „!” na klapce, buzia z rumieńcami, łapki i nóżki.",
  telefon: "Różowa słuchawka na sprężynce, która dzwoni (kreseczki drgania po bokach).",
  dymek: "Błękitny dymek z trzema kropkami i ogonkiem, buzia i łapki.",
  kalendarz: "Kartka z kalendarza z czerwonym paskiem „7:00” i kółkami u góry.",
  tabelka: "Zielona kratkowana kartka jak arkusz, z ciemniejszym nagłówkiem.",
});

const impItems = Object.keys(IMP_LOOK).flatMap((kind) => [
  picture(
    `chochlik-${kind}`,
    IMPS[kind].name,
    `${IMP_LOOK[kind]} W dymku: „${IMP_BUBBLES[kind]}”.`,
    `W Lesie za farmą: na runie (zasłania je${IMPS[kind].blocks ? "" : " — ten rodzaj siedzi na krzaku albo pniu"}), przy stosie maili albo na krzaku; kołysze się, mruga i czasem coś mówi.`,
    // Dymek stoi na prawo od chochlika (render/art/woods.js — x + 0,32), więc chochlik trochę w lewo.
    onFloor(1.8, (context, rows) =>
      paintImp(context, 0.66, rows - 0.25, kind, { ...impPose(0, 0, { reducedMotion: true }), talk: 1, ring: 1 }),
    ),
  ),
  picture(
    `chochlik-${kind}-ucieka`,
    `${IMPS[kind].name} ucieka`,
    `Ten sam chochlik w podskoku, z łapkami w górze i buzią „o” — bez dymka.`,
    `Po stuknięciu chochlika („Hu-hu! Jestem na urlopie!”) — odlatuje w las i znika, a w komunikacie: „${IMPS[kind].flees}”.`,
    onFloor(1.6, (context, rows) =>
      paintImp(context, 0.8, rows - 0.3, kind, impPose(0, 0, { reducedMotion: true }), { flee: 1 }),
    ),
  ),
]);

// ---------- Ćmy z Albumu ciem ----------

// Wygląd ciem (render/art/moths.js → FOREST_MOTH_ART) — nazwy i żarty z data/forest.js (`MOTHS`).
const MOTH_LOOK = Object.freeze({
  pizamowa: "Błękitne skrzydła w białe paski, niebieska szlafmyca z pomponem i literką „z”, oczka zamknięte we śnie.",
  poduszkowa: "Różowe pikowane skrzydła jak poduszka (romby i guziczki), puszysty biały kołnierz.",
  kocykowa: "Skrzydła w pomarańczowo-kremową kratkę jak kocyk.",
  herbaciana: "Miodowe skrzydła z zielonymi listkami lipy, w łapkach filiżanka herbaty z parą.",
  lawendowa: "Liliowe skrzydła z kłoskami lawendy na zielonych łodyżkach.",
  kropeczka: "Żółte skrzydła w kolorowe kropki i kółeczka, kropki także na brzuszku.",
  sniezynka: "Białe skrzydła z błękitnym brzegiem i niebieskimi śnieżynkami.",
  mgielka: "Szare, półprzezroczyste skrzydła z mglistymi smugami — trochę jakby znikała.",
  brokatowa: "Tęczowe skrzydła (od zielonego przez żółty i różowy do błękitu) z czarnymi gwiazdkami i białym brokatem.",
  festynowa: "Złote skrzydła w kolorowe konfetti i różowa czapeczka urodzinowa z gwiazdką.",
  kawowa: "Szerokie brązowe skrzydła z jasnymi plamami i ziarnkami kawy, okrągłe okularki.",
  ksiezycowa: "Mała granatowa ćma z sierpami księżyca i gwiazdkami na skrzydłach, w złotej koronce.",
});

/** Kiedy ćma przylatuje — jak podpowiedź w albumie (ui/forest-sheets.js → `mothHint`). */
function mothWhen(id) {
  const moth = MOTHS[id];
  const when = { wiosna: "wiosną", lato: "latem", jesien: "jesienią", zima: "zimą" };
  if (moth.festival) return "w noc po festynie";
  if (moth.weather?.includes("mgla")) return "tylko w mgliste noce";
  if (moth.weather) return "gdy rano pada, grzmi albo świeci tęcza";
  if (moth.seasons) return `tylko ${moth.seasons.map((season) => when[season]).join(" i ")}`;
  if (moth.weight <= 1) return "rzadko, o każdej porze roku";
  return "często, o każdej porze roku";
}

// Ćma na kremowej karcie albumu: środek okienka, jak `mothCanvas` w render/items.js (0,5; 0,55, rozmiar 0,92).
const onCard =
  (kind, options = {}) =>
  (context, w, h) => {
    fill(context, w, h, "#fffaf2");
    const unit = Math.min(w, h);
    inTiles(context, (w - unit) / 2, (h - unit) / 2, unit, () =>
      drawForestMoth(context, 0.5, 0.55, kind, { size: 0.92, reducedMotion: true, ...options }),
    );
  };

const mothItems = [
  ...MOTH_IDS.map((id) =>
    picture(
      `cma-${id}`,
      MOTHS[id].name,
      `${MOTH_LOOK[id]} W albumie: „${MOTHS[id].joke}”`,
      `Rano po nocy z latarenką na Ćmiej polance (przylatuje ${mothWhen(id)}) — na karcie „Poranek” (blok „W nocy przyleciały:”) i w Albumie ciem, gdy już jest w albumie.`,
      onCard(id),
    ),
  ),
  picture(
    "cma-cien",
    "Ćma jeszcze nie w albumie",
    "Szaroliliowa sylwetka ćmy bez wzorów i bez buzi — tylko kontur skrzydeł, czułek i tułowia.",
    "W Albumie ciem przy ćmie, której Sówka jeszcze nie spotkała (z „???” i podpowiedzią, kiedy przylatuje).",
    onCard("pizamowa", { silhouette: true }),
  ),
];

// Gałąź na latarenkę na ściółce (wieczorem — na ciemnym tle, jak w Lesie po zmroku).
// Okienko ma 2 kafelki: gałąź (po powiększeniu sięga od ok. −0,35 do +1 kafelka) i krążące ćmy mieszczą się w środku.
const BRANCH_TILES = 2;
const onBranch =
  (options, floor = FLOOR) =>
  (context, w, h) => {
    fill(context, w, h, floor);
    const unit = w / BRANCH_TILES;
    inTiles(context, 0, (h - BRANCH_TILES * unit) / 2, unit, () =>
      lanternBranch(context, 0.15, 0.67, { reducedMotion: true, time: 1, ...options }),
    );
  };

// Krzak w każdej porze roku.
const BUSH_SEASONS = Object.freeze([
  ["wiosna", "białymi kwiatkami", DAY.wiosna],
  ["lato", "czerwonymi malinami", DAY.lato],
  ["jesien", "granatowymi jeżynami", DAY.jesien],
  ["zima", "czapą śniegu", DAY.zima],
]);

// Śpiące dziki przed norą (jak w render/world.js → drawWoodsActors).
function sleepingBoars(context, x, y) {
  for (const [dx, piglet] of [
    [0.55, false],
    [1.3, true],
    [1.65, true],
  ]) {
    const options = { piglet, sleeping: true, time: 1, reducedMotion: true };
    paintBoar(context, x + dx, y, boarPose(x + dx, options), options);
  }
}

export const SECTION = {
  id: "farma-las",
  title: "Sowia Farma — Las za farmą",
  range: [16500, 16999],
  note: "Las za farmą (Analiza 13, etapy L2–L5): scena Lasu z czterema polanami, chochliki Pracu Pracu, stos zaległych maili, Dziczy zakątek, zabłąkana kózka, Ćmia latarenka i 12 ciem z Albumu ciem. Ikony runa leśnego — w dziale „Sowia Farma — ikony przedmiotów” (łupy), ikonki Lasu i ciem na karcie „Poranek” — tamże, Lampka z ćmami (nagroda za cały album) — w dziale „Sowia Farma — wnętrza”. Wyprawa „Ciemny Las” z kopalni to inne miejsce (dział „Sowia Farma — wyprawy”).",
  groups: [
    {
      title: "Scena Lasu",
      note: "Prawdziwy renderer świata gry; kamera jak na telefonie (ok. 9 kafelków szerokości).",
      items: [
        picture(
          "polana-przy-bramie",
          "Las — pierwszy dzień",
          "Polana przy bramie wiosną: ścieżka od furtki „Na farmę” w górę, runo z iskierkami (czosnek niedźwiedzi, szyszka), Chochlik-Kalendarz na smardzu, wejście do kopalni zabite deskami z lewej, nad rzędem drzew stos maili „PILNE!!!” pilnowany przez trzy chochliki, wyżej mleczna mgiełka nad Grzybowym zagajnikiem.",
          "Po liście Wujka Romana „Las za bramą” (rano 3. dnia) — stuknięcie bramy w płocie farmy; Sówka staje nad furtką.",
          woodsScene(FIRST_DAY, { x: 6, y: 20.5 }, { width: 12, height: 10 }, { x: 5, y: 24 }),
          WIDE,
        ),
        picture(
          "zagajnik-i-zakatek",
          "Las — Grzybowy zagajnik i Dziczy zakątek",
          "Jesień, cały Las odzyskany: grzyby i jeżyny w zagajniku, trzęsący się krzak z dzwoneczkiem kózki, wyżej Dziczy zakątek — legowisko pod korzeniami starego dębu z trzema śpiącymi dzikami (Zzz), korytko i trufla.",
          "Po odzyskaniu polan (stos maili — trzy huknięcia). Krzak trzęsie się w dniu zabłąkanej kózki; trufla leży rano po nakarmieniu dzików.",
          woodsScene(autumnWoods(), { x: 6, y: 11.5 }, { width: 12, height: 13 }),
          TALL,
        ),
        picture(
          "cmia-polanka",
          "Las — Ćmia polanka",
          "Najwyższa polana jesienią: jeżyny w runie, Chochlik-Tabelka na pniu, krzaki z owocami, drzewa z obwódki lasu i u góry pusta gałąź na latarenkę.",
          "Ostatnia polana do odzyskania (stos maili nad Dziczym zakątkiem).",
          woodsScene(autumnWoods(), { x: 6, y: 3.5 }, { width: 12, height: 8 }),
          WIDE,
        ),
        picture(
          "cmia-polanka-wieczorem",
          "Las — Ćmia polanka wieczorem z latarenką",
          "Ćmia polanka latem o zmierzchu: na gałęzi u góry polany wisi świecąca latarenka, a wokół niej krążą dwie małe ćmy.",
          "Wieczorem w dniu, w którym Sówka zawiesiła latarenkę (stuknięcie gałęzi); rano przylecą do niej ćmy z albumu.",
          woodsScene(lanternWoods(), { x: 7.2, y: 2.2 }, { width: 7, height: 5 }, null, 0.8),
          WIDE,
        ),
        picture(
          "las-zima",
          "Las zimą",
          "Polana przy bramie zimą: zaśnieżona trawa, świerki i krzaki z czapą śniegu, owoce dzikiej róży i szyszki w runie.",
          "W Lesie zimą (pora roku jak na farmie).",
          woodsScene(
            woodsFarm(
              ["brama", "zagajnik"],
              {
                spots: [
                  spot("brama", 0, "las:roza"),
                  spot("brama", 2, "las:szyszka"),
                  spot("zagajnik", 1, "las:jemiola"),
                ],
              },
              { day: DAY.zima },
            ),
            { x: 6, y: 19.5 },
            { width: 12, height: 10 },
          ),
          WIDE,
        ),
      ],
    },
    {
      title: "Chochliki Pracu Pracu",
      note: "Pięć psotnych chochlików z biura — w spoczynku (z dymkiem) i w ucieczce po „Hu-hu!”.",
      items: impItems,
    },
    {
      title: "Ćmy z Albumu ciem",
      note: `Dwanaście spokojnych ciem z Lasu (wymyślonych, z żartem). Za każdą nową w albumie — ${LANTERN.reward} Dziupaków, za cały album — Lampka z ćmami.`,
      items: mothItems,
    },
    {
      title: "Obiekty Lasu",
      items: [
        picture(
          "galaz-na-latarenke",
          "Gałąź na latarenkę",
          "Krzywy brązowy kij wbity w ziemię, z zielonymi listkami, bocznym ramieniem z haczykiem i kępką trawy.",
          "U góry Ćmiej polanki po jej odzyskaniu, zanim Sówka zawiesi dziś latarenkę — stuknięcie: zawieszenie latarenki.",
          onBranch({ hung: false }),
        ),
        picture(
          "galaz-z-latarenka",
          "Gałąź z latarenką",
          "Ta sama gałąź, a na haczyku kołysze się mała latarenka z ciepłym płomykiem i żółtą poświatą.",
          "Na Ćmiej polance w dniu, w którym Sówka zawiesiła latarenkę (do rana) — stuknięcie: Album ciem.",
          onBranch({ hung: true }),
        ),
        picture(
          "galaz-z-latarenka-wieczorem",
          "Gałąź z latarenką wieczorem",
          "Gałąź ze świecącą latarenką po zmroku; wokół latarenki krążą dwie małe ćmy (różowa i błękitna).",
          "Wieczorem na Ćmiej polance, gdy latarenka wisi — zapowiedź ciem, które rano zobaczysz na karcie „Poranek”.",
          onBranch({ hung: true, evening: true }, "#3f3a5e"),
        ),
        picture(
          "wejscie-do-kopalni",
          "Wejście do starej kopalni",
          "Drewniana rama szybu z belką i tabliczką z kilofem, ciemny otwór, szyny wagonika i kamienne zbocze.",
          "Na Polanie przy bramie (z lewej), gdy kopalnia jest otwarta (29. dzień albo Ranga 2) — stuknięcie: Przedsionek albo wyprawa w toku.",
          onFloor(2.4, (context) => mineEntrance(context, 0.2, 0.15, 2, 2, { open: true })),
        ),
        picture(
          "wejscie-zabite",
          "Wejście do kopalni zabite deskami",
          "Ta sama rama szybu, otwór zabity dwiema deskami na krzyż.",
          "Na Polanie przy bramie, zanim kopalnia się otworzy — stuknięcie: „Kopalnia jest jeszcze zamknięta…”.",
          onFloor(2.4, (context) => mineEntrance(context, 0.2, 0.15, 2, 2, { open: false })),
        ),
        picture(
          "furtka",
          "Furtka „Na farmę”",
          "Dwa słupki, otwarte na boki skrzydła furtki i tabliczka „Na farmę” z zieloną strzałką w dół.",
          "Na dole Lasu (koniec ścieżki) — stuknięcie: powrót na farmę przed bramę w płocie.",
          onFloor(2.4, (context) => farmGate(context, 0.2, 0.7, 2)),
        ),
        ...BUSH_SEASONS.map(([season, fruit]) =>
          picture(
            `krzak-${season}`,
            `Krzak — ${season === "jesien" ? "jesień" : season}`,
            `Kępa liści z ${fruit}.`,
            "Na polanach Lasu (10 krzaków); stuknięcie — szukanie zabłąkanej kózki.",
            onFloor(1.3, (context, rows) => bush(context, 0.15, rows - 1.05, season)),
          ),
        ),
        picture(
          "krzak-z-kozka",
          "Krzak z zabłąkaną kózką",
          "Krzak przesunięty w bok (trzęsie się) ze złotym dzwoneczkiem między liśćmi.",
          "W dniu zabłąkanej kózki (raz na porę roku) — trzęsie się i dzwoni; stuknięcie: „Meee!” i kózka wraca do Klementyny.",
          onFloor(1.3, (context, rows) => bush(context, 0.15, rows - 1.05, "lato", { shake: 0.04, bell: true })),
        ),
        picture(
          "legowisko",
          "Legowisko dzików",
          "Gruby pień starego dębu z dziuplą i koroną, rozłożyste korzenie i nora wysłana liśćmi; przed nią śpi mama dzik i dwa warchlaki (Zzz).",
          "W Dziczym zakątku po odzyskaniu polany — stuknięcie: „Chrrr…”.",
          onFloor(2.4, (context) => {
            boarDen(context, 0.2, 0.1, 2, 2);
            sleepingBoars(context, 0.2, 2.08);
          }),
        ),
        picture(
          "korytko",
          "Korytko",
          "Puste drewniane korytko z ciemnym wnętrzem.",
          "W Dziczym zakątku, zanim dziki dostaną dziś żołędzie — stuknięcie: 3 żołędzie do korytka.",
          onFloor(1.3, (context, rows) => boarTrough(context, 0.15, rows - 1.1)),
        ),
        picture(
          "korytko-zoledzie",
          "Korytko z żołędziami",
          "To samo korytko pełne żołędzi z czapeczkami.",
          "W Dziczym zakątku po nakarmieniu dzików (do rana).",
          onFloor(1.3, (context, rows) => boarTrough(context, 0.15, rows - 1.1, { fed: true })),
        ),
        ...[0, 1, 2].map((hits) =>
          picture(
            hits ? `stos-maili-${hits}` : "stos-maili",
            hits ? `Stos maili po ${hits} ${hits === 1 ? "huknięciu" : "huknięciach"}` : "Stos zaległych maili",
            `Góra kopert z czerwonymi pieczęciami${hits ? " — mniejsza" : ""} i czerwona karteczka „PILNE!!!” na szczycie.`,
            hits
              ? "Na ścieżce do zamkniętej polany po huknięciu w stos (trzecie huknięcie — kartki rozfruwają się, polana wraca)."
              : "Na ścieżce do następnej zamkniętej polany (rząd drzew nad polaną); rano pilnują go chochliki-strażnicy.",
            onFloor(2.4, (context, rows) => mailPile(context, 0.2, rows - 1.1, 2, { hits })),
          ),
        ),
        picture(
          "mgielka",
          "Mgiełka nad polaną",
          "Mleczna, półprzezroczysta zasłona z kłębkami na brzegach, smugami i trzema białymi iskierkami.",
          "Nad polanami, których Sówka jeszcze nie odzyskała — nie da się na nich wylądować.",
          onFloor(2.4, (context, rows) => gladeMist(context, 0.1, 0.4, 2.3, rows - 0.4)),
        ),
      ],
    },
  ],
};
