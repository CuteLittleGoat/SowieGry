// Atlas grafik — dział 9: Sowia Farma — miejsca. Farma (na start i po rozbudowie, w czterech porach roku),
// Sowiogród, dom i szklarnia na kolejnych poziomach rozbudowy — prawdziwy renderer świata gry (render/world.js).
import { FARM } from "../../SowiaFarma/data/maps.js";
import { PLANTS } from "../../SowiaFarma/data/plants.js";
import { greenhouseScene, houseScene } from "../../SowiaFarma/data/scenes.js";
import { TOWN } from "../../SowiaFarma/data/town.js";
import { DOM_NAMES, EXPANSION_QUESTS, POLE_SIZES, SZKLARNIA_SIZES } from "../../SowiaFarma/data/upgrades.js";
import { tilesOf } from "../../SowiaFarma/sim/areas.js";
import { WEATHERS, WEATHER_IDS } from "../../SowiaFarma/sim/weather.js";
import { item } from "../kit.js";
import { DAY, FARMA, farmState, farmaScene } from "./farma-kit.js";

const WIDE = [360, 270];
const fieldPlants = PLANTS.filter((plant) => plant.place === "pole" && !plant.from);
const gardenPlants = PLANTS.filter((plant) => plant.place === "ogrod");

// Farma na start: część grządek z rzodkiewką na różnych etapach (jak w pierwszych dniach gry).
const startFarm = (day) =>
  farmState({}, (state) => {
    state.day = day;
    tilesOf(state.areas.pole).forEach((tile, index) => {
      if (tile.t !== "trawa" || index % 5 === 4) return;
      Object.assign(tile, { t: "grzadka", plant: "rzodkiewka", age: index % 4, wet: index % 3 ? 1 : 0 });
    });
  });

// Farma po rozbudowie: duże pole z różnymi roślinami, ogród z kwiatami, zraszacze i strachy (`more` — inne poziomy,
// np. największe pole za zadaniem Bartka).
const bigFarm = (day, more = {}) =>
  farmState(
    { pole: 3, ogrod: 2, szklarnia: 3, dom: 4, antena: 1, plot: 3, skrzynka: 1, kompostownik: 1, beczka: 1, ...more },
    (state) => {
      state.day = day;
      tilesOf(state.areas.pole).forEach((tile, index) => {
        const plant = fieldPlants[index % fieldPlants.length];
        Object.assign(tile, {
          t: "grzadka",
          plant: plant.id,
          age: 1 + ((index * 7) % (plant.days + 1)),
          wet: index % 4 ? 1 : 0,
        });
        if (index % 13 === 6) Object.assign(tile, { plant: null, obj: `zraszacz:${1 + (index % 4)}` });
        if (index % 17 === 9) Object.assign(tile, { plant: null, obj: `strach:${1 + (index % 4)}` });
      });
      tilesOf(state.areas.ogrod).forEach((tile, index) => {
        const plant = gardenPlants[index % gardenPlants.length];
        Object.assign(tile, { t: "grzadka", plant: plant.id, age: plant.days, wet: 1 });
      });
    },
  );

// Jak wygląda pogoda na ekranie (render/weather.js).
const WEATHER_LOOK = {
  slonce: "Słoneczny dzień — nad farmą latają motyle.",
  pochmurno: "Pochmurny dzień — przez farmę suną cienie chmur.",
  deszcz: "Deszcz: lekko przyciemniony ekran, krople i rozbryzgi kółek na ziemi.",
  burza: "Burza: ciemniej i gęściej niż w deszczu, czasem błysk i błyskawica w oddali.",
  mgla: "Mgła: mgiełka i sunące białe pasma.",
  wiatr: "Wiatr: fruwające listki i smugi wiatru.",
  upal: "Upał: ciepły odcień i drgające powietrze.",
  tecza: "Tęcza: kolorowe łuki z iskierkami.",
  snieg: "Śnieg: padające płatki i bielsze pole.",
};

const WHOLE = { width: FARM.w, height: FARM.h };
const SEASONS = [
  ["wiosna", "wiosną", DAY.wiosna],
  ["lato", "latem", DAY.lato],
  ["jesien", "jesienią", DAY.jesien],
  ["zima", "zimą", DAY.zima],
];

