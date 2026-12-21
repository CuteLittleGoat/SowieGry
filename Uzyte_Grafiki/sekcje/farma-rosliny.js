// Atlas grafik — dział 10: Sowia Farma — rośliny. Każda roślina na 5 etapach wzrostu (render/crops.js: grafiki pola
// i ogrodu z render/art/plants.js, pozostałe — rysunki Ogrodów i rodziny Farmy) oraz ikony nasion / sadzonki i plonu
// (render/items.js) — te same obrazki z pamięci co w grze. Od paczki roślin (Analiza 12) — grupa „Rośliny niezwykłe —
// świecenie, iskierki i nasionka-sówki”: gotowe rośliny z efektem warstwy render/magic.js.
import { PLANTS, SURPRISES, cropKey, plantById, seedKey } from "../../SowiaFarma/data/plants.js";
import { itemInfo } from "../../SowiaFarma/data/items.js";
import { STALLS } from "../../SowiaFarma/data/visitors.js";
import { CROP_BOX, GROUND_LINE } from "../../SowiaFarma/render/crops.js";
import { COLORS, drawAreaTile } from "../../SowiaFarma/render/ground.js";
import { createMagicLayer } from "../../SowiaFarma/render/magic.js";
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

/** Kafelek karty: lewy górny róg i bok (w pikselach) — ten sam dla etapu rośliny i jej efektu. */
const tileBox = (w, h) => ({ u: UNIT, left: (w - UNIT) / 2, top: h - UNIT - 6 });

// Etap rośliny jak w grze: na grządce (pole, ogród, szklarnia) albo na tle miejsca (dom, staw, palmiarnia).
function drawStage(context, w, h, plant, stage) {
  const { u, left, top } = tileBox(w, h);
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

// Dopisek do opisu odmiany-niespodzianki (tylko w atlasie): z nasion jakiej rośliny i jak często wyrasta (SURPRISES —
// Kozi kalafior 20%, kozie odmiany z etapu M3, Analiza 14 — 10%).
const surprise = (plant) =>
  plant.from
    ? ` Niespodzianka: wyrasta z nasion rośliny ${plantById(plant.from).name} w ${Math.round(SURPRISES[plant.from].chance * 100)}% siewów — nie opisujemy jej graczom (README, teksty w grze).`
    : "";

// Etapy pokazywane w atlasie: niespodzianka (`from`) do etapu 2 wygląda jak roślina, z której nasion wyrasta — tylko 3 i 4.
const shownStages = (plant) => STAGES.map((_, index) => index).filter((index) => !plant.from || index >= 3);
// Wspólne rysunki: na wczesnych etapach wiele roślin ma w grze ten sam obrazek (np. jeden kiełek). Odcisk poleceń
// rysowania (`cropSignature`) i tło karty (grządka albo kolor miejsca) — te same = ta sama karta. Pierwsza roślina
// (kolejność katalogu) daje karcie klucz i numer ID, pozostałe są wypisane w opisie.
const backOf = (plant) => (ON_BED.has(plant.place) ? "grzadka" : plant.place);
// Rośliny-zwierzątka z Zagrody (etap 4, Z1) mają własny dział atlasu (po części Zagroda) — tu ich nie ma.
const CATALOG = PLANTS.filter((plant) => plant.category !== "zagroda");
const SHARED = new Map();
for (const plant of CATALOG)
  for (const index of shownStages(plant)) {
    const look = `${backOf(plant)}#${cropSignature(plant.id, index)}`;
    if (!SHARED.has(look)) SHARED.set(look, []);
    SHARED.get(look).push(plant);
  }
// Roślinka-zwierzątko z takim samym rysunkiem jak roślina z katalogu (kiełek Kaczeńczyka w stawie) — tylko na liście
// wspólnej karty; jej własne karty są w dziale „Sowia Farma — Zagroda”.
for (const plant of PLANTS.filter((entry) => entry.category === "zagroda"))
  for (const index of shownStages(plant)) SHARED.get(`${backOf(plant)}#${cropSignature(plant.id, index)}`)?.push(plant);
// Rośliny z takim samym rysunkiem etapu `index` (pierwsza daje kartę).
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
// Tekst od wielkiej litery.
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
  // Kozi tulipan (M3): od 2026-12-21 z kozimi różkami w ostatniej fazie i w plonie (uwaga właściciela).
  koziTulipan:
    "Etap 3 — trzy zielone pąki z białymi bródkami (kózki śpią); etap 4 — trzy różowe kielichy z buzią kózki, zza płatków wystają dwa kozie różki, pod kwiatem biała bródka.",
};
// Wygląd plonu, gdy różni się od rośliny na grządce (Kozi tulipan — różki od 2026-12-21, uwaga właściciela).
const CROP_LOOK = {
  koziTulipan: "Bukiet dwóch różowych kozich tulipanów z buzią kózki, kozimi różkami zza płatków i białą bródką.",
};
// Nasiona niezwykłe na kramach wędrowców (Sowa-podróżniczka Aurora — `magic` w data/visitors.js, etap R6).
const ON_KRAM = new Set(Object.values(STALLS).flatMap((stall) => stall.magic || []));
// Gdzie widać nasiona (kram Aurory, przyjaciele, Butik, Kwiaciarnia albo Kozi Sklepik); `cropWhen` — plon.
const seedWhen = (plant) =>
  ON_KRAM.has(plant.id)
    ? "W plecaku, skrzyni, w Kozim Sklepiku (po odblokowaniu) i na kramie Sowy-podróżniczki Aurory (zawsze jedna torebka nasion niezwykłych)."
    : plant.unlock.friend
      ? `W plecaku i skrzyni — tylko ${FRIEND_FROM[plant.unlock.friend]} za 10 kwiatków przyjaźni (nie ma ich w sklepach).`
      : plant.unlock.premium
        ? "W plecaku i skrzyni — nasiona za Wypluffki z Sowiego Butiku."
        : plant.place === "dom"
          ? "W plecaku, skrzyni i w Kwiaciarni Flory (sadzonki roślin domowych)."
          : "W plecaku, skrzyni i w Kozim Sklepiku (sklep z nasionami).";
