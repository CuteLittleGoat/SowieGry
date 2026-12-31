// Event „Krytyczne Hu-hu” — rysunki SVG do Dziupli: okno z Kozą Kamerdyner i tacą, sceny rozmów, stół z ekranem Mistrza Gry,
// goście przy stole, Kalendarz (finał), karta postaci, taca nad listą zadań i pieczątka. Kontur jak w całym Sowim Świecie.
// Koza Kamerdyner jest jedyną czarno-białą postacią. Bohaterowie: bohaterowie.js, sceny przygód: sceny-przygod.js,
// pozy Kozy: koza.js, podręczniki i kostki: rzeczy.js. Goście to postacie z poprzednich eventów i ich własne rysunki.
// Dodatek (trzy następne przygody) ma własne stoły, drugą tacę nad listą i nagrodę: Kapeć Kapciulhu.
import { MISTRZ_BODY_SVG } from "../../shared/world/species.js";
import * as alchemik from "../alchemik/grafiki.js";
import * as cyberpunk from "../cyberpunk/grafiki.js";
import { ADRESACI } from "../czarodziej/adresaci.js";
import * as czarodziej from "../czarodziej/grafiki.js";
import * as duszki from "../duszki/grafiki.js";
import * as postapo from "../postapo/grafiki.js";
import * as sowiedzmin from "../sowiedzmin/grafiki.js";
import { LEKARZE } from "../zombie/lekarze.js";
import { bohater } from "./bohaterowie.js";
import { MISTRZ } from "./event.js";
import { MISTRZ_GRY, TACA } from "./koza.js";
import { PRZYGODY, scenySprzedRozbudowy } from "./przygody.js";
import { RZECZY, k6, k10, k20 } from "./rzeczy.js";
import { REKWIZYTY, koniecPrzygody, scenaPrzygody } from "./sceny-przygod.js";
import { linia } from "./sowa.js";

const K = "#3b2f4a";
const C = Object.freeze({
  sciana: "#c98f5c",
  scianaCien: "#b57c4b",
  podloga: "#8a5a3b",
  stol: "#a9683f",
  stolJasny: "#c98f5c",
  noc: "#3f4585",
  zloto: "#ffc933",
  czerwony: "#e8465a",
  papier: "#fff8ea",
});

