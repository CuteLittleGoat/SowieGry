// Atlas grafik — dział 9: Sowie Fiolki (SowieFiolki/). Fiolki rysuje `tubeSvg` z render.js (te same w grze i w finale
// eventu Sowa Alchemik), ikony poziomów, przyciski i drzwi pracowni są w ikony.js, a obrazki instrukcji
// w assets/svg/fiolki/. Karta gry i osiągnięcia są w dziale „Dziupla, menu i Butik”.
import { COLORS, LEVELS, colorName } from "../../SowieFiolki/config.js";
import { BUTTON_ICONS, DOOR, LEVEL_ICONS } from "../../SowieFiolki/ikony.js";
import { FIOLKI_SPRITES } from "../../SowieFiolki/owl-view.js";
import { tubeSvg } from "../../SowieFiolki/render.js";
import { atlasOf, drawSprite, drawSvg, fill, item } from "../kit.js";

const GAME = ["Sowie Fiolki"];
const GAME_AND_EVENT = ["Sowie Fiolki", "Sowia Dziupla (finał eventu Sowa Alchemik)"];
const SCIANA = "#f3e8f7";

const WZOREK = {
  serce: "serduszkiem",
  kropla: "kropelką",
  gwiazdka: "gwiazdką",
  fala: "falką",
  ksiezyc: "księżycem",
  slonce: "słoneczkiem",
  piorko: "piórkiem",
  kwiatek: "kwiatkiem",
  lisc: "listkiem",
  zoladz: "żołędziem",
  chmurka: "chmurką",
  oczko: "oczkiem",
};

const obraz =
  (svg, tlo = SCIANA, options = {}) =>
  async (context, w, h) => {
    fill(context, w, h, tlo);
    await drawSvg(context, svg, w, h, { pad: 12, ...options });
  };
// Fiolka o podanych porcjach (numery kolorów z palety, od dna).
const fiolka = (tube, options = {}) => obraz(tubeSvg(tube, { palette: COLORS, capacity: 4, ...options }));
const plik = (name) => async (context, w, h) =>
  obraz(await (await fetch(new URL(`../../assets/svg/fiolki/${name}.svg`, import.meta.url))).text())(context, w, h);

const FIOLKA = { size: [110, 210] };
// „malinowy” → „Malinowa” (esencja).
const zenska = (nazwa) => `${nazwa[0].toUpperCase()}${nazwa.slice(1).replace(/y$/, "a")}`;

const POZIOM = {
  kropelka: "Niebieska kropelka z oczkami i uśmiechem.",
  syropek: "Butelka czerwonego syropu z serduszkiem na etykiecie.",
  mikstura: "Okrągła kolba z fioletową miksturą i bąbelkami.",
  eliksir: "Stożkowa kolba z żółtym eliksirem i gwiazdką.",
  "wielkie-dzielo": "Kolba nad ogniem, połączona rurką z małą fiolką.",
};

