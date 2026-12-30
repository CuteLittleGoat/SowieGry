// Event „Ostatnia czysta skarpetka” — rysunki ubrań do prania i skarpetek (Analiza 20). Używają ich wanna na Farmie
// (wanna.js), lista w Dziupli (grafiki.js) i finał (final.js). Ubranie ma siatkę 120 × 110: `ksztalt` to sam obrys (z niego
// robi się warstwa błota), `rysunek` — czyste ubranie. Kolejność w `UBRANIA` to kolejność prania.

const K = "#3b2f4a";
const linia = (grubosc = 3.4) =>
  `stroke="${K}" stroke-width="${grubosc}" stroke-linejoin="round" stroke-linecap="round"`;
const serce = (x, y, s = 1, kolor = "#e0574a") =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 5 C-7 0 -6 -6 -2.6 -6 Q-.6 -6 0 -3.6 Q.6 -6 2.6 -6 C6 -6 7 0 0 5 Z" fill="${kolor}"/>`;

const KOSZULA = "M44 12 L18 24 L6 56 L24 62 L31 46 V98 H89 V46 L96 62 L114 56 L102 24 L76 12 Q60 24 44 12 Z";
const SZALIK =
  "M8 26 C22 12 34 40 50 26 C66 12 78 40 92 26 L108 36 C92 56 78 30 64 44 C50 58 38 38 26 50 L30 92 L10 92 L8 46 Z";
const KALESONY = "M32 10 H88 L98 100 H72 L62 44 H58 L48 100 H22 Z";
const KOMBINEZON =
  "M60 6 C76 6 82 18 80 32 L104 42 L112 74 L98 78 L88 58 L90 104 H64 L60 82 L56 104 H30 L32 58 L22 78 L8 74 L16 42 L40 32 C38 18 44 6 60 6 Z";
const PELERYNA =
  "M42 10 H78 L84 22 C96 48 106 74 112 96 Q100 106 88 98 Q74 108 60 98 Q46 108 32 98 Q20 106 8 96 C14 74 24 48 36 22 Z";
const REKAW = "M34 8 H70 L74 62 C76 74 90 74 102 80 C112 86 110 102 98 102 H52 C40 102 34 92 34 80 Z";

export const UBRANIA = Object.freeze([
  Object.freeze({
    id: "koszula",
    ksztalt: KOSZULA,
    rysunek: `<path d="${KOSZULA}" fill="#ffffff" ${linia()}/>
      <path d="M44 12 L60 32 L76 12 L70 9 Q60 18 50 9 Z" fill="#e8f0f8" ${linia(2.8)}/><path d="M60 32 V96" ${linia(2.2)}/>
      <g fill="#8fb8dd"><circle cx="66" cy="44" r="2.4"/><circle cx="66" cy="60" r="2.4"/><circle cx="66" cy="76" r="2.4"/></g>
      <rect x="39" y="48" width="14" height="14" rx="2" fill="#f2f7fc" ${linia(2)}/><path d="M43 48 V42 M47 48 V43" stroke="#e0574a" stroke-width="2.6" stroke-linecap="round"/>`,
  }),
  Object.freeze({
    id: "szalik",
    ksztalt: SZALIK,
    rysunek: `<path d="${SZALIK}" fill="#ffd166" ${linia()}/>
      <path d="M24 20 L20 42 M42 31 L38 45 M60 19 L64 43 M80 30 L78 40 M9 62 H27 M9.6 78 H28.6" stroke="#e0574a" stroke-width="6"/>
      <path d="${SZALIK}" fill="none" ${linia()}/><path d="M13 93 V101 M20 93 V101 M27 93 V101" ${linia(3)}/><path d="M108 37 l6 6 M103 41 l5 7" ${linia(3)}/>`,
  }),
  Object.freeze({
    id: "kalesony",
    ksztalt: KALESONY,
    rysunek: `<path d="${KALESONY}" fill="#fff0f3" ${linia()}/>
      <path d="M31.4 20 H88.8" ${linia(2.6)}/><path d="M23.4 90 H50 M70 90 H96.8" ${linia(2.4)}/>
      ${serce(42, 34)}${serce(76, 32)}${serce(36, 56)}${serce(83, 54)}${serce(43, 74, 0.9)}${serce(80, 76, 0.9)}${serce(59, 36, 0.8)}
      <circle cx="60" cy="15" r="2" fill="${K}"/>`,
  }),
  Object.freeze({
    id: "kombinezon",
    ksztalt: KOMBINEZON,
    rysunek: `<path d="${KOMBINEZON}" fill="#ffd43b" ${linia()}/>
      <rect x="45" y="13" width="30" height="16" rx="7" fill="#c8f0ff" ${linia(2.8)}/><path d="M50 18 L56 25" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      <path d="M60 36 V80" ${linia(2.4)}/><path d="M33 62 H87" ${linia(3)}/><rect x="54" y="57.6" width="12" height="9" rx="2" fill="#cfc8d6" ${linia(2.2)}/>
      <circle cx="73" cy="46" r="6.4" fill="#fff6e3" ${linia(2.2)}/><path d="M70 46 q3 -4 6 0 q-3 4 -6 0" fill="#e0574a"/>`,
  }),
  Object.freeze({
    id: "peleryna",
    ksztalt: PELERYNA,
    rysunek: `<path d="${PELERYNA}" fill="#e0574a" ${linia()}/>
      <path d="M42 10 H78 L84 22 Q60 34 36 22 Z" fill="#b83e3a" ${linia(2.8)}/><circle cx="60" cy="21" r="4.4" fill="#ffe066" ${linia(2.2)}/>
      <path d="M34 60 Q28 80 26 98 M86 60 Q92 80 94 98" fill="none" stroke="#b83e3a" stroke-width="3" stroke-linecap="round"/>
      <circle cx="60" cy="62" r="17" fill="#ffe066" ${linia(2.8)}/><path d="M60 75 C53 66 52 58 54.4 55.4 Q60 52.6 65.6 55.4 C68 58 67 66 60 75 Z" fill="#ff8a3d" ${linia(2.2)}/><path d="M60 54 q-5 -5 -6 -1 M60 54 q0 -7 0 -6 M60 54 q5 -5 6 -1" fill="none" stroke="#4c9a5e" stroke-width="2.8" stroke-linecap="round"/>`,
  }),
  Object.freeze({
    id: "rekaw",
    ksztalt: REKAW,
    rysunek: `<path d="${REKAW}" fill="#5a4653" ${linia()}/>
      <path d="M34.2 20 H71" stroke="#8a7080" stroke-width="2.6" stroke-dasharray="4 4"/><path d="M41 30 C41 60 39 84 47 94" fill="none" stroke="#8a7080" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="4 5"/>
      <path d="M34 8 L40 3 L46 8 L52 2 L58 8 L65 3 L70 8" fill="#5a4653" ${linia(3)}/>
      <path d="M94 80 Q88 90 92 101" fill="none" ${linia(2.6)}/><circle cx="100" cy="91" r="4.4" fill="#ffe066" ${linia(2.2)}/><circle cx="99" cy="91" r=".9" fill="${K}"/><circle cx="101.4" cy="91" r=".9" fill="${K}"/>
      <path d="M58 40 q8 6 6 16" fill="none" stroke="#8a7080" stroke-width="3" stroke-linecap="round"/>`,
  }),
]);

