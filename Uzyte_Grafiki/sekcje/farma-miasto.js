// Atlas grafik — dział 13: Sowia Farma — Sowiogród i mieszkańcy. Portrety przyjaciół (render/portraits.js — te same
// rysunki co na ulicy), znaczki prezentu i urodzin (render/town.js) oraz sklepy, tablica, targ i festyny — wycinki
// prawdziwej sceny miasteczka (render/world.js → drawTown).
import { FESTIVALS } from "../../SowiaFarma/config.js";
import { FRIENDS } from "../../SowiaFarma/data/friends.js";
import { SHOPS } from "../../SowiaFarma/data/npcs.js";
import { TOWN } from "../../SowiaFarma/data/town.js";
import { portraitCanvas } from "../../SowiaFarma/render/portraits.js";
import { balloonMark, giftMark } from "../../SowiaFarma/render/town.js";
import { fill, item } from "../kit.js";
import { DAY, FARMA, farmState, farmaScene, inTiles } from "./farma-kit.js";

const PORTRAIT = [150, 150];

const LOOKS = {
  klementyna: "Biała koza w zielonym fartuszku i zielonej chustce.",
  henio: "Niebieski humbak wynurzony z wody.",
  pola: "Mała brązowa sówka pójdźka w jasne kropki, z żółtymi oczami.",
  bartek: "Duży puchacz z uszkami, pomarańczowymi oczami i zielonym fartuchem.",
  flora: "Jasna płomykówka z białą twarzą w kształcie serca i trzema kwiatkami na głowie.",
  ola: "Uszatka z długimi uszkami, pomarańczowymi oczami i czerwonym szalikiem.",
  bogna: "Biała koza w czerwonej chustce i skórzanym fartuchu kowala.",
};

const SHOP_TEXT = {
  kozy: "Biały sklepik z zielonym dachem i markizą w zielono-białe paski, szyld „Kozi Sklepik”.",
  warsztat: "Ceglasty budynek z szarym dachem, szyld „Warsztat”.",
  stolarnia: "Drewniany budynek z brązowym dachem, szyld „Stolarnia”.",
  kwiaciarnia: "Różowy sklep z markizą w różowo-białe paski, szyld „Kwiaciarnia”.",
  gniazdko: "Fioletowy domek, szyld „Gniazdko”.",
  kuznia: "Kamienna kuźnia z kominem i kowadłem, szyld „Kuźnia”.",
};

// Festyn jest 10. dnia pory roku (DAY — 14. dzień, więc 4 dni wcześniej).
const FESTIVAL_SIZE = [11, 6.6];
const SEASON_NAMES = { wiosna: "wiosna", lato: "lato", jesien: "jesień", zima: "zima" };

/** Wycinek ulicy: środek kadru `look`, `size` — ile kafelków widać, `change(state)` — zmiany stanu. */
const street =
  (look, size, change = null) =>
  (context, w, h) =>
    farmaScene(context, w, h, {
      scene: TOWN,
      look,
      minWorld: { width: size[0], height: size[1] },
      state: farmState({}, change),
    });
const cardOf = (size, scale = 50) => [Math.round(size[0] * scale), Math.round(size[1] * scale)];

const SHOP_SIZE = [5.2, 5.4];
const shopLook = (building) => ({ x: building.x + building.w / 2, y: 2.7 });

/** Znaczek (prezent albo balonik) w jednostkach świata — kafelek 110 px na środku okienka. */
function mark(context, w, h, draw) {
  fill(context, w, h, "#e6f4fb");
  inTiles(context, w / 2 - 55, h / 2 - 55, 110, () => draw(context, 0.5, 0.45));
}

