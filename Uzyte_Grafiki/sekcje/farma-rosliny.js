// Atlas grafik — dział 10: Sowia Farma — rośliny. Każda roślina na 5 etapach wzrostu (render/crops.js: grafiki pola
// i ogrodu z render/art/plants.js, pozostałe — rysunki Ogrodów i rodziny Farmy) oraz ikony nasion / sadzonki i plonu
// (render/items.js) — te same obrazki z pamięci co w grze.
import { PLANTS, cropKey, plantById, seedKey } from "../../SowiaFarma/data/plants.js";
import { itemInfo } from "../../SowiaFarma/data/items.js";
import { CROP_BOX, GROUND_LINE } from "../../SowiaFarma/render/crops.js";
import { COLORS, drawAreaTile } from "../../SowiaFarma/render/ground.js";
import { FARMA_PLANTS } from "../../shared/dziupla/state.js";
import { fill, item } from "../kit.js";
import { FARMA, cropSignature, crops, drawIcon, inTiles, items } from "./farma-kit.js";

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

// Etapy pokazywane w atlasie: niespodzianka (`from`) do etapu 2 wygląda jak roślina, z której nasion wyrasta — tylko 3 i 4.
const shownStages = (plant) => STAGES.map((_, index) => index).filter((index) => !plant.from || index >= 3);
// Wspólne rysunki: na wczesnych etapach wiele roślin ma w grze ten sam obrazek (np. jeden kiełek). Odcisk poleceń
// rysowania (`cropSignature`) i tło karty (grządka albo kolor miejsca) — te same = ta sama karta. Pierwsza roślina
// (kolejność katalogu) daje karcie klucz i numer ID, pozostałe są wypisane w opisie.
const backOf = (plant) => (ON_BED.has(plant.place) ? "grzadka" : plant.place);
const SHARED = new Map();
for (const plant of PLANTS)
  for (const index of shownStages(plant)) {
    const look = `${backOf(plant)}#${cropSignature(plant.id, index)}`;
    if (!SHARED.has(look)) SHARED.set(look, []);
    SHARED.get(look).push(plant);
  }
const sharedWith = (plant, index) => SHARED.get(`${backOf(plant)}#${cropSignature(plant.id, index)}`) || [plant];
const PLACE_WORD = {
  pole: "pole",
  ogrod: "ogród",
  szklarnia: "szklarnia",
  palma: "palmiarnia",
  dom: "dom",
  staw: "staw",
};
const WHERE = Object.fromEntries(PLACES.map(([place, , where]) => [place, where]));
const capital = (text) => `${text[0].toUpperCase()}${text.slice(1)}`;
// Roślinki Farmy na półce w Dziupli (dojrzałe, w doniczce) — shared/dziupla/state.js.
const ON_SHELF = new Set(FARMA_PLANTS.map((plant) => plant.id.split(":")[1]));

/** Karta wspólnego rysunku etapu `index` (pierwsza roślina z listy `plants` daje klucz). */
function sharedItem(plants, index) {
  const [plant] = plants;
  const places = [...new Set(plants.map((entry) => entry.place))];
  const names = plants.map((entry) => (places.length > 1 ? `${entry.name} (${PLACE_WORD[entry.place]})` : entry.name));
  const where = places.map((place) => WHERE[place]).join(" i ");
  return item(
    `farma:roslina:${plant.id}:${index}`,
    `${capital(STAGES[index])} — wspólny rysunek`,
    `Etap ${index} z 4: ${STAGES[index]}. Ten sam rysunek mają: ${names.join(", ")}.`,
    `${capital(where)}, ${index === 0 ? "zaraz po posadzeniu" : "w czasie wzrostu"}.`,
    FARMA,
    (context, w, h) => drawStage(context, w, h, plant, index),
    { size: CARD },
  );
}

// Rośliny od przyjaciół (etap 3, P4b-2c): wygląd dojrzałej rośliny i skąd się biorą.
const FRIEND_FROM = { henio: "z pocztówki od Henia (rejs po zatoce)", flora: "z listu od Flory" };
const LOOK_TEXT = {
  kokosowaPalemka:
    "Wygięty pień w słoje i pióropusz zielonych liści; od etapu 3 pod liśćmi wiszą brązowe kokosy (2, gotowa — 3).",
  krysztalowyKwiat:
    "Łodyżka z dwoma miętowymi listkami; na etapie 2 pąk-kryształek, potem kwiat z pięciu przezroczystych płatków-kryształków (błękitny, różowy, liliowy, miętowy, żółty) z różowym klejnotem w środku; gotowy — z iskierką.",
};
const seedWhen = (plant) =>
  plant.unlock.friend
    ? `W plecaku i skrzyni — tylko ${FRIEND_FROM[plant.unlock.friend]} za 10 kwiatków przyjaźni (nie ma ich w sklepach).`
    : plant.unlock.premium
      ? "W plecaku i skrzyni — nasiona za Wypluffki z Sowiego Butiku."
      : plant.place === "dom"
        ? "W plecaku, skrzyni i w Kwiaciarni Flory (sadzonki roślin domowych)."
        : "W plecaku, skrzyni i w Kozim Sklepiku (sklep z nasionami).";
const cropWhen = (plant) =>
  plant.unlock.friend || plant.unlock.premium
    ? "W plecaku, skrzyni i przy sprzedaży (nie ma go w zamówieniach z tablicy)."
    : "W plecaku, skrzyni, na targu i w zamówieniach.";

function plantItems(plant, where) {
  const stages = shownStages(plant)
    .map((index) => [STAGES[index], index])
    // Wspólny rysunek — jedna karta przy pierwszej roślinie, u pozostałych bez karty.
    .filter(([, index]) => sharedWith(plant, index)[0] === plant);
  const list = stages.map(([stage, index]) =>
    sharedWith(plant, index).length > 1
      ? sharedItem(sharedWith(plant, index), index)
      : item(
          `farma:roslina:${plant.id}:${index}`,
          `${plant.name} — ${stage}`,
          `${plant.name}, etap ${index} z 4: ${stage}.${LOOK_TEXT[plant.id] ? ` ${LOOK_TEXT[plant.id]}` : ""}${surprise(plant)}`,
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
        seedWhen(plant),
      ),
    );
  if (crop !== seed)
    list.push(
      icon(
        crop,
        `Ikona plonu: ${plant.name}${plant.place === "dom" ? " (kwiat)" : ""}.${surprise(plant)}`,
        cropWhen(plant),
      ),
    );
  return list;
}

export const SECTION = {
  id: "farma-rosliny",
  title: "Sowia Farma — rośliny",
  range: [10200, 10699],
  note: "Każda roślina: 5 etapów wzrostu (0 — nasionko … 4 — gotowa), ikona nasion albo sadzonki i ikona plonu. Na wczesnych etapach wiele roślin ma w grze ten sam rysunek — wtedy jest jedna karta „wspólny rysunek” z listą roślin (zmiana tej grafiki zmienia wszystkie te rośliny). Kilka dojrzałych roślin stoi też w doniczkach na półce w Dziupli.",
  groups: PLACES.map(([place, title, where]) => ({
    title,
    items: PLANTS.filter((plant) => plant.place === place).flatMap((plant) => plantItems(plant, where)),
  })),
};