const cropWhen = (plant) =>
  plant.unlock.friend || plant.unlock.premium || plant.from
    ? "W plecaku, skrzyni i przy sprzedaży (nie ma go w zamówieniach z tablicy)."
    : "W plecaku, skrzyni, na targu i w zamówieniach.";

// Karty rośliny: etapy (wspólny rysunek — jedna karta), ikona nasion albo sadzonki i ikona plonu.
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
            index === 4 && MAGIC_NAME[plant.magic?.kind]
              ? ` Efekt gotowej rośliny — karta „${plant.name} — ${MAGIC_NAME[plant.magic.kind]}”.`
              : ""
          }${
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
        `Ikona plonu: ${plant.name}${plant.place === "dom" ? " (kwiat)" : ""}.${CROP_LOOK[plant.id] ? ` ${CROP_LOOK[plant.id]}` : ""}${surprise(plant)}`,
        cropWhen(plant),
      ),
    );
  return list;
}

// ---------- Rośliny niezwykłe (Analiza 12, R6): efekt warstwy render/magic.js na gotowej roślinie ----------

const MAGIC_NAME = { glow: "świeci", sparkle: "migocze", puch: "nasionka-sówki" };
// Powtarzalne „losowanie” nasionek (ta sama karta przy każdym otwarciu atlasu).
function seeded(seed) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}
const INDOOR = new Set(["szklarnia", "staw"]);
// Kolory efektów słowami (opisy atlasu).
const COLOR_WORD = {
  "#ffe58a": "żółtym",
  "#fff3a8": "jasnożółtym",
  "#bfe3ff": "srebrzystobłękitnym",
  "#ffb347": "pomarańczowym",
  "#ffe066": "złotym",
  "#9fd8ff": "błękitnym",
};
const SPARKLE_WORDS = { teczowaMarchew: "w sześciu kolorach tęczy", szronowaRoza: "białe i lodowobłękitne" };

