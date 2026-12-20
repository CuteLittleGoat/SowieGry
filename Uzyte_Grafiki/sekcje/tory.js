// Atlas grafik — dział 4: Sowie Tory (SowieTory/). Sówka, kózki, humbak, przeszkody Pracu i Amic z atlasu — dział
// „Sówka i postacie”; tu plansze (prawdziwy renderer gry), rekwizyty rysowane kodem (props.js), dziki i ogród finału.
import { TRACK } from "../../SowieTory/config.js";
import { createRun } from "../../SowieTory/game.js";
import { drawBush, drawDeckchair, drawFence, drawGrill, drawPool, drawTree } from "../../SowieTory/garden.js";
import { DECOR_WIDTH, PROP_BOUNDS, drawBoar, drawProp, propBounds } from "../../SowieTory/props.js";
import { createRenderer } from "../../SowieTory/render.js";
import { STAGES } from "../../SowieTory/stages.js";
import { createParticles } from "../../shared/engine/particles.js";
import { createOwlAnimator } from "../../shared/world/owl.js";
import { copy, fill, item, offscreenView, worldAtlas } from "../kit.js";

const GAME = ["Sowie Tory"];
const SCENE = [360, 230];
const STEP = 1 / 60;
const SKY = "#f4f8fb";

/** Rysunek w metrach (props.js, garden.js: y w górę ujemne) dopasowany do okienka; `bounds` = [lewo, prawo, góra, dół]. */
function meters(context, w, h, [left, right, up, down], draw, pad = 12) {
  const scale = Math.min((w - pad * 2) / (left + right), (h - pad * 2) / (up + down));
  context.save();
  context.translate((w - (left + right) * scale) / 2 + left * scale, (h - (up + down) * scale) / 2 + up * scale);
  context.scale(scale, scale);
  draw();
  context.restore();
}

/** Scena biegu: plansza `stage`, `warp` m od startu, potem `seconds` s gry (albo do warunku `until`). */
async function toryScene(context, w, h, { stage = 0, warp = 160, seconds = 1.5, until = null, after = 0 } = {}) {
  const atlas = await worldAtlas();
  const { canvas, view } = await offscreenView(w, h);
  const renderer = createRenderer({ canvas, view, atlas });
  const run = createRun({ seed: "atlas", difficulty: "chill", startStage: stage, safe: true });
  if (warp) run.warp(warp);
  let steps = Math.round(seconds / STEP);
  if (until) {
    for (let guard = 0; guard < 60 * 60 && !until(run.state); guard += 1) run.update(STEP);
    steps = Math.round(after / STEP);
  }
  for (let index = 0; index < steps; index += 1) run.update(STEP);
  renderer.draw({
    state: run.state,
    animator: createOwlAnimator({ random: () => 0.5 }),
    particles: createParticles({ max: 10 }),
    dt: 0,
  });
  copy(context, canvas, w, h);
}

// Opisy rekwizytów: [nazwa, co przedstawia, gdzie stoi].
const OBSTACLE_TEXT = {
  cysterna: [
    "Cysterna Amic (od tyłu)",
    "Cysterna z pasami Amic widziana od tyłu, z długim zbiornikiem w głąb toru.",
    "Stacja Amic",
  ],
  paleta: ["Paleta z towarem", "Niska paleta z kanistrami płynu do spryskiwaczy — przeskakuje się ją.", "Biedronka"],
  stojak: ["Stojak z promocją", "Wysoki stojak z napisem promocji — Sówka przejeżdża pod nim ślizgiem.", "Biedronka"],
  "wozek-sklepowy": ["Wózek sklepowy", "Pełny wózek sklepowy zagradzający tor — trzeba zmienić tor.", "Biedronka"],
  katalogi: ["Stos katalogów Pracu", "Niski stos katalogów Pracu Pracu — przeskakuje się go.", "Festiwal roślin"],
  stoisko: ["Stoisko Amic", "Stoisko promocyjne Amic zagradzające tor — trzeba zmienić tor.", "Festiwal roślin"],
  samochod: [
    "Samochód na podjeździe",
    "Auto stojące na torze przy dystrybutorach — trzeba zmienić tor.",
    "Stacja Amic",
  ],
  zadaszenie: [
    "Zadaszenie stacji Amic",
    "Niskie zadaszenie nad torem — Sówka przejeżdża pod nim ślizgiem.",
    "Stacja Amic",
  ],
};

