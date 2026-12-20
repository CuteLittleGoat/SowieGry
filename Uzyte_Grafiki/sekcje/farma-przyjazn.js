// Atlas grafik — dział 17: Sowia Farma — ikonki przyjaźni. Rysowane ikonki SVG 40 × 40 (SowiaFarma/ui/friend-icons.js)
// z rozmów, księgi Przyjaciele, okna prezentu i podsumowania dnia: kwiatki przyjaźni, prezent, balonik, list, serduszko,
// uśmiech, chmurka, ptaszek, znak zapytania, wóz wędrowca i nutki.
import { MAX_FLOWERS, PETALS_PER_FLOWER } from "../../SowiaFarma/data/friends.js";
import {
  askIcon,
  balloonIcon,
  checkIcon,
  cloudIcon,
  flowerBody,
  flowerIcon,
  frameIcon,
  giftIcon,
  heartIcon,
  letterIcon,
  noteIcon,
  smileIcon,
  wagonIcon,
} from "../../SowiaFarma/ui/friend-icons.js";
import { BRANCHES, BRANCH_IDS } from "../../SowiaFarma/data/tree.js";
import { BRANCH_ICON_IDS, branchIcon, budIcon, leafIcon, treeIcon } from "../../SowiaFarma/ui/tree-icons.js";
import { drawSvg, fill, item } from "../kit.js";
import { FARMA } from "./farma-kit.js";

const BACK = "#fff6e3";
const CARD = [120, 120];

const svg =
  (text, pad = 22) =>
  async (context, w, h) => {
    fill(context, w, h, BACK);
    await drawSvg(context, text, w, h, { pad });
  };

/** Rząd 10 kwiatków (jak `flowerRow`) jako jeden obrazek SVG — tu 23 płatki: 4 pełne kwiatki i 3 płatki piątego. */
const ROW_PETALS = 23;
// Kod SVG rzędu kwiatków przyjaźni z `petals` płatkami (pełne kwiatki, niepełny, puste).
function rowSvg(petals) {
  const full = Math.floor(petals / PETALS_PER_FLOWER);
  const parts = [];
  for (let index = 0; index < MAX_FLOWERS; index += 1) {
    const filled = index < full ? PETALS_PER_FLOWER : index === full ? petals % PETALS_PER_FLOWER : 0;
    parts.push(`<g transform="translate(${index * 40} 0)">${flowerBody(filled)}</g>`);
  }
  return `<svg viewBox="0 0 ${MAX_FLOWERS * 40} 40" stroke-linejoin="round" stroke-linecap="round">${parts.join("")}</svg>`;
}

