// Atlas grafik — dział 19: Sowia Farma — Zagroda (etap 4, Analiza 11: Z1–Z4). Pięć roślinek-zwierzątek na 5 etapach
// wzrostu (render/art/zagroda.js przez render/crops.js), ich sadzonki i składniki z kłębkiem wełny (render/items.js),
// a także Zagroda na farmie: paliki przed budową, płotek, korytko, ciepła wiata, legowisko, tabliczka, korytko
// i serduszko pogłaskanej roślinki — te same obrazki co w grze (prawdziwy renderer świata i rysunki z pamięci).
// Dania z Zagrody — w dziale „Sowia Farma — kuchnia”; ikonki osiągnięć Zagroda w komplecie i Sto jajek — w dziale
// „Dziupla, menu i Butik”. Roślinki-zwierzątka nie mają kozich odmian.
import { FARM } from "../../SowiaFarma/data/maps.js";
import { PLANTS, cropKey, seedKey } from "../../SowiaFarma/data/plants.js";
import { itemInfo } from "../../SowiaFarma/data/items.js";
import { ZAGRODA_SIZES } from "../../SowiaFarma/data/upgrades.js";
import { CROP_BOX, GROUND_LINE } from "../../SowiaFarma/render/crops.js";
import { COLORS, drawAreaTile, drawObject, drawPlantBadges, setSeasonLook } from "../../SowiaFarma/render/ground.js";
import { tilesOf } from "../../SowiaFarma/sim/areas.js";
import { fill, item } from "../kit.js";
import { DAY, FARMA, cropSignature, crops, drawIcon, farmState, farmaScene, inTiles, items } from "./farma-kit.js";

const CARD = [130, 150];
const SQUARE = [130, 130];
const TALL = [130, 160];
const UNIT = 84;
const STAGES = ["nasionko", "kiełek", "młoda roślinka (pąk)", "śpiąca roślinka", "gotowa do zbioru"];
const ANIMALS = PLANTS.filter((plant) => plant.category === "zagroda");
const POND = "#bfe6f2";

// Wygląd roślinek (prosty opis — Analiza 11 rozdz. 3, render/art/zagroda.js).
const LOOK = Object.freeze({
  krowka:
    "Liście mlecza i łodyga, na czubku główka krówki w czarne łaty, z białymi płatkami-uszami, różkami, różowym pyszczkiem i dzwoneczkiem; gotowa ma z boku kwiatowy kubeczek z mlekiem.",
  kurka:
    "Krzaczek z jasnymi plamkami, a na nim główka kurki z czerwonym grzebykiem, koralami i dzióbkiem; gotowa ma gniazdko z liści z dwoma jajkami.",
  swinka:
    "Liście w różowe paski i kręcony wąs-ogonek, różowa główka świnki z trójkątnymi uszami i ryjkiem; gotowa ma na gałązce plasterek boczku.",
  owieczka: "Puchata biała kula-kwiat z lawendową buzią owieczki; gotowa ma na liściu krążek serka z dziurkami.",
  kaczuszka:
    "Liść lilii wodnej z wcięciem, na nim żółta główka kaczuszki z czubkiem i pomarańczowym dziobkiem; gotowa ma kacze jajo w kropki.",
});
const STAGE_TEXT = [
  (plant) => `Kopczyk ziemi z nasionkami w kolorze roślinki (${plant.name}).`,
  () => "Mały zielony kiełek z dwoma listkami.",
  () => "Łodyżka z pąkiem w kolorze przyszłej główki.",
  () =>
    "Główka z zamkniętymi oczkami i literkami „Zzz” — roślinka śpi: rośnie albo, po zbiorze, czeka, aż składnik odrośnie.",
  (plant) => `${LOOK[plant.id]} Oczka otwarte (mrugają), różowe policzki i uśmiech.`,
];
// Gdzie rośnie roślinka-zwierzątko.
const WHERE = (plant) => (plant.place === "staw" ? "W akwarium-stawie w szklarni" : "W Zagrodzie na farmie");
const STAGE_WHEN = [
  (plant) => `${WHERE(plant)} — zaraz po posadzeniu sadzonki.`,
  (plant) => `${WHERE(plant)} — w pierwszych dniach wzrostu.`,
  (plant) => `${WHERE(plant)} — w czasie wzrostu.`,
  (plant) =>
    `${WHERE(plant)} — tuż przed pierwszym plonem i po każdym zbiorze, dopóki składnik nie odrośnie${plant.place === "staw" ? "" : "; bez ciepłej wiaty także zimą (roślinki śpią, ale nie więdną)"}.`,
  (plant) => `${WHERE(plant)} — gdy można zebrać składnik (stuknięcie albo sierp).`,
];

