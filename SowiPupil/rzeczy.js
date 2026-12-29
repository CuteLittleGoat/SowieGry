// Sowi Pupil — rzeczy z Kramiku (Analiza 17, rozdz. 7): 20 ubranek, 12 zabawek i 24 rzeczy do pokoiku — nazwy, ceny
// w Guzikach i rysunki. Ubranka pasują do każdego gatunku i etapu: rysunek ma własny punkt zaczepienia, a `outfitFor`
// przykłada go do `kotwice` zwierzątka. Identyfikatory trafiają do zapisu gracza — nie zmieniać, tylko dopisywać.
import { INK, blob, inkOval, line, oval, shape } from "./zwierzak/rysunek.js";

const WARDROBE = new URL("../assets/svg/garderoba/", import.meta.url).href;
const W = 3.4;
const s = (d, fill, width = W) => shape(d, fill, width);
const e = (x, y, rx, ry, fill, width = W) => inkOval(x, y, rx, ry, fill, width);
const l = (d, color = INK, width = 3) => line(d, width, color);
const thing = (value) => Object.freeze(value);

// ---------- Ubranka ----------

// Warstwy: "glowa" i "oczy" (w grupie głowy), "szyja" (przed tułowiem), "plecy" (za zwierzątkiem).
// `skad` — punkt i szerokość na rysunku, które trafiają w kotwicę zwierzątka: [x, y, szerokość].
// Jedenaście ubranek to dodatki z Garderoby Sówki (assets/svg/garderoba, układ 128 × 128) — osobne rzeczy, Sówce niczego
// nie ubywa.
const OWL_FIT = { glowa: [64, 24, 82], oczy: [64, 57, 36], szyja: [64, 82, 78], plecy: [64, 66, 82] };
const fromWardrobe = (id, nazwa, cena, warstwa, file = id, front = "") =>
  thing({ id, nazwa, cena, warstwa, skad: OWL_FIT[warstwa], plik: file, przod: front });
const drawn = (id, nazwa, cena, warstwa, svg, front = "") =>
  thing({ id, nazwa, cena, warstwa, skad: warstwa === "oczy" ? [0, 0, 50] : [0, 0, 100], svg, przodSvg: front });

const HEART = "M0 7 C-14 -2 -16 -10 -12 -15 C-8 -20 -2 -18 0 -12 C2 -18 8 -20 12 -15 C16 -10 14 -2 0 7 Z";
const STAR = "M0 -20 L6 -6 L21 -5 L10 5 L13 19 L0 11 L-13 19 L-10 5 L-21 -5 L-6 -6 Z";