const ICONS = [
  [
    "prezent",
    "Ikonka prezentu",
    "Fioletowe pudełko z różową wstążką i kokardą.",
    "Okno prezentu, księga Przyjaciele („prezent czeka”), podsumowanie dnia (jutro czyjeś urodziny).",
    giftIcon(),
  ],
  [
    "balonik",
    "Ikonka balonika",
    "Czerwony balonik na falistym sznurku.",
    "W dniu urodzin przyjaciela: w rozmowie, w księdze Przyjaciele, w oknie prezentu i w podsumowaniu dnia.",
    balloonIcon(),
  ],
  [
    "list",
    "Ikonka listu",
    "Jasna koperta z różowym serduszkiem-pieczęcią.",
    "W podsumowaniu dnia, gdy przyjaciel przysłał list (np. „Poczta: list od Klementyny!”).",
    letterIcon(),
  ],
  [
    "serduszko",
    "Serduszko „uwielbia”",
    "Różowe serduszko z białym błyskiem.",
    "W oknie prezentu (rzecz, którą przyjaciel uwielbia), w księdze Przyjaciele i przy nagrodzie za przyjaźń w sklepie.",
    heartIcon(),
  ],
  [
    "usmiech",
    "Uśmiech „lubi”",
    "Żółta uśmiechnięta buźka z różowymi policzkami.",
    "W oknie prezentu i w księdze Przyjaciele — rzecz, którą przyjaciel lubi.",
    smileIcon(),
  ],
  [
    "chmurka",
    "Chmurka „nie lubi”",
    "Szara chmurka z błękitną kropelką.",
    "W oknie prezentu i w księdze Przyjaciele — rzecz, której przyjaciel nie lubi.",
    cloudIcon(),
  ],
  [
    "ptaszek",
    "Ptaszek „zrobione”",
    "Zielone kółko z białym ptaszkiem.",
    "W księdze Przyjaciele — co już dziś zrobione (rozmowa, prezent).",
    checkIcon(),
  ],
  [
    "pytajnik",
    "Znak zapytania",
    "Granatowy znak zapytania na błękitnym kółku.",
    "W księdze Przyjaciele — gust przyjaciela, którego jeszcze nie znasz.",
    askIcon(),
  ],
  [
    "woz",
    "Wóz wędrowca",
    "Wóz z daszkiem w pomarańczowo-białe paski, drewnianą skrzynią i dwoma kołami.",
    "W podsumowaniu dnia (wędrowny gość na Placu wędrowców), w kalendarzu (dni wizyt gości), w księdze Przyjaciele i w oknie kramu.",
    wagonIcon(),
  ],
  [
    "nuty",
    "Nutki",
    "Dwie fioletowe ósemki połączone belką, z białym błyskiem.",
    "W oknie kramu Świerszcza Fryderyka — przy koncercie na polu.",
    noteIcon(),
  ],
  [
    "obrazek",
    "Obrazek w ramce",
    "Drewniana ramka z zawieszką, w środku niebo, zielone wzgórza i żółte słońce.",
    "W oknie kramu wędrownego gościa — przy każdej ozdobie na sprzedaż.",
    frameIcon(),
  ],
];

// Sowie Drzewko (P8): nazwy zakładek gałęzi i opisy ich ikonek.
const BRANCH_TAB_NAMES = Object.freeze({
  korzenie: "Korzenie",
  pien: "Pień",
  konary: "Konary",
  korona: "Korona",
  farma: "Farma",
});
const BRANCH_ICON_WHAT = Object.freeze({
  korzenie: "Kawałek ziemi z jasnymi korzonkami, nad nim kępka trawy.",
  pien: "Kawałek pnia ze słojami na przekroju i zielonym listkiem.",
  konary: "Rozwidlona gałąź z trzema listkami w kolorach klas (błękitny, lawendowy, miętowy).",
  korona: "Okrągła zielona korona drzewa ze złotą gwiazdką-skarbem na pniu.",
  farma: "Błękitna konewka z zielonym kiełkiem.",
});

