// Sowia Dziupla — roślinki w doniczkach na półce i duża roślina na podłodze (Analiza 7, rozdz. 6.2; etap D2).
// Sowie Ogrody rysują się tymi samymi funkcjami co w grze (`createPlantShapes` — SowieOgrody/ogrod/plants.js, także
// mrugający Sowi storczyk), Sowia Farma (F9) — rysunkiem dojrzałej rośliny z gry (`paintPlant` —
// SowiaFarma/render/crops.js). Łącz i Hoduj oraz Sowie Trójki — na razie prosty rysunek w kolorze rośliny (pełne
// rysunki z tych gier w etapie D4).
//
// Uwaga właściciela D1a (2026-11-24): na makiecie jedna roślinka „lewitowała” nad półką. Tu doniczka zawsze stoi
// DOLNĄ KRAWĘDZIĄ dokładnie na `bottom` (górna krawędź deski albo podłoga) — `drawPotPlant` nigdy nie przesuwa doniczki
// w górę (kołysanie i mruganie ruszają tylko liśćmi i kwiatami).
import { CHAPTERS as GARDEN_CHAPTERS, PLANTS as GARDEN_PLANTS } from "../../SowieOgrody/ogrod/config.js";
import { createPlantShapes } from "../../SowieOgrody/ogrod/plants.js";
import { CHAINS } from "../../LaczIHoduj/config.js";
import { plantById as farmaPlant } from "../../SowiaFarma/data/plants.js";
import { paintPlant as paintFarmaPlant } from "../../SowiaFarma/render/crops.js";
import { COLORS } from "../world/tokens.js";

const GARDEN = new Map(GARDEN_PLANTS.map((plant) => [plant.id, plant]));
const TROJKI = Object.freeze({
  "trojki:truskawka": { color: "#4caf50", accent: "#e8465a" },
  "trojki:storczyk": { color: "#3fae6a", accent: "#ff9fb2" },
});

// Wysokość i szerokość doniczki w jednostkach skali (jak w Sowich Ogrodach — SowieOgrody/ogrod/render.js).
export const POT = Object.freeze({ width: 26, height: 20 });

// Roślinka z Farmy: kafelek rośliny w jednostkach skali (dojrzała roślina z gry mieści się w PLANT_EXTENT).
export const FARMA_TILE = 50;

// Zasięg roślinki z doniczką w jednostkach skali (zmierzony 2026-11-29 dla wszystkich 81 roślinek półki w etapie 5,
// z kołysaniem liści): najszersza — Strelicja (45 w lewo i 44 w prawo od środka doniczki), najwyższa — Palma (101 nad
// dnem doniczki). Z zapasem: `side` w każdą stronę, `top` w górę. Uwaga właściciela z 2026-11-29: liście były ucięte
// krawędzią płótna — skala z `fitPlantScale` mieści każdą roślinkę w całości.
export const PLANT_EXTENT = Object.freeze({ side: 48, top: 106 });

/** Skala roślinki, która w całości mieści się w płótnie `width` × `height` (doniczka na środku dolnej krawędzi). */
export const fitPlantScale = (width, height) =>
  Math.max(0, Math.min(width / (2 * PLANT_EXTENT.side), height / PLANT_EXTENT.top));

// Kolory doniczek według ozdoby „Doniczki na półce” (D5 — kolejne wzory).
const POT_COLORS = Object.freeze({
  "doniczki:gliniane": COLORS.doniczka,
  "dziupla:doniczki-zlote": COLORS.zloto,
});

/**
 * Opis roślinki do narysowania z identyfikatora półki („ogrody:monstera”, „lacz:storczyk:6”, „trojki:truskawka”,
 * „farma:slonecznik”).
 */
