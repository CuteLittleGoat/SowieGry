// Event „Listy z Wysokiej Dziupli” — rysunki SVG do Dziupli (Analiza 18): Sowa Czarodziej, okno z nocnym zamkiem, sceny
// rozmów, adresaci na znaczkach pocztowych, koperta i różdżka do zaklęć, pieczątka. Kontur jak w całym Sowim Świecie.
// Wszystko jest własne: szkoła to zamek w kształcie sowy, a miotła ma własne zdanie. Koperta-znaczek jest w event.js,
// a adresaci w adresaci.js, bo potrzebują ich także gry.
import { CZARODZIEJ_BODY_SVG } from "../../shared/world/species.js";
import { ADRESACI } from "./adresaci.js";

const K = "#3b2f4a";
const C = Object.freeze({
  noc: "#28305f",
  nocJasna: "#4a5596",
  szata: "#3a4279",
  papier: "#fff6e3",
  papierCien: "#ecd5a8",
  lak: "#a3324e",
  zloto: "#ffc933",
  okno: "#ffdc7a",
  mur: "#8f88bd",
  murJasny: "#aca5d4",
  drewno: "#a5774a",
  drewnoJasne: "#c99a68",
});

let numer = 0;
const wnetrze = (svg) => svg.replace(/^[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const TULOW = wnetrze(CZARODZIEJ_BODY_SVG);
const wstaw = (rysunek, x, y, skala, dodatek = "") =>
  `<g transform="translate(${x} ${y}) scale(${skala})${dodatek}">${rysunek}</g>`;
const obrazek = (tresc, szerokosc = 128, wysokosc = 128) =>
  `<svg viewBox="0 0 ${szerokosc} ${wysokosc}" aria-hidden="true" focusable="false">${tresc}</svg>`;
const linia = (grubosc = 3) => `stroke="${K}" stroke-width="${grubosc}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- Sowa Czarodziej (128 × 128, proporcje i części Sówki z assets/svg/sowa) ----------

const OCZY = {
  zwykla: `<g fill="#fff" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g>
    <circle cx="47" cy="58" r="8.5" fill="${K}"/><circle cx="83" cy="58" r="8.5" fill="${K}"/>
    <circle cx="50" cy="55" r="3" fill="#fff"/><circle cx="86" cy="55" r="3" fill="#fff"/>
    <circle cx="44.4" cy="61.4" r="1.5" fill="#fff"/><circle cx="80.4" cy="61.4" r="1.5" fill="#fff"/>`,
  zdziwiona: `<g fill="#fff" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g>
    <circle cx="50" cy="54" r="5.4" fill="${K}"/><circle cx="86" cy="54" r="5.4" fill="${K}"/>
    <circle cx="52" cy="52" r="1.9" fill="#fff"/><circle cx="88" cy="52" r="1.9" fill="#fff"/>`,
  zadowolona: `<path d="M36 61 Q46 48 56 61 M72 61 Q82 48 92 61" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
};

const SKRZYDLO = `fill="${C.szata}" ${linia(4)}`;
const LEWE = `<path d="M34 67 C23 71 16 86 18 103 C28 99 35 91 38 81 C39 74 37 68 34 67 Z" ${SKRZYDLO}/>`;
const PRAWE_GORA = `<path d="M92 80 C98 88 110 86 120 74 C124 66 122 60 118 58 C106 58 94 66 92 80 Z" ${SKRZYDLO}/>`;
const SKRZYDLA = {
  dol: `${LEWE}<path d="M94 67 C105 71 112 86 110 103 C100 99 93 91 90 81 C89 74 91 68 94 67 Z" ${SKRZYDLO}/>`,
  // Prawe skrzydło w górze: wskazuje albo podaje.
  gest: `${LEWE}${PRAWE_GORA}`,
  gora: `<path d="M36 80 C30 88 18 86 8 74 C4 66 6 60 10 58 C22 58 34 66 36 80 Z" ${SKRZYDLO}/>${PRAWE_GORA}`,
};

/** Sowa Czarodziej; mina: zwykla, zdziwiona, zadowolona; skrzydła: dol, gest, gora. */
const sowaCzarodziej = (mina = "zwykla", skrzydla = "dol") => `
  <path d="M42 121 Q41 113 50 111 Q59 113 58 121 Q55 124 53 121 Q50 124 47 121 Q44 124 42 121 Z" fill="#f59e3b" ${linia(3.5)}/>
  <path d="M70 121 Q69 113 78 111 Q87 113 86 121 Q83 124 81 121 Q78 124 75 121 Q72 124 70 121 Z" fill="#f59e3b" ${linia(3.5)}/>
  ${TULOW}${SKRZYDLA[skrzydla]}${OCZY[mina] || OCZY.zwykla}`;

// ---------- Rzeczy: gwiazdki, koperty, torba, miotła, różdżka ----------

const iskra = (x, y, r, kolor = C.zloto) =>
  `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z" fill="${kolor}"/>`;
const iskry = (lista, kolor) => lista.map(([x, y, r]) => iskra(x, y, r, kolor)).join("");
const PIECZEC = `<path d="M0 -8 C5 -10 9 -6 8.4 -1.6 C10 3 6 8 1.6 7 C-3 9.6 -8.6 6 -8 1.4 C-10 -3 -5 -9.4 0 -8 Z" fill="${C.lak}" ${linia(2.2)}/>
  <path d="m0 -4.6 1.4 2.8 3.1 .4 -2.3 2.2 .6 3.1 -2.8 -1.5 -2.8 1.5 .6 -3.1 -2.3 -2.2 3.1 -.4 Z" fill="${C.zloto}"/>`;

// Mała koperta 44 × 30 ze środkiem w (x, y).
const list = (x, y, obrot = 0, skala = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${obrot}) scale(${skala})"><rect x="-22" y="-15" width="44" height="30" rx="3" fill="${C.papier}" ${linia(2.8)}/>
    <path d="M-20 13 L-6 1 M20 13 L6 1" fill="none" stroke="${C.papierCien}" stroke-width="2.4" stroke-linecap="round"/><path d="M-20 -13 L0 3 L20 -13" fill="none" ${linia(2.4)}/><g transform="translate(0 2) scale(.78)">${PIECZEC}</g></g>`;

// Torba listonosza 100 × 84, `pelna` — z listami, które się nie mieszczą.
const torba = (pelna = true) => `${
  pelna ? `${list(28, 18, -24, 0.86)}${list(74, 18, 20, 0.86)}${list(50, 10, -4, 0.92)}` : ""
}
  <path d="M16 40 C14 2 86 2 84 40" fill="none" stroke="${K}" stroke-width="8"/><path d="M16 40 C14 2 86 2 84 40" fill="none" stroke="${C.drewnoJasne}" stroke-width="3.4"/>
  <path d="M6 30 H94 L90 76 Q89 82 82 82 H18 Q11 82 10 76 Z" fill="${C.drewno}" ${linia(3.4)}/>
  <path d="M6 30 H94 L88 52 Q50 68 12 52 Z" fill="${C.drewnoJasne}" ${linia(3.4)}/>
  <path d="M16 71 H84" stroke="${C.drewnoJasne}" stroke-width="2.4" stroke-dasharray="5 4"/>
  <g transform="translate(50 58) scale(1.05)">${PIECZEC}</g>`;

// Miotła 130 × 50, leci w prawo; ma oczy i dobry humor. `urlop` — słomkowy kapelusz i okulary przeciwsłoneczne.
const miotla = (
  urlop = false,
) => `<path d="M44 25 H124" stroke="${K}" stroke-width="9.4" stroke-linecap="round"/><path d="M44 25 H123.6" stroke="${C.drewnoJasne}" stroke-width="4" stroke-linecap="round"/>
  <path d="M48 11 C34 4 16 4 3 9 C8 13 6 16 1 19 C7 22 7 27 1 31 C6 33 8 37 3 41 C16 46 34 46 48 39 Z" fill="#f2c15c" ${linia(3)}/>
  <path d="M10 15 H24 M9 35 H24 M12 25 H18" stroke="#c98a3b" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M46 10 Q53 25 46 40 L54 36 Q59 25 54 14 Z" fill="${C.lak}" ${linia(2.8)}/>
  ${
    urlop
      ? `<path d="M22 21 H44 M24 20 H32 V26 Q28 29 24 26 Z M35 20 H43 V26 Q39 29 35 26 Z" fill="${K}" ${linia(2.4)}/><path d="M26 22 L29 24 M37 22 L40 24" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M14 11 Q30 3 47 10 Q43 -7 30 -7 Q19 -7 14 11 Z" fill="#ffe9a8" ${linia(2.6)}/><path d="M6 13 Q30 1 56 11 Q31 17 6 13 Z" fill="#ffe9a8" ${linia(2.6)}/><path d="M17 5 Q30 -1 45 4" fill="none" stroke="${C.lak}" stroke-width="3.6"/>`
      : `<circle cx="29" cy="21.6" r="3.4" fill="${K}"/><circle cx="40" cy="21.6" r="3.4" fill="${K}"/><circle cx="30.2" cy="20.4" r="1.2" fill="#fff"/><circle cx="41.2" cy="20.4" r="1.2" fill="#fff"/>`
  }
  <path d="M30 30 Q35 35 40 30" fill="none" ${linia(2.6)}/><ellipse cx="24.6" cy="28.6" rx="2.8" ry="1.8" fill="#ff9fb2"/><ellipse cx="44" cy="28.6" rx="2.6" ry="1.8" fill="#ff9fb2"/>`;

/** Różdżka 64 × 64: iskra na czubku w lewym górnym rogu (8, 8) — tym miejscem dotyka gwiazdek. */
export const rozdzka = () =>
  obrazek(
    `<path d="M13 13 L56 56" stroke="${K}" stroke-width="10" stroke-linecap="round"/><path d="M13 13 L40 40" stroke="${C.drewnoJasne}" stroke-width="4.6" stroke-linecap="round"/><path d="M42 42 L56 56" stroke="${C.lak}" stroke-width="5" stroke-linecap="round"/>
    <path d="M38 43 L43 38" ${linia(3)}/>${iskra(9, 9, 9.4, K)}${iskra(9, 9, 7, "#fff3c4")}`,
    64,
    64,
  );

// ---------- Szkoła Magii Wysoka Dziupla (200 × 132): zamek w kształcie sowy ----------

const okienko = (x, y, w = 7, h = 11) =>
  `<path d="M${x - w / 2} ${y + h / 2} V${y - h / 4} Q${x - w / 2} ${y - h / 2} ${x} ${y - h / 2} Q${x + w / 2} ${y - h / 2} ${x + w / 2} ${y - h / 4} V${y + h / 2} Z" fill="${C.okno}" ${linia(2)}/>`;
const wieza = (x, y, szerokosc, dach) =>
  `<rect x="${x - szerokosc / 2}" y="${y}" width="${szerokosc}" height="${132 - y}" fill="${C.murJasny}" ${linia(3)}/>
  <path d="M${x - szerokosc / 2 - 5} ${y + 1} L${x} ${y - dach} L${x + szerokosc / 2 + 5} ${y + 1} Z" fill="${C.lak}" ${linia(3)}/>
  <path d="M${x} ${y - dach} V${y - dach - 11}" ${linia(2.4)}/><path d="M${x} ${y - dach - 11} l12 3.6 -12 3.6 Z" fill="${C.zloto}" ${linia(2)}/>${okienko(x, y + 18)}`;
const ZAMEK = `<path d="M22 78 H178 V132 H22 Z" fill="${C.mur}" ${linia(3)}/>
  <path d="M22 78 v-7 h9 v7 h9 v-7 h9 v7 h102 v-7 h9 v7 h9 v-7 h9 v7" fill="${C.mur}" ${linia(3)}/>
  ${wieza(22, 58, 26, 30)}${wieza(178, 58, 26, 30)}
  <path d="M66 44 L61 7 L88 30 H112 L139 7 L134 44 L138 132 H62 Z" fill="${C.murJasny}" ${linia(3.2)}/>
  <path d="M61 7 L88 30 L66 44 Z M139 7 L112 30 L134 44 Z" fill="${C.lak}" ${linia(3)}/>
  <circle cx="85" cy="59" r="13.6" fill="${C.okno}" ${linia(3.2)}/><circle cx="115" cy="59" r="13.6" fill="${C.okno}" ${linia(3.2)}/>
  <path d="M85 46 V72 M72 59 H98 M115 46 V72 M102 59 H128" stroke="${K}" stroke-width="2.2"/>
  <path d="M93 72 H107 L100 84 Z" fill="#f59e3b" ${linia(2.8)}/>
  <path d="M84 132 V112 Q84 96 100 96 Q116 96 116 112 V132 Z" fill="${C.drewno}" ${linia(3)}/><path d="M100 97 V132" stroke="${K}" stroke-width="2"/><circle cx="105" cy="116" r="1.8" fill="${C.zloto}"/>
  ${okienko(48, 104)}${okienko(152, 104)}${okienko(75, 96, 6, 10)}${okienko(125, 96, 6, 10)}`;

const ksiezyc = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff0b3"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.2}" fill="#f2dd95"/><circle cx="${x + r * 0.34}" cy="${y + r * 0.34}" r="${r * 0.14}" fill="#f2dd95"/>`;
const GWIAZDY = [
  [14, 16, 2.6],
  [58, 34, 2],
  [96, 12, 2.4],
  [140, 26, 1.8],
  [176, 10, 2.6],
  [214, 34, 2],
  [246, 14, 2.4],
  [306, 58, 2.2],
  [24, 70, 1.8],
  [126, 60, 1.8],
];

// Nocne niebo; `wzgorza` — łąka na dole.
const niebo = (wzgorza = true) => {
  numer += 1;
  const id = `seNiebo${numer}`;
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.noc}"/><stop offset="1" stop-color="${C.nocJasna}"/></linearGradient></defs>
    <rect width="320" height="168" fill="url(#${id})"/>${iskry(GWIAZDY, "#fff3c4")}
    ${wzgorza ? `<path d="M-6 150 Q70 118 160 140 T326 130 V174 H-6 Z" fill="#3f6a63" ${linia(3)}/>` : ""}`;
};
const PARAPET = `<rect x="-4" y="142" width="328" height="32" fill="${C.drewno}" ${linia(3.4)}/><path d="M0 149 H320" stroke="${C.drewnoJasne}" stroke-width="3"/>`;

/** Okno Dziupli z gościem (100 × 100): noc, zamek w oddali, krążące listy i Sowa Czarodziej z torbą. */
export function oknoGoscia() {
  numer += 1;
  const id = `seOkno${numer}`;
  return obrazek(
    `<defs><clipPath id="${id}"><circle cx="50" cy="50" r="43"/></clipPath></defs>
    <circle cx="50" cy="50" r="48" fill="${C.drewno}" ${linia(3)}/>
    <g clip-path="url(#${id})">
      <rect width="100" height="100" fill="${C.noc}"/><path d="M0 62 Q50 48 100 62 V100 H0 Z" fill="${C.nocJasna}"/>
      ${ksiezyc(27, 26, 8)}${iskry(
        [
          [46, 14, 2.6],
          [84, 46, 2.4],
          [12, 46, 2],
        ],
        "#fff3c4",
      )}
      ${wstaw(ZAMEK, 58, 24, 0.19)}
      <g class="se-listek">${list(66, 17, -12, 0.36)}</g><g class="se-listek is-drugi">${list(15, 60, 14, 0.34)}</g>
    </g>
    <circle cx="50" cy="50" r="44" fill="none" stroke="${C.drewnoJasne}" stroke-width="5"/>
    <circle cx="50" cy="50" r="41.4" fill="none" stroke="${K}" stroke-width="1.4"/>
    <rect x="8" y="88" width="84" height="9" rx="3.5" fill="${C.drewnoJasne}" ${linia(2.6)}/>
    ${wstaw(sowaCzarodziej(), 6, 18, 0.58)}${wstaw(torba(), 58, 59, 0.38)}`,
    100,
    100,
  );
}

// ---------- Sceny rozmów (320 × 168) ----------

// Rozłożony pergamin z zaproszeniem (150 × 132).
const ZAPROSZENIE = `<path d="M8 10 Q75 0 142 10 V120 Q75 132 8 120 Z" fill="${C.papier}" ${linia(3.4)}/>
  <path d="M8 10 Q75 0 142 10 L140 20 Q75 10 10 20 Z" fill="${C.papierCien}" ${linia(3)}/>
  ${wstaw(ZAMEK, 51, 20, 0.24)}
  <text x="75" y="68" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="14.5" fill="${C.lak}">Droga Sówko!</text>
  <path d="M24 79 H126 M24 88 H118 M24 97 H126 M24 106 H84" stroke="#c9ab7c" stroke-width="3" stroke-linecap="round"/>
  <g transform="translate(116 110) scale(1.5)">${PIECZEC}</g>`;
// Pocztówka znad morza (58 × 40).
const POCZTOWKA = `<rect width="58" height="40" rx="3" fill="#ffffff" ${linia(2.8)}/><path d="M4 4 H54 V36 H4 Z" fill="#bfe9ff"/><path d="M4 24 Q12 20 20 24 T36 24 T54 23 V36 H4 Z" fill="#5cc8e8"/><path d="M4 31 Q28 26 54 32 V36 H4 Z" fill="#ffe0a3"/>
  <circle cx="44" cy="12" r="5.4" fill="${C.zloto}"/><path d="M18 31 V14" stroke="${K}" stroke-width="2.4"/><path d="M6 17 Q18 5 30 17 Z" fill="${C.lak}" ${linia(2)}/>`;
// Szkolny strój na poduszce: szata, szalik, okulary i czapka (120 × 90).
const STROJ = `<path d="M4 70 Q0 58 12 56 H108 Q120 58 116 70 Q120 86 106 86 H14 Q0 86 4 70 Z" fill="#c9527a" ${linia(3.2)}/>
  <path d="M22 60 V44 Q22 38 30 38 H90 Q98 38 98 44 V60 Q60 68 22 60 Z" fill="${C.szata}" ${linia(3)}/><path d="M60 39 V63" stroke="${K}" stroke-width="2.2"/>
  <path d="M26 44 Q60 54 94 44 V54 Q60 64 26 54 Z" fill="#fff0d2" ${linia(2.8)}/><path d="M34 47.4 L43 49.2 V58.6 L34 57 Z M55 50.2 H65 V60 H55 Z M77 49.2 L86 47.4 V57 L77 58.6 Z" fill="${C.lak}"/>
  <path d="M38 38 C44 26 50 12 57 6 C64 1 74 2 80 8 C74 9 72 12 74 15 C78 22 81 30 83 38 Z" fill="${C.szata}" ${linia(3)}/><path d="M24 30 Q60 42 98 30 Q100 36 90 38 Q60 46 32 38 Q22 36 24 30 Z" fill="#4d579b" ${linia(3)}/><path d="m60 14 1.6 3.2 3.6 .5 -2.6 2.5 .6 3.6 -3.2 -1.7 -3.2 1.7 .6 -3.6 -2.6 -2.5 3.6 -.5 Z" fill="${C.zloto}"/>
  <g fill="#e6f6ff" fill-opacity=".85" stroke="${K}" stroke-width="5.4"><circle cx="49" cy="72" r="8.4"/><circle cx="71" cy="72" r="8.4"/></g><g fill="none" stroke="${C.zloto}" stroke-width="2.4"><circle cx="49" cy="72" r="8.4"/><circle cx="71" cy="72" r="8.4"/><path d="M57 71 Q60 69 63 71"/></g>`;

const KRAZACE = [
  [132, 34, -14],
  [178, 22, 8],
  [226, 30, -6],
  [272, 50, 16],
  [150, 74, 10],
  [286, 94, -10],
  [214, 74, 6],
  [250, 112, 12],
];

const SCENY = {
  torba: () =>
    `${niebo(false)}${wstaw(ZAMEK, 214, 52, 0.42)}${ksiezyc(196, 34, 13)}${PARAPET}${wstaw(sowaCzarodziej("zwykla"), 22, 30, 0.96)}${wstaw(torba(), 138, 64, 1.02)}${list(262, 152, 8, 0.72)}${list(120, 28, -18, 0.6)}`,
  miotla: () =>
    `${niebo()}${ksiezyc(284, 32, 15)}${iskry(
      [
        [150, 108, 5],
        [168, 92, 6],
        [184, 100, 4],
        [196, 78, 5],
      ],
      C.zloto,
    )}<path d="M136 118 Q170 104 204 74" fill="none" stroke="#fff3c4" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>
    ${wstaw(miotla(), 196, 72, 0.92, " rotate(-24)")}${wstaw(sowaCzarodziej("zdziwiona", "gest"), 22, 34, 0.98)}`,
  zamek: () =>
    `${niebo()}${ksiezyc(52, 36, 17)}${wstaw(ZAMEK, 118, 14, 0.98)}${list(116, 40, -14, 0.6)}${list(300, 34, 12, 0.56)}${wstaw(sowaCzarodziej("zwykla", "gest"), 14, 62, 0.76)}${wstaw(torba(), 88, 118, 0.42)}`,
  listy: () =>
    `${niebo()}${iskry(
      [
        [120, 56, 5],
        [246, 78, 5],
        [196, 48, 4],
        [178, 104, 4],
        [300, 70, 4],
      ],
      C.zloto,
    )}${KRAZACE.map(([x, y, obrot]) => list(x, y, obrot, 0.84)).join("")}${wstaw(sowaCzarodziej("zadowolona", "gora"), 8, 34, 0.98)}`,
  zaproszenie: () =>
    `${niebo(false)}<circle cx="160" cy="84" r="96" fill="#fff3c4" opacity=".2"/><circle cx="160" cy="84" r="70" fill="#fff3c4" opacity=".24"/>${wstaw(ZAPROSZENIE, 78, 12, 1.08)}${iskry(
      [
        [54, 46, 8],
        [40, 106, 6],
        [270, 40, 7],
        [286, 104, 9],
        [250, 146, 5],
        [68, 142, 5],
      ],
      C.zloto,
    )}`,
  powrotMiotly: () =>
    `${niebo()}${ksiezyc(38, 28, 13)}${wstaw(sowaCzarodziej("zdziwiona", "gora"), 10, 34, 0.98)}${wstaw(miotla(true), 154, 42, 1.06)}${wstaw(POCZTOWKA, 216, 98, 1.2, " rotate(8)")}${iskra(286, 40, 5)}${iskra(150, 104, 5)}`,
  prezent: () =>
    `${niebo(false)}${ksiezyc(290, 30, 13)}${PARAPET}${wstaw(sowaCzarodziej("zadowolona", "gest"), 26, 30, 0.96)}${wstaw(STROJ, 152, 46, 1.12)}${iskry(
      [
        [150, 44, 6],
        [300, 84, 6],
        [270, 48, 4],
        [140, 96, 4],
      ],
      C.zloto,
    )}`,
};

/** Scena rozmowy: torba, miotla, zamek, listy, zaproszenie, powrotMiotly, prezent. */
export const scena = (nazwa) => obrazek((SCENY[nazwa] || SCENY.torba)(), 320, 168);

/** Sowa Czarodziej (np. nagroda na liście). */
export const portret = (mina) => obrazek(sowaCzarodziej(mina));

// ---------- Lista zadań, koperta zaklęć, pieczątka ----------

/** Adresaci na znaczkach pocztowych 64 × 64 (identyfikatory zadań z event.js). */
const ZNACZEK = `<rect x="2" y="2" width="60" height="60" rx="4" fill="#ffffff" stroke="${K}" stroke-width="2.4"/><rect x="2" y="2" width="60" height="60" rx="4" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-dasharray="1 5.4" stroke-linecap="round"/><rect x="7" y="7" width="50" height="50" rx="3" fill="#cfe3f5"/>`;
export const DOWODY = Object.freeze(
  Object.fromEntries(
    Object.entries(ADRESACI).map(([id, postac]) => [id, obrazek(`${ZNACZEK}${wstaw(postac, 9.6, 9, 0.7)}`, 64, 64)]),
  ),
);

/**
 * Dziewiąty list (120 × 84) po `etap` zaklęciach: 0 — bez adresu, 1 — świeci, 2 — widać „Do: Sówki”, 3 — pęknięta
 * pieczęć i otwarta koperta.
 */
export function koperta(etap = 0) {
  const otwarta = etap >= 3;
  const blask = etap
    ? `<ellipse cx="60" cy="44" rx="58" ry="40" fill="#fff3c4" opacity=".35"/><ellipse cx="60" cy="44" rx="50" ry="33" fill="#ffe08a" opacity=".5"/>`
    : "";
  const przod = `<rect x="16" y="22" width="88" height="52" rx="5" fill="${C.papier}" ${linia(3)}/>`;
  const tresc = otwarta
    ? `<path d="M17 27 L60 3 L103 27 Z" fill="${C.papierCien}" ${linia(3)}/><rect x="25" y="13" width="70" height="42" rx="3" fill="#ffffff" ${linia(2.6)}/><path d="M34 23 H86 M34 31 H74" stroke="#c9ab7c" stroke-width="3" stroke-linecap="round"/>
      <path d="M16 27 L60 54 L104 27 V69 Q104 74 99 74 H21 Q16 74 16 69 Z" fill="${C.papier}" ${linia(3)}/><path d="M18 72 L48 47 M102 72 L72 47" stroke="${C.papierCien}" stroke-width="2.6" stroke-linecap="round"/>
      <g transform="translate(48 62) rotate(-18)"><path d="M0 -8 L2 -2 L-2 2 L1 7 C-4 9.6 -8.6 6 -8 1.4 C-10 -3 -5 -9.4 0 -8 Z" fill="${C.lak}" ${linia(2)}/></g><g transform="translate(70 63) rotate(20)"><path d="M0 -8 C5 -10 9 -6 8.4 -1.6 C10 3 6 8 1.6 7 L-2 2 L2 -2 Z" fill="${C.lak}" ${linia(2)}/></g>`
    : `${przod}${
        etap >= 2
          ? `<text x="49" y="45" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="11.5" fill="${C.szata}">Do: Sówki</text><path d="M26 54 H70 M26 62 H58" stroke="#c9ab7c" stroke-width="2.6" stroke-linecap="round"/>`
          : `<path d="M28 42 H70 M28 52 H62" stroke="${C.papierCien}" stroke-width="2.6" stroke-dasharray="${etap ? "none" : "3 6"}" stroke-linecap="round"/>`
      }<g transform="translate(88 58)">${PIECZEC}</g><rect x="80" y="28" width="17" height="19" rx="2" fill="#cfe3f5" ${linia(2)}/><g transform="translate(88.5 37.6) scale(.6)">${iskra(0, 0, 9, C.lak)}</g>`;
  const iskierki = etap
    ? iskry(
        [
          [12, 16, 6],
          [108, 14, 5],
          [6, 60, 4],
          [114, 66, 5],
        ],
        C.zloto,
      )
    : "";
  return obrazek(`${blask}${tresc}${iskierki}`, 120, 84);
}

/** Obrazek, który zostaje na niebie po zaklęciu (100 × 100, te same współrzędne co gwiazdki w final.js). */
export const OBRAZY = Object.freeze({
  swiec: `<path d="M50 12 L59.4 39.1 L88 39.6 L65.2 57 L73.5 84.4 L50 68 L26.5 84.4 L34.8 57 L12 39.6 L40.6 39.1 Z" fill="${C.zloto}" stroke="#fff3c4" stroke-width="2" stroke-linejoin="round"/><circle cx="43" cy="48" r="3.4" fill="${K}"/><circle cx="57" cy="48" r="3.4" fill="${K}"/><path d="M44 56 Q50 61 56 56" fill="none" ${linia(2.4)}/>`,
  pokaz: `<path d="M10 50 L32 27 L68 27 L90 50 L68 73 L32 73 Z" fill="#ffffff" stroke="${C.zloto}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="50" cy="50" r="19" fill="#5cc8e8" ${linia(2.6)}/><circle cx="50" cy="50" r="9.6" fill="${K}"/><circle cx="55" cy="44.6" r="4" fill="#ffffff"/>`,
  otworz: `<path d="M16 12 L38 25 H62 L84 12 L89 48 L74 78 L50 91 L26 78 L11 48 Z" fill="#c98f5c" stroke="${C.zloto}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="35" cy="46" r="12" fill="#ffffff" ${linia(2.6)}/><circle cx="65" cy="46" r="12" fill="#ffffff" ${linia(2.6)}/><circle cx="36.4" cy="47" r="6.4" fill="${K}"/><circle cx="63.6" cy="47" r="6.4" fill="${K}"/><circle cx="38.6" cy="44.6" r="2.2" fill="#ffffff"/><circle cx="65.8" cy="44.6" r="2.2" fill="#ffffff"/><path d="M44 57 H56 L50 67 Z" fill="#f59e3b" ${linia(2.4)}/>`,
});

/** Stempel pocztowy „Listy doręczone”, od drugiej edycji z liczbą („×2”). */
export function pieczatka(ile = 1) {
  const szerokosc = ile > 1 ? 262 : 232;
  return obrazek(
    `<g transform="rotate(-4 ${szerokosc / 2} 30)"><rect x="8" y="12" width="${szerokosc - 16}" height="36" rx="8" fill="${C.lak}" stroke="${K}" stroke-width="3.2"/>
      <rect x="13" y="16.6" width="${szerokosc - 26}" height="26.8" rx="5" fill="none" stroke="${C.zloto}" stroke-width="2" stroke-dasharray="5 4"/>
      <text x="${szerokosc / 2}" y="36" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="17" letter-spacing=".6" fill="#ffffff">LISTY DORĘCZONE${ile > 1 ? ` ×${ile}` : ""}</text></g>`,
    szerokosc,
    60,
  );
}