const OVERHEAD_TEXT = {
  baner: [
    "Baner „SUPER CENA!”",
    "Czerwony baner z napisem SUPER CENA! −30% i biedronką, rozpięty nad alejką.",
    "Biedronka",
  ],
  girlanda: ["Girlanda z chorągiewek", "Kolorowe chorągiewki rozwieszone nad alejką.", "Festiwal roślin"],
  zadaszenie: ["Dach stacji nad drogą", "Szeroki dach stacji paliw nad całą drogą.", "Stacja Amic"],
  napisPrl: ["Napis nad osiedlem", "Napis z nazwą osiedla na bramie nad drogą.", "Blokowisko PRL"],
};

const DECOR_TEXT = {
  regal: ["Regał sklepowy", "Regał z towarem na półkach.", "Biedronka"],
  piekarnia: ["Stoisko z pieczywem", "Regał z chlebem i bułkami.", "Biedronka"],
  pracownik: ["Pracownik sklepu", "Pracownik układający towar (macha ręką).", "Biedronka"],
  stojakRoslin: ["Stojak z roślinami", "Piętrowy stojak z doniczkami (rośliny się kołyszą).", "Festiwal roślin"],
  wozekKwiatow: ["Wózek z kwiatami", "Drewniany wózek pełen kwiatów.", "Festiwal roślin"],
  zwiedzajacy: ["Gość festiwalu", "Osoba zwiedzająca festiwal roślin.", "Festiwal roślin"],
  zraszacz: ["Zraszacz", "Zraszacz ogrodowy z kroplami wody.", "Festiwal roślin"],
  blok: ["Blok z wielkiej płyty", "Wysoki blok mieszkalny z oknami (w niektórych pali się światło).", "Blokowisko PRL"],
  trzepak: ["Trzepak", "Trzepak na podwórku.", "Blokowisko PRL"],
  lawka: ["Ławka", "Ławka przy drodze.", "Blokowisko PRL"],
  slupek: ["Słupek", "Niski słupek przy krawędzi drogi.", "Blokowisko PRL i Stacja Amic"],
  sklepAmic: ["Sklep stacji Amic", "Budynek sklepu przy stacji Amic.", "Stacja Amic"],
  pylon: ["Pylon z cenami paliw", "Wysoki słup z cenami paliw Amic.", "Stacja Amic"],
  auto: ["Zaparkowane auto", "Samochód stojący na parkingu przy drodze.", "Stacja Amic"],
  donica: ["Donica z kwiatkiem", "Donica z rośliną (kołysze się).", "Festiwal roślin i Stacja Amic"],
  warzywniak: ["Stoisko z warzywami", "Skrzynki z owocami i warzywami.", "Biedronka"],
  lodowka: ["Lodówka sklepowa", "Przeszklona lodówka z napojami.", "Biedronka"],
  kwiaty: ["Stoisko z kwiatami", "Wiaderka z bukietami kwiatów.", "Biedronka"],
  promocja: ["Paleta promocyjna", "Paleta z towarem i plakatem promocji.", "Biedronka"],
  kasa: ["Kasa", "Kasa sklepowa z taśmą.", "Biedronka"],
  koszyki: ["Koszyki", "Stos koszyków sklepowych.", "Biedronka"],
  namiot: ["Namiot z sadzonkami", "Namiot wystawcy z sadzonkami roślin.", "Festiwal roślin"],
  balony: ["Balony", "Pęk balonów (kołyszą się).", "Festiwal roślin"],
  kiosk: ["Kiosk", "Kiosk Ruchu z gazetami.", "Blokowisko PRL"],
  maluch: ["Maluch", "Mały samochód zaparkowany pod blokiem.", "Blokowisko PRL"],
  piaskownica: ["Piaskownica", "Piaskownica z wiaderkiem i łopatką.", "Blokowisko PRL"],
  myjnia: ["Myjnia", "Myjnia samochodowa z obracającymi się szczotkami.", "Stacja Amic"],
  butle: ["Klatka z butlami gazowymi", "Metalowa klatka z butlami gazowymi.", "Stacja Amic"],
  powietrze: ["Kompresor", "Słupek z wężem do pompowania kół.", "Stacja Amic"],
};