export const OUTFITS = Object.freeze([
  fromWardrobe("kokardka", "Kokardka", 20, "glowa"),
  fromWardrobe("muszka", "Muszka", 20, "szyja"),
  fromWardrobe("szalik", "Szalik w paski", 25, "szyja"),
  fromWardrobe("okulary", "Okulary", 25, "oczy"),
  fromWardrobe("czapka", "Czapka z daszkiem", 30, "glowa"),
  fromWardrobe("wianek", "Wianek", 35, "glowa"),
  fromWardrobe("czapka-zimowa", "Czapka z pomponem", 35, "glowa"),
  fromWardrobe("kapelusz-ogrodnika", "Kapelusz ogrodnika", 40, "glowa"),
  fromWardrobe("sluchawki", "Słuchawki", 45, "glowa"),
  fromWardrobe("plecak", "Plecak", 45, "plecy", "plecak", "plecak-szelki"),
  drawn(
    "babelki",
    "Tańczące bąbelki",
    50,
    "plecy",
    [
      [-66, 8, 13],
      [-84, -22, 8],
      [-58, -44, 10],
      [66, -14, 14],
      [86, 20, 8],
      [62, -52, 9],
      [-90, 34, 6],
      [88, -44, 6],
    ]
      .map(
        ([x, y, r]) =>
          `${e(x, y, r, r, "#dff5fb", 3)}${l(`M${x - r * 0.5} ${y - r * 0.2} Q${x - r * 0.3} ${y - r * 0.6} ${x + r * 0.1} ${y - r * 0.6}`, "#ffffff", 3)}`,
      )
      .join(""),
  ),
  fromWardrobe("korona", "Korona", 80, "glowa"),
  drawn(
    "kwiatek",
    "Kwiatek za uchem",
    20,
    "glowa",
    `<g transform="translate(-34 8)">${[0, 72, 144, 216, 288].map((turn) => `<g transform="rotate(${turn})">${e(0, -10, 7.5, 8.5, "#ff9fb2", 3)}</g>`).join("")}${e(0, 0, 6.5, 6.5, "#f4c542", 3)}</g>`,
  ),
  drawn(
    "chustka",
    "Chustka w kropki",
    25,
    "szyja",
    `${s("M-46 -12 Q0 8 46 -12 L44 1 L6 37 Q0 41 -6 37 L-44 1 Z", "#5cc8e8")}${l("M-42 -3 Q0 16 42 -3", "#ffffff", 3)}${[
      [-20, 13],
      [0, 17],
      [20, 13],
      [-9, 26],
      [9, 26],
    ]
      .map(([x, y]) => oval(x, y, 2.8, 2.8, "#ffffff"))
      .join("")}`,
  ),
  drawn(
    "dzwoneczek",
    "Dzwoneczek na wstążce",
    30,
    "szyja",
    `${l("M-40 -5 Q0 14 40 -5", INK, 11)}${l("M-40 -5 Q0 14 40 -5", "#9b6ddb", 5.4)}${s("M-11 22 C-11 4 11 4 11 22 L15 28 H-15 Z", "#f4c542")}${oval(0, 31.5, 4, 3.6, INK)}`,
  ),
  drawn(
    "berecik",
    "Berecik",
    35,
    "glowa",
    `<g transform="rotate(-10)">${s("M-44 6 C-54 -16 -20 -32 8 -28 C38 -26 50 -8 40 4 C20 14 -24 14 -44 6 Z", "#e8465a")}${l("M-34 5 C-14 11 14 11 34 4", "#a92f45", 5)}${l("M6 -28 Q8 -36 14 -37", INK, 4.4)}${l("M-34 -6 Q-28 -18 -14 -21", "#ffffff", 3)}</g>`,
  ),
  drawn(
    "uszka",
    "Uszka króliczka",
    40,
    "glowa",
    `${l("M-38 12 C-30 -4 30 -4 38 12", INK, 8)}${l("M-38 12 C-30 -4 30 -4 38 12", "#ffffff", 3)}<g transform="translate(-16 0) rotate(-12)">${s("M-9 0 C-15 -30 -9 -52 0 -54 C9 -52 15 -30 9 0 Z", "#ffffff")}${blob("M-4 -6 C-7 -28 -4 -42 0 -44 C4 -42 7 -28 4 -6 Z", "#ffb3c4")}</g><g transform="translate(16 0) rotate(14)">${s("M-9 0 C-15 -30 -9 -52 0 -54 C9 -52 15 -30 9 0 Z", "#ffffff")}${blob("M-4 -6 C-7 -28 -4 -42 0 -44 C4 -42 7 -28 4 -6 Z", "#ffb3c4")}</g>`,
  ),
  drawn(
    "okulary-gwiazdki",
    "Okulary-gwiazdki",
    45,
    "oczy",
    `${l("M-9 -2 Q0 -8 9 -2", INK, 4)}<g transform="translate(-25 0)">${s(STAR, "#ff6f91")}${blob("M0 -11 L4 -3 L12 -2 L6 3 L8 11 L0 7 L-8 11 L-6 3 L-12 -2 L-4 -3 Z", "#ffe9f0", 'opacity=".5"')}</g><g transform="translate(25 0)">${s(STAR, "#ff6f91")}${blob("M0 -11 L4 -3 L12 -2 L6 3 L8 11 L0 7 L-8 11 L-6 3 L-12 -2 L-4 -3 Z", "#ffe9f0", 'opacity=".5"')}</g>`,
  ),
  drawn(
    "czapeczka",
    "Czapeczka urodzinowa",
    50,
    "glowa",
    `${s("M-24 8 L2 -48 L26 8 C12 14 -12 14 -24 8 Z", "#8fdcaa")}${blob("M-15 -8 L-9 -22 L16 -16 L21 -2 Z", "#f4c542")}${blob("M-22 5 L-19 -2 L23 4 L25 8 C14 12 -10 13 -22 5 Z", "#ff9fb2")}${s("M-24 8 L2 -48 L26 8 C12 14 -12 14 -24 8 Z", "none")}${e(2, -50, 8, 8, "#ffffff")}`,
  ),
  drawn(
    "peleryna",
    "Peleryna bohatera",
    60,
    "plecy",
    `${s("M-34 -18 C-56 0 -74 26 -88 52 C-72 48 -62 58 -46 54 C-20 62 20 62 46 54 C62 58 72 48 88 52 C74 26 56 0 34 -18 Z", "#e8465a")}${l("M-52 12 C-62 24 -68 34 -72 44 M52 12 C62 24 68 34 72 44", "#a92f45", 4)}`,
    `${l("M-34 -15 Q0 6 34 -15", INK, 10)}${l("M-34 -15 Q0 6 34 -15", "#e8465a", 4.6)}<g transform="translate(0 -4) scale(.5)">${s(STAR, "#f4c542", 5)}</g>`,
  ),
]);

// ---------- Zabawki (rysunek w pudełku 100 × 100, podstawa na dole) ----------

