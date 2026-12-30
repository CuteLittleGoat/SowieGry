// Event „Sowiedźmin i Potwór z Grządek” — rysunki rzeczy, które leżą w świecie Farmy (Analiza 21): portal, ekwipunek,
// ślady, skrzynka z sałatą i Leszy przy płocie. Farma wczytuje ten plik dopiero, gdy trwa event (pole `swiat` w event.js);
// te same rysunki są w Dziupli i w Księdze Potworów. Kontur jak w całym Sowim Świecie.

const K = "#3b2f4a";
const linia = (grubosc = 3) => `stroke="${K}" stroke-width="${grubosc}" stroke-linejoin="round" stroke-linecap="round"`;
const svg = (tresc, w = 64, h = 64) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${tresc}</svg>`;
/** Wnętrze rysunku bez znacznika <svg> — do wstawienia w większą scenę. */
export const wnetrze = (rysunek) => rysunek.replace(/^[^>]*>/, "").replace(/<\/svg>\s*$/, "");

const iskra = (x, y, r, kolor = "#ffffff") =>
  `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z" fill="${kolor}"/>`;

// ---------- Portal ----------

// Wir portalu (128 × 128) — Farma kręci nim i spłaszcza go w pionową owalną bramę.
const ramiona = (kolor, r, grubosc, obroty) =>
  obroty
    .map(
      (obrot) =>
        `<path transform="rotate(${obrot} 64 64)" d="M64 ${64 - r} C${64 + r * 0.7} ${64 - r} ${64 + r} ${64 - r * 0.3} ${64 + r * 0.62} ${64 + r * 0.2} C${64 + r * 0.4} ${64 + r * 0.46} ${64 + r * 0.1} ${64 + r * 0.3} 64 64" fill="none" stroke="${kolor}" stroke-width="${grubosc}" stroke-linecap="round"/>`,
    )
    .join("");
export const WIR_SVG = svg(
  `<circle cx="64" cy="64" r="58" fill="#ffd23f" stroke="${K}" stroke-width="4"/><circle cx="64" cy="64" r="50" fill="#6b3fb8" stroke="${K}" stroke-width="3"/>
  ${ramiona("#9a6be8", 44, 9, [0, 120, 240])}${ramiona("#ffd23f", 34, 4.4, [60, 180, 300])}${ramiona("#ff9fe0", 40, 4, [30, 150, 270])}
  <circle cx="64" cy="64" r="11" fill="#fff6d8"/><circle cx="64" cy="64" r="6" fill="#ffffff"/>
  ${iskra(38, 34, 5, "#fff6d8")}${iskra(94, 78, 4.4, "#fff6d8")}${iskra(46, 96, 4, "#ffd23f")}${iskra(88, 36, 3.6, "#ffd23f")}`,
  128,
  128,
);

// ---------- Ekwipunek (64 × 64) ----------

const GLEBA = `<ellipse cx="32" cy="57" rx="17" ry="5" fill="#8a5a3b" ${linia(2.6)}/><path d="M20 56 l3 -4 M42 57 l3 -5 M31 60 l1 -4" stroke="#6fae5c" stroke-width="3" stroke-linecap="round"/>`;
const miecz = (klinga, blask, jelec, uchwyt, galka) =>
  `${GLEBA}<g transform="rotate(12 32 32)"><path d="M27.4 21 H36.6 V52 L32 57 L27.4 52 Z" fill="${klinga}" ${linia(2.8)}/><path d="M32 24 V50" stroke="${blask}" stroke-width="2.6" stroke-linecap="round"/>
  <rect x="20" y="16.6" width="24" height="6" rx="3" fill="${jelec}" ${linia(2.6)}/><rect x="28.6" y="5.6" width="6.8" height="12" rx="2" fill="${uchwyt}" ${linia(2.4)}/><path d="M29.4 9 l5 2.4 M29.4 13 l5 2.4" ${linia(1.4)}/><circle cx="32" cy="4.8" r="3.4" fill="${galka}" ${linia(2.2)}/></g>`;