// ---------- Skarpetki z finału (siatka 60 × 72) ----------

const SKARPETA = "M18 6 H42 V38 C42 44 54 46 56 54 C57.6 62 52 66 45 66 H28 C20 66 18 58 18 50 Z";
const wzor = (tlo, dodatki) =>
  `<clipPath id="ID"><path d="${SKARPETA}"/></clipPath><path d="${SKARPETA}" fill="${tlo}"/><g clip-path="url(#ID)">${dodatki}</g><path d="${SKARPETA}" fill="none" ${linia(3)}/><path d="M18 15 H42" ${linia(2.4)}/>`;

const WZORY = {
  paski: wzor(
    "#8fd3ff",
    `<path d="M16 22 H44 M16 32 H44 M16 42 H48 M20 52 H58 M22 62 H58" stroke="#ffffff" stroke-width="5"/>`,
  ),
  kropki: wzor(
    "#ffb3d6",
    `<g fill="#ffffff"><circle cx="24" cy="23" r="3"/><circle cx="35" cy="28" r="3"/><circle cx="25" cy="36" r="3"/><circle cx="36" cy="42" r="3"/><circle cx="27" cy="49" r="3"/><circle cx="40" cy="55" r="3"/><circle cx="50" cy="59" r="3"/><circle cx="29" cy="61" r="3"/></g>`,
  ),
  gwiazdki: wzor(
    "#7a6bd6",
    [
      [25, 24],
      [36, 32],
      [25, 41],
      [38, 50],
      [27, 58],
      [50, 58],
    ]
      .map(
        ([x, y]) =>
          `<path transform="translate(${x} ${y})" d="M0 -5 L1.5 -1.6 L5 -1.4 L2.2 .9 L3.2 4.4 L0 2.4 L-3.2 4.4 L-2.2 .9 L-5 -1.4 L-1.5 -1.6 Z" fill="#ffe066"/>`,
      )
      .join(""),
  ),
  kratka: wzor(
    "#9be08a",
    `<path d="M24 14 V70 M34 14 V70 M44 40 V70 M54 44 V70" stroke="#4c9a5e" stroke-width="3"/><path d="M14 24 H46 M14 34 H46 M14 45 H58 M14 56 H60" stroke="#ffffff" stroke-width="3"/>`,
  ),
  serduszka: wzor(
    "#fff0c9",
    `${serce(25, 24, 0.9)}${serce(36, 33, 0.9)}${serce(25, 42, 0.9)}${serce(38, 50, 0.9)}${serce(28, 59, 0.9)}${serce(50, 59, 0.9)}`,
  ),
};

/** Wzory skarpetek, które mają parę. */
export const PARY = Object.freeze(Object.keys(WZORY));
let numer = 0;
/** Skarpetka o wzorze `id` (60 × 72); `rekaw` — ta bez pary, czyli rękaw kurtki. */
export function skarpetka(id) {
  if (id === "rekaw")
    return `<g transform="translate(1 4) scale(.52 .62)">${UBRANIA.find((entry) => entry.id === "rekaw").rysunek}</g>`;
  numer += 1;
  return WZORY[id].replaceAll("ID", `se-skarpetka-${numer}`);
}