// Rekwizyty rysujemy w chwili t = 0,5 s z ziarnem 3 (jak przy drodze w grze).
const PROP_T = 0.5;
const PROP_SEED = 3;

// Karta rzeczy z toru: ozdoba przy drodze, coś nad drogą albo przeszkoda, rysunkiem gry.
function propItem(group, kind, [name, what, where], width = 0) {
  const kindLabel = group === "decor" ? "Ozdoba przy drodze" : group === "overhead" ? "Nad drogą" : "Przeszkoda";
  return item(`tory:${group}:${kind}`, name, what, `${kindLabel} na planszy: ${where}.`, GAME, (context, w, h) => {
    fill(context, w, h, SKY);
    meters(context, w, h, propBounds(group, kind, width), () =>
      drawProp(context, group, kind, PROP_T, PROP_SEED, width),
    );
  });
}

const stageItems = STAGES.map((stage, index) =>
  item(
    `tory:plansza:${stage.id}`,
    `Plansza ${index + 1}: ${stage.short}`,
    `Widok planszy „${stage.name}”: niebo, droga z trzema torami, przeszkody i ozdoby po bokach; Sówka od tyłu.`,
    `W kampanii jako ${index + 1}. plansza (w trybie Nieskończonym — w kółko).`,
    GAME,
    (context, w, h) => toryScene(context, w, h, { stage: index }),
    { size: SCENE },
  ),
);

