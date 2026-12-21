// Atlas grafik — dział 8: Sowie Trójki (SowieTrojki/). Kafelki, moce, przeszkody, jajko, gniazdo, taśma i dymek
// (tiles.js — każdy rysowany raz do obrazka pola), nowe miny Sówki (atlas gry) i plansze (prawdziwy renderer).
import { createLevelRun } from "../../SowieTrojki/game.js";
import { KIND_INFO, KINDS, SPECIAL_INFO } from "../../SowieTrojki/config.js";
import { levelById } from "../../SowieTrojki/levels.js";
import { createBoardRenderer } from "../../SowieTrojki/render.js";
import { TROJKI_SPRITES, createTilePainter, drawHeart } from "../../SowieTrojki/tiles.js";
import { atlasOf, copy, drawSprite, fill, item, pageCanvas } from "../kit.js";

const GAME = ["Sowie Trójki"];
const TILE = [130, 130];
const CELL = 110;

// Atlas Sowich Trójek i malarz kafelków gry (tworzony raz).
const trojkiAtlas = () => atlasOf("trojki", TROJKI_SPRITES);
let painter = null;
async function tiles() {
  if (!painter) painter = createTilePainter({ atlas: await trojkiAtlas() });
  return painter;
}

/** Obrazek pola z tiles.js (`paint(painter)` → płótno CELL × CELL w ostrości 2) na środku okienka. */
async function tileCard(context, w, h, paint) {
  fill(context, w, h, "#fdf6ff");
  const image = paint(await tiles());
  context.drawImage(image, (w - CELL) / 2, (h - CELL) / 2, CELL, CELL);
}

const KIND_TEXT = {
  lisc: "Zielony liść Monstery na żółtym kwadracie.",
  zloty: "Złoty liść na niebieskim kole.",
  humbak: "Humbak na różowym sercu.",
  kozka: "Kózka na fioletowej gwieździe.",
  truskawka: "Truskawka na zielonym sześciokącie.",
  storczyk: "Sowi storczyk (kwiat z oczkami) na pomarańczowym rombie.",
};

const SPECIAL_TEXT = {
  pioro: [
    "Pióro w jasnej bańce ze strzałkami kierunku lotu.",
    "Powstaje z 4 kafelków w linii; leci przez cały rząd albo kolumnę.",
  ],
  piskle: ["Małe pisklę-sówka w jasnej bańce.", "Powstaje z kwadratu 2 × 2; leci do celu poziomu."],
  babel: ["Bąbelek w jasnej bańce.", "Powstaje z kształtu L, T albo +; pęka i zbiera kafelki wokół."],
  teczowy: [
    "Tęczowy liść w bańce z tęczową obwódką.",
    "Powstaje z 5 kafelków w linii; zbiera wszystkie kafelki jednego rodzaju.",
  ],
};

const BLOCK_TEXT = {
  note: ["Karteczka Pracu", "Żółta karteczka z zadaniem (im ciemniejsza, tym więcej warstw; cyfra — liczba warstw)."],
  crate: ["Skrzynia Amic", "Drewniana skrzynia Amic (warstwy: cyfra na skrzyni)."],
  canister: ["Kanister Amic", "Czerwony kanister Amic — zniszczą go tylko moce."],
  phone: ["Telefon Pracu", "Telefon Pracu z cyfrą — ile trafień jeszcze potrzeba."],
};
const BLOCK_LAYERS = { note: [1, 2, 3], crate: [1, 2, 3], canister: [1], phone: [2, 1] };

const MOODS = [
  [
    "sowa-zachwyt",
    "Sówka zachwycona",
    "Sówka z gwiazdkami w oczach i uniesionymi skrzydłami.",
    "Po bardzo dobrym ruchu (salto, lot) i po wygranej na trzy gwiazdki.",
  ],
  [
    "sowa-serduszka",
    "Sówka z serduszkami",
    "Sówka z serduszkami w oczach.",
    "Gdy jajko trafi do gniazda („Moje pisklątko!”).",
  ],
  [
    "sowa-smutek",
    "Sówka smutna",
    "Sówka ze spuszczonymi skrzydłami i smutnymi oczkami.",
    "Gdy zostaje mało ruchów i po przegranym poziomie.",
  ],
  [
    "sowa-macha",
    "Sówka macha",
    "Sówka w podskoku, macha skrzydłami, radosne oczka.",
    "Na powitanie i w połowie celu („Jeszcze trochę!”).",
  ],
];