const STALOWY = `${miecz("#c3cada", "#eef2fa", "#b9bfd0", "#8a4a3a", "#e0b04a")}<path d="M44 40 q5 -4 9 -1 q3 3 -1 6 q-5 4 -9 1 Z" fill="#e8b878" ${linia(2.2)}/><path d="M46 42 q3 -2 5 -1" stroke="#fff1d6" stroke-width="1.8" stroke-linecap="round" fill="none"/>`;
const SREBRNY = `${miecz("#eef6ff", "#a9d4ff", "#eef3ff", "#4d6fb0", "#eef3ff")}${iskra(50, 20, 6, "#fff3a8")}${iskra(14, 34, 5, "#fff3a8")}`;

const KSIEGA = `<path d="M10 12 Q10 7 15 7 H50 Q55 7 55 12 V52 Q55 57 50 57 H15 Q10 57 10 52 Z" fill="#8a3f52" ${linia(3.2)}/><path d="M16 50 H55 M16 53.6 H54" stroke="#fff1d6" stroke-width="2.6"/><path d="M10 52 Q10 46.6 16 46.6 H55" fill="none" ${linia(2.4)}/>
  <path d="M19 7 V46.6" ${linia(2.2)}/><path d="M23 15 L26 9.6 L31 13 H43 L48 9.6 L51 15 Q54 34 37 39 Q20 34 23 15 Z" fill="#6fae5c" ${linia(2.4)}/>
  <circle cx="31" cy="22" r="5" fill="#ffffff" ${linia(2)}/><circle cx="43" cy="22" r="5" fill="#ffffff" ${linia(2)}/><circle cx="32" cy="23" r="2.4" fill="${K}"/><circle cx="42" cy="23" r="2.4" fill="${K}"/>
  <path d="M30 30 Q37 35 44 30" fill="none" ${linia(2.2)}/><path d="M34 32 v3 h3 v-2.4" fill="#ffffff" ${linia(1.4)}/>`;

const KONIK = `<path d="M7 50 Q32 64 57 50" fill="none" ${linia(7.4)}/><path d="M7 50 Q32 64 57 50" fill="none" stroke="#e0574a" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M19 40 L15 54 M45 40 L49 54" ${linia(7)}/><path d="M19 40 L15 54 M45 40 L49 54" stroke="#c98d5e" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M12 26 Q5 30 7 42 Q12 40 14 33 Z" fill="#fff1d6" ${linia(2.6)}/>
  <path d="M13 34 Q14 26 24 27 H36 L41 11 Q46 5 53 10 L60 18 Q61 24 55 24 L50 22 L48 40 Q46 45 40 45 H20 Q13 44 13 34 Z" fill="#c98d5e" ${linia(3)}/>
  <path d="M42 8 L39 3 L46 6 Z" fill="#c98d5e" ${linia(2.2)}/><path d="M41 11 Q33 13 34 25 Q38 24 41 20 Z" fill="#fff1d6" ${linia(2.4)}/>
  <circle cx="49.4" cy="14.6" r="2.6" fill="${K}"/><circle cx="50.2" cy="13.8" r=".9" fill="#fff"/><ellipse cx="54" cy="19.6" rx="2.6" ry="1.6" fill="#ff9fb2"/>
  <path d="M22 27 H34 Q35 36 28 36.6 Q21 36 22 27 Z" fill="#4d6fb0" ${linia(2.4)}/><circle cx="28" cy="31.4" r="1.8" fill="#ffd23f"/>`;

// ---------- Eliksiry (64 × 64): butelka z sową na korku ----------