/** Kafelek karty: lewy górny róg i bok (w pikselach). */
const tileBox = (w, h) => ({ u: UNIT, left: (w - UNIT) / 2, top: h - UNIT - 6 });

/** Roślinka na legowisku z siana (Zagroda) albo na wodzie (akwarium-staw), jak w grze. */
function drawStage(context, w, h, plant, stage) {
  const { u, left, top } = tileBox(w, h);
  if (plant.place === "staw") fill(context, w, h, POND);
  else {
    setSeasonLook("lato");
    fill(context, w, h, "#f2e2a6");
    inTiles(context, left, top, u, () => drawAreaTile(context, 0, 0, { t: "stol", wet: 0 }, 0, "pen"));
  }
  const image = crops.canvasFor(plant.id, stage, u * 2);
  const width = CROP_BOX.width * u;
  const height = CROP_BOX.height * u;
  context.drawImage(image, left + u / 2 - width / 2, top + (GROUND_LINE + CROP_BOX.base) * u - height, width, height);
}

// Wspólne rysunki: ten sam odcisk poleceń rysowania i to samo tło — jedna karta (pierwsza roślinka daje klucz).
const SHARED = new Map();
for (const plant of ANIMALS)
  STAGES.forEach((_, index) => {
    const look = `${plant.place}#${cropSignature(plant.id, index)}`;
    if (!SHARED.has(look)) SHARED.set(look, []);
    SHARED.get(look).push(plant);
  });
// Roślinki z takim samym rysunkiem etapu `index`.
const sharedWith = (plant, index) => SHARED.get(`${plant.place}#${cropSignature(plant.id, index)}`) || [plant];
// Etapy z takim samym rysunkiem jak roślina z działu „Sowia Farma — rośliny” (kiełek Kaczeńczyka i roślin stawu) —
// bez własnej karty: roślinka jest wypisana na tamtej wspólnej karcie.
const PLANT_LOOKS = new Set(
  PLANTS.filter((plant) => plant.category !== "zagroda" && !plant.from).flatMap((plant) =>
    STAGES.map((_, index) => `${plant.place}#${cropSignature(plant.id, index)}`),
  ),
);
// Czy etap wygląda jak roślina z działu „rośliny” (wtedy bez własnej karty).
const inPlants = (plant, index) => PLANT_LOOKS.has(`${plant.place}#${cropSignature(plant.id, index)}`);

// Karta etapu roślinki (wspólny rysunek — z listą roślinek).
function stageItem(plant, index) {
  const others = sharedWith(plant, index);
  const shared = others.length > 1;
  return item(
    `farma:zagroda:${plant.id}:${index}`,
    shared ? `Roślinka-zwierzątko: ${STAGES[index]} — wspólny rysunek` : `${plant.name} — ${STAGES[index]}`,
    `Etap ${index} z 4: ${STAGES[index]}. ${STAGE_TEXT[index](plant)}${shared ? ` Ten sam rysunek mają: ${others.map((entry) => entry.name).join(", ")}.` : ""}`,
    STAGE_WHEN[index](plant),
    FARMA,
    (context, w, h) => drawStage(context, w, h, plant, index),
    { size: CARD },
  );
}

