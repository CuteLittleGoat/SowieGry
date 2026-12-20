// Atlas grafik — dział 6: Sowie Ogrody (SowieOgrody/ogrod/). Rośliny wszystkich rozdziałów na każdym z 5 etapów
// wzrostu (rysunki z plants.js), tła rozdziałów i zdarzenia (prawdziwy renderer ogrodu). Telefon Pracu, cysterna
// Amic, kózka i humbak to grafiki z działu „Sówka i postacie”.
import { CHAPTERS, GARDEN_EVENTS, MILESTONES, PLANTS } from "../../SowieOgrody/ogrod/config.js";
import { createPlantShapes } from "../../SowieOgrody/ogrod/plants.js";
import { PLANT_BOUNDS, PLANT_BOX, createGardenRenderer } from "../../SowieOgrody/ogrod/render.js";
import { defaultState } from "../../SowieOgrody/ogrod/state.js";
import { createOwlAnimator } from "../../shared/world/owl.js";
import { COLORS } from "../../shared/world/tokens.js";
import { copy, fill, item, pageCanvas, worldAtlas } from "../kit.js";

const GAME = ["Sowie Ogrody"];
const SCENE = [360, 260];
const STAGES = 5;
// Liczba sztuk gatunku, od której roślina jest na danym etapie (etap 1 — od 1 sztuki, potem kamienie milowe).
const STAGE_FROM = [1, ...MILESTONES];

// Nazwa rozdziału ogrodu.
const chapterName = (id) => CHAPTERS.find((chapter) => chapter.id === id)?.name || id;

/** Ogród narysowany rendererem gry na płótnie w×h (płótno na chwilę w stronie — renderer mierzy je z układu). */
async function gardenScene(context, w, h, prepare) {
  const atlas = await worldAtlas();
  const { canvas, remove } = pageCanvas(w, h);
  try {
    const renderer = createGardenRenderer({ canvas, atlas, getDpr: () => 2 });
    const state = defaultState(0);
    prepare(state);
    renderer.draw({ state, now: 0, time: 1, animator: createOwlAnimator({ random: () => 0.5 }) });
    copy(context, canvas, w, h);
  } finally {
    remove();
  }
}

/** Stan ogrodu w rozdziale `id` (rozdziały do niego ukończone, tło wybrane) z jego roślinami na półce. */
function inChapter(state, id) {
  for (const chapter of CHAPTERS) {
    state.chapters[chapter.id] = true;
    if (chapter.id === id) break;
  }
  state.scene = id;
  state.plants = { monstera: 30 };
  PLANTS.filter((plant) => plant.chapter === id).forEach((plant, index) => (state.plants[plant.id] = index ? 12 : 55));
}

// Doniczka jak w ogrodzie (render.js, `plant`): zaokrąglony prostokąt 26 × 20 (× skala) z cieniem u góry.
function pot(context, x, y, scale) {
  const width = 26 * scale;
  const height = 20 * scale;
  context.fillStyle = COLORS.doniczka;
  context.beginPath();
  context.roundRect(x - width / 2, y - height, width, height, 5);
  context.fill();
  context.fillStyle = "rgba(59, 47, 74, 0.15)";
  context.fillRect(x - width / 2, y - height, width, 4);
}

const shapesFor = new WeakMap();
// Kształty roślin gry dla danego płótna (jeden zestaw na płótno).
function plantShapes(context) {
  if (!shapesFor.has(context)) shapesFor.set(context, createPlantShapes(context));
  return shapesFor.get(context);
}

/** Roślina `plant` na etapie `stage` w doniczce — ta sama skala dla wszystkich etapów gatunku (widać wzrost). */
function drawPlant(context, w, h, plant, stage) {
  fill(context, w, h, "#f3faef");
  const [left, right, up] = PLANT_BOUNDS[plant.id] || [PLANT_BOX.left, PLANT_BOX.right, PLANT_BOX.up];
  const pad = 8;
  const scale = Math.min((w - pad * 2) / (left + right), (h - pad * 2) / (up + PLANT_BOX.down));
  const x = (w - (left + right) * scale) / 2 + left * scale;
  const bottom = (h - (up + PLANT_BOX.down) * scale) / 2 + up * scale;
  pot(context, x, bottom, scale);
  context.save();
  plantShapes(context)[plant.shape](plant, x, bottom - 20 * scale, scale, stage, 1);
  context.restore();
}