const eliksir = (plyn, jasny, znak) =>
  `<path d="M24 22 V28 Q11 33 11 45 Q11 59 32 59 Q53 59 53 45 Q53 33 40 28 V22 Z" fill="#eef8ff" ${linia(3)}/><path d="M14 42 Q23 37 32 41 T50 42 Q51.4 56 32 56 Q12.6 56 14 42 Z" fill="${plyn}"/>
  <circle cx="22" cy="48" r="2" fill="${jasny}"/><circle cx="43" cy="51" r="1.6" fill="${jasny}"/><path d="M18 36 Q16 40 16 44" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>${znak}
  <rect x="22" y="18" width="20" height="6" rx="2.6" fill="#c9a47e" ${linia(2.4)}/><path d="M25 18 V11 L23.6 4.6 L28.6 7.6 H35.4 L40.4 4.6 L39 11 V18 Z" fill="#c98f5c" ${linia(2.4)}/><circle cx="29" cy="12" r="2" fill="#ffd23f" ${linia(1.2)}/><circle cx="35" cy="12" r="2" fill="#ffd23f" ${linia(1.2)}/>`;
const WZROK = eliksir(
  "#ffd23f",
  "#fff6d8",
  `<path d="M22 47 Q32 38.6 42 47 Q32 55 22 47 Z" fill="#ffffff" ${linia(2.2)}/><circle cx="32" cy="47" r="3.4" fill="#e0862a" ${linia(1.6)}/>`,
);
const KROK = eliksir(
  "#8fd3ff",
  "#ffffff",
  `<path d="M26 52 Q24 46 27 43 Q31 42 31.6 46 Q36 49 40 49 Q41.6 52 39 53 H28 Q26.4 53 26 52 Z" fill="#ff9fb2" ${linia(2)}/>`,
);
const CZUJKA = eliksir(
  "#8a4fd0",
  "#e0c8ff",
  `<path d="M35.6 41.4 A6.4 6.4 0 1 0 38 51 A5.2 5.2 0 0 1 35.6 41.4 Z" fill="#ffe066" ${linia(1.8)}/><path d="M26 42 h4.4 l-4.4 4.6 h4.4" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
);

// ---------- Ślady (64 × 64) ----------

// Odcisk raciczki: dwie połówki, u góry węższe.
const odcisk = (x, y, skala, obrot) =>
  `<g transform="translate(${x} ${y}) rotate(${obrot}) scale(${skala})"><path d="M-2 -14 C-10 -12 -13 2 -10 12 C-7 16 -2 13 -2 8 Z M2 -14 C10 -12 13 2 10 12 C7 16 2 13 2 8 Z" fill="#6d4a34" ${linia(2.4)}/><path d="M-6 -6 q-3 6 -2 12 M6 -6 q3 6 2 12" fill="none" stroke="#a5784f" stroke-width="2" stroke-linecap="round"/></g>`;
const RACICZKA = `<path d="M8 34 Q8 14 32 13 Q56 14 56 34 Q55 55 32 55 Q9 55 8 34 Z" fill="#c99a68" stroke="#a5784f" stroke-width="2.6"/>${odcisk(32, 34, 1.24, 0)}`;
const TROP = `${odcisk(22, 44, 0.86, 14)}${odcisk(42, 22, 0.86, 14)}`;
const LISC = `<path d="M12 50 C6 28 20 9 52 8 C58 34 42 56 20 52 Z" fill="#7bc86c" ${linia(3)}/><path d="M15 54 Q26 36 46 16 M26 38 L24 25 M34 29 L33 17 M27 38 L40 38" fill="none" stroke="#4c9a5e" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M44 12 Q53 14 53 23" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/><path d="M22 20 Q30 13 38 13" fill="none" stroke="#e9ffe0" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M46 40 q7 9 0 13 q-7 -4 0 -13 Z M56 32 q4 6 0 8.6 q-4 -2.6 0 -8.6 Z" fill="#a9e4ff" ${linia(2)}/>`;
const SWIADEK = `<path d="M10 8 H54 Q60 8 60 14 V38 Q60 44 54 44 H34 L22 57 L24 44 H10 Q4 44 4 38 V14 Q4 8 10 8 Z" fill="#ffffff" ${linia(3.2)}/><path d="M32 14 V28" stroke="#e0574a" stroke-width="7" stroke-linecap="round"/><circle cx="32" cy="37" r="3.8" fill="#e0574a"/>`;
// Serwetka złożona w łabędzia.
const SERWETKA = `<path d="M8 40 L34 22 L58 30 L52 50 Q32 58 14 50 Z" fill="#ffffff" ${linia(3)}/><path d="M34 22 L30 50 M46 26 L40 52" fill="none" stroke="#cfd6e6" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M10 42 Q22 34 19 22 Q17 13 24 9 Q32 7 33 14 L42 17 L32 19 Q28 19 28 24 Q30 36 24 46 Z" fill="#ffffff" ${linia(3)}/><path d="M33 14 L42 17 L32 19 Z" fill="#f59e3b" ${linia(2)}/><circle cx="27" cy="13.4" r="1.8" fill="${K}"/>
  <path d="M16 51 Q32 56 50 50" fill="none" stroke="#e0574a" stroke-width="2.4" stroke-dasharray="4 4"/>`;
const SLOIK = `<path d="M15 20 H49 Q55 27 54 40 Q53 58 46 58 H18 Q11 58 10 40 Q9 27 15 20 Z" fill="#eef8ff" fill-opacity=".9" ${linia(3.2)}/><rect x="13" y="8" width="38" height="11" rx="4" fill="#ffc933" ${linia(3)}/><path d="M20 10 V17 M27 10 V17 M34 10 V17 M41 10 V17" stroke="#d99a1a" stroke-width="2"/>
  <path d="M16 28 Q15 34 16 40" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round"/><rect x="19" y="31" width="27" height="17" rx="3" fill="#ffffff" ${linia(2.4)}/>
  <text x="32.6" y="44.4" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="12.4" fill="${K}">K.K.</text>
  <path d="M22 53 l5 -3 v6 Z M34 53 l-5 -3 v6 Z" fill="#ff9fb2" ${linia(1.4)}/>`;
const LATARKA = `<path d="M34 34 L62 14 V56 Z" fill="#fff3a8" opacity=".85"/><path d="M4 28 H24 L36 20 V48 L24 40 H4 Q1 34 4 28 Z" fill="#e0574a" ${linia(3)}/><path d="M36 19 V49" ${linia(5)}/><path d="M36 21 V47" stroke="#ffe066" stroke-width="2.2" stroke-linecap="round"/><rect x="12" y="25" width="8" height="5" rx="2.4" fill="#ffffff" ${linia(2)}/>`;

// Skrzynka z sałatą na przynętę.
const SALATA = `<g ${linia(2.6)}><path d="M8 34 Q2 22 14 19 Q18 10 26 17 Q34 24 28 36 Z" fill="#8fd67a"/><path d="M36 35 Q28 24 38 18 Q44 9 52 17 Q62 21 57 34 Z" fill="#8fd67a"/><path d="M20 36 Q14 24 25 20 Q32 11 40 20 Q50 25 44 37 Z" fill="#b5ec98"/></g><path d="M32 22 V34 M26 27 Q30 29 32 33 M38 27 Q34 29 32 33" fill="none" stroke="#6fae5c" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M5 34 H59 L55 58 H9 Z" fill="#d9a066" ${linia(3.2)}/><path d="M7 42 H57 M8.6 50 H56" stroke="#a5713f" stroke-width="2.4"/><rect x="20" y="40" width="24" height="12" rx="2.4" fill="#fff1d6" ${linia(2)}/><text x="32" y="49.4" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="6.4" fill="${K}">MNIAM</text>`;

// ---------- Leszy (128 × 128) ----------

const lisc = (x, y, obrot, kolor, skala = 1) =>
  `<path transform="translate(${x} ${y}) rotate(${obrot}) scale(${skala})" d="M0 0 C-9 -6 -9 -18 0 -25 C9 -18 9 -6 0 0 Z" fill="${kolor}" ${linia(2.4)}/>`;
const galaz = (d, grubosc = 6) =>
  `<path d="${d}" fill="none" ${linia(grubosc + 5)}/><path d="${d}" fill="none" stroke="#8a6244" stroke-width="${grubosc}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Poroże z jednej strony (po prawej; lewe to odbicie) i głowa: czaszka jelenia z wielkimi, błyszczącymi oczami.
const POROZE =
  "M76 35 C84 30 96 30 103 18 M92 27 C94 20 91 14 87 9 M99 23 C106 23 112 21 116 15 M84 30 C92 34 102 34 110 30";
const ODBICIE = 'transform="matrix(-1 0 0 1 128 0)"';
const GLOWA_LESZEGO = `<path d="M88 46 Q103 36 115 45 Q108 58 90 55 Z" fill="#8fd67a" ${linia(3)}/><path d="M92 50 Q101 47 109 47" fill="none" stroke="#5fa552" stroke-width="2.4" stroke-linecap="round"/>
  <g ${ODBICIE}><path d="M88 46 Q103 36 115 45 Q108 58 90 55 Z" fill="#8fd67a" ${linia(3)}/><path d="M92 50 Q101 47 109 47" fill="none" stroke="#5fa552" stroke-width="2.4" stroke-linecap="round"/></g>
  <path d="M64 28 C82 28 93 37 92 51 C91 62 83 66 79 72 C77 82 74 90 64 90 C54 90 51 82 49 72 C45 66 37 62 36 51 C35 37 46 28 64 28 Z" fill="#fff4e0" ${linia(4)}/>
  <path d="M64 33 V41 M58 35 l3 4 M70 35 l-3 4" fill="none" stroke="#e3cba4" stroke-width="2.6" stroke-linecap="round"/><path d="M55 70 Q58 76 57 81 M73 70 Q70 76 71 81" fill="none" stroke="#e3cba4" stroke-width="2.4" stroke-linecap="round"/>
  <ellipse cx="50" cy="54" rx="9.6" ry="10.6" fill="${K}"/><ellipse cx="78" cy="54" rx="9.6" ry="10.6" fill="${K}"/><circle cx="53.4" cy="50" r="3.9" fill="#ffffff"/><circle cx="81.4" cy="50" r="3.9" fill="#ffffff"/><circle cx="47" cy="58.6" r="2" fill="#ffe98a"/><circle cx="75" cy="58.6" r="2" fill="#ffe98a"/>
  <ellipse cx="44.6" cy="66" rx="4.8" ry="2.8" fill="#ff9fb2"/><ellipse cx="83.4" cy="66" rx="4.8" ry="2.8" fill="#ff9fb2"/>
  <path d="M59 72 q3 1 2.4 5 q-3 0 -4 -2.6 Z M69 72 q-3 1 -2.4 5 q3 0 4 -2.6 Z" fill="${K}"/><path d="M58.6 82 Q64 86.4 69.4 82" fill="none" ${linia(2.6)}/>`;
// Gniazdko z pisklęciem na prawym porożu.
const GNIAZDKO = `<path d="M88 31 Q97 39 109 30 Q108 41 98 41 Q89 40 88 31 Z" fill="#c98d5e" ${linia(2.8)}/><path d="M91 35 q7 4 15 -.6" fill="none" stroke="#8a5a3b" stroke-width="1.8" stroke-linecap="round"/><path d="M92 32 Q92 22 98.4 22 Q105 22 105 31.4 Q98 35 92 32 Z" fill="#8fd3ff" ${linia(2.4)}/><circle cx="96.4" cy="28" r="1.4" fill="${K}"/><circle cx="101.6" cy="28" r="1.4" fill="${K}"/><path d="M97.6 30 h2.8 l-1.4 2 Z" fill="#f59e3b" ${linia(1)}/>`;
/**
 * Leszy: chodzące drzewo z czaszką jelenia zamiast głowy, w wersji uroczej: oczodoły to wielkie, błyszczące oczy, uszy są
 * z listków, a na porożu mieszka pisklę. `macha` — prawa ręka w górze.
 */
export const leszy = ({
  macha = false,
} = {}) => `<ellipse cx="64" cy="122" rx="34" ry="4.6" fill="#3b2f4a" opacity=".16"/>
  ${galaz("M54 104 C53 110 51 114 47 119 M52 117 L58 120 M48 117 L40 119", 5)}${galaz("M74 104 C75 110 77 114 81 119 M76 117 L70 120 M80 117 L88 119", 5)}
  ${galaz("M44 90 C32 90 24 96 19 106 M23 99 L12 99 M20 104 L24 113 M19 105 L11 109", 5)}${macha ? galaz("M84 90 C98 90 107 80 111 68 M109 74 L119 70 M111 69 L106 59 M111 68 L116 59", 5) : galaz("M84 90 C96 90 104 96 109 106 M105 99 L116 99 M108 104 L104 113 M109 105 L117 109", 5)}
  <path d="M48 78 C42 88 44 100 46 110 Q55 115 64 109 Q73 115 82 110 C84 100 86 88 80 78 Z" fill="#8a6244" ${linia(4)}/><path d="M55 98 q2 5 0 9 M73 98 q-2 5 0 9 M62 101 q3 -3 5 0 q0 4 -3 4 q-3 -1 -2 -4" fill="none" stroke="#6b4a34" stroke-width="2.6" stroke-linecap="round"/>
  <g transform="translate(-33 1)"><path d="M78 104 Q78 97 83.4 97 Q89 97 89 104 Z" fill="#e0574a" ${linia(2.2)}/><path d="M81.8 104 h3.4 v5 h-3.4 Z" fill="#fff1d6" ${linia(1.8)}/><circle cx="82" cy="100.6" r="1" fill="#fff"/><circle cx="85.6" cy="101.4" r="1" fill="#fff"/></g>
  ${lisc(42, 80, 205, "#6fae5c", 0.78)}${lisc(86, 80, 155, "#6fae5c", 0.78)}${lisc(50, 82, 194, "#8fd67a", 0.84)}${lisc(78, 82, 166, "#8fd67a", 0.84)}${lisc(58, 84, 184, "#6fae5c", 0.8)}${lisc(70, 84, 176, "#6fae5c", 0.8)}
  ${galaz(POROZE, 5)}<g ${ODBICIE}>${galaz(POROZE, 5)}</g>${lisc(13, 17, -42, "#8fd67a", 0.46)}${lisc(42, 13, 58, "#b5ec98", 0.46)}${lisc(115, 17, 42, "#8fd67a", 0.46)}
  ${GLOWA_LESZEGO}${GNIAZDKO}`;
export const LESZY_SVG = svg(leszy({ macha: true }), 128, 128);

/** Rysunki po identyfikatorze zadania z event.js (64 × 64) oraz rzeczy bez zadania: `salata`. */
export const RZECZY = Object.freeze({
  stalowy: svg(STALOWY),
  ksiega: svg(KSIEGA),
  srebrny: svg(SREBRNY),
  konik: svg(KONIK),
  wzrok: svg(WZROK),
  krok: svg(KROK),
  czujka: svg(CZUJKA),
  raciczka: svg(RACICZKA),
  lisc: svg(LISC),
  swiadek: svg(SWIADEK),
  serwetka: svg(SERWETKA),
  trop: svg(TROP),
  sloik: svg(SLOIK),
  zasadzka: svg(LATARKA),
  salata: svg(SALATA),
});