// Karta ikony z Zagrody (składnik, sadzonka) z malarza przedmiotów.
const iconItem = (key, name, what, when) =>
  item(
    `farma:zagroda:ikona:${key}`,
    name,
    what,
    when,
    FARMA,
    (context, w, h) => {
      fill(context, w, h, "#fff6e3");
      drawIcon(context, w, h, items.canvasFor(key, 200), 104);
    },
    { size: SQUARE },
  );

const GOODS_WHAT = Object.freeze({
  krowka: "Butelka mleka z niebieską nakrętką i etykietą w krowie łaty.",
  kurka: "Dwa kremowe jajka w gniazdku z liści.",
  swinka: "Falisty plaster różowego boczku z kremowym tłuszczykiem.",
  owieczka: "Krążek serka owczego z dziurkami i zielonym listkiem.",
  kaczuszka: "Bladozielone kacze jajo w kropki.",
});
const GOODS_WHEN =
  "W plecaku (grupa „Do kuchni”) i skrzyni po zbiorze, na kartach przepisów z Zagrody w oknie „Kuchnia”, u Henia na targu (grupa „Z Zagrody”) i w skrzynce sprzedaży; ulubiony prezent jednego z mieszkańców. Lepsze sztuki mają w rogu srebrne albo złote gwiazdki.";

// Karty roślinki: jej etapy (bez wspólnych i tych z działu „rośliny”) i ikony.
function plantItems(plant) {
  const stages = STAGES.map((_, index) => index).filter(
    (index) => sharedWith(plant, index)[0] === plant && !inPlants(plant, index),
  );
  return [
    ...stages.map((index) => stageItem(plant, index)),
    iconItem(
      seedKey(plant),
      `Sadzonka: ${plant.name}`,
      `Ikona sadzonki: młoda roślinka ${plant.name} z pąkiem (bez torebki nasion).`,
      `W Kozim Sklepiku Klementyny (grupa „Do Zagrody”, ${plant.seed} Dziupaków) — gdy stoi Zagroda${plant.place === "staw" ? " i akwarium-staw w szklarni" : ""}; w plecaku i skrzyni.`,
    ),
    iconItem(cropKey(plant), itemInfo(cropKey(plant)).name.replace(/★+$/, "").trim(), GOODS_WHAT[plant.id], GOODS_WHEN),
  ];
}

// ---------- Zagroda na farmie ----------

// Zagroda z roślinkami na kolejnych poziomach: lato, roślinki w kolejności katalogu na różnych etapach.
const penFarm = (level, change = null) =>
  farmState({ dom: 2, zagroda: level }, (state) => {
    state.day = DAY.lato;
    tilesOf(state.areas.zagroda).forEach((tile, index) => {
      const plant = ANIMALS.filter((entry) => entry.place === "zagroda")[index % 4];
      Object.assign(tile, { plant: plant.id, age: index % 3 ? plant.days : plant.days - 1, wet: index % 2 });
      if (index === 0) tile.pet = state.day;
    });
    change?.(state);
  });
const PEN_LOOK = { x: 22, y: 18.9 };
const PEN_SIZE = [8, 5.6];
const penScene =
  (level, change = null) =>
  (context, w, h) =>
    farmaScene(context, w, h, {
      look: PEN_LOOK,
      minWorld: { width: PEN_SIZE[0], height: PEN_SIZE[1] },
      state: penFarm(level, change),
    });