/** Plansza poziomu `id` narysowana rendererem gry (płótno w stronie — renderer mierzy jego pudełko). */
async function levelScene(context, w, h, id) {
  const atlas = await trojkiAtlas();
  const { canvas, remove } = pageCanvas(w, h);
  try {
    const renderer = createBoardRenderer({ canvas, atlas, getDpr: () => 2, reducedMotion: () => true });
    renderer.resize();
    renderer.setBoard(createLevelRun(levelById(id), { seed: "atlas" }).board);
    renderer.skip?.();
    renderer.draw(0);
    copy(context, canvas, w, h);
  } finally {
    remove();
  }
}

// Karta całego poziomu `id` narysowanego rendererem gry.
const scene = (key, name, what, when, id) =>
  item(key, name, what, when, GAME, (context, w, h) => levelScene(context, w, h, id), { size: [260, 290] });

export const SECTION = {
  id: "trojki",
  title: "Sowie Trójki",
  range: [8000, 8999],
  note: "Sówka układa trójki takich samych kafelków. Pozostałe miny Sówki — dział „Sówka i postacie”; mapa poziomów jest rysowana stylami strony (bez grafik).",
  groups: [
    {
      title: "Plansze",
      note: "Podglądy rysuje prawdziwy renderer planszy.",
      items: [
        scene(
          "trojki:plansza",
          "Plansza",
          "Plansza 8 × 8 z kafelkami sześciu rodzajów na jasnym tle.",
          "Na każdym poziomie (tu: poziom 1).",
          1,
        ),
        scene(
          "trojki:plansza-przeszkody",
          "Plansza z przeszkodami i jajkami",
          "Plansza z karteczkami i telefonem Pracu, jajkami i gniazdami u dołu.",
          "Na późniejszych poziomach (tu: poziom 45).",
          45,
        ),
        scene(
          "trojki:plansza-dymki",
          "Plansza z taśmą i dymkami",
          "Kafelki owinięte taśmą Amic i zasłonięte dymkami Pracu.",
          "Od rozdziału Sowi Las (tu: poziom 54).",
          54,
        ),
      ],
    },
    {
      title: "Kafelki",
      items: [
        ...KINDS.map((kind) =>
          item(
            `trojki:kafelek:${kind}`,
            KIND_INFO[kind].name,
            KIND_TEXT[kind],
            "Na planszy przez całą grę — trzy takie same w linii znikają.",
            GAME,
            (context, w, h) => tileCard(context, w, h, (p) => p.tile(kind, CELL, 2)),
            { size: TILE },
          ),
        ),
        item(
          "trojki:kafelek:storczyk-mruga",
          "Storczyk mruga",
          "Sowi storczyk z zamkniętymi oczkami.",
          "Co kilka sekund storczyki na planszy mrugają.",
          GAME,
          (context, w, h) => tileCard(context, w, h, (p) => p.tile("storczyk", CELL, 2, { blink: true })),
          { size: TILE },
        ),
      ],
    },
    {
      title: "Moce",
      items: [
        ...[
          ["pioro", "h", "Pióro (poziome)"],
          ["pioro", "v", "Pióro (pionowe)"],
          ["piskle", null, SPECIAL_INFO.piskle.name],
          ["babel", null, SPECIAL_INFO.babel.name],
          ["teczowy", null, SPECIAL_INFO.teczowy.name],
        ].map(([special, dir, name]) =>
          item(
            `trojki:moc:${special}${dir ? `-${dir}` : ""}`,
            name,
            SPECIAL_TEXT[special][0],
            SPECIAL_TEXT[special][1],
            GAME,
            (context, w, h) => tileCard(context, w, h, (p) => p.special({ special, dir }, CELL, 2)),
            { size: TILE },
          ),
        ),
      ],
    },
    {
      title: "Przeszkody",
      items: Object.entries(BLOCK_LAYERS).flatMap(([type, layers]) =>
        layers.map((count) =>
          item(
            `trojki:przeszkoda:${type}-${count}`,
            `${BLOCK_TEXT[type][0]}${layers.length > 1 ? ` (${count})` : ""}`,
            BLOCK_TEXT[type][1],
            type === "phone"
              ? count === 2
                ? "Na polu planszy — trzeba go trafić dwa razy."
                : "Telefon po pierwszym trafieniu."
              : `Na polu planszy${layers.length > 1 ? ` — ${count} ${count === 1 ? "warstwa" : "warstwy"} (każde trafienie zdejmuje jedną)` : ""}.`,
            GAME,
            (context, w, h) => tileCard(context, w, h, (p) => p.block(type, count, CELL, 2)),
            { size: TILE },
          ),
        ),
      ),
    },
    {
      title: "Jajka, gniazda, taśma i dymki",
      items: [
        item(
          "trojki:jajko",
          "Jajko",
          "Nakrapiane jajko na polu planszy.",
          "Cel „Sprowadź jajka do gniazd” — jajko spada razem z kafelkami.",
          GAME,
          (context, w, h) => tileCard(context, w, h, (p) => p.egg(CELL, 2)),
          { size: TILE },
        ),
        item(
          "trojki:gniazdo",
          "Gniazdo",
          "Gniazdo z gałązek w dolnym rzędzie planszy.",
          "Na poziomach z jajkami — jajko w gnieździe się liczy.",
          GAME,
          (context, w, h) => tileCard(context, w, h, (p) => p.nest(CELL, 2)),
          { size: TILE },
        ),
        item(
          "trojki:tasma",
          "Taśma Amic",
          "Biało-czerwona taśma owinięta wokół kafelka (kafelek się nie rusza).",
          "Na niektórych poziomach (od 13.) — kafelka w taśmie nie da się przesunąć i nie spada; trójka z nim albo moc zrywa tylko taśmę.",
          GAME,
          (context, w, h) => tileCard(context, w, h, (p) => p.tape(CELL, 2)),
          { size: TILE },
        ),
        item(
          "trojki:dymek",
          "Dymek Pracu",
          "Szary dymek Pracu zasłaniający kafelek.",
          "Od rozdziału Sowi Las — cel „Rozwiej dymki Pracu”.",
          GAME,
          (context, w, h) => tileCard(context, w, h, (p) => p.fog(CELL, 2)),
          { size: TILE },
        ),
      ],
    },
    {
      title: "Serduszko",
      note: "Rysowane na płótnie gry (od zadania 6.12, część I4 — zamiast znaku serca pisanego czcionką).",
      items: [
        item(
          "trojki:serduszko",
          "Serduszko",
          "Różowe serduszko z ciemnym konturem i białym błyskiem.",
          "Unosi się wokół Sówki, gdy bardzo się cieszy (dymek „Super!” albo „Ale combo!”) i gdy jajko trafi do gniazda („Moje pisklątko!”), a także nad pisklęciem, które odlatuje z planszy.",
          GAME,
          (context, w, h) => {
            fill(context, w, h, "#fdf6ff");
            drawHeart(context, w / 2, h / 2 + h * 0.04, Math.min(w, h) * 0.3);
          },
          { size: TILE },
        ),
      ],
    },
    {
      title: "Miny Sówki",
      note: "Sówka obok planszy reaguje na ruchy. Te cztery miny są tylko w Sowich Trójkach.",
      items: MOODS.map(([name, label, what, when]) =>
        item(`trojki:${name}`, label, what, when, GAME, async (context, w, h) =>
          drawSprite(context, await trojkiAtlas(), name, w, h, { catalog: TROJKI_SPRITES }),
        ),
      ),
    },
  ],
};