const plantGroups = CHAPTERS.map((chapter, chapterIndex) => ({
  title: `Rośliny: ${chapter.name}`,
  note:
    chapterIndex === 0
      ? "Każdy gatunek ma 5 etapów wzrostu: etap 1 od 1 sztuki, potem od 10, 25, 50 i 100 sztuk — roślina rośnie i bujnieje."
      : undefined,
  items: PLANTS.filter((plant) => plant.chapter === chapter.id).flatMap((plant) =>
    Array.from({ length: STAGES }, (_, index) =>
      item(
        `ogrody:roslina:${plant.id}:${index + 1}`,
        `${plant.name} — etap ${index + 1}`,
        `${plant.name} w doniczce, etap wzrostu ${index + 1} z ${STAGES}.`,
        `Na półce ogrodu, gdy masz ${index ? `od ${STAGE_FROM[index]}` : "od 1"} sztuk${
          index ? "" : "i"
        } (gatunek z rozdziału ${chapterName(plant.chapter)}).${index === STAGES - 1 ? " Także w doniczkach w Dziupli." : ""}`,
        index === STAGES - 1 ? [...GAME, "Dziupla"] : GAME,
        (context, w, h) => drawPlant(context, w, h, plant, index + 1),
        { size: [150, 170] },
      ),
    ),
  ),
}));

export const SECTION = {
  id: "ogrody",
  title: "Sowie Ogrody",
  range: [6000, 6999],
  note: "Sówka hoduje rośliny na półce i zbiera liście. Telefon Pracu, cysterna Amic, kózka i humbak — dział „Sówka i postacie”.",
  groups: [
    {
      title: "Ogrody (tła rozdziałów)",
      note: "Podglądy rysuje prawdziwy renderer ogrodu: tło rozdziału, Sówka w kapeluszu ogrodnika i półka z roślinami.",
      items: CHAPTERS.map((chapter, index) =>
        item(
          `ogrody:tlo:${chapter.id}`,
          `Ogród: ${chapter.name}`,
          `Tło rozdziału „${chapter.name}” z Sówką i półką roślin.`,
          `W rozdziale ${index + 1} (i później, gdy wybierzesz to tło w Kolekcji).`,
          GAME,
          (context, w, h) => gardenScene(context, w, h, (state) => inChapter(state, chapter.id)),
          { size: SCENE },
        ),
      ),
    },
    {
      title: "Zdarzenia w ogrodzie",
      items: [
        item(
          "ogrody:telefon",
          "Dzwoniący telefon Pracu",
          "Telefon Pracu w lewym górnym rogu drży, rozchodzą się czerwone fale dzwonka.",
          "Co jakiś czas — dopóki nie odbierzesz, rośliny dają mniej liści.",
          GAME,
          (context, w, h) =>
            gardenScene(context, w, h, (state) => {
              inChapter(state, "balkon");
              state.phone = { time: 5 };
            }),
          { size: SCENE },
        ),
        item(
          "ogrody:ciezarowka",
          "Cysterna Amic na półce",
          "Cysterna Amic zastawia jeden gatunek roślin (nie daje wtedy liści).",
          "Co jakiś czas — stuknięciami odpędzasz cysternę.",
          GAME,
          (context, w, h) =>
            gardenScene(context, w, h, (state) => {
              inChapter(state, "dzialka");
              state.truck = { taps: 0 };
              state.blocked = "kaktus";
            }),
          { size: SCENE },
        ),
        item(
          "ogrody:zlota-kozka",
          "Złota kózka",
          "Kózka ze złotą poświatą przebiega przez ogród, podskakując.",
          "Co jakiś czas przez kilka sekund — stuknięcie daje nagrodę.",
          GAME,
          (context, w, h) =>
            gardenScene(context, w, h, (state) => {
              inChapter(state, "basen");
              state.goat = { time: GARDEN_EVENTS.goat.visible * 0.43, reward: "liscie", dir: 1 };
            }),
          { size: SCENE },
        ),
        item(
          "ogrody:podlewanie",
          "Podlewanie",
          "Niebieskie krople deszczu nad ogrodem.",
          "Po podlaniu roślin konewką (rośliny rosną szybciej).",
          GAME,
          (context, w, h) =>
            gardenScene(context, w, h, (state) => {
              inChapter(state, "parapet");
              state.effects.watered = 1e12;
            }),
          { size: SCENE },
        ),
        item(
          "ogrody:zatoka",
          "Zatoka Humbaka",
          "Woda zasłania ogród, humbak z fontanną u dołu, w powietrzu lecą liście do złapania.",
          "Gdy Plusk-o-metr się zapełni — kilkanaście sekund łapania liści.",
          GAME,
          (context, w, h) =>
            gardenScene(context, w, h, (state) => {
              inChapter(state, "szklarnia");
              state.bay = {
                time: 10,
                spawn: 0,
                combo: 0,
                bestCombo: 0,
                caught: 0,
                missed: 0,
                reward: 0,
                leaves: [
                  { x: 0.2, y: 0.25, vx: 0.1 },
                  { x: 0.45, y: 0.4, vx: -0.12 },
                  { x: 0.75, y: 0.2, vx: 0.05 },
                  { x: 0.62, y: 0.55, vx: 0.15 },
                ],
              };
            }),
          { size: SCENE },
        ),
      ],
    },
    ...plantGroups,
  ],
};