const SCENE_SIZE = [320, 224];
const LEVEL_TEXT = [
  [
    "Miejsce na Zagrodę",
    "Prawy dolny róg farmy przed budową: cztery drewniane paliki z przerywanym kremowym sznurkiem i tabliczka „Tu będzie zagroda” z zielonym plusem.",
    "Na farmie od 14 grudnia 2026, dopóki Puchacz Bartek nie zbuduje Zagrody (Stolarnia, gdy w domu jest Kuchnia).",
  ],
  [
    "Zagroda z płotkiem",
    `Słomiane podwórko z białym płotkiem ze sztachet, z przodu niski płotek z drewnianą furtką z różowym serduszkiem; ${ZAGRODA_SIZES[1].join(" × ")} legowiska z siana z roślinkami, przy pierwszej różowe serduszko (pogłaskana dziś); tabliczka z serduszkiem.`,
    "Rano po budowie 1. poziomu w Stolarni (5000 Dziupaków i 20 warzyw).",
  ],
  [
    "Zagroda z korytkiem",
    `Szersza Zagroda (${ZAGRODA_SIZES[2].join(" × ")} miejsc), a pod płotkiem drewniane korytko z wodą na nóżkach.`,
    "Po 2. poziomie w Stolarni — korytko co rano podlewa wszystkie roślinki.",
  ],
  [
    "Zagroda z ciepłą wiatą",
    `Pełna Zagroda (${ZAGRODA_SIZES[3].join(" × ")} miejsc) z korytkiem; nad legowiskami ciepła wiata — dwa słupki i daszek w różowo-białe paski z falbanką.`,
    "Po 3. poziomie w Stolarni — pod wiatą roślinki rosną także zimą.",
  ],
];

// Rzecz Zagrody na trawie latem (kafelek `unit` px u dołu karty).
const onGrass = (context, w, h, draw, unit = 80) => {
  setSeasonLook("lato");
  fill(context, w, h, COLORS.grass);
  inTiles(context, (w - unit) / 2, h - unit - 8, unit, draw);
};
const SIGN = FARM.objects.find((object) => object.kind === "penSign");
const TROUGH = FARM.objects.find((object) => object.kind === "trough");