export function plantLook(id) {
  const [game, name, level] = String(id || "").split(":");
  if (game === "ogrody" && GARDEN.has(name)) return { kind: "ogrody", plant: GARDEN.get(name) };
  if (game === "farma" && farmaPlant(name)) return { kind: "farma", plant: farmaPlant(name) };
  if (game === "lacz" && CHAINS[name]) {
    const lvl = Number(level) || 4;
    const shine = lvl >= 7 ? "rainbow" : lvl === 6 ? "#7fd8ff" : lvl === 5 ? COLORS.zloto : null;
    return { kind: "liscie", color: CHAINS[name].color, accent: shine || CHAINS[name].color, shine };
  }
  if (TROJKI[id]) return { kind: "liscie", ...TROJKI[id], shine: null };
  return null;
}

// Prosta roślinka z liści-elips (zapas dla Łącz i Hoduj i Sowich Trójek do etapu D4) z kwiatkiem w kolorze `accent`.
function leafyPlant(context, look, x, top, scale, time) {
  const leaves = 6;
  context.fillStyle = look.color;
  context.strokeStyle = "#3b2f4a";
  context.lineWidth = 1.5 * scale;
  for (let index = 0; index < leaves; index += 1) {
    const angle = -Math.PI / 2 + (index - (leaves - 1) / 2) * 0.42 + Math.sin(time * 1.6 + index) * 0.05;
    const length = 26 * scale;
    context.save();
    context.translate(x, top);
    context.rotate(angle + Math.PI / 2);
    context.beginPath();
    context.ellipse(0, -length / 2, 6 * scale, length / 2, 0, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.restore();
  }
  const flower =
    look.shine === "rainbow"
      ? (() => {
          const gradient = context.createLinearGradient(x - 6 * scale, 0, x + 6 * scale, 0);
          ["#e8465a", "#f4c542", "#3fae6a", "#4d9de0", "#9b6ddb"].forEach((color, at) =>
            gradient.addColorStop(at / 4, color),
          );
          return gradient;
        })()
      : look.accent;
  context.fillStyle = flower;
  context.beginPath();
  context.arc(x, top - 24 * scale, 6 * scale, 0, Math.PI * 2);
  context.fill();
  context.stroke();
}

/**
 * Roślinka w doniczce: `x` — środek doniczki, `bottom` — DOLNA krawędź doniczki (górna krawędź deski), `scale` —
 * wielkość (1 = jak w Sowich Ogrodach), `stage` 1–5 (Ogrody: bujna roślina na półce — 5), `time` w s (ruch liści),
 * `pot` — ozdoba doniczek. Zwraca `{ top, bottom }` doniczki (do testów i ozdób).
 */
export function drawPotPlant(
  context,
  shapes,
  id,
  { x, bottom, scale = 1, stage = 5, time = 0, pot = "doniczki:gliniane" },
) {
  const width = POT.width * scale;
  const height = POT.height * scale;
  const top = bottom - height;
  context.fillStyle = POT_COLORS[pot] || COLORS.doniczka;
  context.strokeStyle = "#3b2f4a";
  context.lineWidth = 2 * scale;
  context.beginPath();
  context.moveTo(x - width / 2, top);
  context.lineTo(x + width / 2, top);
  context.lineTo(x + width * 0.38, bottom);
  context.lineTo(x - width * 0.38, bottom);
  context.closePath();
  context.fill();
  context.stroke();
  context.fillStyle = "rgba(59, 47, 74, 0.18)";
  context.fillRect(x - width / 2, top, width, 4 * scale);
  const look = plantLook(id);
  if (look?.kind === "ogrody" && shapes[look.plant.shape]) {
    context.save();
    shapes[look.plant.shape](look.plant, x, top, scale, stage, time);
    context.restore();
  } else if (look?.kind === "farma") {
    // Dojrzała roślina z Farmy (etap 4) w ziemi doniczki — kafelek FARMA_TILE × skala.
    context.save();
    paintFarmaPlant(context, shapes, look.plant, 4, x, top + 2 * scale, FARMA_TILE * scale, time);
    context.restore();
  } else if (look) {
    context.save();
    leafyPlant(context, look, x, top, scale, time);
    context.restore();
  }
  return { top, bottom };
}

/** Rysunki roślin Sowich Ogrodów związane z kontekstem płótna. */
export const plantShapesFor = (context) => createPlantShapes(context);

export const gardenChapterName = (index) => GARDEN_CHAPTERS[index]?.name || "";