export const SECTION = {
  id: "farma-miasto",
  title: "Sowia Farma — Sowiogród i mieszkańcy",
  range: [12000, 12499],
  note: "Kózki-przyjaciółki (Sprężynka, Tarcza, Magnes, Turbo, Podwajaczka) mają rysunki z działu „Sówka i postacie”. Cała ulica — dział „Sowia Farma — miejsca”.",
  groups: [
    {
      title: "Mieszkańcy",
      note: "Ten sam rysunek stoi na ulicy przed sklepem, w rozmowie i w księdze Przyjaciele.",
      items: Object.entries(FRIENDS)
        .filter(([, friend]) => friend.species !== "kozka")
        .map(([id, friend]) =>
          item(
            `farma:mieszkaniec:${id}`,
            friend.name,
            LOOKS[id],
            `Na ulicy Sowiogrodu${friend.shop === "targ" ? " (w porcie przy targu)" : ` przed sklepem: ${SHOPS[friend.shop]?.name}`}, w rozmowie i w księdze Przyjaciele.`,
            FARMA,
            (context, w, h) => {
              fill(context, w, h, id === "henio" ? "#bfe6f2" : "#f4efe6");
              context.drawImage(portraitCanvas(id, 300), 0, 0, w, h);
            },
            { size: PORTRAIT },
          ),
        ),
    },
    {
      title: "Znaczki nad mieszkańcami",
      note: "Delikatnie podskakują nad głową (to samo w ikonkach SVG księgi Przyjaciele — dział „Sowia Farma — ikonki przyjaźni”).",
      items: [
        item(
          "farma:znaczek:prezent",
          "Znaczek prezentu",
          "Fioletowe pudełko z różową kokardą na białej plakietce.",
          "Nad mieszkańcem, który jeszcze nie dostał dziś prezentu.",
          FARMA,
          (context, w, h) => mark(context, w, h, giftMark),
          { size: [130, 130] },
        ),
        item(
          "farma:znaczek:urodziny",
          "Balonik urodzinowy",
          "Czerwony balonik na falistym sznurku.",
          "Nad mieszkańcem w dniu jego urodzin.",
          FARMA,
          (context, w, h) => mark(context, w, h, balloonMark),
          { size: [130, 130] },
        ),
      ],
    },
    {
      title: "Sklepy",
      items: [
        ...TOWN.buildings.map((building) =>
          item(
            `farma:sklep:${building.shop}`,
            building.name,
            `${SHOP_TEXT[building.shop]} Otwarte — tabliczka „Otwarte” na drzwiach, przed sklepem stoi właściciel.`,
            "W Sowiogrodzie, gdy sklep jest otwarty.",
            FARMA,
            street(shopLook(building), SHOP_SIZE),
            { size: cardOf(SHOP_SIZE) },
          ),
        ),
        ...[
          [
            "kwiaciarnia",
            "Sklep zamknięty",
            "Drzwi zabite deskami na krzyż i kłódka z numerem Rangi Miasteczka.",
            "Gdy Ranga Miasteczka jest za niska (tu: Kwiaciarnia przed 2. rangą).",
          ],
          ["kuznia", "Kuźnia zamknięta", "Kuźnia z zabitymi drzwiami.", "Zanim otworzy się kopalnia."],
        ].map(([shop, name, what, when]) => {
          const building = TOWN.buildings.find((entry) => entry.shop === shop);
          return item(
            `farma:sklep:${shop}-zamkniety`,
            name,
            what,
            when,
            FARMA,
            street(shopLook(building), SHOP_SIZE, (state) => {
              state.town.hearts = 0;
              state.day = DAY.wiosna;
            }),
            { size: cardOf(SHOP_SIZE) },
          );
        }),
      ],
    },
    {
      title: "Ulica i port",
      items: [
        [
          "tablica",
          "Tablica ogłoszeń",
          "Drewniana tablica z karteczkami zamówień (jedna karteczka na zamówienie).",
          "W Sowiogrodzie przez cały czas — stuknij, żeby zobaczyć zamówienia.",
          { x: 7, y: 3.6 },
          [4, 3.4],
        ],
        [
          "drogowskaz",
          "Drogowskaz „Na farmę”",
          "Drewniany drogowskaz ze strzałką na farmę.",
          "Na początku ulicy — tędy wraca się na farmę.",
          { x: 1.3, y: 5.4 },
          [3.4, 3],
        ],
        [
          "targ",
          "Targ w porcie",
          "Stragan ze skrzynkami plonów i tabliczką „Targ” (albo „Hit dnia!”).",
          "W porcie — tu sprzedaje się plony.",
          { x: 35, y: 3.8 },
          [4.4, 3.8],
        ],
        [
          "latarnia",
          "Latarnia",
          "Latarnia uliczna na słupie.",
          "Wzdłuż ulicy Sowiogrodu.",
          { x: 5.5, y: 3.2 },
          [3, 3.4],
        ],
      ].map(([key, name, what, when, look, size]) =>
        item(`farma:ulica:${key}`, name, what, when, FARMA, street(look, size), { size: cardOf(size, 60) }),
      ),
    },
    {
      title: "Festyny",
      items: [
        item(
          "farma:festyn",
          "Festyn w Sowiogrodzie",
          `Chorągiewki i kolorowe lampiony nad ulicą, baner z nazwą festynu nad portem, na targu tabliczka „Festyn!”. Nazwy na banerze: ${Object.entries(
            FESTIVALS,
          )
            .map(([season, name]) => `${name} (${SEASON_NAMES[season]})`)
            .join(", ")}.`,
          "10. dnia każdej pory roku (tu: Festyn Humbaka latem).",
          FARMA,
          street({ x: 33, y: 3.3 }, FESTIVAL_SIZE, (state) => (state.day = DAY.lato - 4)),
          { size: cardOf(FESTIVAL_SIZE, 36) },
        ),
      ],
    },
  ],
};