export const SECTION = {
  id: "fiolki",
  title: "Sowie Fiolki",
  range: [9000, 9999],
  note: "Gra jest nagrodą za event Sowa Alchemik. Karta gry i ikonki osiągnięć są w dziale „Dziupla, menu i Butik”, a rysunki eventu w dziale „Sowie Eventy”.",
  groups: [
    {
      title: "Fiolki — stany",
      items: [
        item(
          "fiolki:fiolka:pusta",
          "Pusta fiolka",
          "Szklana fiolka bez esencji.",
          "Na stojaku: wolna fiolka, do której można przelać każdy kolor.",
          GAME_AND_EVENT,
          fiolka([]),
          FIOLKA,
        ),
        item(
          "fiolki:fiolka:mieszana",
          "Fiolka z pomieszanymi kolorami",
          "Cztery porcje w czterech kolorach, każda ze swoim wzorkiem.",
          "Na początku planszy tak wyglądają prawie wszystkie fiolki.",
          GAME_AND_EVENT,
          fiolka([1, 2, 7, 8]),
          FIOLKA,
        ),
        item(
          "fiolki:fiolka:bez-wzorkow",
          "Fiolka bez wzorków",
          "Ta sama fiolka z samymi kolorami.",
          "Gdy w ustawieniach gry wyłączone są „Wzorki na kolorach”.",
          GAME,
          fiolka([1, 2, 7, 8], { patterns: false }),
          FIOLKA,
        ),
        ...[3, 5].map((capacity) =>
          item(
            `fiolki:fiolka:pojemnosc-${capacity}`,
            `Fiolka na ${capacity} ${capacity === 3 ? "porcje" : "porcji"}`,
            capacity === 3 ? "Krótsza fiolka." : "Dłuższa fiolka.",
            capacity === 3
              ? "Na poziomie Kropelka i we „Własnej mieszance” z trzema porcjami."
              : "We „Własnej mieszance” z pięcioma porcjami.",
            GAME,
            fiolka([4, 0, 3, 5, 10].slice(0, capacity), { capacity }),
            FIOLKA,
          ),
        ),
      ],
    },
    {
      title: "Fiolki — ułożone kolory (z korkiem)",
      note: "Kolejność kolorów jest taka jak w grze: poziom z 6 kolorami bierze pierwszych sześć.",
      items: COLORS.map((color, index) =>
        item(
          `fiolki:kolor:${color.id}`,
          `Kolor ${colorName(color)}`,
          `${zenska(colorName(color))} esencja z ${WZOREK[color.wzorek]}, a na fiolce korek.`,
          "Gdy wszystkie porcje tego koloru są w jednej fiolce.",
          GAME_AND_EVENT,
          fiolka([index, index, index, index]),
          FIOLKA,
        ),
      ),
    },
    {
      title: "Pracownia — poziomy",
      items: [
        ...LEVELS.map(({ id, nazwa }) =>
          item(
            `fiolki:poziom:${id}`,
            `Poziom: ${nazwa}`,
            POZIOM[id],
            "Na liście poziomów na ekranie startowym.",
            GAME,
            obraz(LEVEL_ICONS[id], "#fff6e3"),
            { size: [130, 130] },
          ),
        ),
        item(
          "fiolki:poziom:wlasna",
          "Własna mieszanka",
          "Zlewka z kolorowymi warstwami i drewnianą łyżką.",
          "Na ekranie startowym przy „Własnej mieszance”.",
          GAME,
          obraz(LEVEL_ICONS.wlasna, "#fff6e3"),
          { size: [130, 130] },
        ),
        item(
          "fiolki:drzwi",
          "Zamknięte drzwi pracowni",
          "Drewniane drzwi z okrągłym, świecącym oknem i kłódką w kształcie fiolki.",
          "Gdy ktoś wejdzie do gry pod jej adresem, zanim ją zdobędzie.",
          GAME,
          obraz(DOOR, "#dcd0ec"),
        ),
      ],
    },
    {
      title: "Przyciski i Sówka przy planszy",
      items: [
        ...[
          ["cofnij", "Cofnij", "Strzałka zawracająca w lewo.", "Cofa ostatni ruch."],
          ["podpowiedz", "Podpowiedź", "Żarówka.", "Pokazuje następny dobry ruch."],
          ["odPoczatku", "Od początku", "Okrągła strzałka.", "Ustawia planszę od nowa."],
        ].map(([id, name, what, when]) =>
          item(
            `fiolki:przycisk:${id}`,
            `Przycisk: ${name}`,
            what,
            `Pod planszą. ${when}`,
            GAME,
            obraz(BUTTON_ICONS[id], "#fff6e3", { pad: 26, color: "#3b2f4a" }),
            { size: [110, 110] },
          ),
        ),
        ...[
          ["zachwyt", "Sówka zachwycona", "Sówka z gwiazdkami w oczach.", "Po ułożeniu całej planszy."],
          [
            "smutek",
            "Sówka zmartwiona",
            "Sówka ze spuszczoną głową i łezką.",
            "Gdy nie ma już dobrego ruchu i trzeba coś cofnąć.",
          ],
        ].map(([id, name, what, when]) =>
          item(
            `fiolki:sowka:${id}`,
            name,
            what,
            `${when} Sówka ma wtedy na sobie wygląd wybrany w Szafie.`,
            GAME,
            async (context, w, h) => {
              fill(context, w, h, SCIANA);
              drawSprite(context, await atlasOf("fiolki", FIOLKI_SPRITES), `sowa-${id}`, w, h, {
                catalog: FIOLKI_SPRITES,
              });
            },
            { size: [150, 150] },
          ),
        ),
      ],
    },
    {
      title: "Obrazki w instrukcji „Jak grać?”",
      items: [
        ["gotowa", "Gotowa fiolka", "Pełna fiolka w jednym kolorze, z korkiem.", "Karta „Cel gry”."],
        ["przelewanie", "Przelewanie", "Przechylona fiolka, z której esencja leci do drugiej.", "Karta „Przelewanie”."],
        [
          "mieszanka",
          "Trzy fiolki na stojaku",
          "Trzy fiolki z pomieszanymi kolorami na drewnianej desce.",
          "Karty „Pięć poziomów” i „Własna mieszanka”.",
        ],
      ].map(([id, name, what, when]) =>
        item(`fiolki:instrukcja:${id}`, name, what, `W instrukcji gry (przycisk „Jak grać?”). ${when}`, GAME, plik(id)),
      ),
    },
  ],
};
