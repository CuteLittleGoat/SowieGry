// Atlas grafik — dział 7: Łącz i Hoduj (LaczIHoduj/). Rośliny każdego łańcucha na każdym poziomie i hybrydy
// (plants.js), kózki z planszy, przeszkody, karty zamówień i plansza (prawdziwy renderer gry).
import { CHAINS, GOATS, HYBRIDS, KRAM, NEIGHBORS, ROOMS } from "../../LaczIHoduj/config.js";
import { LACZ_ICON_IDS, laczIcon } from "../../LaczIHoduj/icons.js";
import { createPlantPainter } from "../../LaczIHoduj/plants.js";
import { createBoardRenderer, drawOrderCard } from "../../LaczIHoduj/render.js";
import { copy, drawSvg, fill, item, pageCanvas } from "../kit.js";

const GAME = ["Łącz i Hoduj"];
const ITEM = [150, 150];
const GOAT_URL = new URL("../../assets/svg/kozki/koza.svg", import.meta.url).href;

const painters = new WeakMap();
// Malarz roślin gry (plants.js) dla danego płótna (jeden na płótno).
function painter(context) {
  if (!painters.has(context)) painters.set(context, createPlantPainter(context));
  return painters.get(context);
}

// Rysunek kózki w plants.js czeka na obrazek koza.svg — pierwsze rysowanie go zamawia, potem czekamy na wczytanie.
let goatLoaded = null;
// Czeka, aż obrazek kózki koza.svg się wczyta (raz).
function goatReady() {
  if (!goatLoaded) {
    const scratch = document.createElement("canvas").getContext("2d");
    painter(scratch).item({ goat: "skoczek" }, 10, 10, 20, 0, false);
    const image = new Image();
    image.src = GOAT_URL;
    goatLoaded = image
      .decode()
      .then(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  }
  return goatLoaded;
}

// Jedna roślina albo rzecz z planszy na jasnozielonym tle.
function drawItem(context, w, h, target) {
  fill(context, w, h, "#eaf6ee");
  painter(context).item(target, w / 2, h / 2, Math.min(w, h) * 0.86, 0.4, true);
}

/** Plansza `cols × rows` narysowana rendererem gry (płótno w stronie — renderer mierzy pudełko rodzica). */
function boardScene(
  context,
  w,
  h,
  { cols, rows, cells = [], blocks = null, theme = "greenhouse", decor = null, ringing = false },
) {
  const { canvas, remove } = pageCanvas(w, h);
  try {
    const renderer = createBoardRenderer({ canvas, cols, rows, getDpr: () => 2 });
    const all = Array.from({ length: cols * rows }, (_, index) => cells[index] || null);
    renderer.draw({ cells: all, blocks, ringing, time: 0.4, theme, decor });
    // Renderer dopasowuje płótno do planszy (bywa węższe niż pudełko) — kopiujemy całe, wyśrodkowane.
    const cw = canvas.width / 2;
    const ch = canvas.height / 2;
    const scale = Math.min(w / cw, h / ch);
    context.drawImage(canvas, (w - cw * scale) / 2, (h - ch * scale) / 2, cw * scale, ch * scale);
  } finally {
    remove();
  }
}

const SAMPLE = [
  [3, { chain: "monstera", level: 1 }],
  [4, { chain: "monstera", level: 1 }],
  [9, { chain: "monstera", level: 3 }],
  [11, { chain: "pilea", level: 2 }],
  [16, { chain: "paproc", level: 4 }],
  [22, { chain: "monstera", level: 5 }],
  [24, { goat: "dzoker" }],
  [30, { chain: "pilea", level: 1 }],
  [31, { chain: "pilea", level: 1 }],
  [38, { chain: "kaktus", level: 2 }],
  [45, { chain: "monpilea", level: 1 }],
  [52, { chain: "storczyk", level: 3 }],
];
// Przykładowa plansza: rośliny z listy SAMPLE; `sampleBlocks` — nuta i skrzynka.
const sampleCells = () => {
  const cells = [];
  for (const [index, value] of SAMPLE) cells[index] = value;
  return cells;
};
const sampleBlocks = () => {
  const blocks = Array(63).fill(null);
  blocks[17] = { type: "note", hits: 0 };
  blocks[40] = { type: "crate", hits: 0 };
  return blocks;
};

const BLOCK_TEXT = {
  note: [
    "Karteczka Pracu",
    "Żółta karteczka z zadaniem przyklejona na polu (zasłania roślinę).",
    "Gdy telefon Pracu zadzwoni (co 10 ruchów) — przykleja ją na pole w pobliżu; znika po połączeniu obok albo 3 stuknięciach.",
  ],
  phone: [
    "Telefon Pracu",
    "Telefon Pracu stojący na polu (dzwoni i drży).",
    "Od 4. zamówienia (gdy go nie ma); znika po 2 połączeniach obok.",
  ],
  crate: [
    "Skrzynia Amic",
    "Drewniana skrzynia zajmująca pole.",
    "Od 3. zamówienia doniczka czasem kładzie ją zamiast nasionka; 2 połączenia obok ją otwierają (w środku kózka, liście i gwiazdki).",
  ],
  canister: [
    "Kanister Amic",
    "Czerwony kanister Amic zajmujący pole.",
    "Od 8. zamówienia, potem co 6 zamówień; nieruchomy — usuwa go tylko Kózka Taran.",
  ],
};

// Hybryda: skąd się bierze (np. „Monstera × Pilea”).
const parents = (id) => HYBRIDS[id]?.parents.map((parent) => CHAINS[parent]?.name || parent).join(" × ") || "";

// Karty wszystkich poziomów łańcucha roślin (z rodzicami krzyżówki).
const chainItems = (id, chain) =>
  chain.levels.map((name, index) =>
    item(
      `lacz:${id}:${index + 1}`,
      name,
      chain.hybrid
        ? `${name} — hybryda (${parents(id)}), z iskierkami i gwiazdką.`
        : `${name} — łańcuch ${chain.name}, poziom ${index + 1}${index >= 4 ? " (z iskierkami)" : ""}.`,
      chain.hybrid
        ? `Na planszy po skrzyżowaniu: ${parents(id)}.`
        : index
          ? `Na planszy po połączeniu dwóch roślin poziomu ${index}.`
          : "Wypada z Sowiej doniczki (nasionko).",
      GAME,
      (context, w, h) => drawItem(context, w, h, { chain: id, level: index + 1 }),
      { size: ITEM },
    ),
  );

// Rysowane ikonki z LaczIHoduj/icons.js (zadanie 6.12, część I3): co przedstawia każda (pomieszczenia — po `id`
// z `ROOMS`, towary Kramu — po polu `icon` z `KRAM`).
const ICON_WHAT = Object.freeze({
  potting: "Terakotowa doniczka z dużą rośliną z trzech liści z jasnymi żyłkami.",
  grow: "Wisząca fioletowa lampa ze świecącą żarówką i złotymi promykami nad gałązką ziół.",
  water: "Błękitna konewka z uchwytem, granatową zakrętką, długim dzióbkiem i dwiema spadającymi kroplami.",
  seedling: "Drewniana skrzynka z ziemią i trzema zielonymi kiełkami.",
  compost: "Różowa dżdżownica wychylona z brązowego kopczyka ziemi.",
  cross: "Podwójna spirala z różowej i fioletowej nici ze złotymi szczebelkami (krzyżowanie roślin).",
  goats: "Główka białej kózki z różową kokardką przy różku.",
  pollen: "Fioletowy mikroskop na lawendowej podstawie ze stolikiem i złotą kuleczką pyłku.",
  nap: "Złoty księżyc-rogalik ze śpiącym oczkiem i rumieńcem, złota gwiazdka i fioletowa literka „z”.",
  command: "Główka Sówki (jak na ekranie hasła) ze złotą gwiazdką-odznaką w rogu.",
  palm: "Palma z kokosami i szerokimi liśćmi na piaszczystej wysepce.",
  bees: "Pszczółka z boku: złoty tułów w ciemne paski, przezroczyste skrzydełka, czułki i żądełko.",
  tea: "Biała filiżanka z miętową herbatą i listkiem mięty, na spodeczku, z lawendową parą.",
  stars: "Fioletowy teleskop na trójnogu i złota gwiazdka na niebie.",
  butterflies: "Różowo-lawendowy motyl z białymi kropkami na skrzydłach i czułkami.",
  roof: "Błękitny domek z oknami i różowym gzymsem, a na dachu drewniane skrzynki z krzaczkami, kwiatkami i słonecznikiem.",
  "kozka-taran": "Główka białej kózki z czerwoną chustką i białym kółeczkiem na węzełku.",
  "kozka-dzoker": "Główka białej kózki z fioletową chustką i złotą gwiazdką na węzełku.",
  lampki: "Sznurek z czterema kolorowymi żaróweczkami (różowa, złota, błękitna, zielona) z białymi błyskami.",
  motyle: "Dwa motylki: większy różowo-lawendowy i mniejszy błękitno-różowy.",
});

// Nazwa i miejsce w grze ikonki `id`: karta pomieszczenia albo towaru Kramu.
function iconPlace(id) {
  const room = ROOMS.find((entry) => entry.icon === id);
  if (room) {
    return [
      `Pomieszczenie: ${room.name}`,
      `W oknie „Pomieszczenia szklarni” na karcie pomieszczenia „${room.name}” (dawniej emoji).`,
    ];
  }
  const offer = KRAM.find((entry) => entry.icon === id);
  return [`Kram: ${offer.name}`, `W oknie „Kram ogrodnika” na karcie towaru „${offer.name}” (dawniej emoji).`];
}

const plainChains = Object.entries(CHAINS).filter(([, chain]) => !chain.hybrid);
const hybrids = Object.entries(CHAINS).filter(([, chain]) => chain.hybrid);

export const SECTION = {
  id: "lacz",
  title: "Łącz i Hoduj",
  range: [7000, 7999],
  note: "Sówka łączy dwie takie same rośliny w jedną większą (w doniczkach Dziupli te rośliny mają prostszy rysunek — dział „Dziupla”).",
  groups: [
    {
      title: "Szklarnia",
      note: "Podglądy rysuje prawdziwy renderer planszy.",
      items: [
        item(
          "lacz:plansza",
          "Plansza w szklarni",
          "Szklarnia: szyby z odblaskiem, półki i pola 7 × 9 z roślinami, kózką i przeszkodami.",
          "Cały czas w czasie gry.",
          GAME,
          (context, w, h) =>
            boardScene(context, w, h, { cols: 7, rows: 9, cells: sampleCells(), blocks: sampleBlocks() }),
          { size: [220, 280] },
        ),
        item(
          "lacz:plansza-ozdoby",
          "Szklarnia z lampkami i motylami",
          "Ta sama szklarnia z kolorowymi lampkami nad półkami i latającymi motylami.",
          "Po kupieniu ozdób „Lampki” i „Motyle” w Kramie ogrodnika.",
          GAME,
          (context, w, h) =>
            boardScene(context, w, h, {
              cols: 7,
              rows: 9,
              cells: sampleCells(),
              decor: { lampki: true, motyle: true },
            }),
          { size: [220, 280] },
        ),
        item(
          "lacz:basen",
          "Basen Humbaka",
          "Plansza na wodzie z falami — runda łączenia na czas.",
          "Po zaproszeniu do Basenu Humbaka (co kilka wykonanych zamówień), przez 45 sekund.",
          GAME,
          (context, w, h) => boardScene(context, w, h, { cols: 7, rows: 9, cells: sampleCells(), theme: "pool" }),
          { size: [220, 280] },
        ),
      ],
    },
    {
      title: "Ikonki w oknach",
      note: "Rysowane ikonki pomieszczeń szklarni i towarów Kramu ogrodnika (zamiast emoji). Liść, gwiazdka, kłódka, humbak, daszek Kramu, Sowia doniczka i kompost są w dziale „Dziupla” (ikonki Sowiego Świata).",
      items: LACZ_ICON_IDS.map((id) => {
        const [name, where] = iconPlace(id);
        return item(
          `lacz:ikonka:${id}`,
          name,
          ICON_WHAT[id],
          where,
          GAME,
          (context, w, h) => drawSvg(context, laczIcon(id), w, h),
          { size: [120, 120] },
        );
      }),
    },
    {
      title: "Przeszkody na planszy",
      items: Object.entries(BLOCK_TEXT).map(([type, [name, what, when]]) =>
        item(`lacz:przeszkoda:${type}`, name, what, when, GAME, (context, w, h) =>
          boardScene(context, w, h, { cols: 1, rows: 1, blocks: [{ type, hits: 0 }], ringing: type === "phone" }),
        ),
      ),
    },
    {
      title: "Kózki",
      note: "Kózki z planszy: biała koza z kolorową chustką (kolor według rodzaju).",
      items: Object.entries(GOATS).map(([id, goat]) =>
        item(
          `lacz:kozka:${id}`,
          goat.name,
          `Biała kózka z chustką — ${goat.text}.`,
          "Stoi na polu planszy: wypada ze skrzyni Amic, jest nagrodą w Basenie Humbaka, można ją kupić w Kramie ogrodnika.",
          GAME,
          async (context, w, h) => {
            await goatReady();
            drawItem(context, w, h, { goat: id });
          },
          { size: ITEM },
        ),
      ),
    },
    {
      title: "Karty zamówień",
      note: "Przyciski zamówień sąsiadek nad planszą: główka sowy sąsiadki i zamówiona roślina.",
      items: NEIGHBORS.map((neighbor, index) =>
        item(
          `lacz:zamowienie:${neighbor.id}`,
          `Zamówienie: ${neighbor.name}`,
          `Główka sowy sąsiadki (${neighbor.name}) i zamówiona roślina z numerem poziomu.`,
          "Nad planszą przez całą grę (trzy zamówienia naraz).",
          GAME,
          (context, w, h) => {
            const { canvas, remove } = pageCanvas(120, 56);
            try {
              drawOrderCard(
                canvas,
                { chain: ["monstera", "pilea", "paproc"][index], level: 3 + index },
                neighbor.color,
              );
              fill(context, w, h, "#ffffff");
              copy(context, canvas, w, h);
            } finally {
              remove();
            }
          },
          { size: [240, 112] },
        ),
      ),
    },
    ...plainChains.map(([id, chain]) => ({
      title: `Łańcuch: ${chain.name}`,
      note: id === "monstera" ? "Poziomy 5–7 (złoty, diamentowy, tęczowy) mają iskierki." : undefined,
      items: chainItems(id, chain),
    })),
    {
      title: "Hybrydy",
      note: "Powstają ze skrzyżowania dwóch różnych roślin złotego poziomu (albo dwóch hybryd).",
      items: hybrids.flatMap(([id, chain]) => chainItems(id, chain)),
    },
  ],
};
