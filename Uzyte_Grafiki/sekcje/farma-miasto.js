// Atlas grafik — dział 13: Sowia Farma — Sowiogród i mieszkańcy. Portrety przyjaciół (render/portraits.js — te same
// rysunki co na ulicy), znaczki prezentu i urodzin (render/town.js) oraz sklepy, tablica, targ i festyny — wycinki
// prawdziwej sceny miasteczka (render/world.js → drawTown). Od P5a — wędrowni goście (portrety, ich wozy na Placu
// wędrowców i pusty plac).
import { FESTIVALS } from "../../SowiaFarma/config.js";
import { FRIENDS } from "../../SowiaFarma/data/friends.js";
import { SHOPS } from "../../SowiaFarma/data/npcs.js";
import { PLAZA, PORT_X, TOWN } from "../../SowiaFarma/data/town.js";
import { VISITORS, VISITOR_IDS } from "../../SowiaFarma/data/visitors.js";
import { nextVisitOf, visitOn } from "../../SowiaFarma/sim/visitors.js";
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
  kuznia: "Kamienna kuźnia z kominem na dachu i kowadłem, szyld „Kuźnia”; z komina leci dymek.",
};

// Wędrowni goście (P5a): wygląd i wozy.
const GUEST_LOOKS = {
  wieslaw: "Szary aksamitny kret w okularkach, z różowym noskiem i różowymi łapkami.",
  bazyli:
    "Szary borsuk z biało-czarną buzią, w słomkowym kapeluszu pszczelarza z białą siatką; trzyma słoik miodu, obok latają dwie pszczółki.",
  aurora:
    "Biała śnieżna sowa w ciemne kropki, z żółtymi oczami, niebieską chustą i pomarańczową torbą podróżną z naklejkami na pasku przez ramię.",
  fryderyk: "Zielony świerszcz z długimi czułkami, dużymi oczami i czerwoną muszką; trzyma skrzypki i smyczek.",
  gabrysia:
    "Czarno-biała sroka z niebieskimi skrzydłami, długim niebieskozielonym ogonem i naszyjnikiem z kolorowych koralików z różowym kryształkiem.",
};
const KRAM_TEXT = {
  wieslaw:
    "Wóz z szaro-fioletowym daszkiem w paski i szyldem „Wiesław”; na skrzyni bryłki rudy (miedź, srebro, złoto) i trzy kryształy.",
  bazyli: "Wóz z żółtym daszkiem w paski i szyldem „Bazyli”; na skrzyni trzy słoiki miodu i ul-kopułka z pszczółką.",
  aurora: "Wóz z niebieskim daszkiem w paski i szyldem „Aurora”; na skrzyni globus i kolorowe torebki z nasionami.",
  fryderyk:
    "Wóz z zielonym daszkiem w paski i szyldem „Fryderyk”; na skrzyni futerał na skrzypki, czerwony bębenek i nutka.",
  gabrysia:
    "Wóz z fioletowym daszkiem w paski i szyldem „Gabrysia”; na skrzyni złote lusterko, sznur kolorowych korali i fioletowy wazonik.",
};
// Ziarno stanu atlasu — dni z gościem na placu (pierwsza wizyta od lata) i dzień bez gościa.
const SEED = farmState().seed;
// Dzień pierwszej wizyty wędrowca `id` od lata; `emptyDay` — pierwszy dzień bez gościa na placu.
const guestDay = (id) => nextVisitOf(SEED, id, DAY.lato).from;
const emptyDay = () => {
  let day = DAY.lato;
  while (visitOn(SEED, day)) day += 1;
  return day;
};
const PLAZA_SIZE = [5.8, 5.4];
const PLAZA_LOOK = { x: PLAZA.x + 2.6, y: 3.3 };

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
// Rozmiar karty w pikselach z rozmiaru w kafelkach.
const cardOf = (size, scale = 50) => [Math.round(size[0] * scale), Math.round(size[1] * scale)];

const SHOP_SIZE = [5.2, 5.4];
// Środek kadru na sklep przy ulicy.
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
        .filter(([, friend]) => friend.species !== "kozka" && !friend.visitor)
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
      title: "Wędrowni goście",
      note: "Co kilka dni jeden gość przyjeżdża na Plac wędrowców (między przychodnią „Anty-Bul” a portem) i zostaje 2 dni. Ten sam rysunek stoi przy wozie, w rozmowie i w księdze Przyjaciele.",
      items: [
        ...VISITOR_IDS.map((id) =>
          item(
            `farma:gosc:${id}`,
            VISITORS[id].name,
            GUEST_LOOKS[id],
            "Na Placu wędrowców w Sowiogrodzie (co kilka dni, na 2 dni), w rozmowie i w księdze Przyjaciele (część „Wędrowni goście”).",
            FARMA,
            (context, w, h) => {
              fill(context, w, h, "#f4efe6");
              context.drawImage(portraitCanvas(id, 300), 0, 0, w, h);
            },
            { size: PORTRAIT },
          ),
        ),
        ...VISITOR_IDS.map((id) =>
          item(
            `farma:kram:${id}`,
            VISITORS[id].kram.name,
            `${KRAM_TEXT[id]} Obok wozu stoi ${VISITORS[id].short}.`,
            `Na Placu wędrowców, gdy w Sowiogrodzie jest ${VISITORS[id].name} — stuknij wóz, żeby zajrzeć na kram.`,
            FARMA,
            street(PLAZA_LOOK, PLAZA_SIZE, (state) => (state.day = guestDay(id))),
            { size: cardOf(PLAZA_SIZE) },
          ),
        ),
        item(
          "farma:ulica:plac-wedrowcow",
          "Plac wędrowców",
          "Tabliczka „Plac wędrowców” na latarni, kolorowe latarenki na sznurku, parasol w pomarańczowo-białe paski i okrągły stolik.",
          "W Sowiogrodzie między przychodnią „Anty-Bul” a portem, gdy nie ma żadnego wędrownego gościa.",
          FARMA,
          street(PLAZA_LOOK, PLAZA_SIZE, (state) => (state.day = emptyDay())),
          { size: cardOf(PLAZA_SIZE) },
        ),
      ],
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
        // Tylko sklepy (na ulicy stoją też Pralnia pod Bąbelkiem i Przychodnia „Anty-Bul” — bez `shop`, mają swoje działy).
        ...TOWN.buildings
          .filter((building) => building.shop)
          .map((building) =>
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
          [
            "kuznia",
            "Kuźnia zamknięta",
            "Kuźnia z zabitymi drzwiami i wygaszonym paleniskiem; z komina nie leci dym.",
            "Zanim otworzy się kopalnia.",
          ],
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
          { x: PORT_X + 1, y: 3.8 },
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
          street({ x: PORT_X - 1, y: 3.3 }, FESTIVAL_SIZE, (state) => (state.day = DAY.lato - 4)),
          { size: cardOf(FESTIVAL_SIZE, 36) },
        ),
      ],
    },
  ],
};