const toy = (id, nazwa, cena, gatunek, napis, svg) => thing({ id, nazwa, cena, gatunek, napis, svg });
export const TOYS = Object.freeze([
  toy(
    "pilka",
    "Piłka w paski",
    25,
    "",
    "Piłka potoczyła się pod szafę. I wróciła. Sama!",
    `${e(50, 62, 34, 34, "#ffffff")}${blob("M50 28 C36 40 36 84 50 96 C64 84 64 40 50 28 Z", "#ff6f91")}${blob("M18 52 C30 44 30 80 22 82 C14 72 14 60 18 52 Z M82 52 C70 44 70 80 78 82 C86 72 86 60 82 52 Z", "#4d9de0")}${e(50, 62, 34, 34, "none")}`,
  ),
  toy(
    "klocki",
    "Klocki",
    35,
    "",
    "Wieża stała całe trzy sekundy. Nowy rekord!",
    `${s("M12 68 H44 V96 H12 Z", "#5cc8e8")}${s("M52 68 H84 V96 H52 Z", "#8fdcaa")}${s("M32 38 H64 V68 H32 Z", "#f4c542")}${s("M48 10 L66 38 H30 Z", "#ff6f91")}${l("M22 88 V76 L34 88 V76 M60 76 H74 M60 88 H74 M60 76 V88", "#ffffff", 3.4)}${oval(48, 53, 6, 6, "#ffffff")}`,
  ),
  toy(
    "balonik",
    "Balonik",
    40,
    "",
    "Balonik dostał buziaka. Zapiszczał ze wzruszenia.",
    `${l("M50 60 C42 74 58 84 48 96", "#7d7590", 3)}${s("M50 60 C28 54 20 36 26 22 C32 8 68 8 74 22 C80 36 72 54 50 60 Z", "#ff9fb2")}${s("M45 60 L55 60 L52 66 H48 Z", "#ff9fb2")}${l("M34 28 Q36 18 46 16", "#ffffff", 4)}${e(48, 95, 8, 3.4, "#f4c542")}`,
  ),
  toy(
    "poduszka",
    "Poduszka do bodzenia",
    40,
    "koza",
    "Bęc! Poduszka przegrała. Znowu.",
    `${s("M12 46 C10 36 20 36 30 40 C44 34 58 34 70 40 C80 36 90 36 88 46 C84 60 84 74 88 88 C90 98 78 96 70 93 C58 97 44 97 30 93 C20 96 10 98 12 88 C16 74 16 60 12 46 Z", "#8fdcaa")}${l("M34 42 V92 M66 42 V92 M16 58 H84 M16 76 H84", "#3fae6a", 3)}${l("M88 46 L96 40 M12 88 L4 94", INK, 3)}`,
  ),
  toy(
    "dzwonek",
    "Dzwonek na sznurku",
    45,
    "koza",
    "Dzyń! Dzyń! Kózka uważa, że to dzwoni ogonek.",
    `${s("M20 96 V22 C20 8 80 8 80 22 V96", "none", 6)}${l("M50 14 V40", "#7d7590", 3.4)}${s("M34 66 C34 36 66 36 66 66 L72 74 H28 Z", "#f4c542")}${oval(50, 79, 6, 5.4, INK)}${l("M42 60 Q42 48 50 46", "#ffffff", 3.4)}${s("M10 90 H30 V98 H10 Z M70 90 H90 V98 H70 Z", "#c98a4b")}`,
  ),
  toy(
    "konik",
    "Owca na biegunach",
    60,
    "koza",
    "Bujanie w przód. Bujanie w tył. Owca nie zgłasza sprzeciwu.",
    `${s("M8 82 C24 100 76 100 92 82 L86 78 C70 90 30 90 14 78 Z", "#c98a4b")}${l("M32 70 V86 M66 70 V86", INK, 6)}${s("M20 58 C14 46 26 36 36 40 C42 30 60 30 64 40 C76 38 82 52 74 62 C70 74 28 76 20 58 Z", "#ffffff")}${s("M66 34 C68 22 88 20 90 34 C92 48 82 54 74 50 C68 48 66 42 66 34 Z", "#3b2f4a")}${oval(80, 34, 3, 3.6, "#ffffff")}${l("M70 26 L62 20", INK, 5)}`,
  ),
  toy(
    "myszka",
    "Włóczkowa myszka",
    40,
    "sowa",
    "Skok! Myszka złapana. Myszka wypuszczona. Jeszcze raz!",
    `${l("M82 84 C98 78 96 58 84 60", "#e8465a", 4)}${s("M12 84 C12 56 36 46 58 50 C80 54 88 74 82 88 C76 96 18 98 12 84 Z", "#c9c3d3")}${l("M30 60 Q38 74 32 90 M46 54 Q56 72 48 92 M62 56 Q72 74 64 92", "#7d7590", 3)}${e(38, 54, 11, 11, "#ff9fb2")}${oval(24, 74, 3.4, 4, INK)}${oval(11, 82, 4, 3.4, "#e8465a")}`,
  ),
  toy(
    "klebek",
    "Kłębek włóczki",
    30,
    "sowa",
    "Kłębek rozwinięty. Sówka zawinięta. Wszystko pod kontrolą.",
    `${l("M74 82 C88 96 96 84 92 74", "#9b6ddb", 4.4)}${e(46, 62, 33, 33, "#9b6ddb")}${l("M18 50 C34 40 58 40 76 54 M14 64 C34 54 60 56 78 68 M22 82 C36 72 58 74 70 84 M30 34 C22 54 26 78 40 94 M52 30 C42 50 46 78 60 92", "#d9c6f5", 3.4)}`,
  ),
  toy(
    "grzechotka",
    "Grzechotka z żołędzi",
    45,
    "sowa",
    "Grzech-grzech! Sąsiad z dołu prosi o bis.",
    `${l("M50 96 V58", INK, 9)}${l("M50 94 V60", "#c98a4b", 4)}${[
      [-1, 26, 40],
      [1, 74, 40],
      [0, 50, 26],
    ]
      .map(
        ([, x, y]) =>
          `${s(`M${x - 13} ${y} C${x - 13} ${y + 18} ${x - 4} ${y + 24} ${x} ${y + 28} C${x + 4} ${y + 24} ${x + 13} ${y + 18} ${x + 13} ${y} Z`, "#e0a866")}${s(`M${x - 16} ${y + 2} C${x - 16} ${y - 14} ${x + 16} ${y - 14} ${x + 16} ${y + 2} Z`, "#8a5a3b")}${l(`M${x} ${y - 11} V${y - 17}`, INK, 4)}`,
      )
      .join("")}`,
  ),
  toy(
    "kaczka",
    "Gumowa kaczka",
    40,
    "humbak",
    "Kaczka w górze! Kaczka w wodzie! Kaczka się nie skarży.",
    `${s("M12 66 C22 72 32 68 36 60 C28 50 30 26 50 26 C70 26 74 48 66 58 C84 58 92 74 84 86 C74 98 26 98 16 86 C12 80 10 74 12 66 Z", "#f4c542")}${s("M70 40 C80 36 90 40 90 46 C86 52 76 52 70 50 Z", "#ff9d4d")}${oval(58, 40, 4, 4.8, INK)}${oval(59.4, 38, 1.4, 1.6, "#ffffff")}${l("M40 74 C46 84 60 84 66 74", "#d99a1e", 4)}`,
  ),
  toy(
    "stateczek",
    "Stateczek",
    50,
    "humbak",
    "Kapitan Humbaczek melduje: płyniemy w kółko.",
    `${l("M50 70 V12", INK, 5)}${s("M54 16 L84 58 H54 Z", "#ffffff")}${s("M46 26 L22 58 H46 Z", "#ff9fb2")}${s("M8 68 H92 C88 86 78 96 64 96 H36 C22 96 12 86 8 68 Z", "#4d9de0")}${l("M16 78 H84", "#ffffff", 4)}`,
  ),
  toy(
    "rybka-nakrecana",
    "Nakręcana rybka",
    55,
    "humbak",
    "Rybka zrobiła trzy kółka i zgubiła kluczyk. Kluczyk się znalazł.",
    `${s("M8 62 C18 36 52 32 66 56 L88 40 C84 56 84 68 90 84 L66 70 C50 94 18 90 8 62 Z", "#ff9d4d")}${oval(26, 56, 4, 5, INK)}${l("M44 46 Q54 60 44 78 M56 50 Q64 62 56 74", "#ffffff", 3.4)}${l("M46 40 V26", INK, 5)}${e(38, 20, 8, 7, "#c9c3d3")}${e(54, 20, 8, 7, "#c9c3d3")}`,
  ),
]);