export const SECTION = {
  id: "tory",
  title: "Sowie Tory",
  range: [4000, 4999],
  note: "Sówka biegnie trzema torami w głąb ekranu. Sówka, kózki, humbak, przeszkody Pracu i Amic — dział „Sówka i postacie”.",
  groups: [
    {
      title: "Plansze i finał",
      note: "Podglądy rysuje prawdziwy renderer gry.",
      items: [
        ...stageItems,
        item(
          "tory:poscig-dzikow",
          "Pościg dzików",
          "Blokowisko PRL ze stadem dzików u dołu ekranu — im mniej żyć, tym dziki bliżej.",
          "Na planszy Blokowisko PRL, przez cały bieg; co jakiś czas jeden dzik szarżuje torem.",
          GAME,
          (context, w, h) => toryScene(context, w, h, { stage: 2, warp: 400, seconds: 3 }),
          { size: SCENE },
        ),
        item(
          "tory:final-ogrod",
          "Finał: ogród z basenem",
          "Działka z trawą, płotem, drzewami, krzewami, basenem, kozą na leżaku i grillem; Sówka biegnie do basenu.",
          "Po mecie każdej planszy.",
          GAME,
          (context, w, h) =>
            toryScene(context, w, h, {
              warp: TRACK.stageLength,
              until: (state) => state.phase === "finale",
              after: 0.6,
            }),
          { size: SCENE },
        ),
        item(
          "tory:final-humbak",
          "Finał: humbak z basenu",
          "Z basenu wynurza się humbak z fontanną wody.",
          "Pod koniec finału, po skoku Sówki do basenu.",
          GAME,
          (context, w, h) =>
            toryScene(context, w, h, {
              warp: TRACK.stageLength,
              until: (state) => state.phase === "finale",
              after: 3.3,
            }),
          { size: SCENE },
        ),
        item(
          "tory:rejs",
          "Humbacze Tory (rejs)",
          "Morze z trzema torami piany, fale i złote kółka z liśćmi; humbak z Sówką widziany od tyłu.",
          "Po finale, przed następną planszą.",
          GAME,
          (context, w, h) =>
            toryScene(context, w, h, { warp: TRACK.stageLength, until: (state) => state.phase === "whale", after: 1 }),
          { size: SCENE },
        ),
      ],
    },
    {
      title: "Przeszkody na planszach",
      note: "Rysowane kodem skórki przeszkód: zastępują przeszkody Pracu i Amic na danej planszy (sposób omijania zostaje).",
      items: Object.keys(PROP_BOUNDS.obstacle).map((kind) => propItem("obstacle", kind, OBSTACLE_TEXT[kind])),
    },
    {
      title: "Nad drogą",
      items: Object.keys(PROP_BOUNDS.overhead).map((kind) => propItem("overhead", kind, OVERHEAD_TEXT[kind], 4.8)),
    },
    {
      title: "Ozdoby przy drodze",
      note: "Stoją po bokach drogi (Sówka ich nie dotyka); niektóre się ruszają.",
      items: Object.keys(DECOR_WIDTH).map((kind) => propItem("decor", kind, DECOR_TEXT[kind])),
    },
    {
      title: "Dziki",
      items: [
        item(
          "tory:dzik",
          "Dzik",
          "Dzik w biegu (z boku) — stado goni Sówkę u dołu ekranu.",
          "Blokowisko PRL, gdy Sówce zostało dużo żyć.",
          GAME,
          (context, w, h) => {
            fill(context, w, h, SKY);
            meters(context, w, h, [0.75, 0.75, 0.95, 0.12], () => drawBoar(context, 0.3, 0));
          },
        ),
        item(
          "tory:dzik-zly",
          "Rozzłoszczony dzik",
          "Dzik z groźną miną — szarżuje torem albo goni Sówkę z bliska.",
          "Blokowisko PRL: szarża dzika torem i stado, gdy zostało mało żyć.",
          GAME,
          (context, w, h) => {
            fill(context, w, h, SKY);
            meters(context, w, h, [0.75, 0.75, 0.95, 0.12], () => drawBoar(context, 0.3, 0, { angry: true }));
          },
        ),
      ],
    },
    {
      title: "Ogród z finału",
      note: "Części działki z basenem (rysowane osobno, składa je finał planszy).",
      items: [
        item(
          "tory:ogrod:basen",
          "Basen ogrodowy",
          "Okrągły basen z niebieskimi ściankami, rantem i wodą.",
          "Finał planszy.",
          GAME,
          (context, w, h) => {
            fill(context, w, h, "#8fd16a");
            drawPool(context, { cx: w / 2, cy: h * 0.72, rx: w * 0.4, ry: h * 0.2, wall: h * 0.16, rim: 7 }, 0.5);
          },
        ),
        item(
          "tory:ogrod:lezak",
          "Leżak",
          "Leżak w paski — w finale leży na nim koza.",
          "Finał planszy.",
          GAME,
          (context, w, h) => {
            fill(context, w, h, "#8fd16a");
            meters(context, w, h, [0.9, 0.9, 1.1, 0.1], () => drawDeckchair(context));
          },
        ),
        item("tory:ogrod:grill", "Grill", "Grill ogrodowy z dymkiem.", "Finał planszy.", GAME, (context, w, h) => {
          fill(context, w, h, "#8fd16a");
          meters(context, w, h, [0.7, 0.7, 1.6, 0.1], () => drawGrill(context, 0.5));
        }),
        item(
          "tory:ogrod:plot",
          "Płot",
          "Drewniany płot ze sztachet.",
          "Finał planszy (w tle działki).",
          GAME,
          (context, w, h) => {
            fill(context, w, h, "#8fd16a");
            meters(context, w, h, [1.6, 1.6, 1.2, 0.08], () => drawFence(context, 3.2));
          },
        ),
        ...[0, 1, 2, 3, 4].map((variant) =>
          item(
            `tory:ogrod:drzewo-${variant + 1}`,
            `Drzewo ${variant + 1}`,
            "Drzewo z pniem i okrągłą koroną (warianty różnią się odcieniem i wysokością).",
            "Finał planszy (za płotem).",
            GAME,
            (context, w, h) => {
              fill(context, w, h, "#8fd16a");
              meters(context, w, h, [1.25, 1.25, 3.85, 0.08], () => drawTree(context, 0, variant));
            },
          ),
        ),
        ...[0, 1, 2, 3].map((variant) =>
          item(
            `tory:ogrod:krzew-${variant + 1}`,
            `Krzew ${variant + 1}`,
            `Krzew z trzech kul ${variant % 2 ? "ciemnej" : "jasnej"} zieleni${variant % 3 ? "" : " z czerwonymi kwiatkami"}.`,
            "Finał planszy.",
            GAME,
            (context, w, h) => {
              fill(context, w, h, "#8fd16a");
              meters(context, w, h, [0.8, 0.8, 1, 0.05], () => drawBush(context, 0, variant));
            },
          ),
        ),
      ],
    },
  ],
};
