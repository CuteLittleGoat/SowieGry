// Atlas grafik — dział 5: Sowa w Chmurach (SowaWChmurach/). Sówka, kózki, humbak, chochliki Pracu i Amic z atlasu —
// dział „Sówka i postacie”; tu krainy (prawdziwy renderer gry) i rysowane kodem platformy, tablica cen, gejzer.
import { PLATFORM_TYPES, WORLD, ZONES } from "../../SowaWChmurach/config.js";
import { createRun } from "../../SowaWChmurach/game.js";
import { createHazard } from "../../SowaWChmurach/hazards.js";
import { createPlatform } from "../../SowaWChmurach/platforms.js";
import { createRenderer } from "../../SowaWChmurach/render.js";
import { createParticles } from "../../shared/engine/particles.js";
import { createOwlAnimator } from "../../shared/world/owl.js";
import { copy, copyRegion, item, offscreenView, worldAtlas } from "../kit.js";

const GAME = ["Sowa w Chmurach"];
const SCENE = [200, 300];
const STEP = 1 / 60;
const MIN_WORLD = { width: WORLD.width, height: WORLD.minVisible };

/** Bieg w górę: `warp` m nad startem, `seconds` s gry; `prepare(run)` — zmiany stanu, potem jeszcze `after` s gry. */
async function skyRun(w, h, { warp = 0, seconds = 0.4, prepare = null, after = 0, showOwl = true } = {}) {
  const atlas = await worldAtlas();
  const { canvas, view } = await offscreenView(w, h, MIN_WORLD);
  const renderer = createRenderer({ canvas, view, atlas });
  const run = createRun({ seed: "atlas", difficulty: "chill" });
  if (warp) run.warp(warp);
  for (let index = 0; index < Math.round(seconds / STEP); index += 1) run.update(STEP);
  prepare?.(run);
  for (let index = 0; index < Math.round(after / STEP); index += 1) run.update(STEP);
  renderer.draw({
    state: run.state,
    animator: createOwlAnimator({ random: () => 0.5 }),
    particles: createParticles({ max: 10 }),
    dt: 0,
    showOwl,
  });
  return { canvas, layout: view.layout(), state: run.state };
}

// Cały ekran krainy (zrzut prawdziwego biegu) przeniesiony do okienka karty.
async function scene(context, w, h, options) {
  const { canvas } = await skyRun(w, h, options);
  copy(context, canvas, w, h);
}

/**
 * Jeden element na tle krainy Chmury (400 m): `place(run, x, y)` wstawia go w punkcie świata (x, y) — środek
 * kolumny, 6 m nad dolną krawędzią ekranu; okienko pokazuje wycinek `span` = [szerokość, wysokość] m wokół (x, y).
 */
async function element(context, w, h, place, [spanW, spanH], lift = 0) {
  let at = null;
  const { canvas, layout } = await skyRun(360, 640, {
    warp: 420,
    showOwl: false,
    prepare(run) {
      const state = run.state;
      clear(state);
      at = { x: WORLD.width / 2, y: state.cameraBottom + 6 };
      place(run, at.x, at.y);
    },
  });
  // Kamera gry: środek kolumny w poziomie, dolna krawędź ekranu = cameraBottom (oś y świata w górę).
  const cameraBottom = at.y - 6;
  const sx = (at.x - WORLD.width / 2) * layout.scale + layout.cssWidth / 2;
  const sy = layout.cssHeight - (at.y + lift - cameraBottom) * layout.scale;
  const width = spanW * layout.scale;
  const height = spanH * layout.scale;
  copyRegion(context, canvas, [sx - width / 2, sy - height / 2, width, height], w, h);
}

const LISTS = ["platforms", "leaves", "hazards", "warnings", "goats", "hearts", "geysers"];
// Pusty świat: bez platform, liści, przeszkód, kózek, serc i gejzerów.
const clear = (state) => LISTS.forEach((list) => (state[list] = []));

const ZONE_TEXT = {
  ogrodek: "Ogródek na starcie: płotek, doniczka z monsterą, gałązki krzewów.",
  blok: "Ściana bloku z oknami i balkonami.",
  chmury: "Wielkie białe chmury na błękitnym niebie.",
  zorza: "Wieczorne niebo z falującą zorzą.",
  kosmos: "Ciemny kosmos z gwiazdami i planetami.",
  mglawica: "Fioletowa mgławica z kolorowymi obłokami.",
  nordycka: "Tęczowy most nad zorzą (kraina z mitów nordyckich).",
  egipska: "Złota pustynia z piramidami i łodzią słońca (kraina z mitów egipskich).",
  grecka: "Świątynia z kolumnami na obłokach — Olimp (kraina z mitów greckich).",
  japonska: "Brama torii i płatki wiśni (kraina z mitów japońskich).",
  aztecka: "Schodkowa piramida i nagietki w słońcu (kraina z mitów azteckich).",
  chinska: "Pagoda i chmurny smok na czerwonym niebie (kraina z mitów chińskich).",
  hinduska: "Lotos i mandala nad górą (kraina z mitów hinduskich).",
  zaswiaty: "Straszno-zabawne Sowie Zaświaty: duszki-sówki, świeczki, nietoperze, gołe drzewa i księżyc.",
};