// ---------- Rzeczy do pokoiku (rysunek od razu w układzie pokoiku 400 × 440, patrz pokoik.js) ----------

// Miejsca: w każdym stoi jedna rzecz naraz; kupionych można mieć ile się chce i zamieniać je w Kramiku.
export const SLOTS = Object.freeze({
  girlanda: "pod sufitem",
  obraz: "na ścianie po lewej",
  polka: "na ścianie po prawej",
  okno: "w oknie",
  lampa: "lampka",
  kat1: "w lewym kącie",
  kat2: "w prawym kącie",
  dywan: "na podłodze",
});

const item = (id, nazwa, cena, gatunek, miejsce, svg) => thing({ id, nazwa, cena, gatunek, miejsce, svg });
const rug = (fill, rim, extra = "") => `${e(200, 394, 132, 34, rim, 3.4)}${oval(200, 393, 116, 27, fill)}${extra}`;
const garland = (draw) => {
  const at = [16, 62, 108, 154, 200, 246, 292, 338, 384];
  return `${l("M-20 12 Q90 40 200 24 T420 12", INK, 3)}${at.map((x, index) => draw(x, 22 + Math.sin(index * 0.9) * 5 + (x > 60 && x < 340 ? 4 : 0), index)).join("")}`;
};
const frame = (inside, color = "#c98a4b") =>
  `${s("M28 96 H104 V172 H28 Z", color)}${blob("M37 105 H95 V163 H37 Z", "#fff6e3")}${inside}${s("M37 105 H95 V163 H37 Z", "none", 2.6)}${l("M50 96 L66 82 L82 96", INK, 2.6)}`;
// Zasłonki po bokach okna (okno ma 130 × 130 i środek w 200, 104).
const curtains = (fill, mark) =>
  `${s("M122 28 H278 V40 H122 Z", "#c98a4b")}${s("M126 40 C130 90 128 130 118 172 L150 172 C160 130 158 84 166 40 Z", fill)}${s("M274 40 C270 90 272 130 282 172 L250 172 C240 130 242 84 234 40 Z", fill)}${mark}`;