let numer = 0;
const wnetrze = (svg) => svg.replace(/^[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const wstaw = (rysunek, x, y, skala, dodatek = "") =>
  `<g transform="translate(${x} ${y}) scale(${skala})${dodatek}">${rysunek}</g>`;
const obrazek = (tresc, szerokosc = 128, wysokosc = 128) =>
  `<svg viewBox="0 0 ${szerokosc} ${wysokosc}" aria-hidden="true" focusable="false">${tresc}</svg>`;
const napis = (tekst, x, y, wielkosc, kolor = K, dodatek = "") =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${wielkosc}" fill="${kolor}" ${dodatek}>${tekst}</text>`;

// ---------- Goście przy stole ----------

const GOSCIE = Object.freeze({
  "Sowa Cyberpunk": cyberpunk,
  "Sowa Postapo": postapo,
  "Sowa Czarodziej": czarodziej,
  "Sowa Duszkołap": duszki,
  "Sowa Alchemik": alchemik,
  Sowiedźmin: sowiedzmin,
});
const IMIONA = Object.freeze({
  cyberpunk: "Sowa Cyberpunk",
  postapo: "Sowa Postapo",
  czarodziej: "Sowa Czarodziej",
  duszkolap: "Sowa Duszkołap",
  alchemik: "Sowa Alchemik",
  babcia: "Babcia Uszatka",
  piorkolog: "dr Pawcio, Piórkolog",
  sowiedzmin: "Sowiedźmin",
  niekciej: "Niekciej",
});
// Postacie z jedną miną: rysunek na siatce 128 × 128. Babcia Uszatka jest z eventu poczty (siatka 64 × 64), a doktor Pawcio
// ma ogon poza siatką, więc jest odsunięty w prawo.
const Z_JEDNA_MINA = Object.freeze({
  Niekciej: LEKARZE.niekciej,
  "Babcia Uszatka": wstaw(ADRESACI.babcia, 2, 6, 1.92),
  "dr Pawcio, Piórkolog": wstaw(LEKARZE.piorkolog, 10, 14, 0.84),
});
// Treść portretu (128 × 128) po imieniu z tekstów; kto inny niż na listach, ten jest Kozą Kamerdyner.
const gosc = (kto, mina) =>
  Z_JEDNA_MINA[kto] || (GOSCIE[kto] ? wnetrze(GOSCIE[kto].portret(mina)) : MISTRZ_GRY.opowiada);

/** Portret kogoś przy stole (128 × 128) po imieniu z przygody.js. */
export const przyStole = (kto, mina) => obrazek(gosc(kto, mina));

// ---------- Sowa Mistrz Gry (nagroda) ----------

const TULOW = wnetrze(MISTRZ_BODY_SVG);
const REKAW = `fill="#8a2c46" ${linia(4)}`;
const OCZY = {
  zwykla: `<g fill="#fff" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g><circle cx="47" cy="58" r="8.5" fill="${K}"/><circle cx="83" cy="58" r="8.5" fill="${K}"/><circle cx="50" cy="55" r="3" fill="#fff"/><circle cx="86" cy="55" r="3" fill="#fff"/>
    <circle cx="44.4" cy="61.4" r="1.5" fill="#fff"/><circle cx="80.4" cy="61.4" r="1.5" fill="#fff"/>`,
  zadowolona: `<path d="M36 61 Q46 48 56 61 M72 61 Q82 48 92 61" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
};
const sowaMistrz = (mina = "zwykla") => `
  <path d="M42 121 Q41 113 50 111 Q59 113 58 121 Q55 124 53 121 Q50 124 47 121 Q44 124 42 121 Z M70 121 Q69 113 78 111 Q87 113 86 121 Q83 124 81 121 Q78 124 75 121 Q72 124 70 121 Z" fill="#f59e3b" ${linia(3.5)}/>
  ${TULOW}<path d="M34 67 C23 71 16 86 18 103 C28 99 35 91 38 81 C39 74 37 68 34 67 Z M94 67 C105 71 112 86 110 103 C100 99 93 91 90 81 C89 74 91 68 94 67 Z" ${REKAW}/>${OCZY[mina] || OCZY.zwykla}`;
/** Portret do nagrody. */
export const portret = (mina) => obrazek(sowaMistrz(mina));

// ---------- Dziupla i stół ----------

const okienko = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.noc}" ${linia(4)}/><circle cx="${x + r * 0.3}" cy="${y - r * 0.24}" r="${r * 0.34}" fill="#fff0b3"/><circle cx="${x - r * 0.42}" cy="${y + r * 0.2}" r="1.5" fill="#fff"/><circle cx="${x - r * 0.1}" cy="${y + r * 0.56}" r="1.3" fill="#fff"/><path d="M${x} ${y - r} V${y + r} M${x - r} ${y} H${x + r}" stroke="${K}" stroke-width="3"/>`;
const SCIANA = `<rect width="320" height="168" fill="${C.sciana}"/><path d="M0 34 H320 M0 72 H320 M46 0 V34 M150 0 V34 M262 0 V34 M96 34 V72 M214 34 V72 M30 72 V120 M290 72 V120" stroke="${C.scianaCien}" stroke-width="3"/>`;
const PODLOGA = `<path d="M0 124 H320 V168 H0 Z" fill="${C.podloga}" ${linia(3)}/><path d="M0 146 H320 M70 124 V146 M196 124 V146 M130 146 V168 M256 146 V168" stroke="#6d452c" stroke-width="2.6"/>`;
const BLAT = `<path d="M0 124 Q160 112 320 124 V168 H0 Z" fill="${C.stol}" ${linia(3.4)}/><path d="M0 132 Q160 120 320 132" fill="none" stroke="${C.stolJasny}" stroke-width="4"/>`;
const HERBATA = `<path d="M-11 -14 H11 L8 6 Q0 9 -8 6 Z" fill="#ffffff" ${linia(2.6)}/><path d="M10 -9 Q19 -9 17 -2 Q16 3 8 2" fill="none" ${linia(2.6)}/><ellipse cy="-14" rx="11" ry="3.4" fill="#c4774a" ${linia(2.2)}/><path d="M-3 -20 q-4 -5 0 -9 M4 -20 q-4 -5 0 -9" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>`;
const PALUSZKI = `<path d="M-8 -8 L-11 -25 M-3 -8 L-4 -29 M2 -8 L4 -27 M7 -8 L12 -24" ${linia(5)}/><path d="M-8 -8 L-11 -25 M-3 -8 L-4 -29 M2 -8 L4 -27 M7 -8 L12 -24" stroke="#e0a45c" stroke-width="2.2" stroke-linecap="round"/><path d="M-12 -10 H12 L9 6 H-9 Z" fill="#8fd3ff" ${linia(2.6)}/>`;
// Kolor światła nad stołem w każdej grze.
const SWIATLO = Object.freeze({
  neurosowa: "#ffb27a",
  wypad: "#c9ec8f",
  mlotek: "#b9b6f2",
  mlotek40: "#ff9a9a",
  lochy: "#ffe08a",
  kapciulhu: "#8fd8c6",
  sowampir: "#ff9fc4",
});
const KSIEGA = Object.freeze({
  neurosowa: "ksiega-neurosowa",
  wypad: "ksiega-wypad",
  mlotek: "ksiega-mlotek",
  mlotek40: "ksiega-40",
  lochy: "ksiega-lochy",
  kapciulhu: "ksiega-kapciulhu",
  sowampir: "ksiega-sowampir",
});
const KOSTKI_GRY = Object.freeze({
  neurosowa: `${k20(0, 0, 9, "#7a5bd0", "#b9a4f2", "20")}${k20(19, 5, 9, "#e8604a", "#ffb3a3", "7")}${k20(38, 0, 9, "#3a9d8f", "#9fe3d6", "1")}`,
  wypad: `<rect x="-6" y="-12" width="48" height="24" rx="6" fill="#6f7a5a" ${linia(2.6)}/><rect x="-1" y="-8" width="28" height="16" rx="3" fill="#183a22" ${linia(1.8)}/>${napis("77", 13, 5, 12, "#7df58a")}<circle cx="34" cy="-4" r="2.4" fill="${C.czerwony}"/><circle cx="34" cy="4" r="2.4" fill="${C.zloto}"/>`,
  mlotek: `${k10(4, 0, 10, "#ff9fb2", "#ffd9e1", "70")}${k10(28, 4, 10, "#4f9bd9", "#bfe0ff", "3")}`,
  mlotek40: `<path d="M-6 -14 H30 L26 12 H-2 Z" fill="#cfd3de" ${linia(2.8)}/><path d="M-6 -14 Q12 -34 30 -14" fill="none" ${linia(2.4)}/>${k6(4, -17, 5.4, "#ffffff", 5, 8)}${k6(16, -20, 5.4, C.czerwony, 6, -10, "#ffffff")}${k6(24, -15, 5.4, "#ffffff", 3, 20)}${k6(42, 7, 5.4, "#ffffff", 4, 12)}`,
  lochy: `${k20(2, 0, 11, "#8a2c46", "#ff9fb2", "20")}${k20(30, 4, 11, "#3f8f5a", "#bfe8a8", "2")}`,
  kapciulhu: `${k10(4, 0, 10, "#2f6f78", "#a8e0d2", "0")}${k10(28, 4, 10, "#8f6fae", "#dcc9f0", "1")}`,
  sowampir: `${k10(0, 0, 9, "#3a2f55", "#b9a4f2", "7")}${k10(19, 5, 9, "#3a2f55", "#b9a4f2", "6")}${k10(38, 0, 9, "#c22f55", "#ffb3c4", "10")}`,
});

/** Stół przed przygodą: Koza Kamerdyner za ekranem, gość z danego świata po lewej, Niekciej po prawej. */
export const stolik = (gra) =>
  obrazek(
    `${SCIANA}${okienko(44, 34, 19)}<path d="M160 0 V14" ${linia(3)}/><path d="M138 26 Q142 12 160 12 Q178 12 182 26 Z" fill="${C.czerwony}" ${linia(3)}/><path d="M138 27 H182 L236 130 H84 Z" fill="${SWIATLO[gra]}" opacity=".32"/>
    ${wstaw(gosc(IMIONA[PRZYGODY[gra].gosc]), 14, 42, 0.68)}${wstaw(gosc("Niekciej"), 222, 48, 0.68)}${wstaw(MISTRZ_GRY.parawan, 113, 24, 0.74)}
    ${BLAT}${wstaw(RZECZY[KSIEGA[gra]], 126, 116, 0.72, " rotate(-5)")}${wstaw(KOSTKI_GRY[gra], 190, 146, 1)}${wstaw(REKWIZYTY[gra], 92, 158, 1.05)}${wstaw(HERBATA, 40, 154, 1)}${wstaw(PALUSZKI, 288, 156, 1)}`,
    320,
    168,
  );

// ---------- Kalendarz ----------

const TWARZE = Object.freeze({
  grozna: `<g fill="#fff" ${linia(3)}><circle cx="-17" cy="-4" r="11"/><circle cx="17" cy="-4" r="11"/></g><circle cx="-14" cy="-2" r="5" fill="${K}"/><circle cx="14" cy="-2" r="5" fill="${K}"/><path d="M-32 -20 L-8 -11 M32 -20 L8 -11" ${linia(5)}/><path d="M-20 17 Q0 8 20 17 Q16 32 0 32 Q-16 32 -20 17 Z" fill="${K}" ${linia(2.6)}/><path d="M-13 14.4 l4 6 l4 -7 M5 13.4 l4 7 l4 -6" fill="#fff" ${linia(1.6)}/>`,
  niepewna: `<g fill="#fff" ${linia(3)}><circle cx="-17" cy="-4" r="11"/><circle cx="17" cy="-4" r="11"/></g><circle cx="-13" cy="-6" r="4.4" fill="${K}"/><circle cx="21" cy="-6" r="4.4" fill="${K}"/><path d="M-30 -16 Q-18 -24 -8 -19 M30 -16 Q18 -24 8 -19" fill="none" ${linia(3.4)}/><path d="M-13 20 q4 -5 8 0 t8 0 t8 0" fill="none" ${linia(3)}/>`,
  zdziwiona: `<g fill="#fff" ${linia(3)}><circle cx="-17" cy="-5" r="12"/><circle cx="17" cy="-5" r="12"/></g><circle cx="-17" cy="-5" r="3.4" fill="${K}"/><circle cx="17" cy="-5" r="3.4" fill="${K}"/><ellipse cy="19" rx="6.4" ry="8" fill="${K}"/><path d="M36 -20 q-7 10 0 14 q7 -4 0 -14 Z" fill="#8fd3ff" ${linia(2)}/>`,
  mila: `<g fill="#fff" ${linia(3)}><circle cx="-17" cy="-4" r="12"/><circle cx="17" cy="-4" r="12"/></g><circle cx="-16" cy="-3" r="7" fill="${K}"/><circle cx="18" cy="-3" r="7" fill="${K}"/><circle cx="-13.4" cy="-6" r="2.6" fill="#fff"/><circle cx="20.6" cy="-6" r="2.6" fill="#fff"/><path d="M-8 15 Q0 23 8 15" fill="none" ${linia(3)}/><ellipse cx="-31" cy="10" rx="6" ry="3.4" fill="#ff9fb2"/><ellipse cx="31" cy="10" rx="6" ry="3.4" fill="#ff9fb2"/>`,
});
/** Kalendarz ścienny z twarzą (środek w 0, 0, około 130 × 140): mina i to, czy „dziś” jest zakreślone. */
export function kalendarz(mina = "grozna", dzis = false) {
  const kartki = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((index) => {
    const [x, y] = [-46 + (index % 7) * 13.4, 41 + Math.floor(index / 7) * 13];
    const wolny = index === 10;
    return `<rect x="${x}" y="${y}" width="11" height="10.4" rx="2" fill="${wolny ? (dzis ? C.zloto : "#e9f7d8") : "#ffffff"}" stroke="${K}" stroke-width="1.5"/>${
      wolny
        ? dzis
          ? `<path d="M${x + 5.5} ${y + 8.6} c-4.6 -3 -3.6 -6 -1.6 -5.6 q1.6 .4 1.6 1.6 q0 -1.2 1.6 -1.6 c2 -.4 3 2.6 -1.6 5.6 Z" fill="${C.czerwony}"/>`
          : ""
        : `<path d="M${x + 2.6} ${y + 2.6} l5.8 5.4 M${x + 8.4} ${y + 2.6} l-5.8 5.4" stroke="${C.czerwony}" stroke-width="2" stroke-linecap="round"/>`
    }`;
  });
  return `<path d="M-50 6 Q-76 0 -78 -26 M50 6 Q74 12 82 -8" fill="none" ${linia(9)}/><path d="M-50 6 Q-76 0 -78 -26 M50 6 Q74 12 82 -8" fill="none" stroke="#ffb35c" stroke-width="3.6" stroke-linecap="round"/><path d="M-24 70 V84 M24 70 V84" ${linia(8)}/><path d="M-24 84 H-36 M24 84 H36" ${linia(8)}/>
    <path d="M-50 -62 H56 V76 H-50 Z" fill="#e3d6bd" ${linia(3)}/><path d="M-56 -66 H52 V70 Q46 78 36 72 H-56 Z" fill="${C.papier}" ${linia(4)}/><path d="M-56 -66 H52 V-34 H-56 Z" fill="${C.czerwony}" ${linia(4)}/>${napis("NIE MAM CZASU", -2, -45, 11.4, "#ffffff")}
    <g ${linia(3)}>${[-40, -21, -2, 17, 36].map((x) => `<path d="M${x} -58 V-74 Q${x + 6} -80 ${x + 8} -70" fill="none"/>`).join("")}</g>${wstaw(TWARZE[mina] || TWARZE.grozna, -2, -2, 1)}${kartki.join("")}
    <g transform="translate(84 -16) rotate(24)"><rect x="-5" y="-26" width="10" height="28" rx="3" fill="${C.czerwony}" ${linia(2.6)}/><path d="M-4 -26 L0 -36 L4 -26 Z" fill="#7a2030" ${linia(2)}/></g><circle cx="-78" cy="-28" r="6" fill="#ffb35c" ${linia(3)}/>`;
}

// Miny Kalendarza w finale: im więcej osób przy stole, tym mniejszy i mniej pewny.
const KROKI = Object.freeze([
  ["grozna", 0.92],
  ["grozna", 0.82],
  ["niepewna", 0.72],
  ["zdziwiona", 0.61],
  ["zdziwiona", 0.52],
]);
/** Finał: Kalendarz (rośnie i maleje) i drużyna, którą już namówiono; `krok` 0–4, `zebrani` — identyfikatory osób. */
export function walka(krok, zebrani = [], teraz = null) {
  const [mina, skala] = KROKI[Math.min(KROKI.length - 1, krok)];
  return obrazek(
    `<rect width="320" height="168" fill="#4a4076"/><path d="M0 0 H320 V60 Q160 96 0 60 Z" fill="#3c3464"/>${okienko(292, 30, 18)}${PODLOGA}<ellipse cx="96" cy="150" rx="${70 * skala}" ry="8" fill="${K}" opacity=".35"/>
    ${wstaw(kalendarz(mina), 96, 146 - 84 * skala, skala)}
    ${zebrani.map((id, index) => wstaw(gosc(IMIONA[id], "zadowolona"), 160 + index * 35, 98 + (index % 2) * 8, 0.42)).join("")}
    ${teraz ? wstaw(gosc(IMIONA[teraz], "zwykla"), 196, 22, 0.62) : ""}`,
    320,
    168,
  );
}

// ---------- Sceny rozmów (320 × 168) ----------

const DRZWI = (x) =>
  `<path d="M${x} 128 V52 Q${x + 42} -6 ${x + 84} 52 V128 Z" fill="#7a4a2e" ${linia(4)}/><path d="M${x + 28} 24 V128 M${x + 56} 24 V128" ${linia(2.4)}/><path d="M${x} 58 H${x + 84} M${x} 104 H${x + 84}" stroke="#5a5470" stroke-width="7"/><circle cx="${x + 70}" cy="84" r="5" fill="${C.zloto}" ${linia(2.4)}/>`;
const kropla = (x, y) => `<path d="M${x} ${y} q-4 6 0 8 q4 -2 0 -8 Z" fill="#8fd3ff" ${linia(1.6)}/>`;
const wir = (d) =>
  `<path d="${d}" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round" opacity=".5"/><path d="${d}" fill="none" stroke="#e6f4ff" stroke-width="4" stroke-linecap="round"/>`;
const plaszcz = `<path d="M-20 -14 Q-46 -6 -50 24 L-34 30 Q-30 12 -20 6 Z M20 -14 Q46 -6 50 24 L34 30 Q30 12 20 6 Z" fill="#7a2540" ${linia(3.2)}/><path d="M-49 19 L-33 25 M49 19 L33 25" stroke="${C.zloto}" stroke-width="3.4"/>
    <path d="M-22 -16 Q0 -4 22 -16 L34 44 Q0 54 -34 44 Z" fill="#8a2c46" ${linia(3.4)}/><path d="M0 -6 L-9 48 H9 Z" fill="${C.papier}" ${linia(2.4)}/><path d="M-32 37 Q-20 42 -9 43 M32 37 Q20 42 9 43" fill="none" stroke="${C.zloto}" stroke-width="3.4"/>
    <path d="M-27 -14 C-32 -44 -14 -56 0 -56 C14 -56 32 -44 27 -14 Q0 0 -27 -14 Z" fill="#8a2c46" ${linia(3.4)}/><path d="M-17 -16 C-20 -36 -10 -44 0 -44 C10 -44 20 -36 17 -16 Q0 -8 -17 -16 Z" fill="#4a1526" ${linia(2.8)}/><path d="M-21 -15 C-25 -40 -12 -50 0 -50 C12 -50 25 -40 21 -15" fill="none" stroke="${C.zloto}" stroke-width="3"/>${k20(0, -5, 9, "#f0b429", "#ffe08a", "")}`;

const SCENY = {
  drzwi: () =>
    `${SCIANA}${PODLOGA}${DRZWI(30)}${okienko(280, 42, 24)}<path d="M112 128 V74 l30 -8 V120 Z" fill="${C.zloto}" opacity=".3"/>${wstaw(MISTRZ_GRY.taca, 132, 30, 0.86)}
      <g ${linia(2.6)}><path d="M252 124 l5 -40 h32 l5 40 Z" fill="#7a5bd0"/><path d="M257 84 h32" stroke="${C.zloto}" stroke-width="3"/></g>${wstaw(RZECZY["kostki-k20"], 256, 62, 0.54)}`,
  stol: () =>
    `${SCIANA}${okienko(160, 30, 18)}${wstaw(gosc("Sowiedźmin"), 16, 32, 0.76)}${wstaw(MISTRZ_GRY.parawan, 116, 26, 0.72)}${wstaw(gosc("Niekciej"), 214, 44, 0.74)}${BLAT}
      <g transform="translate(66 146) rotate(-12)" ${linia(2.4)}><path d="M-22 -4 H20 L28 0 L20 4 H-22 Z" fill="#cfd3de"/><path d="M20 -4 L28 0 L20 4 Z" fill="#fdebd0"/></g><g transform="translate(76 156) rotate(-4)" ${linia(2.4)}><path d="M-22 -4 H20 L28 0 L20 4 H-22 Z" fill="#7d8aa3"/><path d="M20 -4 L28 0 L20 4 Z" fill="#fdebd0"/></g>
      ${wstaw(HERBATA, 130, 154, 1)}${wstaw(PALUSZKI, 176, 158, 1)}<path d="M206 142 h40 v22 h-40 Z" fill="${C.papier}" ${linia(2.4)}/><path d="M212 149 h28 M212 156 h18" stroke="#c7b79c" stroke-width="2.4" stroke-linecap="round"/>`,
  okno: () =>
    `${SCIANA}<rect x="96" y="8" width="208" height="104" rx="6" fill="${C.noc}" ${linia(5)}/><circle cx="262" cy="36" r="13" fill="#fff0b3"/><circle cx="130" cy="30" r="1.6" fill="#fff"/><circle cx="190" cy="22" r="1.6" fill="#fff"/><circle cx="226" cy="58" r="1.6" fill="#fff"/><path d="M96 8 L70 20 V120 L96 112 Z M304 8 L318 18 V118 L304 112 Z" fill="#a8743f" ${linia(4)}/>
      <path d="M78 112 H320 V130 H78 Z" fill="${C.stolJasny}" ${linia(3.4)}/>${k20(134, 98, 15, "#7a5bd0", "#b9a4f2", "20")}${k10(170, 99, 14, "#ff9fb2", "#ffd9e1", "7")}${k6(202, 101, 10, "#ffffff", 5, 8)}${k6(228, 101, 10, C.czerwony, 3, -8, "#ffffff")}${k10(258, 99, 14, "#4f9bd9", "#bfe0ff", "3")}${k20(290, 98, 15, "#3a9d8f", "#9fe3d6", "13")}
      ${kropla(122, 116)}${kropla(171, 118)}${kropla(228, 116)}${kropla(286, 118)}<path d="M150 82 l3 -7 M216 86 l3 -7 M274 82 l3 -7" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>${wstaw(MISTRZ_GRY.lize, -8, 40, 0.96)}`,
  przeciag: () =>
    `${SCIANA}<rect x="196" y="6" width="118" height="100" rx="6" fill="${C.noc}" ${linia(5)}/><circle cx="288" cy="32" r="11" fill="#fff0b3"/><path d="M196 6 L174 -4 V104 L196 106 Z" fill="#a8743f" ${linia(4)}/>${PODLOGA}
      ${wir("M8 60 Q70 20 126 56 T236 40 T312 60")}${wir("M20 110 Q90 74 150 100 T306 84")}${wir("M150 20 q30 -14 44 6 q-2 18 -20 12")}
      ${wstaw(RZECZY["ksiega-neurosowa"], 128, 2, 0.62, " rotate(-14)")}${wstaw(RZECZY["ksiega-wypad"], 176, 52, 0.62, " rotate(12)")}${wstaw(RZECZY["ksiega-mlotek"], 226, 10, 0.56, " rotate(-10)")}${wstaw(RZECZY["ksiega-40"], 262, 54, 0.5, " rotate(16)")}
      ${k20(118, 82, 10, "#7a5bd0", "#b9a4f2", "20")}${k6(172, 42, 7, "#ffffff", 5, 24)}${k10(224, 84, 9, "#ff9fb2", "#ffd9e1", "7")}${k6(252, 100, 7, C.czerwony, 3, -14, "#ffffff")}${k20(154, 118, 10, "#f0b429", "#ffe08a", "20")}${wstaw(MISTRZ_GRY.pusta, -2, 38, 0.92)}`,
  cien: () =>
    `<rect width="320" height="168" fill="#2f2a55"/><path d="M0 34 H320 M0 72 H320" stroke="#3b3568" stroke-width="3"/>${okienko(160, 56, 40)}<path d="M0 124 H320 V168 H0 Z" fill="#241f45" ${linia(3)}/>
      <g transform="translate(166 70) scale(1.1)"><path d="M-56 -66 H52 V72 H-56 Z M-40 -58 V-76 M-21 -58 V-76 M17 -58 V-76 M36 -58 V-76" fill="#171331" stroke="#171331" stroke-width="8" stroke-linejoin="round"/><path d="M-50 6 Q-76 0 -78 -26 M50 6 Q74 12 82 -20" fill="none" stroke="#171331" stroke-width="10" stroke-linecap="round"/><path d="M-32 -12 L-8 -4 L-26 4 Z M32 -12 L8 -4 L26 4 Z" fill="#ffe08a"/><path d="M-20 22 l7 -6 7 6 7 -6 7 6 7 -6 7 6" fill="none" stroke="#ffe08a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>
      ${wstaw(MISTRZ_GRY.pusta, 2, 58, 0.76)}${wstaw(gosc("Niekciej"), 234, 82, 0.58)}`,
  kalendarz: () =>
    `<rect width="320" height="168" fill="#4a4076"/><path d="M0 0 H320 V60 Q160 96 0 60 Z" fill="#3c3464"/>${PODLOGA}<path d="M196 4 l-14 26 h14 l-12 24 M130 8 l12 20 h-12 l10 20" fill="none" ${linia(7)}/><path d="M196 4 l-14 26 h14 l-12 24 M130 8 l12 20 h-12 l10 20" fill="none" stroke="${C.zloto}" stroke-width="3.4" stroke-linejoin="round"/>
      <ellipse cx="226" cy="154" rx="70" ry="8" fill="${K}" opacity=".35"/>${wstaw(kalendarz("grozna"), 226, 74, 0.94)}${wstaw(gosc("Sowiedźmin", "zdziwiona"), 2, 72, 0.6)}${wstaw(gosc("Sowa Postapo", "zdziwiona"), 60, 80, 0.58)}`,
  maly: () =>
    `${SCIANA}${okienko(276, 38, 22)}${PODLOGA}<ellipse cx="172" cy="152" rx="42" ry="7" fill="${K}" opacity=".28"/>${wstaw(kalendarz("mila", true), 172, 104, 0.58)}${wstaw(gosc("Sowa Duszkołap", "zadowolona"), 12, 58, 0.72)}${wstaw(gosc("Sowiedźmin", "zadowolona"), 232, 68, 0.7)}
      <path d="M172 44 C160 36 162 26 168 27 Q172 28 172 32 Q172 28 176 27 C182 26 184 36 172 44 Z" fill="#ff7f98" ${linia(2.4)}/>`,
  wszyscy: () =>
    `${SCIANA}<path d="M8 10 Q80 38 160 14 T312 12" fill="none" ${linia(2.4)}/>${[24, 66, 108, 150, 192, 234, 276].map((x, index) => `<path d="M${x} ${[17, 24, 24, 17, 11, 10, 12][index]} h20 l-10 17 Z" fill="${["#e8465a", C.zloto, "#7bc86c", "#8fd3ff", "#c9a6f2", "#ff9fb2", "#ffb35c"][index]}" ${linia(2.2)}/>`).join("")}
      ${wstaw(gosc("Sowa Cyberpunk", "zadowolona"), 44, 36, 0.5)}${wstaw(gosc("Sowa Czarodziej", "zadowolona"), 212, 36, 0.5)}${wstaw(MISTRZ_GRY.radosna, 120, 26, 0.66)}${wstaw(gosc("Sowiedźmin", "zadowolona"), 2, 58, 0.56)}${wstaw(gosc("Sowa Postapo", "zadowolona"), 74, 62, 0.54)}${wstaw(gosc("Sowa Duszkołap", "zadowolona"), 176, 62, 0.54)}${wstaw(gosc("Niekciej"), 246, 60, 0.56)}
      ${BLAT}${wstaw(kalendarz("mila", true), 160, 130, 0.36)}${wstaw(HERBATA, 60, 158, 0.9)}${wstaw(PALUSZKI, 262, 160, 0.9)}${k20(104, 150, 9, "#f0b429", "#ffe08a", "20")}${k6(218, 150, 7, "#ffffff", 6, 12)}${k10(294, 152, 9, "#ff9fb2", "#ffd9e1", "7")}${k20(26, 152, 9, "#7a5bd0", "#b9a4f2", "12")}`,
  prezent: () =>
    `${SCIANA}${okienko(280, 36, 22)}${PODLOGA}<circle cx="214" cy="84" r="62" fill="#fff0b3" opacity=".5"/>${wstaw(MISTRZ_GRY.radosna, 14, 34, 0.92)}${wstaw(plaszcz, 192, 84, 1.12)}<g transform="translate(262 128) scale(.9)">${TACA(k20(0, -14, 16, "#f0b429", "#ffe08a", "20"))}</g>
      <path d="M254 88 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z M288 104 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 Z M136 26 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" fill="#ffffff" ${linia(1.4)}/>`,
};

/** Scena rozmowy (320 × 168). */
export const scena = (nazwa) => obrazek((SCENY[nazwa] || SCENY.drzwi)(), 320, 168);

// ---------- Przygody (stol.js) ----------

export const postac = (id, mina) => obrazek(bohater(id, mina));
export const przygoda = (id, udany, kto) => obrazek(scenaPrzygody(id, udany, kto), 320, 168);
export const zakonczenie = (gra, kto) => obrazek(koniecPrzygody(gra, kto), 320, 168);

const GWIAZDA = "M0 -10 l2.9 6.6 7.1 .7 -5.3 4.9 1.5 7 -6.2 -3.7 -6.2 3.7 1.5 -7 -5.3 -4.9 7.1 -.7 Z";
/** Ocena przygody: trzy gwiazdki. */
export const gwiazdki = (ocena = 0) =>
  `<svg class="se-gwiazdki" viewBox="0 0 78 26" role="img" aria-label="Gwiazdki: ${ocena} z 3">${[0, 1, 2].map((index) => `<path transform="translate(${13 + index * 26} 13.4)" d="${GWIAZDA}" fill="${index < ocena ? C.zloto : "#e6ddcb"}" ${linia(2.2)}/>`).join("")}</svg>`;

/** Wiersz rozegranej przygody na liście: gwiazdki i ile miejsc gracz już poznał (przed rozbudową eventu były trzy). */
export function wynikSesji(ocena = 0, { wskazowka, poznane }) {
  const przygoda = PRZYGODY[wskazowka.przygoda];
  const ile = (poznane.length ? poznane : scenySprzedRozbudowy(przygoda)).length;
  return `<span class="se-wynik-sesji">${gwiazdki(ocena)}<small>Miejsca: ${ile} z ${przygoda.sceny.length}</small></span>`;
}

/** Nagroda za dodatek: Kapeć Kapciulhu na podwyższeniu, w promieniach. */
export const nagrodaDodatku = () =>
  obrazek(
    `<circle cx="64" cy="60" r="56" fill="#d9f2e6"/><path d="M64 60 L20 20 M64 60 L64 2 M64 60 L108 20 M64 60 L6 60 M64 60 L122 60" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/><ellipse cx="64" cy="104" rx="46" ry="11" fill="#3f6f78" ${linia(3)}/>${wstaw(RZECZY.kapec, 13, 10, 1.6)}`,
  );

// ---------- Okno, zadania, taca, pieczątka ----------

/** Nocne okno: Koza Kamerdyner z tacą kostek. */
export function oknoGoscia() {
  numer += 1;
  const id = `seMistrz${numer}`;
  return obrazek(
    `<defs><clipPath id="${id}"><circle cx="50" cy="50" r="44"/></clipPath></defs>
    <g clip-path="url(#${id})"><rect width="100" height="100" fill="#5a4a9a"/><circle cx="22" cy="24" r="8" fill="#fff0b3"/><g fill="#ffffff"><circle cx="46" cy="12" r="1.4"/><circle cx="12" cy="48" r="1.2"/><circle cx="86" cy="30" r="1.4"/><circle cx="66" cy="18" r="1"/></g>
      <path d="M4 86 Q28 74 52 82 T98 78 V100 H4 Z" fill="#43367a"/>${wstaw(MISTRZ_GRY.taca, 6, 25, 0.62)}</g>
    <circle cx="50" cy="50" r="44" fill="none" stroke="#a8743f" stroke-width="8"/><circle cx="50" cy="50" r="48" fill="none" stroke="${K}" stroke-width="3"/>`,
    100,
    100,
  );
}

// Karta postaci z portretem — obrazek zadania „zagraj przygodę”.
const kartaPostaci = (kto) =>
  `<g transform="rotate(-5 32 32)"><rect x="9" y="4" width="46" height="56" rx="4" fill="${C.papier}" ${linia(3)}/><rect x="14" y="9" width="36" height="32" rx="3" fill="#cfe4ff" ${linia(2)}/>${wstaw(bohater(kto), 15.6, 7.6, 0.26)}<path d="M15 47 h22 M15 53 h15" stroke="#c7b79c" stroke-width="2.6" stroke-linecap="round"/></g>${k20(49, 51, 10, "#7a5bd0", "#b9a4f2", "")}`;

/** Obrazki zadań: znaleziona rzecz albo karta postaci z przygody. */
export const DOWODY = Object.freeze(
  Object.fromEntries(
    MISTRZ.wskazowki.map(({ id, przygoda: gra }) => [
      id,
      obrazek(gra ? kartaPostaci(PRZYGODY[gra].bohaterowie[0].id) : RZECZY[id], 64, 64),
    ]),
  ),
);

// Rzeczy na tacy: znaleziona ma rysunek, a brakująca ramkę ze znakiem zapytania.
const naTacy = (rzeczy, mam, odstep, lewy, gora) =>
  rzeczy.map(({ id }, index) => {
    const x = lewy + index * odstep;
    const y = gora + (index % 2 ? 14 : 0);
    return mam.has(id)
      ? wstaw(RZECZY[id], x, y, 0.56)
      : `<rect x="${x + 5}" y="${y + 5}" width="25" height="26" rx="7" fill="none" stroke="#8a5a3b" stroke-width="2.4" stroke-dasharray="4 4" opacity=".7"/>${napis("?", x + 17.6, y + 24, 17, "#8a5a3b", 'opacity=".7"')}`;
  });

/** Taca nad listą zadań: co już leży na stole, a czego jeszcze brakuje; rzeczy z dodatku leżą na drugiej, mniejszej. */
export function nadLista({ sprawa }) {
  const mam = new Set(sprawa.znalezione.map(({ id }) => id));
  const rzeczy = MISTRZ.wskazowki.filter(({ typ }) => typ !== "sesja");
  const glowne = rzeczy.filter(({ dodatek }) => !dodatek);
  const zDodatku = rzeczy.filter(({ dodatek }) => dodatek);
  return `<div class="se-stol-pelny">${obrazek(`<rect width="320" height="84" rx="12" fill="${C.stolJasny}"/><path d="M0 28 H320 M0 56 H320" stroke="#b57c4b" stroke-width="2.6"/><ellipse cx="160" cy="46" rx="154" ry="34" fill="#dcdbe2" ${linia(3)}/><ellipse cx="160" cy="43" rx="140" ry="27" fill="#f4f3f7"/>${naTacy(glowne, mam, 33.6, 10, 12).join("")}<path d="M0 84 H320" stroke="${K}" stroke-width="3"/><rect y="84" width="320" height="72" fill="#b98a8f"/><ellipse cx="160" cy="124" rx="122" ry="29" fill="#f0c9d2" ${linia(3)}/><ellipse cx="160" cy="121" rx="110" ry="23" fill="#fbe9ed"/>${naTacy(zDodatku, mam, 34, 56, 92).join("")}`, 320, 156)}</div>`;
}

/** Pieczątka „Mamy termin”, od drugiej edycji z liczbą („×2”). */
export function pieczatka(ile = 1) {
  const szerokosc = ile > 1 ? 252 : 222;
  return obrazek(
    `<g transform="rotate(-4 ${szerokosc / 2} 34)"><rect x="8" y="14" width="${szerokosc - 16}" height="42" rx="10" fill="#8a2c46" stroke="${K}" stroke-width="3.2"/>
      <rect x="13" y="19" width="${szerokosc - 26}" height="32" rx="7" fill="none" stroke="${C.zloto}" stroke-width="2" stroke-dasharray="5 4"/>
      ${k20(36, 35, 15, "#f0b429", "#ffe08a", "20")}${napis(`MAMY TERMIN${ile > 1 ? ` ×${ile}` : ""}`, szerokosc / 2 + 20, 41, 17, "#ffffff", 'letter-spacing=".6"')}</g>`,
    szerokosc,
    68,
  );
}
