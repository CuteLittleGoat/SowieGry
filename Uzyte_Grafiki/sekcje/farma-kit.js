// Atlas grafik — przybory działów Sowiej Farmy: atlas Farmy (Sówka, garderoba, humbak, kózki), malarze roślin
// i ikon z pamięci (te same co w grze) i sceny rysowane prawdziwym rendererem świata (render/world.js).
import { SPRITES } from "../../shared/world/catalog.js";
import { createCamera } from "../../shared/engine/camera.js";
import { createOwlAnimator } from "../../shared/world/owl.js";
import { FARM } from "../../SowiaFarma/data/maps.js";
import { createCropPainter } from "../../SowiaFarma/render/crops.js";
import { createItemPainter } from "../../SowiaFarma/render/items.js";
import { createWeatherLayer } from "../../SowiaFarma/render/weather.js";
import { createWorldRenderer } from "../../SowiaFarma/render/world.js";
import { defaultState } from "../../SowiaFarma/state.js";
import { syncAreas } from "../../SowiaFarma/sim/areas.js";
import { createOwlController } from "../../SowiaFarma/world/owl-controller.js";
import { atlasOf, copy, offscreenView } from "../kit.js";

export const FARMA = ["Sowia Farma"];
// Kafelek Farmy w podglądach pojedynczych grafik (px).
export const TILE = 96;

// Atlas gry (main.js, FARMA_SPRITES): Sówka, garderoba, humbak i kózki stojące.
export const FARMA_SPRITES = Object.freeze(
  Object.fromEntries(
    Object.entries(SPRITES).filter(
      ([name]) =>
        name.startsWith("sowa-") ||
        name.startsWith("garderoba-") ||
        name === "humbak" ||
        (name.startsWith("kozka-") && !name.endsWith("-skok")),
    ),
  ),
);
// Atlas grafik SVG, których używa Farma (Sówka, Garderoba, humbak, kózki bez skoku).
export const farmaAtlas = () => atlasOf("farma", FARMA_SPRITES);

export const crops = createCropPainter();
export const items = createItemPainter({ crops });

/**
 * Płótno-atrapa, które zamiast pikseli zapisuje polecenia rysowania (`canvas.log`): te same polecenia = ten sam
 * obrazek. Do rozpoznania roślin, które na danym etapie mają w grze wspólny rysunek (dział „rośliny”).
 */
function recordingCanvas(width, height) {
  const log = [];
  const short = (value) => {
    if (typeof value === "number") return Math.round(value * 1000) / 1000;
    if (value && typeof value === "object") return value.log ? "obraz" : "obiekt";
    return value;
  };
  const record = (name, args) => log.push(`${name}(${args.map(short).join(",")})`);
  const gradient = () => ({ addColorStop: (...args) => record("stop", args) });
  const canvas = { width, height, log };
  const values = {};
  canvas.getContext = () =>
    new Proxy(values, {
      get(target, name) {
        if (name === "canvas") return canvas;
        if (name in target) return target[name];
        if (typeof name !== "string") return undefined;
        if (/^create.*(Gradient|Pattern)$/.test(name))
          return (...args) => {
            record(name, args);
            return gradient();
          };
        if (name === "measureText") return (text) => ({ width: String(text).length * 10 });
        if (name === "isPointInPath" || name === "isPointInStroke") return () => false;
        return (...args) => record(name, args);
      },
      set(target, name, value) {
        target[name] = value;
        record(`${String(name)}=`, [value]);
        return true;
      },
    });
  return canvas;
}
const signatures = createCropPainter({ createCanvas: recordingCanvas, limit: 100000 });
/** Odcisk rysunku rośliny `id` na etapie `stage` (takie same odciski — taki sam obrazek w grze). */
export const cropSignature = (id, stage) => signatures.canvasFor(id, stage, 168).log.join("|");

// Dni gry do scen: czternasty dzień każdej pory roku (dziesiąty to festyn — wtedy miasteczko ma festynowe ozdoby).
export const DAY = Object.freeze({ wiosna: 14, lato: 42, jesien: 70, zima: 98 });

/**
 * Stan farmy do scen: `levels` — rozbudowa, `fill(state)` — dowolne zmiany. Domyślnie lato (DAY.lato) i najwyższa
 * Ranga Miasteczka (40 serduszek — wszystkie sklepy otwarte, jak u gracza po kilku porach roku).
 */
export function farmState(levels = {}, fill = null) {
  const state = defaultState("atlas-grafik");
  state.day = DAY.lato;
  state.town.hearts = 40;
  Object.assign(state.levels, levels);
  syncAreas(state);
  fill?.(state);
  return state;
}

/**
 * Scena Farmy prawdziwym rendererem świata: `scene` (FARM, TOWN, wnętrze, kopalnia), `state`, Sówka w `at`
 * (kafelek; domyślnie start sceny), `minWorld` — ile kafelków widać, `mine` — widok kopalni (światło, strój).
 * `look` — środek kadru w jednostkach świata (wycinek z jedną rzeczą; Sówka wtedy poza kadrem, chyba że podano `at`).
 * Pora roku wynika z dnia w stanie (`state.day`) — tak jak w grze.
 */
export async function farmaScene(
  context,
  w,
  h,
  {
    scene = FARM,
    state = farmState(),
    at = null,
    look = null,
    minWorld = { width: 9, height: 7 },
    mine = null,
    evening = 0,
  } = {},
) {
  const atlas = await farmaAtlas();
  const { canvas, view } = await offscreenView(w, h, minWorld);
  const start =
    at || (look ? { x: -40, y: -40 } : scene.start || { x: Math.floor(scene.w / 2), y: Math.floor(scene.h / 2) });
  const owl = createOwlController(start);
  const camera = createCamera({ x: start.x + 0.5, y: start.y });
  const renderer = createWorldRenderer({
    canvas,
    view,
    camera,
    atlas,
    crops,
    weather: createWeatherLayer({ random: () => 0.5 }),
  });
  renderer.follow(scene, owl.state(), 0, true);
  if (look) Object.assign(camera, { x: look.x, y: look.y });
  renderer.draw({
    scene,
    state,
    owl: owl.state(),
    animator: createOwlAnimator({ random: () => 0.5 }),
    cosmetic: "none",
    time: 1,
    evening,
    mine,
  });
  copy(context, canvas, w, h);
}

/** Rysuje w jednostkach kafelka: (x, y) — lewy górny róg kafelka (0, 0) w pikselach, `unit` — px na kafelek. */
export function inTiles(context, x, y, unit, draw) {
  context.save();
  context.translate(x, y);
  context.scale(unit, unit);
  draw();
  context.restore();
}

/** Ikona z malarza przedmiotów (płótno `px` × `px`) na środku okienka. */
export function drawIcon(context, w, h, source, size = Math.min(w, h) - 24) {
  context.drawImage(source, (w - size) / 2, (h - size) / 2, size, size);
}