export const FURNITURE = Object.freeze([
  // Wspólne.
  item(
    "dywanik-chmurka",
    "Dywanik w chmurki",
    30,
    "",
    "dywan",
    rug(
      "#dff5fb",
      "#8fd3ee",
      [
        [130, 388],
        [262, 384],
        [196, 408],
      ]
        .map(([x, y]) =>
          blob(
            `M${x - 20} ${y + 6} C${x - 26} ${y - 4} ${x - 12} ${y - 10} ${x - 6} ${y - 5} C${x} ${y - 14} ${x + 14} ${y - 9} ${x + 13} ${y - 3} C${x + 24} ${y - 4} ${x + 24} ${y + 6} ${x + 16} ${y + 6} Z`,
            "#ffffff",
          ),
        )
        .join(""),
    ),
  ),
  item(
    "girlanda-choragiewki",
    "Girlanda z chorągiewek",
    35,
    "",
    "girlanda",
    garland((x, y, index) =>
      s(
        `M${x - 14} ${y - 4} L${x + 14} ${y - 4} L${x} ${y + 24} Z`,
        ["#ff9fb2", "#f4c542", "#8fdcaa", "#5cc8e8", "#c9a8f0"][index % 5],
        2.8,
      ),
    ),
  ),
  item(
    "roslinka",
    "Monstera z Sowich Ogrodów",
    45,
    "",
    "kat1",
    `${l("M48 290 C46 262 30 250 24 238 M48 290 C50 258 58 244 72 226 M48 290 V222", "#2e8b57", 5)}${s("M24 244 C6 236 4 216 14 206 C32 204 40 222 36 238 Z", "#3fae6a")}${s("M70 232 C64 212 72 196 90 194 C100 208 96 230 70 232 Z", "#3fae6a")}${s("M48 226 C30 212 34 184 48 176 C64 184 68 212 48 226 Z", "#57c281")}${l("M48 222 V192 M24 238 L16 216 M74 228 L88 206", "#2e8b57", 3)}${s("M22 288 H74 L68 332 H28 Z", "#e57a5c")}${s("M18 280 H78 V292 H18 Z", "#f0957a")}`,
  ),
  item(
    "obraz-babcia",
    "Portret Babci Uszatki",
    50,
    "",
    "obraz",
    frame(
      `${s("M42 163 C42 128 50 116 66 116 C82 116 90 128 90 163 Z", "#c9c3d3", 2.8)}${s("M46 124 L44 108 L56 118 Z M86 124 L88 108 L76 118 Z", "#c9c3d3", 2.8)}${e(57, 133, 7.4, 7.4, "#ffffff", 2.6)}${e(75, 133, 7.4, 7.4, "#ffffff", 2.6)}${oval(57, 133, 3, 3.4, INK)}${oval(75, 133, 3, 3.4, INK)}${s("M63 140 L69 140 L66 147 Z", "#f59e3b", 2)}${l("M48 156 Q66 146 84 156", "#ff6f91", 5)}`,
    ),
  ),
  item(
    "lampka-ksiezyc",
    "Lampka-księżyc",
    60,
    "",
    "lampa",
    `<g transform="translate(36 -10)">${l("M312 -400 V34", INK, 3)}${s("M322 34 C296 36 286 62 298 82 C308 96 328 98 340 88 C322 86 312 72 314 58 C315 46 320 38 322 34 Z", "#ffe08a")}${oval(301, 62, 2.4, 3, INK)}${l("M298 72 Q303 76 307 72", INK, 2.4)}</g>`,
  ),
  item(
    "pufa",
    "Pufa w kropki",
    70,
    "",
    "kat2",
    `${s("M296 330 C284 300 298 276 340 276 C382 276 396 300 384 330 C364 340 316 340 296 330 Z", "#c9a8f0")}${s("M300 292 C304 276 376 276 380 292 C376 304 304 304 300 292 Z", "#ddc8f7")}${[
      [312, 314],
      [334, 322],
      [358, 316],
      [376, 310],
      [340, 290],
    ]
      .map(([x, y]) => oval(x, y, 5, 4.6, "#ffffff"))
      .join("")}`,
  ),
  // Kózka — stodółka.
  item(
    "dywanik-trawka",
    "Dywanik z trawki",
    35,
    "koza",
    "dywan",
    rug(
      "#a8dd8a",
      "#6fbf5a",
      `${l("M120 392 l-3 -9 M126 392 l3 -9 M170 410 l-3 -9 M176 410 l3 -9 M262 406 l-3 -9 M268 406 l3 -9 M230 378 l-3 -8 M236 378 l3 -8", "#3fae6a", 3)}${e(150, 382, 5, 4.4, "#ffffff", 2)}${e(284, 392, 5, 4.4, "#ffffff", 2)}${oval(150, 382, 2, 1.8, "#f4c542")}${oval(284, 392, 2, 1.8, "#f4c542")}`,
    ),
  ),
  item(
    "obraz-gory",
    "Obraz z górami",
    45,
    "koza",
    "obraz",
    frame(
      `${blob("M37 105 H95 V163 H37 Z", "#bfe9ff")}${blob("M37 163 L56 122 L68 144 L78 128 L95 163 Z", "#8d86a8")}${blob("M56 122 L62 133 L55 136 L50 134 Z M78 128 L84 139 L77 141 L73 137 Z", "#ffffff")}${oval(84, 115, 5, 5, "#f4c542")}${blob("M37 156 H95 V163 H37 Z", "#6fbf5a")}`,
    ),
  ),
  item(
    "okiennice",
    "Okiennice z serduszkami",
    55,
    "koza",
    "okno",
    `${s("M96 40 H134 V168 H96 Z M266 40 H304 V168 H266 Z", "#8fdcaa")}${l("M102 58 H128 M102 150 H128 M272 58 H298 M272 150 H298", "#3fae6a", 3)}<g transform="translate(115 108)">${s(HEART, "#ff6f91", 2.6)}</g><g transform="translate(285 108)">${s(HEART, "#ff6f91", 2.6)}</g>`,
  ),
  item(
    "dzwonki",
    "Dzwonki na sznurku",
    60,
    "koza",
    "girlanda",
    garland(
      (x, y, index) =>
        `${s(`M${x - 9} ${y + 16} C${x - 9} ${y - 4} ${x + 9} ${y - 4} ${x + 9} ${y + 16} L${x + 12} ${y + 21} H${x - 12} Z`, index % 2 ? "#f4c542" : "#ffd98a", 2.8)}${oval(x, y + 24, 3, 2.8, INK)}`,
    ),
  ),
  item(
    "stog",
    "Stóg siana",
    75,
    "koza",
    "kat1",
    `${s("M4 332 C0 290 14 246 48 240 C82 246 96 290 92 332 Z", "#f4d35e")}${l("M20 322 L26 290 M38 324 L40 274 M58 324 L56 280 M76 322 L68 294 M30 268 L40 254 M62 268 L54 252", "#d99a1e", 3)}${s("M8 312 C30 322 66 322 88 312 L90 320 C66 330 30 330 6 320 Z", "#ff9fb2", 2.8)}`,
  ),
  item(
    "drapak",
    "Drapak do rogów",
    110,
    "koza",
    "kat2",
    `${s("M296 322 H388 V336 H296 Z", "#c98a4b")}${s("M328 200 H358 V322 H328 Z", "#e8c79a")}${l("M329 214 L357 222 M329 230 L357 238 M329 246 L357 254 M329 262 L357 270 M329 278 L357 286 M329 294 L357 302 M329 310 L357 318", "#b98d5f", 3.4)}${s("M308 186 H378 V202 H308 Z", "#ff9fb2")}${l("M372 202 V224", "#7d7590", 3)}${e(372, 232, 9, 9, "#5cc8e8", 3)}`,
  ),
  // Sówka — dziupla.
  item(
    "dywanik-liscie",
    "Dywanik z listków",
    35,
    "sowa",
    "dywan",
    rug(
      "#ffd08a",
      "#e08a4a",
      [
        [128, 390, -20, "#e8465a"],
        [168, 408, 30, "#d9742a"],
        [214, 380, 10, "#e8465a"],
        [250, 406, -34, "#c98a4b"],
        [284, 388, 24, "#d9742a"],
      ]
        .map(
          ([x, y, turn, color]) =>
            `<g transform="translate(${x} ${y}) rotate(${turn}) scale(1 .7)">${blob("M-17 0 C-8 -13 9 -13 18 0 C9 13 -8 13 -17 0 Z", color)}${l("M-16 0 H15", "#fff0d8", 2)}</g>`,
        )
        .join(""),
    ),
  ),
  item(
    "obraz-noc",
    "Obraz „Noc w lesie”",
    45,
    "sowa",
    "obraz",
    frame(
      `${blob("M37 105 H95 V163 H37 Z", "#3d3a6b")}${oval(80, 119, 8, 8, "#ffe08a")}${oval(77, 117, 7, 7, "#3d3a6b")}${blob("M37 163 L47 134 L57 163 Z M52 163 L64 126 L76 163 Z M72 163 L84 138 L95 163 Z", "#23404a")}${[
        [46, 116],
        [58, 112],
        [68, 118],
        [89, 134],
      ]
        .map(([x, y]) => oval(x, y, 1.6, 1.6, "#ffffff"))
        .join("")}`,
    ),
  ),
  item(
    "zaslonki-gwiazdki",
    "Zasłonki w gwiazdki",
    55,
    "sowa",
    "okno",
    curtains(
      "#6d5bb5",
      [
        [146, 66],
        [138, 104],
        [136, 146],
        [254, 66],
        [262, 104],
        [264, 146],
      ]
        .map(([x, y]) => `<g transform="translate(${x} ${y}) scale(.38)">${blob(STAR, "#f4c542")}</g>`)
        .join(""),
    ),
  ),
  item(
    "swiatelka",
    "Gałąź ze światełkami",
    65,
    "sowa",
    "girlanda",
    `${l("M-20 10 C80 34 150 12 230 26 S360 34 420 8", INK, 11)}${l("M-20 10 C80 34 150 12 230 26 S360 34 420 8", "#8a5a3b", 5)}${[24, 74, 124, 176, 228, 280, 332, 380].map((x, index) => `${l(`M${x} ${24 - (index % 2) * 3} V34`, INK, 2.4)}${e(x, 42, 7.6, 9, ["#ffe08a", "#ff9fb2", "#8fdcaa", "#bfe9ff"][index % 4], 2.8)}`).join("")}`,
  ),
  item(
    "gniazdo",
    "Gniazdo z kocykiem",
    80,
    "sowa",
    "kat2",
    `${s("M286 300 C288 280 392 280 394 300 C392 334 368 338 340 338 C312 338 288 334 286 300 Z", "#a8744a")}${s("M300 298 C310 270 372 270 380 298 C364 308 316 308 300 298 Z", "#ff9fb2")}${l("M292 306 L320 322 M318 300 L300 326 M330 304 L352 330 M366 302 L340 328 M388 306 L364 324", "#7a4f2f", 3.4)}${l("M314 288 L366 288 M322 280 L324 298 M344 277 V300 M362 281 L360 298", "#ffd3dc", 3)}`,
  ),
  item(
    "kukulka",
    "Budka z kukułką",
    120,
    "sowa",
    "polka",
    `<g transform="translate(6 20)">${s("M300 176 V104 L336 74 L372 104 V176 Z", "#c98a4b")}${s("M290 110 L336 70 L382 110 L374 118 L336 86 L298 118 Z", "#e57a5c")}${e(336, 148, 19, 19, "#fff6e3")}${l("M336 148 V136 M336 148 L345 153", INK, 3.4)}${s("M326 104 C326 92 346 92 346 104 V118 H326 Z", "#3d3a6b", 2.8)}${s("M328 116 C326 104 342 100 344 110 L352 112 L343 116 Z", "#f4c542", 2.4)}${oval(338, 108, 1.7, 2, INK)}${l("M322 176 V198 M350 176 V190", INK, 2.6)}${s("M318 198 H326 V212 H318 Z M346 190 H354 V204 H346 Z", "#8a5a3b", 2.6)}</g>`,
  ),
  // Humbaczek — łazienka nad morzem.
  item(
    "dywanik-fala",
    "Dywanik w fale",
    35,
    "humbak",
    "dywan",
    rug(
      "#8fd3ee",
      "#4d9de0",
      `${l("M100 386 q12 -9 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 M112 402 q12 -9 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0", "#ffffff", 3.4)}`,
    ),
  ),
  item(
    "kolo",
    "Koło ratunkowe",
    45,
    "humbak",
    "obraz",
    `${e(66, 134, 38, 38, "#ffffff")}${blob("M66 96 A38 38 0 0 1 93 107 L80 120 A20 20 0 0 0 66 114 Z M104 134 A38 38 0 0 1 93 161 L80 148 A20 20 0 0 0 86 134 Z M66 172 A38 38 0 0 1 39 161 L52 148 A20 20 0 0 0 66 154 Z M28 134 A38 38 0 0 1 39 107 L52 120 A20 20 0 0 0 46 134 Z", "#e8465a")}${e(66, 134, 38, 38, "none")}${e(66, 134, 19, 19, "#e6f6fb")}`,
  ),
  item(
    "okienko",
    "Okrągłe okienko",
    70,
    "humbak",
    "okno",
    `<path d="M112 20 H288 V188 H112 Z M200 42 A62 62 0 1 0 200 166 A62 62 0 1 0 200 42 Z" fill="#cdeef6" fill-rule="evenodd"/><circle cx="200" cy="104" r="66" fill="none" stroke="${INK}" stroke-width="16"/><circle cx="200" cy="104" r="66" fill="none" stroke="#f4c542" stroke-width="9"/>${[0, 60, 120, 180, 240, 300].map((turn) => `<g transform="rotate(${turn} 200 104)">${oval(200, 38, 3, 3, INK)}</g>`).join("")}`,
  ),
  item(
    "rozgwiazdy",
    "Girlanda z rozgwiazd",
    55,
    "humbak",
    "girlanda",
    garland((x, y, index) =>
      index % 2
        ? `<g transform="translate(${x} ${y + 12}) scale(.72)">${s(STAR, "#ff9d4d", 3.8)}</g>`
        : s(
            `M${x} ${y} C${x - 18} ${y + 2} ${x - 16} ${y + 20} ${x - 6} ${y + 24} H${x + 6} C${x + 16} ${y + 20} ${x + 18} ${y + 2} ${x} ${y} Z`,
            "#ffc9d6",
            2.8,
          ),
    ),
  ),
  item(
    "muszla",
    "Fotel-muszla",
    80,
    "humbak",
    "kat2",
    `${s("M340 328 C296 326 276 288 292 262 C304 240 324 236 340 236 C356 236 376 240 388 262 C404 288 384 326 340 328 Z", "#ffb3c4")}${l("M340 320 V242 M340 320 C324 300 312 272 314 248 M340 320 C356 300 368 272 366 248 M340 320 C312 308 296 288 292 268 M340 320 C368 308 384 288 388 268", "#ff8fa8", 3.4)}${s("M300 318 C310 306 370 306 380 318 C376 338 304 338 300 318 Z", "#ffe3ea")}`,
  ),
  item(
    "latarnia",
    "Latarnia morska",
    120,
    "humbak",
    "kat1",
    `${s("M22 332 L32 214 H64 L74 332 Z", "#ffffff")}${blob("M29.5 244 H66.5 L68.8 270 H27.2 Z M25 296 H71 L73 320 H23 Z", "#e8465a")}${s("M22 332 L32 214 H64 L74 332 Z", "none")}${s("M34 190 H62 V214 H34 Z", "#ffe08a")}${s("M28 192 L48 170 L68 192 Z", "#e8465a")}${l("M26 214 H70", INK, 5)}${s("M41 332 V314 C41 304 55 304 55 314 V332 Z", "#4d9de0", 2.8)}`,
  ),
]);

