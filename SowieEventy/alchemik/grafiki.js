// Event „Eliksir Dobrego Hu-hu” — rysunki SVG do Dziupli i okna kociołka (Analiza 16, rozdz. 10): Sowa Alchemik, okno
// z kolorowym dymkiem, sceny rozmów, fiolki z esencjami, pieczątka. Kontur jak w całym Sowim Świecie. Znaczek-fiolka
// i kociołek są w event.js, bo potrzebują ich także gry.
import { colorById } from "../../SowieFiolki/config.js";
import { ALCHEMIK_BODY_SVG } from "../../shared/world/species.js";
import { ALCHEMIK, KOCIOLEK_SVG } from "./event.js";

const K = "#3b2f4a";
const ZLOTO = "#ffd23f";
const DREWNO = "#b98d5f";
const DREWNO_JASNE = "#d8b48a";
const SZKLO = "#eef8ff";
const ESENCJE = ALCHEMIK.wskazowki.map((entry) => colorById(entry.kolor));
const [ZIELONY, ROZOWY, BURSZTYN, GRANAT, CYTRYNA] = ESENCJE.map((color) => color.hex);

let numer = 0;
const wnetrze = (svg) => svg.replace(/^[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const TULOW = wnetrze(ALCHEMIK_BODY_SVG);
const KOCIOLEK = wnetrze(KOCIOLEK_SVG);
const wstaw = (rysunek, x, y, skala, dodatek = "") =>
  `<g transform="translate(${x} ${y}) scale(${skala})${dodatek}">${rysunek}</g>`;
const obrazek = (tresc, szerokosc = 128, wysokosc = 128) =>
  `<svg viewBox="0 0 ${szerokosc} ${wysokosc}" aria-hidden="true" focusable="false">${tresc}</svg>`;

// ---------- Sowa Alchemik (128 × 128, proporcje i części Sówki z assets/svg/sowa) ----------

const OCZY = {
  zwykla: `<g fill="#fff" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g>
    <circle cx="47" cy="58" r="8.5" fill="${K}"/><circle cx="83" cy="58" r="8.5" fill="${K}"/>
    <circle cx="50" cy="55" r="3" fill="#fff"/><circle cx="86" cy="55" r="3" fill="#fff"/>
    <circle cx="44.4" cy="61.4" r="1.5" fill="#fff"/><circle cx="80.4" cy="61.4" r="1.5" fill="#fff"/>`,
  zdziwiona: `<g fill="#fff" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14.5"/><circle cx="82" cy="57" r="14.5"/></g>
    <circle cx="47" cy="57" r="6" fill="${K}"/><circle cx="83" cy="57" r="6" fill="${K}"/>
    <circle cx="49.2" cy="54.8" r="2.1" fill="#fff"/><circle cx="85.2" cy="54.8" r="2.1" fill="#fff"/>`,
  zadowolona: `<path d="M35 61 Q46 47 57 61 M71 61 Q82 47 93 61" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
  kicha: `<path d="M36 50 L56 58 L36 66 M92 50 L72 58 L92 66" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M55 70 Q64 64 73 70 Q73 88 64 89 Q55 88 55 70 Z" fill="#8a3b4f" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M55 70 Q64 63 73 70 L64 75 Z" fill="#f59e3b" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`,
};

const SKRZYDLO = `fill="#54479b" stroke="${K}" stroke-width="4" stroke-linejoin="round"`;
const SKRZYDLA = {
  dol: `<path d="M34 67 C23 71 16 86 18 103 C28 99 35 91 38 81 C39 74 37 68 34 67 Z" ${SKRZYDLO}/>
    <path d="M94 67 C105 71 112 86 110 103 C100 99 93 91 90 81 C89 74 91 68 94 67 Z" ${SKRZYDLO}/>`,
  // Prawe skrzydło w górze: wskazuje albo podaje.
  gest: `<path d="M34 67 C23 71 16 86 18 103 C28 99 35 91 38 81 C39 74 37 68 34 67 Z" ${SKRZYDLO}/>
    <path d="M92 80 C98 88 110 86 120 74 C124 66 122 60 118 58 C106 58 94 66 92 80 Z" ${SKRZYDLO}/>`,
  gora: `<path d="M36 80 C30 88 18 86 8 74 C4 66 6 60 10 58 C22 58 34 66 36 80 Z" ${SKRZYDLO}/>
    <path d="M92 80 C98 88 110 86 120 74 C124 66 122 60 118 58 C106 58 94 66 92 80 Z" ${SKRZYDLO}/>`,
};

/** Sowa Alchemik; mina: zwykla, zdziwiona, zadowolona, kicha; skrzydła: dol, gest, gora. */
const sowaAlchemik = (mina = "zwykla", skrzydla = "dol") => `
  <path d="M42 121 Q41 113 50 111 Q59 113 58 121 Q55 124 53 121 Q50 124 47 121 Q44 124 42 121 Z" fill="#f59e3b" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M70 121 Q69 113 78 111 Q87 113 86 121 Q83 124 81 121 Q78 124 75 121 Q72 124 70 121 Z" fill="#f59e3b" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
  ${TULOW}${SKRZYDLA[skrzydla]}${OCZY[mina] || OCZY.zwykla}`;

// ---------- Fiolka z esencją ----------

/** Fiolka 64 × 64 napełniona do `udzial` (0–1) kolorem esencji; pełna dostaje korek. */
function fiolka(kolor, udzial = 0) {
  numer += 1;
  const id = `seFiolka${numer}`;
  const pelna = udzial >= 1;
  // Dno wnętrza jest na 57, a płyn sięga najwyżej do 17.
  const poziom = 57 - 40 * Math.max(0, Math.min(1, udzial));
  const plyn = udzial
    ? `<g clip-path="url(#${id})"><rect x="18" y="${poziom.toFixed(1)}" width="28" height="44" fill="${kolor.hex}"/>
       <ellipse cx="32" cy="${poziom.toFixed(1)}" rx="13" ry="2.6" fill="#ffffff" opacity=".45"/>
       <circle cx="28" cy="51" r="1.7" fill="#ffffff" opacity=".6"/><circle cx="36" cy="54" r="1.2" fill="#ffffff" opacity=".6"/></g>`
    : "";
  return `<defs><clipPath id="${id}"><path d="M20 10 V46 A12 11.4 0 0 0 44 46 V10 Z"/></clipPath></defs>
    <path d="M20 10 V46 A12 11.4 0 0 0 44 46 V10 Z" fill="${SZKLO}"/>${plyn}
    <path d="M20 10 V46 A12 11.4 0 0 0 44 46 V10" fill="none" stroke="${K}" stroke-width="3"/>
    <path d="M24.6 17 V43" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <rect x="16.6" y="8" width="30.8" height="5.6" rx="2.8" fill="${SZKLO}" stroke="${K}" stroke-width="2.6"/>
    ${pelna ? `<path d="M23 2.6 Q32 .4 41 2.6 L39.4 12 H24.6 Z" fill="#c9a47e" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>` : ""}`;
}

/** Rysunki zadań (identyfikatory z event.js): `DOWODY[id](udział 0–1)` — fiolka napełniona według postępu. */
export const DOWODY = Object.freeze(
  Object.fromEntries(
    ALCHEMIK.wskazowki.map((entry, index) => [
      entry.id,
      (udzial = 0) => obrazek(fiolka(ESENCJE[index], udzial), 64, 64),
    ]),
  ),
);

// Stojak z pięcioma fiolkami (192 × 74); `udzial` — jak pełne są fiolki.
const stojak = (udzial) =>
  `${ESENCJE.map((kolor, index) => wstaw(fiolka(kolor, udzial), index * 32, 0, 1)).join("")}
  <rect x="8" y="52" width="176" height="11" rx="5.5" fill="${DREWNO_JASNE}" stroke="${K}" stroke-width="3"/>
  <path d="M20 63 V72 M172 63 V72" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M20 63 V72 M172 63 V72" stroke="${DREWNO}" stroke-width="2.6" stroke-linecap="round"/>`;

// ---------- Kolorowy dymek i plamy ----------

// Kłąb dymu: kilka kół w jednym kolorze z konturem pod spodem.
const klab = (x, y, r, kolor) => {
  const kola = [
    [0, 0, 1],
    [-0.85, 0.3, 0.68],
    [0.85, 0.25, 0.72],
    [-0.35, -0.6, 0.66],
    [0.45, -0.55, 0.6],
  ];
  const rysuj = (dodatek, wypelnienie) =>
    kola
      .map(
        ([dx, dy, skala]) =>
          `<circle cx="${(x + dx * r).toFixed(1)}" cy="${(y + dy * r).toFixed(1)}" r="${(r * skala + dodatek).toFixed(1)}" fill="${wypelnienie}"/>`,
      )
      .join("");
  return `${rysuj(2.2, K)}${rysuj(0, kolor)}<ellipse cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.7).toFixed(1)}" rx="${(r * 0.32).toFixed(1)}" ry="${(r * 0.18).toFixed(1)}" fill="#ffffff" opacity=".7"/>`;
};

// Plama po eliksirze: nieregularny kleks z odpryskami i dwiema strużkami.
const plama = (x, y, skala, kolor, obrot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${obrot}) scale(${skala})" fill="${kolor}">
    <path d="M-16 -6 C-18 -16 -6 -20 0 -14 C6 -22 18 -16 15 -6 C24 -4 22 8 13 8 C12 18 -2 18 -4 10 C-14 14 -24 4 -16 -6 Z"/>
    <path d="M-9 8 h5 v13 a2.5 2.5 0 0 1 -5 0 Z M6 8 h4.4 v8 a2.2 2.2 0 0 1 -4.4 0 Z"/>
    <circle cx="-24" cy="-10" r="3"/><circle cx="22" cy="-15" r="2.6"/><circle cx="25" cy="13" r="2"/></g>`;

const gwiazdka = (x, y, r, kolor = ZLOTO) =>
  `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z" fill="${kolor}"/>`;

/** Okno Dziupli z gościem (100 × 100): zmierzch, gwiazdki, kolorowe kłęby dymu i Sowa Alchemik na parapecie. */
export function oknoGoscia() {
  numer += 1;
  const id = `seOkno${numer}`;
  return obrazek(
    `<defs><clipPath id="${id}"><circle cx="50" cy="50" r="43"/></clipPath></defs>
    <circle cx="50" cy="50" r="48" fill="${DREWNO}" stroke="${K}" stroke-width="3"/>
    <g clip-path="url(#${id})">
      <rect width="100" height="100" fill="#6f63b8"/><path d="M0 60 Q50 44 100 60 V100 H0 Z" fill="#a58fd6"/>
      ${gwiazdka(44, 13, 3.4)}${gwiazdka(86, 52, 3)}${gwiazdka(12, 60, 2.6)}
      <g class="se-dymek">${klab(18, 40, 8.6, ROZOWY)}${klab(25, 20, 7.4, CYTRYNA)}${klab(82, 30, 9.4, "#8fe8cf")}${klab(66, 12, 7, BURSZTYN)}</g>
    </g>
    <circle cx="50" cy="50" r="44" fill="none" stroke="${DREWNO_JASNE}" stroke-width="5"/>
    <circle cx="50" cy="50" r="41.4" fill="none" stroke="${K}" stroke-width="1.4"/>
    <rect x="8" y="88" width="84" height="9" rx="3.5" fill="${DREWNO_JASNE}" stroke="${K}" stroke-width="2.6"/>
    ${wstaw(sowaAlchemik(), 8, 18, 0.58)}
    ${wstaw(fiolka(ESENCJE[0], 0.6), 70, 63, 0.42)}`,
    100,
    100,
  );
}

// ---------- Sceny rozmów (320 × 168): pracownia Sowy Alchemik ----------

const KSIAZKI = `<g stroke="${K}" stroke-width="2.4" stroke-linejoin="round"><rect x="20" y="22" width="9" height="26" rx="1.5" fill="${ZIELONY}"/><rect x="29" y="18" width="10" height="30" rx="1.5" fill="#54479b"/><rect x="39" y="25" width="8" height="23" rx="1.5" fill="${BURSZTYN}"/>
  <path d="M50 47 L55 24 L63 26 L58 48 Z" fill="${ROZOWY}"/></g>
  <path d="M31 25 H37 M31 29 H37" stroke="${ZLOTO}" stroke-width="2" stroke-linecap="round"/>`;
const KOLBA = (x, y, kolor) =>
  `<g transform="translate(${x} ${y})"><path d="M-4 -22 H4 V-11 A11 11 0 1 1 -4 -11 Z" fill="${SZKLO}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M-9.6 0 H9.6 A9.6 9.6 0 0 1 -9.6 0 Z" fill="${kolor}"/><rect x="-6" y="-25" width="12" height="5" rx="2.5" fill="${SZKLO}" stroke="${K}" stroke-width="2.4"/></g>`;

// Ściana pracowni: ciepły tynk, półka z książkami i kolbami, okrągłe okienko z księżycem.
const pracownia = () => `<rect width="320" height="168" fill="#f3e3c8"/>
  <path d="M0 0 H320 V118 H0 Z" fill="#ead3ee"/><path d="M0 118 H320 V126 H0 Z" fill="#c9a47e" stroke="${K}" stroke-width="2.4"/>
  <path d="M40 126 V168 M120 126 V168 M200 126 V168 M280 126 V168" stroke="#dcc3a0" stroke-width="3"/>
  <rect x="12" y="48" width="92" height="8" rx="3" fill="${DREWNO}" stroke="${K}" stroke-width="2.6"/>${KSIAZKI}${KOLBA(78, 36, "#8fe8cf")}
  <circle cx="284" cy="40" r="25" fill="${DREWNO}" stroke="${K}" stroke-width="3"/><circle cx="284" cy="40" r="18.6" fill="#6f63b8" stroke="${K}" stroke-width="2.4"/>
  <path d="M290 30 A11 11 0 1 0 294 46 A9 9 0 0 1 290 30 Z" fill="#fff0b3"/>${gwiazdka(274, 32, 3)}
  <path d="M284 21.4 V58.6 M265.4 40 H302.6" stroke="${K}" stroke-width="2.4"/>`;

const STOL = `<rect x="-4" y="142" width="328" height="32" fill="${DREWNO}" stroke="${K}" stroke-width="3.4"/><path d="M0 149 H320" stroke="${DREWNO_JASNE}" stroke-width="3"/>`;
const PODLOGA = `<rect x="-4" y="152" width="328" height="20" fill="${DREWNO}" stroke="${K}" stroke-width="3"/>`;

const PLAMY = `${plama(148, 34, 1.15, ZIELONY)}${plama(202, 24, 0.9, ROZOWY, 12)}${plama(228, 72, 1, BURSZTYN, -10)}${plama(180, 74, 0.85, GRANAT, 6)}${plama(124, 84, 0.8, CYTRYNA, -6)}${plama(252, 104, 0.62, "#8fe8cf", 8)}`;

// Kichnięcie: kłęby w kolorach esencji i kropelki lecące od dzioba.
const PSIK = `${klab(214, 84, 22, ROZOWY)}${klab(256, 66, 19, CYTRYNA)}${klab(262, 108, 18, "#8fe8cf")}${klab(232, 118, 15, BURSZTYN)}${klab(286, 88, 14, "#b58ae8")}
  <g stroke="${K}" stroke-width="2"><circle cx="190" cy="66" r="4" fill="${ZIELONY}"/><circle cx="198" cy="110" r="3.4" fill="${GRANAT}"/><circle cx="222" cy="48" r="3.6" fill="${ZIELONY}"/><circle cx="300" cy="118" r="3.6" fill="${ROZOWY}"/></g>`;

// Kózka z bukietem fiołków w pyszczku (128 × 128) — biała, z różowymi uszkami i ciemnymi raciczkami.
const FIOLEK = (x, y) =>
  `<g transform="translate(${x} ${y})"><path d="M0 0 q-2 8 -1 14" fill="none" stroke="${ZIELONY}" stroke-width="2.6" stroke-linecap="round"/>
    <g fill="#8a4fd0" stroke="${K}" stroke-width="1.6"><ellipse cx="-4" cy="-3" rx="4" ry="3.2"/><ellipse cx="4" cy="-3" rx="4" ry="3.2"/><ellipse cx="0" cy="3" rx="3.6" ry="3.8"/></g><circle r="1.8" fill="${ZLOTO}"/></g>`;
const KOZKA = `
  <g stroke="${K}" stroke-width="4" stroke-linejoin="round">
    <path d="M44 100 V118 H54 V100 Z M74 100 V118 H84 V100 Z" fill="#ffffff"/>
    <path d="M38 78 C30 88 32 106 42 109 H86 C96 106 98 88 90 78 Q64 66 38 78 Z" fill="#ffffff"/>
  </g>
  <path d="M42.4 116 H55.6 L54.4 123 H50.4 L49 119.6 L47.6 123 H43.6 Z M72.4 116 H85.6 L84.4 123 H80.4 L79 119.6 L77.6 123 H73.6 Z" fill="#6b4a3a" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>
  <g stroke="${K}" stroke-width="4" stroke-linejoin="round">
    <path d="M51 25 C43 20 40 11 44 3 C48 10 54 13 59 20 Z" fill="#d8b48a"/><path d="M77 25 C85 20 88 11 84 3 C80 10 74 13 69 20 Z" fill="#d8b48a"/>
    <path d="M42 41 C29 33 18 36 14 45 C22 53 35 53 43 49 Z" fill="#ffc6d3"/><path d="M86 41 C99 33 110 36 114 45 C106 53 93 53 85 49 Z" fill="#ffc6d3"/>
    <path d="M64 18 C82 18 91 31 89 46 C87 62 77 72 64 72 C51 72 41 62 39 46 C37 31 46 18 64 18 Z" fill="#ffffff"/>
  </g>
  <path d="M55 20 Q58 29 63 26 Q66 32 72 21 Q64 15 55 20 Z" fill="#f3e3c8" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M45 45 Q52 37 59 45 M69 45 Q76 37 83 45" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="46" cy="54" rx="5" ry="3.2" fill="#ff9fb2"/><ellipse cx="82" cy="54" rx="5" ry="3.2" fill="#ff9fb2"/>
  <ellipse cx="64" cy="58" rx="15" ry="9.6" fill="#f3e3c8"/><path d="M59.5 54 l1.6 2 M68.5 54 l-1.6 2" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M53 63 Q64 70 75 63" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>
  ${FIOLEK(86, 66)}${FIOLEK(97, 62)}${FIOLEK(92, 76)}<path d="M74 64 Q84 72 90 80" fill="none" stroke="${ZIELONY}" stroke-width="3" stroke-linecap="round"/>`;

// Grządka: marchewka, tulipan i grzyb, a nad nimi kropelki koloru lecące do fiolki.
const KROPLA = (x, y, kolor, r = 6) =>
  `<path d="M${x} ${y - r * 1.6} C${x + r * 0.8} ${y - r * 0.5} ${x + r} ${y} ${x + r} ${y + r * 0.35} A${r} ${r * 0.95} 0 0 1 ${x - r} ${y + r * 0.35} C${x - r} ${y} ${x - r * 0.8} ${y - r * 0.5} ${x} ${y - r * 1.6} Z" fill="${kolor}" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>`;
const FARMA = `<rect width="320" height="168" fill="#bfe9ff"/>
  <circle cx="286" cy="30" r="15" fill="${ZLOTO}" stroke="${K}" stroke-width="2.4"/>
  <path d="M-10 118 Q70 84 160 108 T330 96 V170 H-10 Z" fill="#8fd46f" stroke="${K}" stroke-width="3"/>
  <g stroke="${K}" stroke-width="2.6" stroke-linejoin="round"><path d="M40 98 V76 L62 60 L84 76 V98 Z" fill="#fff3da"/><path d="M32 79 L62 54 L92 79 L86 84 L62 65 L38 84 Z" fill="#e8465a"/><rect x="55" y="80" width="14" height="19" rx="3" fill="${DREWNO}"/></g>
  <path d="M168 150 Q236 128 312 146 V170 H160 Z" fill="#9a6a45" stroke="${K}" stroke-width="3"/>
  <g stroke="${K}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
    <path d="M196 132 q-9 -9 -4 -15 q5 3 5 11 q1 -11 7 -13 q5 7 -3 16 Z" fill="${ZIELONY}"/><path d="M190 133 Q198 128 206 133 L200 152 Q198 155 196 152 Z" fill="${BURSZTYN}"/>
    <path d="M240 146 V122" fill="none" stroke="${ZIELONY}" stroke-width="4"/><path d="M231 107 L236 112 L240 105 L244 112 L249 107 Q252 124 240 125 Q228 124 231 107 Z" fill="${ROZOWY}"/>
    <path d="M276 144 V130 H288 V144 Z" fill="#fff6e3"/><path d="M267 131 Q269 115 282 115 Q295 115 297 131 Z" fill="#b5653a"/>
  </g>
  ${KROPLA(200, 104, ZIELONY)}${KROPLA(238, 88, ROZOWY)}${KROPLA(272, 98, BURSZTYN)}${KROPLA(212, 72, CYTRYNA, 5)}${KROPLA(256, 60, GRANAT, 5)}`;

const SCENY = {
  kichniecie: () => `${pracownia()}${PSIK}${wstaw(sowaAlchemik("kicha"), 74, 26, 0.98)}${STOL}`,
  sciana: () =>
    `${pracownia()}${PLAMY}${wstaw(sowaAlchemik("zdziwiona"), 14, 26, 0.98)}${STOL}${wstaw(stojak(0), 152, 84, 0.84)}`,
  kozka: () =>
    `${pracownia()}${PODLOGA}${wstaw(sowaAlchemik("zdziwiona"), 32, 38, 0.94)}${wstaw(KOZKA, 166, 28, 1.02)}`,
  farma: () =>
    `${FARMA}${wstaw(sowaAlchemik("zadowolona", "gest"), 58, 30, 0.98)}${wstaw(fiolka(ESENCJE[0], 0.45), 158, 44, 0.72)}`,
  gotowe: () =>
    `${pracownia()}${[
      [30, 78],
      [128, 22],
      [150, 60],
      [232, 90],
      [240, 20],
      [306, 84],
    ]
      .map(([x, y]) => gwiazdka(x, y, 6))
      .join("")}${wstaw(sowaAlchemik("zadowolona", "gora"), 18, 26, 0.98)}${STOL}${wstaw(stojak(1), 152, 84, 0.84)}`,
  prezent: () =>
    `${pracownia()}${PODLOGA}${wstaw(KOCIOLEK, 246, 98, 0.94)}${klab(276, 82, 8, "#8fe8cf")}${wstaw(sowaAlchemik("zwykla", "gest"), 34, 34, 0.98)}${wstaw(stojak(1), 144, 50, 0.6)}${gwiazdka(148, 40, 6)}${gwiazdka(256, 70, 5)}`,
};

/** Scena rozmowy: kichniecie, sciana, kozka, farma, gotowe, prezent. */
export const scena = (nazwa) => obrazek((SCENY[nazwa] || SCENY.kichniecie)(), 320, 168);

/** Sowa Alchemik (np. nagroda w Księdze). */
export const portret = (mina) => obrazek(sowaAlchemik(mina));

/** Pieczątka „Eliksir gotowy”, od drugiej edycji z liczbą („×2”). */
export function pieczatka(ile = 1) {
  const szerokosc = ile > 1 ? 236 : 206;
  return obrazek(
    `<g transform="rotate(-4 ${szerokosc / 2} 30)"><rect x="8" y="12" width="${szerokosc - 16}" height="36" rx="18" fill="${ZIELONY}" stroke="${K}" stroke-width="3.2"/>
      <rect x="13" y="16.6" width="${szerokosc - 26}" height="26.8" rx="13.4" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="5 4"/>
      <text x="${szerokosc / 2}" y="36" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="17" letter-spacing=".6" fill="#ffffff">ELIKSIR GOTOWY${ile > 1 ? ` ×${ile}` : ""}</text></g>`,
    szerokosc,
    60,
  );
}
