// Atlas grafik — dział 10: Sowia Farma — rośliny. Każda roślina na 5 etapach wzrostu (render/crops.js: grafiki pola
// i ogrodu z render/art/plants.js, pozostałe — rysunki Ogrodów i rodziny Farmy) oraz ikony nasion / sadzonki i plonu
// (render/items.js) — te same obrazki z pamięci co w grze.
import { PLANTS, cropKey, plantById, seedKey } from "../../SowiaFarma/data/plants.js";
import { itemInfo } from "../../SowiaFarma/data/items.js";
import { CROP_BOX, GROUND_LINE } from "../../SowiaFarma/render/crops.js";
import { COLORS, drawAreaTile } from "../../SowiaFarma/render/ground.js";
import { FARMA_PLANTS } from "../../shared/dziupla/state.js";
import { fill, item } from "../kit.js";
import { FARMA, crops, drawIcon, inTiles, items } from "./farma-kit.js";

const CARD = [130, 150];
const UNIT = 84;
const STAGES = ["nasionko", "kiełek", "młoda roślina", "prawie gotowa", "gotowa do zbioru"];
const PLACES = [
  ["pole", "Rośliny pola", "na polu"],
  ["ogrod", "Kwiaty ogrodu", "w ogrodzie"],
  ["szklarnia", "Rośliny szklarni", "w szklarni"],
  ["palma", "Palmiarnia", "w palmiarni"],
  ["dom", "Rośliny domowe", "w domu (w doniczce na parapecie albo podstawce)"],
  ["staw", "Staw", "w stawie-akwarium szklarni"],
];
// Grządka pod rośliną (pole, ogród, szklarnia); dom — jasne tło (doniczkę rysuje roślina), staw — woda, palmiarnia —
// ziemia w donicy.
const ON_BED = new Set(["pole", "ogrod", "szklarnia"]);
const BACK = { dom: "#fbeedd", staw: "#bfe6f2", palma: "#e9dcc3" };

function drawStage(context, w, h, plant, stage) {
  const u = UNIT;
  const left = (w - u) / 2;
  const top = h - u - 6;
  if (ON_BED.has(plant.place)) {
    fill(context, w, h, COLORS.grass);
    inTiles(context, left, top, u, () => drawAreaTile(context, 0, 0, { t: "grzadka", wet: 0 }));
  } else fill(context, w, h, BACK[plant.place] || "#f4f1ea");
  // Jak crops.draw: obrazek CROP_BOX kafelków stoi na linii ziemi kafelka (GROUND_LINE).
  const image = crops.canvasFor(plant.id, stage, u * 2);
  const width = CROP_BOX.width * u;
  const height = CROP_BOX.height * u;
  context.drawImage(image, left + u / 2 - width / 2, top + (GROUND_LINE + CROP_BOX.base) * u - height, width, height);
}

const surprise = (plant) => (plant.from ? " Niespodzianka — nie opisujemy jej graczom (README, teksty w grze)." : "");
// Roślinki Farmy na półce w Dziupli (dojrzałe, w doniczce) — shared/dziupla/state.js.
const ON_SHELF = new Set(FARMA_PLANTS.map((plant) => plant.id.split(":")[1]));

function plantItems(plant, where) {
  // Niespodzianka (`from`) do etapu 2 wygląda jak roślina, z której nasion wyrasta — tylko etapy 3 i 4.
  const stages = STAGES.map((stage, index) => [stage, index]).filter(([, index]) => !plant.from || index >= 3);
  const list = stages.map(([stage, index]) =>
    item(
      `farma:roslina:${plant.id}:${index}`,
      `${plant.name} — ${stage}`,
      `${plant.name}, etap ${index} z 4: ${stage}.${surprise(plant)}`,
      `${where[0].toUpperCase()}${where.slice(1)}, ${index === 0 ? "zaraz po posadzeniu" : index === 4 ? "gdy można zbierać" : "w czasie wzrostu"}.${
        plant.from ? ` Wcześniejsze etapy wyglądają jak ${plantById(plant.from).name.toLowerCase()}.` : ""
      }${ON_SHELF.has(plant.id) && index === 4 ? " Dojrzała roślinka stoi też w doniczce na półce w Dziupli." : ""}`,
      ON_SHELF.has(plant.id) && index === 4 ? [...FARMA, "Dziupla"] : FARMA,
      (context, w, h) => drawStage(context, w, h, plant, index),
      { size: CARD },
    ),
  );
  const seed = seedKey(plant);
  const crop = cropKey(plant);
  const icon = (key, kindText, when) =>
    item(
      `farma:ikona:${key}`,
      itemInfo(key).name.replace(/★+$/, "").trim(),
      kindText,
      when,
      FARMA,
      (context, w, h) => {
        fill(context, w, h, "#fff6e3");
        drawIcon(context, w, h, items.canvasFor(key, 200), 104);
      },
      { size: CARD },
    );
  // Niespodzianka nie ma własnych nasion.
  if (!plant.from)
    list.push(
      icon(
        seed,
        seed.startsWith("sadzonka")
          ? `Ikona sadzonki: ${plant.name} (mała roślinka).`
          : `Ikona torebki nasion: ${plant.name} (torebka w kolorze rośliny z jej owocem).`,
        "W plecaku, skrzyni i w Kozim Sklepiku (sklep z nasionami).",
      ),
    );
  if (crop !== seed)
    list.push(
      icon(
        crop,
        `Ikona plonu: ${plant.name}${plant.place === "dom" ? " (kwiat)" : ""}.${surprise(plant)}`,
        "W plecaku, skrzyni, na targu i w zamówieniach.",
      ),
    );
  return list;
}

export const SECTION = {
  id: "farma-rosliny",
  title: "Sowia Farma — rośliny",
  range: [10200, 10699],
  note: "Każda roślina: 5 etapów wzrostu (0 — nasionko … 4 — gotowa), ikona nasion albo sadzonki i ikona plonu. Kilka dojrzałych roślin stoi też w doniczkach na półce w Dziupli.",
  groups: PLACES.map(([place, title, where]) => ({
    title,
    items: PLANTS.filter((plant) => plant.place === place).flatMap((plant) => plantItems(plant, where)),
  })),
};