// ---------- Wyszukiwanie i dopasowanie ----------

// Peleryna wisi od karku, a nie od miejsca na plecak — punkt zaczepienia ma niżej, więc cała idzie w górę.
const LIFT = { peleryna: 24 };
const byId = (list) => Object.fromEntries(list.map((entry) => [entry.id, entry]));
const OUTFIT = byId(OUTFITS);
const TOY = byId(TOYS);
const FURNITURE_BY_ID = byId(FURNITURE);
export const outfitById = (id) => OUTFIT[id] || null;
export const toyById = (id) => TOY[id] || null;
export const furnitureById = (id) => FURNITURE_BY_ID[id] || null;
// Rzeczy dla gatunku: wspólne i jego własne.
export const forSpecies = (list, species) => list.filter(({ gatunek }) => !gatunek || gatunek === species);

const art = (entry, file = entry.plik) =>
  entry.svg || `<image href="${WARDROBE}${file}.svg" width="128" height="128"/>`;

// Część przed zwierzątkiem (szelki plecaka, kołnierz peleryny).
const frontOf = (entry) => entry.przodSvg || (entry.przod ? art(entry, entry.przod) : "");

/** Ubranko dopasowane do etapu: `{ svg, warstwa, przod }` dla widok.js albo null. */
export function outfitFor(id, anchors) {
  const entry = OUTFIT[id];
  if (!entry) return null;
  const [x, y, width] = anchors[entry.warstwa];
  const [fromX, baseY, fromWidth] = entry.skad;
  const fromY = baseY + (LIFT[id] || 0);
  const scale = Math.round((width / fromWidth) * 1000) / 1000;
  const fit = (body) =>
    `<g transform="translate(${x} ${y}) scale(${scale}) translate(${-fromX} ${-fromY})">${body}</g>`;
  const front = frontOf(entry);
  return { warstwa: entry.warstwa, svg: fit(art(entry)), przod: front && fit(front) };
}