export const SECTION = {
  id: "farma-przyjazn",
  title: "Sowia Farma — ikonki przyjaźni",
  range: [14500, 14999],
  note: "Małe rysowane ikonki stojące obok tekstu (w rozmowie, księdze Przyjaciele, oknie prezentu i podsumowaniu dnia). Znaczki nad głowami mieszkańców — dział „Sowia Farma — Sowiogród i mieszkańcy”.",
  groups: [
    {
      title: "Kwiatki przyjaźni",
      note: `Przyjaźń to ${MAX_FLOWERS} kwiatków po ${PETALS_PER_FLOWER} płatków. Płatki różowieją po kolei od górnego, zgodnie ze wskazówkami zegara.`,
      items: [
        item(
          "farma:przyjazn:kwiatek",
          "Kwiatek przyjaźni",
          "Pięć różowych płatków wokół żółtego środka, z białym błyskiem.",
          "Pełny kwiatek w rzędzie kwiatków; komunikat „Nowy kwiatek!” po rozmowie albo prezencie.",
          FARMA,
          svg(flowerIcon(PETALS_PER_FLOWER)),
          { size: CARD },
        ),
        item(
          "farma:przyjazn:kwiatek-czesciowy",
          "Kwiatek w trakcie",
          "Kwiatek z częścią różowych płatków (tu: 3), reszta blada z przerywanym konturem.",
          "W rzędzie kwiatków — kwiatek, który właśnie rośnie; jeden płatek — przy „+1 płatek” w rozmowie.",
          FARMA,
          svg(flowerIcon(3)),
          { size: CARD },
        ),
        item(
          "farma:przyjazn:kwiatek-pusty",
          "Pusty kwiatek",
          "Same blade płatki z przerywanym konturem i żółty środek.",
          "W rzędzie kwiatków — kwiatki, których jeszcze nie ma.",
          FARMA,
          svg(flowerIcon(0)),
          { size: CARD },
        ),
        item(
          "farma:przyjazn:rzad-kwiatkow",
          "Rząd kwiatków przyjaźni",
          `${MAX_FLOWERS} kwiatków w rzędzie: pełne, jeden rosnący i puste (tu: 4 pełne kwiatki i 3 płatki piątego).`,
          "W rozmowie z mieszkańcem (pod imieniem) i w księdze Przyjaciele.",
          FARMA,
          svg(rowSvg(ROW_PETALS), 12),
          { size: [420, 70] },
        ),
      ],
    },
    {
      title: "Ikonki przy tekstach",
      items: ICONS.map(([key, name, what, when, text]) =>
        item(`farma:przyjazn:${key}`, name, what, when, FARMA, svg(text), { size: CARD }),
      ),
    },
    {
      title: "Sowie Drzewko — ikonki",
      note: "Ikonki okna Sowiego Drzewka (stuknięcie drzewka w chatce albo przycisk w Przedsionku kopalni), listów i Przedsionka.",
      items: [
        item(
          "farma:drzewko:listek",
          "Listek przyjaźni",
          "Zielony listek z nerwem i ogonkiem.",
          "W liście przyjaciela za próg przyjaźni („Za naszą przyjaźń — listek do Twojego Sowiego Drzewka!”) i przy koszcie pąka w oknie drzewka.",
          FARMA,
          svg(leafIcon()),
          { size: CARD },
        ),
        item(
          "farma:drzewko:drzewko",
          "Sowie Drzewko (ikonka)",
          "Drzewko z koroną z trzech kul, kwiatkami różowym, złotym i błękitnym, w terakotowej doniczce.",
          "Na górze okna Sowiego Drzewka i na przycisku „Sowie Drzewko” w Przedsionku kopalni.",
          FARMA,
          svg(treeIcon()),
          { size: CARD },
        ),
        ...BRANCH_ICON_IDS.map((id) =>
          item(
            `farma:drzewko:galaz-${id}`,
            `Gałąź: ${BRANCH_TAB_NAMES[id]}`,
            BRANCH_ICON_WHAT[id],
            `Na zakładce „${BRANCH_TAB_NAMES[id]}” w oknie Sowiego Drzewka.`,
            FARMA,
            svg(branchIcon(id)),
            { size: CARD },
          ),
        ),
        item(
          "farma:drzewko:pak-gotowy",
          "Pąk do rozwinięcia",
          "Zielony pąk na łodyżce ze złotą iskierką.",
          "Przy pąku, który można teraz rozwinąć (przycisk „Rozwiń”).",
          FARMA,
          svg(budIcon("ready")),
          { size: CARD },
        ),
        item(
          "farma:drzewko:pak-zamkniety",
          "Pąk zamknięty",
          "Blady pąk z przerywanym konturem i małą kłódką.",
          "Przy pąku, którego jeszcze nie da się rozwinąć (najpierw inny pąk, przyjaźń albo za mało listków).",
          FARMA,
          svg(budIcon("locked")),
          { size: CARD },
        ),
        ...BRANCH_IDS.map((id) =>
          item(
            `farma:drzewko:pak-${id}`,
            `Rozwinięty pąk: ${BRANCHES[id].name}`,
            "Kwiatek z pięciu płatków w kolorze gałęzi i żółtym środkiem, na łodyżce.",
            `Przy rozwiniętym pąku gałęzi „${BRANCHES[id].name}” w oknie Sowiego Drzewka.`,
            FARMA,
            svg(budIcon("open", id)),
            { size: CARD },
          ),
        ),
      ],
    },
  ],
};