// Dom: pokoje kolejnych poziomów (DOM_NAMES: Chatka, …, Oranżeria).
const houseLevels = DOM_NAMES.map((name, level) => [level, name]);

export const SECTION = {
  id: "farma-miejsca",
  title: "Sowia Farma — miejsca",
  range: [10000, 10199],
  note: "Podglądy rysuje prawdziwy renderer świata Farmy. Pojedyncze rośliny, budynki, obiekty i postacie — w kolejnych działach Farmy.",
  groups: [
    {
      title: "Farma",
      items: [
        item(
          "farma:mapa-start",
          "Farma na start",
          `Cała farma ${FARM.w} × ${FARM.h} kafelków na początku gry: chatka, zarośnięta szklarnia, stary płotek, kilka grządek z rzodkiewką; w prawym dolnym rogu paliki ze sznurkiem i tabliczka „Tu będzie zagroda” (od 14 grudnia 2026).`,
          "Pierwsze dni gry (wiosna).",
          FARMA,
          (context, w, h) => farmaScene(context, w, h, { state: startFarm(3), minWorld: WHOLE, at: { x: 9, y: 13 } }),
          { size: [240, 340] },
        ),
        ...SEASONS.map(([season, when, day]) =>
          item(
            `farma:mapa-${season}`,
            `Farma po rozbudowie ${when}`,
            `Cała rozbudowana farma ${when}: duże pole z roślinami, ogród z kwiatami, dom z oranżerią, szklarnia, murek, zraszacze i strachy; w prawym dolnym rogu miejsce na Zagrodę (paliki i tabliczka — sama Zagroda w dziale „Sowia Farma — Zagroda”).`,
            `W grze ${when} (trawa, drzewa, las i śnieg zmieniają się z porą roku).`,
            FARMA,
            (context, w, h) => farmaScene(context, w, h, { state: bigFarm(day), minWorld: WHOLE, at: { x: 9, y: 13 } }),
            { size: [240, 340] },
          ),
        ),
        item(
          "farma:mapa-pole-max",
          `Farma z największym polem ${POLE_SIZES.at(-1).join(" × ")}`,
          `Cała farma z polem ${POLE_SIZES.at(-1).join(" × ")} grządek (${POLE_SIZES.at(-1)[0] * POLE_SIZES.at(-1)[1]}) — pole sięga aż do prawego płotu; między ogrodem a polem, nad ścieżką, tabliczka „Powiększ”.`,
          "Po dwóch ostatnich rozbudowach pola — za zadaniami Bartka (szyszki, żołędzie, rudy i Kozie kryształy), od 13 grudnia 2026.",
          FARMA,
          (context, w, h) =>
            farmaScene(context, w, h, {
              state: bigFarm(DAY.lato, { pole: POLE_SIZES.length - 1 }),
              minWorld: WHOLE,
              at: { x: 9, y: 13 },
            }),
          { size: [240, 340] },
        ),
        item(
          "farma:widok-gry",
          "Farma — widok w grze",
          "Fragment farmy tak, jak widać go na telefonie: Sówka przy domu, grządki, studnia i poczta.",
          "Cały czas na farmie (kamera idzie za Sówką).",
          FARMA,
          (context, w, h) => farmaScene(context, w, h, { state: bigFarm(DAY.lato), minWorld: { width: 9, height: 7 } }),
          { size: WIDE },
        ),
        item(
          "farma:wieczor",
          "Farma wieczorem",
          "Ten sam widok o zmierzchu — ciepłe, pomarańczowo-granatowe światło.",
          "Pod koniec dnia gry (przed snem).",
          FARMA,
          (context, w, h) => farmaScene(context, w, h, { state: bigFarm(DAY.lato), evening: 1 }),
          { size: WIDE },
        ),
      ],
    },
    {
      title: "Pogoda na farmie",
      note: "Pogoda dnia widoczna na farmie i w miasteczku (we wnętrzach — tylko za oknem).",
      items: WEATHER_IDS.map((id) =>
        item(
          `farma:pogoda:${id}`,
          `Pogoda: ${WEATHERS[id].name}`,
          WEATHER_LOOK[id],
          `W dni z pogodą „${WEATHERS[id].name}” (${WEATHERS[id].text})`,
          FARMA,
          (context, w, h) =>
            farmaScene(context, w, h, {
              state: farmState({ pole: 1, ogrod: 1 }, (state) => {
                state.day = id === "snieg" ? DAY.zima : DAY.lato;
                state.weather.today = id;
              }),
            }),
          { size: WIDE },
        ),
      ),
    },
    {
      title: "Sowiogród",
      note: "Ulica miasteczka: sklepy, mieszkańcy, tablica ogłoszeń, port z humbakiem.",
      items: [
        ["lewo", "zachodnia część: Kozi Sklepik i pierwsze sklepy", 6],
        ["srodek", "środek ulicy: sklepy, tablica i fontanna", 20],
        ["port", "wschodnia część z portem i humbakiem", 36],
      ].map(([id, part, x]) =>
        item(
          `farma:miasto-${id}`,
          `Sowiogród — ${part.split(":")[0]}`,
          `Ulica Sowiogrodu, ${part}.`,
          "Po przejściu przez bramę farmy do miasteczka.",
          FARMA,
          (context, w, h) =>
            farmaScene(context, w, h, {
              scene: TOWN,
              state: bigFarm(DAY.lato),
              at: { x, y: 6 },
              minWorld: { width: 12, height: 9 },
            }),
          { size: WIDE },
        ),
      ),
    },
    {
      title: "Dom",
      note: "Dom rośnie z rozbudową — każdy poziom dokłada pokój po prawej.",
      items: houseLevels.map(([level, name]) =>
        item(
          `farma:dom-${level}`,
          `Dom: ${name}`,
          `Wnętrze domu z pokojami do poziomu „${name}”: ściany z tapetą, okna z pogodą, parapety i podstawki na rośliny.`,
          level ? `Po rozbudowie domu do poziomu ${level}.` : "Na start gry (jeden pokój).",
          FARMA,
          (context, w, h) => {
            const scene = houseScene(level);
            return farmaScene(context, w, h, {
              scene,
              state: farmState({ dom: level }, (state) => (state.day = DAY.lato)),
              at: { x: Math.floor(scene.w / 2), y: scene.h - 3 },
              minWorld: { width: scene.w, height: scene.h },
            });
          },
          { size: [Math.min(400, 120 + level * 70), 190] },
        ),
      ),
    },
    {
      title: "Szklarnia",
      items: [
        // Poziom 0 — zarośnięta ruina (widać ją tylko na mapie farmy); do środka wchodzi się od poziomu 1.
        ...SZKLARNIA_SIZES.map((size, level) => [
          `poziom-${level}`,
          { szklarnia: level },
          `poziom ${level}`,
          `Szklarnia ${size[0]} × ${size[1]} grządek (stoły z doniczkami); od 13 grudnia 2026 na przedniej ścianie, dwa kafelki w prawo od drzwi, tabliczka „Powiększ”.`,
        ]).slice(1),
        [
          "palmiarnia",
          { szklarnia: 3, palmiarnia: 1 },
          "z palmiarnią",
          "Szklarnia z dobudowaną palmiarnią (donice na palmy).",
        ],
        ["akwarium", { szklarnia: 2, akwarium: 1 }, "z akwarium", "Szklarnia ze stawem-akwarium na rośliny wodne."],
      ].map(([key, levels, label, what], index) =>
        item(
          `farma:szklarnia:${key}`,
          `Szklarnia ${label}`,
          `Wnętrze szklarni: ${what}`,
          index === 0
            ? "Po naprawie szklarni."
            : EXPANSION_QUESTS[`szklarnia:${levels.szklarnia}`] && !levels.palmiarnia && !levels.akwarium
              ? "Po rozbudowie szklarni za zadaniem Bartka (kryształy i rudy z kopalni), od 13 grudnia 2026."
              : "Po rozbudowie szklarni.",
          FARMA,
          (context, w, h) => {
            const scene = greenhouseScene(levels);
            return farmaScene(context, w, h, {
              scene,
              state: farmState(levels, (state) => (state.day = DAY.lato)),
              at: { x: Math.floor(scene.w / 2), y: scene.h - 2 },
              minWorld: { width: scene.w, height: scene.h },
            });
          },
          { size: [260, 230] },
        ),
      ),
    },
  ],
};