// Wycinek rysunku, w którym mieści się całe ubranko.
const KADRY = {
  kokardka: "60 20 48 33",
  muszka: "39 74 50 28",
  szalik: "22 76 84 44",
  okulary: "18 36 92 42",
  czapka: "30 8 88 36",
  wianek: "21 10 86 40",
  "czapka-zimowa": "24 -1 80 51",
  "kapelusz-ogrodnika": "10 12 108 36",
  sluchawki: "9 22 110 61",
  plecak: "28 46 98 64",
  babelki: "-100 -65 198 109",
  korona: "38 1 52 36",
  kwiatek: "-58 -15 48 46",
  chustka: "-50 -16 100 59",
  dzwoneczek: "-44 -9 88 49",
  berecik: "-56 -48 105 72",
  uszka: "-43 -60 87 76",
  "okulary-gwiazdki": "-50 -24 100 47",
  czapeczka: "-28 -62 58 79",
  peleryna: "-92 -22 184 86",
};

/** Samo ubranko (Kramik, Atlas). */
export function outfitSvg(id) {
  const entry = OUTFIT[id];
  return `<svg class="pupil-rzecz" viewBox="${KADRY[id]}" aria-hidden="true">${art(entry)}${frontOf(entry)}</svg>`;
}
export const toySvg = (id) => `<svg class="pupil-rzecz" viewBox="0 0 100 102" aria-hidden="true">${TOY[id].svg}</svg>`;

