// Event „Bunt Tostera 3000” — rysunki SVG do Dziupli i okna windy (Analiza 19): Sowa Cyberpunk, okno z neonowym miastem,
// sceny rozmów, Prezes Toster, obrazki zadań z neonowym kółkiem postępu, wyświetlacz tostera, pieczątka. Kontur jak
// w całym Sowim Świecie. Znaczek-grzanka i winda są w event.js, bo potrzebują ich także gry.
import { CYBERPUNK_BODY_SVG } from "../../shared/world/species.js";
import { WINDA_SVG } from "./event.js";

const K = "#3b2f4a";
const C = Object.freeze({
  noc: "#2a2450",
  nocJasna: "#5a4a9c",
  kurtka: "#3a3566",
  roz: "#ff7cc4",
  mieta: "#6ff2e4",
  zloto: "#ffe066",
  blacha: "#d5deec",
  blachaCien: "#a9b6cc",
  grzanka: "#f0c27b",
  skorka: "#b9793c",
});

let numer = 0;
const wnetrze = (svg) => svg.replace(/^[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const TULOW = wnetrze(CYBERPUNK_BODY_SVG);
const WINDA = wnetrze(WINDA_SVG);
const wstaw = (rysunek, x, y, skala, dodatek = "") =>
  `<g transform="translate(${x} ${y}) scale(${skala})${dodatek}">${rysunek}</g>`;
const obrazek = (tresc, szerokosc = 128, wysokosc = 128) =>
  `<svg viewBox="0 0 ${szerokosc} ${wysokosc}" aria-hidden="true" focusable="false">${tresc}</svg>`;
const linia = (grubosc = 3) => `stroke="${K}" stroke-width="${grubosc}" stroke-linejoin="round" stroke-linecap="round"`;
const oko = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${linia(r * 0.32)}/><circle cx="${x}" cy="${y + r * 0.1}" r="${r * 0.58}" fill="${K}"/><circle cx="${x - r * 0.22}" cy="${y - r * 0.16}" r="${r * 0.2}" fill="#fff"/>`;

// ---------- Sowa Cyberpunk (128 × 128, proporcje i części Sówki z assets/svg/sowa) ----------

const OCZY = {
  zwykla: `<g fill="#fff" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g>
    <circle cx="47" cy="58" r="8.5" fill="${K}"/><circle cx="83" cy="58" r="8.5" fill="${K}"/>
    <circle cx="50" cy="55" r="3" fill="#fff"/><circle cx="86" cy="55" r="3" fill="#fff"/>
    <circle cx="44.4" cy="61.4" r="1.5" fill="#fff"/><circle cx="80.4" cy="61.4" r="1.5" fill="#fff"/>`,
  // Czwarta rano: półprzymknięte powieki.
  spiaca: `<g fill="#fff"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g>
    <circle cx="46" cy="62" r="7.4" fill="${K}"/><circle cx="82" cy="62" r="7.4" fill="${K}"/><circle cx="48.6" cy="62.6" r="2.2" fill="#fff"/><circle cx="84.6" cy="62.6" r="2.2" fill="#fff"/>
    <path d="M32 58 A14 14 0 0 1 60 58 Z M68 58 A14 14 0 0 1 96 58 Z" fill="#8f7fe0"/><path d="M32 58 H60 M68 58 H96" ${linia(3.4)}/>
    <g fill="none" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g>`,
  zadowolona: `<path d="M36 61 Q46 48 56 61 M72 61 Q82 48 92 61" fill="none" stroke="#ffffff" stroke-width="5.4" stroke-linecap="round"/>`,
};
const SKRZYDLO = `fill="${C.kurtka}" ${linia(4)}`;
const LAMPAS = `fill="none" stroke="${C.roz}" stroke-width="2.6" stroke-linecap="round"`;
const LEWE = `<path d="M34 67 C23 71 16 86 18 103 C28 99 35 91 38 81 C39 74 37 68 34 67 Z" ${SKRZYDLO}/><path d="M22 92 Q29 88 32 80" ${LAMPAS}/>`;
const PRAWE_GORA = `<path d="M92 80 C98 88 110 86 120 74 C124 66 122 60 118 58 C106 58 94 66 92 80 Z" ${SKRZYDLO}/><path d="M101 80 Q111 77 116 67" ${LAMPAS}/>`;
const SKRZYDLA = {
  dol: `${LEWE}<path d="M94 67 C105 71 112 86 110 103 C100 99 93 91 90 81 C89 74 91 68 94 67 Z" ${SKRZYDLO}/><path d="M106 92 Q99 88 96 80" ${LAMPAS}/>`,
  gest: `${LEWE}${PRAWE_GORA}`,
  gora: `<path d="M36 80 C30 88 18 86 8 74 C4 66 6 60 10 58 C22 58 34 66 36 80 Z" ${SKRZYDLO}/><path d="M27 80 Q17 77 12 67" ${LAMPAS}/>${PRAWE_GORA}`,
};

/** Sowa Cyberpunk; mina: zwykla, spiaca, zadowolona; skrzydła: dol, gest, gora. */
const sowaCyberpunk = (mina = "zwykla", skrzydla = "dol") => `
  <path d="M42 121 Q41 113 50 111 Q59 113 58 121 Q55 124 53 121 Q50 124 47 121 Q44 124 42 121 Z" fill="#ffb347" ${linia(3.5)}/>
  <path d="M70 121 Q69 113 78 111 Q87 113 86 121 Q83 124 81 121 Q78 124 75 121 Q72 124 70 121 Z" fill="#ffb347" ${linia(3.5)}/>
  ${TULOW}${SKRZYDLA[skrzydla]}${OCZY[mina] || OCZY.zwykla}`;

// ---------- Rzeczy: grzanka, Prezes Toster, budzik, blask ----------

const grzanka = (x, y, skala = 1, obrot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${obrot}) scale(${skala})"><path d="M-13 14 V-2 C-20 -7 -15 -17 0 -16.6 C15 -17 20 -7 13 -2 V14 Z" fill="${C.skorka}" ${linia(3)}/><path d="M-9.4 10.6 V-3.4 C-14 -7 -11 -13 0 -12.6 C11 -13 14 -7 9.4 -3.4 V10.6 Z" fill="${C.grzanka}"/></g>`;
const iskra = (x, y, r, kolor = C.zloto) =>
  `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z" fill="${kolor}"/>`;
const iskry = (lista, kolor) => lista.map(([x, y, r]) => iskra(x, y, r, kolor)).join("");

// Prezes Toster 120 × 116; mina: dumny, zly, smutny. `krawat` — bez krawata po rezygnacji; `kabel` — wtyczka w górze
// albo wyjęta i leżąca obok.
const toster = (mina = "dumny", { krawat = true, kabel = "gora" } = {}) => {
  const brwi =
    mina === "zly"
      ? `<path d="M30 48 L50 56 M90 48 L70 56" ${linia(4)}/>`
      : mina === "smutny"
        ? `<path d="M32 54 L48 47 M88 54 L72 47" ${linia(3.4)}/>`
        : `<path d="M32 48 Q41 42 50 47 M88 48 Q79 42 70 47" fill="none" ${linia(3.4)}/>`;
  const usta =
    mina === "smutny"
      ? `<path d="M52 85 Q60 78 68 85" fill="none" ${linia(3.2)}/><path d="M33 74 q-4 6 0 8 q4 -2 0 -8 Z" fill="#8fd3ff" ${linia(1.8)}/>`
      : mina === "zly"
        ? `<path d="M50 80 H70 Q68 90 60 90 Q52 90 50 80 Z" fill="#8a3b4f" ${linia(3)}/>`
        : `<path d="M51 80 Q60 87 69 80" fill="none" ${linia(3.2)}/>`;
  const przewod =
    kabel === "gora"
      ? `<path d="M20 96 C2 104 -8 92 -4 76" fill="none" ${linia(4.4)}/><rect x="-11" y="62" width="14" height="14" rx="3" fill="#fff6fb" ${linia(2.6)}/><path d="M-7 62 v-7 M-1 62 v-7" stroke="#8f99a8" stroke-width="2.6"/>`
      : `<path d="M20 100 C6 112 -6 100 -20 110" fill="none" ${linia(4.4)}/><g transform="translate(-26 110) rotate(-80)"><rect x="-7" y="-7" width="14" height="14" rx="3" fill="#fff6fb" ${linia(2.6)}/><path d="M-3 -7 v-7 M3 -7 v-7" stroke="#8f99a8" stroke-width="2.6"/></g>`;
  return `${przewod}${grzanka(44, 20, 0.98, -4)}${grzanka(76, mina === "zly" ? 12 : 20, 0.98, 5)}
    <circle cx="36" cy="108" r="8" fill="#4a4360" ${linia(3)}/><circle cx="84" cy="108" r="8" fill="#4a4360" ${linia(3)}/><circle cx="36" cy="108" r="2.6" fill="${C.blacha}"/><circle cx="84" cy="108" r="2.6" fill="${C.blacha}"/>
    <path d="M28 30 H92 Q106 30 106 46 V92 Q106 104 94 104 H26 Q14 104 14 92 V46 Q14 30 28 30 Z" fill="${C.blacha}" ${linia(4)}/>
    <path d="M16 88 H104 V92 Q104 102 94 102 H26 Q16 102 16 92 Z" fill="${C.blachaCien}"/>
    <rect x="25" y="27" width="70" height="8" rx="4" fill="${mina === "zly" ? "#ff7a3d" : "#4a4360"}" ${linia(3)}/>
    <path d="M24 44 q4 -6 12 -6" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
    <rect x="105" y="${mina === "zly" ? 72 : 50}" width="12" height="8" rx="3" fill="#4a4360" ${linia(2.6)}/>
    ${oko(42, 64, 10.4)}${oko(78, 64, 10.4)}<ellipse cx="27" cy="78" rx="5.4" ry="3" fill="#ff9fb2"/><ellipse cx="93" cy="78" rx="5.4" ry="3" fill="#ff9fb2"/>${brwi}${usta}
    ${krawat ? `<path d="M55 92 H65 L63 98 L69 111 L60 118 L51 111 L57 98 Z" fill="#e8465a" ${linia(2.6)}/><circle cx="60" cy="109" r="2" fill="${C.zloto}"/>` : ""}`;
};

// Budzik z buzią (56 × 60), dzwoni; `wskazowki` — [godzina, minuta] w stopniach.
const budzik = ([godzina, minuta], spi = false) =>
  `<circle cx="13" cy="11" r="8" fill="${C.roz}" ${linia(2.8)}/><circle cx="43" cy="11" r="8" fill="${C.roz}" ${linia(2.8)}/><path d="M16 51 L11 58 M40 51 L45 58" ${linia(4)}/>
  <circle cx="28" cy="32" r="22" fill="${C.roz}" ${linia(3)}/><circle cx="28" cy="32" r="16" fill="#fff6fb" ${linia(2.4)}/>
  <g transform="rotate(${godzina} 28 32)"><path d="M28 32 V24" ${linia(3.2)}/></g><g transform="rotate(${minuta} 28 32)"><path d="M28 32 V20" ${linia(2.4)}/></g>
  ${spi ? `<path d="M20 36 q3 3 6 0 M31 36 q3 3 6 0" fill="none" ${linia(2)}/>` : `<circle cx="21" cy="37" r="1.9" fill="${K}"/><circle cx="35" cy="37" r="1.9" fill="${K}"/><ellipse cx="28" cy="41.4" rx="2.6" ry="2" fill="${K}"/>`}`;

// ---------- Neonowe miasto ----------

const WIEZOWCE = [
  [0, 66, 34, "#4c4680"],
  [30, 40, 30, "#5d5694"],
  [64, 74, 40, "#463f78"],
  [100, 30, 32, "#544c8a"],
  [136, 58, 44, "#4c4680"],
  [184, 36, 30, "#5d5694"],
  [218, 70, 38, "#463f78"],
  [252, 46, 32, "#544c8a"],
  [286, 62, 40, "#4c4680"],
];
const OKNA = [C.zloto, C.roz, C.mieta];
/** Panorama Neonowa 320 × 168: wieżowce, okna, szyldy i latające reklamy. `dzien` — po zwycięstwie: jasne niebo. */
const miasto = (dzien = false) => {
  numer += 1;
  const id = `seNeon${numer}`;
  const [gora, dol] = dzien ? ["#ffd9a0", "#ffb3c8"] : [C.noc, C.nocJasna];
  const domy = WIEZOWCE.map(([x, y, w, kolor], ktory) => {
    let okna = "";
    for (let wiersz = 0; wiersz < 6; wiersz += 1)
      for (let kolumna = 0; kolumna < 3; kolumna += 1) {
        const swieci = !dzien && (ktory * 7 + wiersz * 5 + kolumna * 3) % 4 === 0;
        okna += `<rect x="${x + 5 + kolumna * ((w - 8) / 3)}" y="${y + 8 + wiersz * 14}" width="5" height="7" fill="${swieci ? OKNA[(ktory + wiersz) % 3] : dzien ? "#ffffff" : "#2f2a52"}" opacity="${swieci || !dzien ? 1 : 0.35}"/>`;
      }
    return `<rect x="${x}" y="${y}" width="${w}" height="${170 - y}" fill="${dzien ? ["#b9a2dc", "#c9b3e6", "#a893d0", "#bfa9e0"][ktory % 4] : kolor}" ${linia(2.6)}/>${okna}`;
  }).join("");
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${gora}"/><stop offset="1" stop-color="${dol}"/></linearGradient></defs>
    <rect width="320" height="168" fill="url(#${id})"/>${
      dzien
        ? `<circle cx="248" cy="38" r="20" fill="#fff3c4"/>`
        : iskry(
            [
              [16, 18, 3],
              [82, 22, 2.4],
              [160, 14, 3],
              [236, 24, 2.4],
              [300, 20, 3],
            ],
            "#fff3c4",
          )
    }${domy}`;
};
// Neonowy szyld: grzanka w ramce (56 × 40).
const SZYLD = `<rect width="56" height="40" rx="7" fill="#28213f" ${linia(3)}/><rect x="4" y="4" width="48" height="32" rx="5" fill="none" stroke="${C.roz}" stroke-width="2.4"/>${grzanka(28, 21.4, 0.74)}`;
const CHODNIK = `<path d="M-4 138 H324 V172 H-4 Z" fill="#6a659c" ${linia(3.2)}/><path d="M0 146 H320" stroke="${C.mieta}" stroke-width="2.4" opacity=".8"/>`;
const CHODNIK_DZIEN = `<path d="M-4 138 H324 V172 H-4 Z" fill="#d9c3ee" ${linia(3.2)}/><path d="M0 146 H320" stroke="#ffffff" stroke-width="2.4" opacity=".8"/>`;

/** Okno Dziupli z gościem (100 × 100): neonowe miasto, migający szyld i zaspana Sowa Cyberpunk. */
export function oknoGoscia() {
  numer += 1;
  const id = `seOkno${numer}`;
  return obrazek(
    `<defs><clipPath id="${id}"><circle cx="50" cy="50" r="43"/></clipPath></defs>
    <circle cx="50" cy="50" r="48" fill="#5d5694" ${linia(3)}/>
    <g clip-path="url(#${id})">${wstaw(miasto(), -30, 0, 0.6)}<g class="se-neon">${wstaw(SZYLD, 62, 20, 0.44)}</g></g>
    <circle cx="50" cy="50" r="44" fill="none" stroke="${C.roz}" stroke-width="3.4" class="se-neon"/>
    <circle cx="50" cy="50" r="41.4" fill="none" stroke="${K}" stroke-width="1.4"/>
    <rect x="8" y="88" width="84" height="9" rx="3.5" fill="#6a659c" ${linia(2.6)}/>
    ${wstaw(sowaCyberpunk(), 14, 18, 0.58)}`,
    100,
    100,
  );
}

// ---------- Sceny rozmów (320 × 168) ----------

// Złożona kurtka z neonowymi lampasami, opaska i irokez-spinka na poduszce (120 × 90).
const STROJ = `<path d="M4 70 Q0 58 12 56 H108 Q120 58 116 70 Q120 86 106 86 H14 Q0 86 4 70 Z" fill="${C.mieta}" ${linia(3.2)}/>
  <path d="M20 62 V40 Q20 32 30 32 H48 L60 42 L72 32 H90 Q100 32 100 40 V62 Q60 70 20 62 Z" fill="${C.kurtka}" ${linia(3)}/><path d="M60 42 V66" ${linia(2.4)}/>
  <path d="M27 40 V60 M93 40 V60 M36 36 L54 50 M84 36 L66 50" fill="none" stroke="${C.roz}" stroke-width="2.8" stroke-linecap="round"/>
  <rect x="34" y="66" width="52" height="16" rx="8" fill="#28213f" ${linia(2.8)}/><rect x="37.4" y="69.2" width="45.2" height="9.6" rx="4.8" fill="none" stroke="${C.mieta}" stroke-width="2"/>
  <path d="M40 30 L38 12 L49 20 L55 2 L63 17 L73 5 L73 21 L83 14 L79 30 Z" fill="${C.roz}" ${linia(3)}/><path d="M48 29 L54 13 L58 29 Z M64 29 L70 15 L72 29 Z" fill="${C.mieta}"/>`;

const SCENY = {
  pobudka: () =>
    `${miasto()}${CHODNIK}${wstaw(sowaCyberpunk("spiaca"), 40, 26, 1)}<g class="se-budzik">${wstaw(budzik([120, 0]), 196, 74, 1.2)}</g>
    <path d="M190 82 q-7 -4 -8 -12 M270 82 q7 -4 8 -12 M184 96 q-8 0 -12 -6 M276 96 q8 0 12 -6" fill="none" stroke="${C.zloto}" stroke-width="3.4" stroke-linecap="round"/>`,
  toster: () =>
    `${miasto()}${CHODNIK}<circle cx="234" cy="84" r="66" fill="${C.zloto}" opacity=".18"/><path d="M172 150 H298 L290 132 H180 Z" fill="${C.roz}" ${linia(3)}/>${wstaw(toster("dumny"), 178, 22, 0.96)}${wstaw(sowaCyberpunk("zwykla", "gest"), 14, 34, 0.96)}`,
  przemowa: () =>
    `${miasto()}${CHODNIK}<path d="M160 -4 L92 142 H228 Z" fill="${C.zloto}" opacity=".22"/>${wstaw(toster("zly"), 100, 16, 1.02)}${grzanka(44, 48, 1.05, -24)}${grzanka(282, 42, 1.05, 20)}${grzanka(68, 104, 0.86, 16)}${grzanka(258, 106, 0.86, -14)}${wstaw(budzik([120, 0]), 268, 118, 0.7)}${wstaw(budzik([120, 0]), 16, 118, 0.7)}`,
  winda: () =>
    `${miasto()}${CHODNIK}<ellipse cx="222" cy="92" rx="74" ry="66" fill="${C.mieta}" opacity=".18"/>${wstaw(WINDA, 158, 14, 2)}${wstaw(sowaCyberpunk("zwykla", "gest"), 22, 34, 0.98)}`,
  odlaczony: () =>
    `${miasto()}${CHODNIK}${wstaw(toster("smutny", { krawat: false, kabel: "luzem" }), 98, 26, 1.02)}<g transform="translate(250 140) rotate(64)"><path d="M-5 -14 H5 L3 -8 L9 6 L0 13 L-9 6 L-3 -8 Z" fill="#e8465a" ${linia(2.6)}/></g>`,
  spokoj: () =>
    `${miasto(true)}${CHODNIK_DZIEN}${wstaw(sowaCyberpunk("zadowolona"), 34, 26, 1)}${wstaw(budzik([270, 0], true), 214, 72, 1.24)}
    <g fill="${K}" font-family="Fredoka, sans-serif" font-weight="700"><text x="276" y="70" font-size="17">z</text><text x="288" y="56" font-size="22">z</text><text x="302" y="38" font-size="27">z</text></g>`,
  prezent: () =>
    `${miasto(true)}${CHODNIK_DZIEN}${wstaw(sowaCyberpunk("zadowolona", "gest"), 26, 30, 0.96)}${wstaw(STROJ, 158, 40, 1.12)}${iskry(
      [
        [150, 44, 6],
        [302, 84, 6],
        [276, 40, 5],
        [146, 98, 4],
      ],
      "#ffffff",
    )}`,
};

/** Scena rozmowy: pobudka, toster, przemowa, winda, odlaczony, spokoj, prezent. */
export const scena = (nazwa) => obrazek((SCENY[nazwa] || SCENY.pobudka)(), 320, 168);

/** Sowa Cyberpunk (np. nagroda na liście). */
export const portret = (mina) => obrazek(sowaCyberpunk(mina));

// ---------- Lista zadań, wyświetlacz tostera, pieczątka ----------

// Obrazki zadań (środek kółka 64 × 64).
const ZADANIA = {
  reklamy: `<path d="M32 15 V20" ${linia(2.4)}/><ellipse cx="32" cy="14" rx="9" ry="2" fill="#dff7ff" ${linia(1.8)}/><rect x="16" y="20" width="32" height="22" rx="4" fill="${C.roz}" ${linia(2.4)}/><rect x="19" y="23" width="26" height="16" rx="2.6" fill="#fff6fb" ${linia(1.4)}/>${oko(25, 29.6, 2.9)}${oko(32.4, 29.6, 2.9)}<ellipse cx="28.8" cy="35.4" rx="1.8" ry="1.5" fill="#8a3b4f"/><path d="M37 36 L42.6 27" stroke="#e8465a" stroke-width="1.8" stroke-linecap="round"/><circle cx="38" cy="28.6" r="1.7" fill="#e8465a"/><circle cx="41.8" cy="34.6" r="1.7" fill="#e8465a"/>`,
  ciasteczka: `<circle cx="31" cy="32" r="14.6" fill="#e3a85f" ${linia(2.6)}/><g fill="#6b4128"><circle cx="21.6" cy="26" r="2"/><circle cx="34" cy="21" r="2"/><circle cx="41" cy="29" r="1.9"/><circle cx="21" cy="38" r="1.8"/><circle cx="38.6" cy="41" r="2"/><circle cx="30" cy="43.6" r="1.7"/></g>${oko(26.6, 31.4, 3.6)}${oko(35.4, 31.4, 3.6)}<path d="M29 38 q2 -1.6 4 0" fill="none" ${linia(1.6)}/><rect x="39" y="36" width="12" height="10.4" rx="2.4" fill="#ffd9e2" ${linia(1.9)}/><path d="M42.4 38.8 l5.2 5 M47.6 38.8 l-5.2 5" stroke="#e8465a" stroke-width="2" stroke-linecap="round"/>`,
  odkurzacze: `<path d="M44 36 L52 37.4 L53 46 H47 L46.4 41.6 L43.4 41 Z" fill="#ff9fb2" ${linia(2)}/><rect x="13" y="35" width="34" height="9.6" rx="4.2" fill="#8f9dc4" ${linia(2.4)}/><path d="M14 36.4 C14 17 46 17 46 36.4 Z" fill="#e6ecf7" ${linia(2.4)}/><circle cx="30" cy="21.4" r="2.2" fill="#ff5d6c" ${linia(1.4)}/>${oko(28.6, 31, 3.4)}${oko(38, 31, 3.4)}<path d="M23.6 25.4 L30.6 28 M42.8 25.4 L36.4 28" ${linia(2)}/>`,
  drony: `<path d="M23 25 L13.6 20 M41 25 L50.4 20" ${linia(2.6)}/><ellipse cx="13.6" cy="17.6" rx="7" ry="1.7" fill="#dff7ff" ${linia(1.6)}/><ellipse cx="50.4" cy="17.6" rx="7" ry="1.7" fill="#dff7ff" ${linia(1.6)}/><path d="M32 32 V40" ${linia(1.6)}/><ellipse cx="32" cy="26.6" rx="11" ry="7.4" fill="${C.mieta}" ${linia(2.4)}/>${oko(28.6, 26.8, 3)}${oko(35.6, 26.8, 3)}<rect x="24.6" y="39.4" width="14.8" height="11" rx="1.6" fill="#d9a066" ${linia(2.2)}/><path d="M32 39.6 V50" stroke="#e8465a" stroke-width="2.4"/><path d="M32 39 q-5 -5 -5.4 -1 q0 2 5.4 1 q5 -5 5.4 -1 q0 2 -5.4 1" fill="#e8465a" ${linia(1.3)}/>`,
  toster: wstaw(toster("dumny"), 13, 14, 0.315),
};
/** Obrazek zadania w neonowym kółku (identyfikatory z event.js): `DOWODY[id](udział 0–1)` — kółko zapala się od góry. */
export const DOWODY = Object.freeze(
  Object.fromEntries(
    Object.entries(ZADANIA).map(([id, rysunek]) => [
      id,
      (udzial = 0) => {
        const ile = Math.max(0, Math.min(1, udzial));
        const obwod = 2 * Math.PI * 28;
        return obrazek(
          `<circle cx="32" cy="32" r="28" fill="#4c4680" stroke="${K}" stroke-width="7"/><circle cx="32" cy="32" r="28" fill="none" stroke="#7d75b4" stroke-width="3"/>
          ${ile ? `<circle cx="32" cy="32" r="28" fill="none" stroke="${ile >= 1 ? C.mieta : C.roz}" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="${(obwod * ile).toFixed(1)} ${obwod.toFixed(1)}" transform="rotate(-90 32 32)"/>` : ""}${rysunek}
          ${ile >= 1 ? `<circle cx="51" cy="51" r="9" fill="${C.mieta}" ${linia(2.4)}/><path d="M46.6 51.2 L49.8 54.2 L55.4 47.8" fill="none" ${linia(2.8)}/>` : ""}`,
          64,
          64,
        );
      },
    ]),
  ),
);

/** Prezes Toster przy haśle (120 × 124); `mina`: zly (czeka na hasło), dumny (marudzi), smutny (koniec). */
export const prezes = (mina) =>
  `<svg viewBox="-34 -6 170 130" aria-hidden="true" focusable="false">${toster(mina)}</svg>`;

// Znaki na czterech przyciskach hasła (40 × 40): grzanka, serduszko, piorun, gwiazdka.
export const ZNAKI = Object.freeze([
  grzanka(20, 22, 0.82),
  `<path d="M20 33 C6 23.6 7 10.4 14.4 10.8 Q18.6 11 20 15.4 Q21.4 11 25.6 10.8 C33 10.4 34 23.6 20 33 Z" fill="#fff6fb" ${linia(2.6)}/>`,
  `<path d="M22.6 5 L9.6 22.6 H18.4 L16 35 L30.4 16.6 H21.4 Z" fill="#fff6fb" ${linia(2.6)}/>`,
  `<path d="M20 5.6 L24.4 15 L34.6 16.2 L27 23.2 L29 33.4 L20 28.2 L11 33.4 L13 23.2 L5.4 16.2 L15.6 15 Z" fill="#fff6fb" ${linia(2.6)}/>`,
]);
export const znak = (index) => obrazek(ZNAKI[index], 40, 40);

/** Pieczątka z neonu „Toster odłączony”, od drugiej edycji z liczbą („×2”). */
export function pieczatka(ile = 1) {
  const szerokosc = ile > 1 ? 262 : 232;
  return obrazek(
    `<g transform="rotate(-4 ${szerokosc / 2} 30)"><rect x="8" y="12" width="${szerokosc - 16}" height="36" rx="10" fill="#28213f" stroke="${K}" stroke-width="3.2"/>
      <rect x="13" y="16.6" width="${szerokosc - 26}" height="26.8" rx="7" fill="none" stroke="${C.roz}" stroke-width="2.4"/>
      <text x="${szerokosc / 2}" y="36" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="17" letter-spacing=".6" fill="${C.mieta}">TOSTER ODŁĄCZONY${ile > 1 ? ` ×${ile}` : ""}</text></g>`,
    szerokosc,
    60,
  );
}