/** Gotowa roślina z efektem: świecenie (wieczorne przyciemnienie, poświata, iskierki), iskierki albo nasionka-sówki. */
function drawMagic(context, w, h, plant) {
  drawStage(context, w, h, plant, 4);
  const { u, left, top } = tileBox(w, h);
  const layer = createMagicLayer({ random: seeded(7) });
  const kind = plant.magic.kind;
  if (kind === "glow") {
    // Jak wieczór na farmie: granatowa mgiełka pod warstwą efektów.
    context.fillStyle = "rgba(38, 30, 84, 0.42)";
    context.fillRect(0, 0, w, h);
  }
  inTiles(context, left, top, u, () => {
    if (kind === "puch") {
      layer.puff(0, 0, false);
      // Pół sekundy lotu — nasionka nad rośliną, jeszcze w okienku karty.
      layer.update(0.5);
      layer.drawFluffs(context);
    } else layer.draw(context, [{ x: 0, y: 0, entry: plant }], { strength: 1, time: 0, reduced: true });
  });
}

const MAGIC_WHAT = {
  glow: (plant) =>
    `${plant.name} — gotowa do zbioru, wieczorem: miękka poświata (koło światła w ${COLOR_WORD[plant.magic.colors[0]] || "jasnym"} kolorze, gaśnie ku brzegom) za rośliną i trzy mrugające iskierki nad liśćmi.`,
  sparkle: (plant) =>
    `${plant.name} — gotowa do zbioru: trzy mrugające iskierki-gwiazdki ${SPARKLE_WORDS[plant.id] || "w kolorach rośliny"} nad liśćmi (bez poświaty).`,
  puch: (plant) =>
    `${plant.name} — chwilę po zbiorze: pięć nasionek-sówek (kremowa główka sówki z oczkami i dziobkiem pod białą parasolką puchu) odlatuje w górę, kołysząc się (w atlasie — nad dojrzałą rośliną, żeby było widać, skąd się biorą).`,
};
const MAGIC_WHEN = {
  glow: (plant) =>
    INDOOR.has(plant.place)
      ? `Gdy roślina jest gotowa do zbioru — ${plant.place === "staw" ? "w stawie-akwarium szklarni" : "w szklarni"} przez cały dzień (słabiej w dzień, mocniej wieczorem). Przy „Mniej ruchu” iskierki nie mrugają.`
      : "Gdy roślina jest gotowa do zbioru — wieczorem (coraz mocniej, im bliżej nocy), w deszcz i w burzę. Przy „Mniej ruchu” iskierki nie mrugają.",
  sparkle: () => "Gdy roślina jest gotowa do zbioru — przez cały dzień. Przy „Mniej ruchu” iskierki nie mrugają.",
  puch: () =>
    "Zaraz po zbiorze Sowiego puchowca — nasionka lecą ok. 2,5 s i znikają (przy „Mniej ruchu” — tylko dwa i krócej).",
};
const MAGIC_ITEMS = PLANTS.filter((plant) => MAGIC_WHAT[plant.magic?.kind]).map((plant) =>
  item(
    `farma:niezwykla:${plant.id}`,
    `${plant.name} — ${MAGIC_NAME[plant.magic.kind]}`,
    MAGIC_WHAT[plant.magic.kind](plant),
    MAGIC_WHEN[plant.magic.kind](plant),
    FARMA,
    (context, w, h) => drawMagic(context, w, h, plant),
    { size: CARD },
  ),
);

export const SECTION = {
  id: "farma-rosliny",
  title: "Sowia Farma — rośliny",
  range: [10200, 10999],
  note: "Każda roślina: 5 etapów wzrostu (0 — nasionko … 4 — gotowa), ikona nasion albo sadzonki i ikona plonu. Na wczesnych etapach wiele roślin ma w grze ten sam rysunek — wtedy jest jedna karta „wspólny rysunek” z listą roślin (zmiana tej grafiki zmienia wszystkie te rośliny). Kilka dojrzałych roślin stoi też w doniczkach na półce w Dziupli.",
  groups: [
    ...PLACES.map(([place, title, where]) => ({
      title,
      items: CATALOG.filter((plant) => plant.place === place).flatMap((plant) => plantItems(plant, where)),
    })),
    {
      title: "Rośliny niezwykłe — świecenie, iskierki i nasionka-sówki",
      note: "Efekty gotowych roślin niezwykłych (etap R6): poświata i iskierki rysuje warstwa nad przyciemnieniem wieczoru, nasionka-sówki — po zbiorze. Same rośliny (etapy i plony) — w działach wyżej.",
      items: MAGIC_ITEMS,
    },
  ],
};