// Wycinek pokoiku, w którym widać rzecz z danego miejsca.
const VIEWS = {
  girlanda: "90 -4 220 70",
  obraz: "18 72 96 112",
  polka: "288 82 108 156",
  okno: "88 14 224 176",
  lampa: "310 -4 78 98",
  kat1: "-4 162 108 180",
  kat2: "278 178 122 168",
  dywan: "60 352 280 84",
};
export const furnitureSvg = (id) =>
  `<svg class="pupil-rzecz" viewBox="${VIEWS[FURNITURE_BY_ID[id].miejsce]}" aria-hidden="true">${FURNITURE_BY_ID[id].svg}</svg>`;

// ---------- Znaki charakterów (rozdz. 5.5) ----------

const MARKS = {
  przytulak: { warstwa: "szyja", skad: [0, -26, 100], svg: `<g transform="scale(1.1)">${blob(HEART, "#ff9fb2")}</g>` },
  lobuziak: {
    warstwa: "glowa",
    skad: [0, -13, 100],
    svg: `${s("M-47 6 C-30 -12 30 -12 47 6 L45 17 C28 4 -28 4 -45 17 Z", "#e8465a")}${s("M44 8 L60 2 L55 13 L62 22 L46 16 Z", "#e8465a")}${[-28, -9, 10, 28].map((x) => oval(x, 1 + Math.abs(x) * 0.13, 2.6, 2.6, "#ffffff")).join("")}`,
  },
  smakosz: {
    warstwa: "szyja",
    skad: [0, 0, 100],
    svg: `${s("M-32 -6 C-14 6 14 6 32 -6 C36 22 24 42 0 44 C-24 42 -36 22 -32 -6 Z", "#ffe08a")}${l("M-30 9 H30 M-26 23 H26 M-17 35 H17 M-16 2 V37 M0 5 V41 M16 2 V37", "#ff9d4d", 5)}${s("M-32 -6 C-14 6 14 6 32 -6 C36 22 24 42 0 44 C-24 42 -36 22 -32 -6 Z", "none")}`,
  },
  elegancik: {
    warstwa: "szyja",
    skad: [0, -4, 100],
    svg: `${s("M0 6 C-12 -8 -30 -10 -30 -2 V16 C-30 24 -12 20 0 8 C12 20 30 24 30 16 V-2 C30 -10 12 -8 0 6 Z", "#3d3a6b")}${e(0, 7, 6, 6.6, "#f4c542", 3)}`,
  },
};

/** Znak rozpoznawczy dorosłego zwierzątka w tym samym układzie co ubranka. */
export function markFor(character, anchors) {
  const mark = MARKS[character];
  if (!mark) return null;
  const [x, y, width] = anchors[mark.warstwa];
  const scale = Math.round((width / mark.skad[2]) * 1000) / 1000;
  return {
    warstwa: mark.warstwa,
    svg: `<g transform="translate(${x} ${y}) scale(${scale}) translate(${-mark.skad[0]} ${-mark.skad[1]})">${mark.svg}</g>`,
    przod: "",
  };
}

/** Wszystko, co zwierzątko ma na sobie: ubranko, a znak charakteru tylko, gdy ubranko nie zajmuje jego miejsca. */
export function wornBy(pet, anchors, outfit = pet.ubranko) {
  const worn = outfitFor(outfit, anchors);
  const mark = markFor(pet.charakter, anchors);
  return [mark && mark.warstwa !== worn?.warstwa ? mark : null, worn].filter(Boolean);
}