export const SECTION = {
  id: "farma-zagroda",
  title: "Sowia Farma — Zagroda",
  range: [15500, 15999],
  note: "Zagroda w prawym dolnym rogu farmy (etap 4): roślinki-zwierzątka, które zamiast plonów dają składniki do kuchni, i wszystko, co widać w Zagrodzie. Roślinki-zwierzątka nie mają kozich odmian. Dania z Zagrody — w dziale „Sowia Farma — kuchnia”.",
  groups: [
    {
      title: "Roślinki-zwierzątka",
      note: "Każda roślinka: 5 etapów (0 — nasionko … 4 — gotowa), ikona sadzonki i ikona składnika. Etap 3 to śpiąca roślinka — tak wygląda też po zbiorze, zanim składnik odrośnie. Kaczeńczyk rośnie w akwarium-stawie w szklarni; jego kiełek to wspólny rysunek roślin stawu (karta w dziale „Sowia Farma — rośliny”).",
      items: ANIMALS.flatMap(plantItems),
    },
    {
      title: "Składnik dodatkowy",
      items: [
        iconItem(
          "welna",
          "Kłębek wełny",
          "Kremowy kłębek wełny z nitkami w kółko i luźnym końcem.",
          "Czasem przy zbiorze serka z Wełnianki-owieczki — w plecaku i skrzyni; prezent (Ola go lubi), sprzedaż u Henia.",
        ),
      ],
    },
    {
      title: "Zagroda na farmie",
      note: "Podglądy rysuje prawdziwy renderer świata Farmy (lato).",
      items: [
        ...LEVEL_TEXT.map(([name, what, when], level) =>
          item(`farma:zagroda:poziom-${level}`, name, what, when, FARMA, penScene(level), { size: SCENE_SIZE }),
        ),
        item(
          "farma:zagroda:farma",
          "Farma z Zagrodą",
          "Cała farma z pełną Zagrodą w prawym dolnym rogu — obok szklarni, pod polem; dom, pole i droga do Sowiogrodu zostają na swoich miejscach.",
          "Po zbudowaniu Zagrody w Stolarni (od 14 grudnia 2026).",
          FARMA,
          (context, w, h) =>
            farmaScene(context, w, h, {
              state: penFarm(3, (state) => Object.assign(state.levels, { pole: 3, ogrod: 2, szklarnia: 3, dom: 4 })),
              minWorld: { width: FARM.w, height: FARM.h },
              at: { x: 9, y: 13 },
            }),
          { size: [240, 340] },
        ),
        item(
          "farma:zagroda:legowisko",
          "Legowisko w Zagrodzie",
          "Owalny wieniec z siana, a w środku kopczyk brązowej ziemi z jaśniejszym czubkiem i źdźbłami dookoła.",
          "Puste miejsce w Zagrodzie (tu sadzisz roślinkę) i pod każdą roślinką.",
          FARMA,
          (context, w, h) =>
            onGrass(context, w, h, () => drawAreaTile(context, 0, 0, { t: "stol", wet: 0 }, 0, "pen"), 84),
          { size: SQUARE },
        ),
        item(
          "farma:zagroda:legowisko-mokre",
          "Legowisko podlane",
          "To samo legowisko z ciemną, mokrą ziemią, połyskiem i niebieską kropelką.",
          "Po podlaniu konewką, przez deszcz albo korytko — do następnego ranka.",
          FARMA,
          (context, w, h) =>
            onGrass(context, w, h, () => drawAreaTile(context, 0, 0, { t: "stol", wet: 1 }, 0, "pen"), 84),
          { size: SQUARE },
        ),
        item(
          "farma:zagroda:tabliczka-plus",
          "Tabliczka „Tu będzie zagroda”",
          "Drewniana tabliczka na paliku z trzema białymi sztachetkami i zielonym kółkiem z białym plusem.",
          "Przy lewym górnym rogu przyszłej Zagrody, przed budową — stuknięcie mówi, co trzeba i gdzie.",
          FARMA,
          (context, w, h) => onGrass(context, w, h, () => drawObject(context, { ...SIGN, x: 0, y: 0 }, { levels: {} })),
          { size: TALL },
        ),
        item(
          "farma:zagroda:tabliczka",
          "Tabliczka „Zagroda”",
          "Ta sama tabliczka z różowym serduszkiem zamiast plusa.",
          "Przy Zagrodzie po budowie — stuknięcie otwiera okno Zagrody (stan roślinek, „Pogłaszcz wszystkie”).",
          FARMA,
          (context, w, h) =>
            onGrass(context, w, h, () => drawObject(context, { ...SIGN, x: 0, y: 0 }, { levels: { zagroda: 1 } })),
          { size: TALL },
        ),
        item(
          "farma:zagroda:korytko",
          "Korytko",
          "Drewniane korytko na dwóch nóżkach, z listewką i niebieską wodą z błyskiem.",
          "Pod płotkiem Zagrody od 2. poziomu — co rano podlewa wszystkie roślinki.",
          FARMA,
          (context, w, h) =>
            onGrass(context, w, h, () => drawObject(context, { ...TROUGH, x: -0.5, y: 0 }, { levels: {} }), 64),
          { size: SQUARE },
        ),
        item(
          "farma:zagroda:serduszko",
          "Serduszko — pogłaskana roślinka",
          "Różowe serduszko z konturem i białym błyskiem w lewym górnym rogu kafelka (lekko się kołysze).",
          "Nad roślinką pogłaskaną dziś (stuknięcie podlanej roślinki albo „Pogłaszcz wszystkie”) — do następnego ranka; przy głaskaniu z roślinki unoszą się różowe kuleczki.",
          FARMA,
          (context, w, h) => {
            const plant = ANIMALS[0];
            drawStage(context, w, h, plant, 2);
            const { u, left, top } = tileBox(w, h);
            const state = farmState({ zagroda: 1 }, (s) => (s.day = DAY.lato));
            inTiles(context, left, top, u, () =>
              drawPlantBadges(
                context,
                state,
                "zagroda",
                { t: "stol", plant: plant.id, pet: state.day },
                0,
                0,
                0,
                false,
              ),
            );
          },
          { size: CARD },
        ),
      ],
    },
  ],
};