const PLATFORM_TEXT = {
  galazka: ["Brązowa gałązka z dwoma listkami.", "Zwykła platforma — Sówka odbija się od niej."],
  lisc: ["Duży liść Monstery.", "Platforma z wyższym odbiciem (+10 pkt)."],
  chmurka: ["Biała chmurka.", "Znika chwilę po odbiciu."],
  hustawka: ["Gałązka na linkach, kołysze się w bok.", "Platforma, która jeździ w lewo i w prawo."],
  balkon: ["Szeroki balkon z barierką (przy bloku).", "Szeroka, pewna platforma — głównie w krainie Blok."],
  krucha: ["Spękana gałązka.", "Łamie się i spada przy pierwszym dotknięciu — nie odbija Sówki."],
};

export const SECTION = {
  id: "chmury",
  title: "Sowa w Chmurach",
  range: [5000, 5999],
  note: "Sówka skacze w górę po platformach. Sówka, kózki, humbak, chochliki Pracu i Amic — dział „Sówka i postacie”.",
  groups: [
    {
      title: "Krainy (tła)",
      note: "Kraina zmienia się z wysokością (przejście płynne). Podglądy rysuje prawdziwy renderer gry.",
      items: ZONES.map((zone) =>
        item(
          `chmury:kraina:${zone.id}`,
          `Kraina: ${zone.name}`,
          ZONE_TEXT[zone.id],
          zone.from ? `Od ${zone.from} m wysokości.` : "Na starcie (od 0 m).",
          GAME,
          (context, w, h) =>
            scene(context, w, h, { warp: zone.from ? zone.from + 120 : 0, seconds: zone.from ? 0.4 : 0.1 }),
          { size: SCENE },
        ),
      ),
    },
    {
      title: "Bonusy",
      items: [
        item(
          "chmury:ocean",
          "Niebiański Ocean",
          "Morze chmur, humbaki płynące w chmurach i rzędy liści do zebrania.",
          "Po wlocie w fontannę humbaka-gejzeru — przez 20 sekund.",
          GAME,
          (context, w, h) => scene(context, w, h, { warp: 420, prepare: (run) => run.giveOcean() }),
          { size: SCENE },
        ),
        item(
          "chmury:goraczka",
          "Gorączka Monster",
          "Deszcz liści — kolumny liści nad platformami.",
          "Po zebraniu tęczowego liścia — przez 8 sekund.",
          GAME,
          (context, w, h) => scene(context, w, h, { warp: 420, prepare: (run) => run.giveFever(), after: 0.6 }),
          { size: SCENE },
        ),
      ],
    },
    {
      title: "Platformy",
      items: Object.entries(PLATFORM_TYPES).map(([type, info]) =>
        item(
          `chmury:platforma:${type}`,
          info.label,
          PLATFORM_TEXT[type][0],
          PLATFORM_TEXT[type][1],
          GAME,
          (context, w, h) =>
            element(context, w, h, (run, x, y) => run.state.platforms.push(createPlatform(type, x, y)), [4, 2.9], -0.3),
        ),
      ),
    },
    {
      title: "Przeszkody i znaki",
      note: "Dymek, maile, telefon, sterowiec i kanister to grafiki z działu „Sówka i postacie”.",
      items: [
        item(
          "chmury:tablica-cen",
          "Tablica cen Amic",
          "Zielona tablica z cenami paliw na dwóch linkach, zawieszona w powietrzu.",
          "Przeszkoda w czasie skakania (od kilkuset metrów).",
          GAME,
          (context, w, h) =>
            element(
              context,
              w,
              h,
              (run, x, y) => run.state.hazards.push(createHazard("tablica", x, y, { born: 0, speed: 0 })),
              [5.5, 4],
              1.2,
            ),
        ),
        item(
          "chmury:gejzer",
          "Humbak-gejzer",
          "Humbak leżący na gałązce, z fontanną wody i kroplami.",
          "Co ok. 300 m na gałązce ścieżki; wlot w fontannę zaczyna Niebiański Ocean.",
          GAME,
          (context, w, h) =>
            element(
              context,
              w,
              h,
              (run, x, y) => {
                run.state.platforms.push(createPlatform("galazka", x, y));
                run.state.geysers.push({ x, y, taken: false });
              },
              [3.6, 4.8],
              1.9,
            ),
          { size: [180, 240] },
        ),
        item(
          "chmury:znacznik-kanistra",
          "Znak spadającego kanistra",
          "Pulsujące pomarańczowe kółko z wykrzyknikiem.",
          "U góry ekranu, chwilę przed tym, jak w tym miejscu spadnie kanister Amic.",
          GAME,
          async (context, w, h) => {
            let mark = null;
            const { canvas, layout } = await skyRun(360, 640, {
              warp: 420,
              showOwl: false,
              prepare(run) {
                clear(run.state);
                run.state.warnings = [{ x: WORLD.width / 2, time: 1 }];
                mark = run.state.warnings[0];
              },
            });
            const sx = (mark.x - WORLD.width / 2) * layout.scale + layout.cssWidth / 2;
            const sy = 2.8 * layout.scale + (layout.cssHeight - layout.worldHeight * layout.scale);
            const height = 1.8 * layout.scale;
            const width = height * (w / h);
            copyRegion(context, canvas, [sx - width / 2, sy - height / 2, width, height], w, h);
          },
        ),
      ],
    },
  ],
};
