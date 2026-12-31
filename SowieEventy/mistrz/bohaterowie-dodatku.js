// Event „Krytyczne Hu-hu” — stroje trzydziestu bohaterów z rozbudowy: po trzech do czterech pierwszych przygód i po sześciu do
// Lochów i Smoczków, Zewu Kapciulhu oraz Sowampira. Każdy strój to dane dla `sowa()` z sowa.js (kolory, plecy, ubranie,
// głowa i to, co bohater trzyma przed sobą). Teksty, cechy i talenty: przygody/*.js.
import { linia, ubranie } from "./sowa.js";

const K = "#3b2f4a";
const ZLOTO = "#ffc933";
const grupa = (x, y, kat, rysunek, skala = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${kat}) scale(${skala})">${rysunek}</g>`;
const guziki = (...miejsca) =>
  miejsca.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${ZLOTO}" ${linia(1.6)}/>`).join("");
const okulary = (kolor = K, grubosc = 4) =>
  `<g fill="none" stroke="${kolor}" stroke-width="${grubosc}"><circle cx="46" cy="57" r="17"/><circle cx="82" cy="57" r="17"/><path d="M62 53 Q64 50 66 53"/></g>`;
// Małe, bardzo eleganckie kły sowampira.
const KLY = `<path d="M55 75 l2.6 8 l3.4 -6 Z M73 75 l-2.6 8 l-3.4 -6 Z" fill="#ffffff" ${linia(1.8)}/>`;
const plomyk = (x, y, s) =>
  grupa(
    x,
    y,
    0,
    `<path d="M0 8 Q-9 3 -5 -5 Q-3 -1 -1 -3 Q-3 -10 3 -14 Q3 -7 7 -3 Q10 4 0 8 Z" fill="#ffb35c" ${linia(2.4)}/><path d="M0 6 Q-4 3 -1 -2 Q4 1 3 4 Z" fill="#fff0b3"/>`,
    s,
  );
const nietoperz = (x, y, s, kat = 0) =>
  grupa(
    x,
    y,
    kat,
    `<path d="M0 0 Q-8 -10 -20 -7 Q-16 -2 -18 4 Q-12 1 -9 5 Q-5 2 0 6 Q5 2 9 5 Q12 1 18 4 Q16 -2 20 -7 Q8 -10 0 0 Z" fill="#6b5a86" ${linia(2.2)}/><path d="M-5 -5 L-4 -11 L0 -7 L4 -11 L5 -5 Q6 4 0 5 Q-6 4 -5 -5 Z" fill="#8a78a8" ${linia(2)}/><circle cx="-2" cy="-2" r="1.2" fill="${K}"/><circle cx="2" cy="-2" r="1.2" fill="${K}"/>`,
    s,
  );
const paproc = `<path d="M-13 0 H13 L9 19 H-9 Z" fill="#c4672f" ${linia(3)}/><path d="M0 0 Q-4 -22 -20 -26 M0 0 Q0 -28 -4 -38 M0 0 Q4 -24 20 -28 M0 0 Q-8 -10 -22 -8 M0 0 Q8 -10 22 -10" fill="none" ${linia(8)}/><path d="M0 0 Q-4 -22 -20 -26 M0 0 Q0 -28 -4 -38 M0 0 Q4 -24 20 -28 M0 0 Q-8 -10 -22 -8 M0 0 Q8 -10 22 -10" fill="none" stroke="#7bc86c" stroke-width="4.4" stroke-linecap="round"/><path d="M-9 5 l6 3 M9 5 l-6 3" ${linia(2.4)}/><circle cx="-4" cy="10" r="1.8" fill="${K}"/><circle cx="4" cy="10" r="1.8" fill="${K}"/><path d="M-4 15.6 Q0 12.6 4 15.6" fill="none" ${linia(1.8)}/>`;

export const STROJE_DODATKU = Object.freeze({
  // ---------- Neurosowa ----------
  lowczyni: {
    piora: "#c98f6a",
    uszy: "#8a5a3f",
    twarz: "#fbe6cf",
    skrzydla: "#4f7a78",
    stroj: ubranie(
      "#5f8f8c",
      `<path d="M28 86 L96 112" ${linia(9)}/><path d="M28 86 L96 112" stroke="#8a5a3b" stroke-width="4.4"/>${[
        [44, 92],
        [60, 98],
        [76, 104],
      ]
        .map(
          ([x, y]) =>
            `<path d="M${x} ${y - 5} l4.4 2.6 v5 l-4.4 2.6 l-4.4 -2.6 v-5 Z" fill="#cfd3de" ${linia(1.8)}/><circle cx="${x}" cy="${y}" r="1.6" fill="${K}"/>`,
        )
        .join("")}`,
    ),
    glowa: `<path d="M26 42 Q34 18 64 18 Q94 18 102 42 Q84 32 64 32 Q44 32 26 42 Z" fill="#e0574a" ${linia(3.6)}/><path d="M100 38 L120 30 L112 44 L122 52 L102 46 Z" fill="#e0574a" ${linia(3)}/><path d="M34 34 Q64 20 94 34" fill="none" ${linia(9)}/><path d="M34 34 Q64 20 94 34" fill="none" stroke="#6b4f3d" stroke-width="4"/><circle cx="50" cy="26" r="9" fill="#9fe3d6" ${linia(3)}/><circle cx="78" cy="26" r="9" fill="#9fe3d6" ${linia(3)}/><path d="M46 24 l4 -3 M74 24 l4 -3" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
    przed: grupa(
      110,
      92,
      18,
      `<path d="M-13 -20 V0 Q-13 13 0 13 Q13 13 13 0 V-20 H5 V0 Q5 5 0 5 Q-5 5 -5 0 V-20 Z" fill="#e8465a" ${linia(3)}/><path d="M-13 -20 h8 v7 h-8 Z M5 -20 h8 v7 h-8 Z" fill="#ffffff" ${linia(2.4)}/><path d="M-9 -34 l4 2.4 v4 l-4 2.4 l-4 -2.4 v-4 Z M9 -36 l4 2.4 v4 l-4 2.4 l-4 -2.4 v-4 Z" fill="#cfd3de" ${linia(1.8)}/>`,
    ),
  },
  kucharz: {
    piora: "#d9a67c",
    uszy: "#a8744c",
    twarz: "#fff0dc",
    skrzydla: "#a8744c",
    bezUszu: true,
    stroj: ubranie(
      "#fff6e8",
      `<path d="M42 90 L52 118 M86 90 L76 118" stroke="#d8c9a4" stroke-width="3"/><ellipse cx="60" cy="106" rx="7" ry="4" fill="#b5713f" opacity=".7"/><circle cx="76" cy="98" r="3" fill="#b5713f" opacity=".7"/>${guziki([64, 94])}`,
    ),
    glowa: `<path d="M38 34 Q22 30 26 14 Q32 2 46 8 Q52 -6 66 -4 Q82 -6 86 8 Q102 6 104 20 Q104 32 90 34 Z" fill="#fff6e8" ${linia(3.6)}/><path d="M38 24 H90 L88 40 Q64 32 40 40 Z" fill="#fff6e8" ${linia(3.4)}/><path d="M50 8 Q50 16 54 20 M76 8 Q78 14 74 20" fill="none" stroke="#d8c9a4" stroke-width="3" stroke-linecap="round"/><ellipse cx="70" cy="12" rx="5" ry="3" fill="#c4672f" opacity=".6"/>`,
    przed: grupa(
      106,
      98,
      0,
      `<path d="M-15 -4 H15 V8 Q15 16 0 16 Q-15 16 -15 8 Z" fill="#59657d" ${linia(3)}/><ellipse cy="-4" rx="15" ry="5" fill="#c4672f" ${linia(2.6)}/><circle cx="-4" cy="-5" r="5" fill="#4a4554" ${linia(2)}/><circle cx="-4" cy="-5" r="2" fill="#c4672f"/><path d="M4 -5 L12 -30" ${linia(6)}/><path d="M4 -5 L12 -30" stroke="#cfd3de" stroke-width="2.6" stroke-linecap="round"/><path d="M-9 -14 q-5 -5 0 -10 t0 -9" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>`,
    ),
  },
  wrozbita: {
    piora: "#a7a0d8",
    uszy: "#6f66a8",
    twarz: "#f1eefc",
    skrzydla: "#6f66a8",
    bezUszu: true,
    stroj: ubranie(
      "#574a94",
      `<path d="M44 98 a6 6 0 1 0 8 8 a7 7 0 0 1 -8 -8 Z" fill="${ZLOTO}"/><path d="M78 94 l2 4.4 4.8 .5 -3.6 3.2 1 4.8 -4.2 -2.4 -4.2 2.4 1 -4.8 -3.6 -3.2 4.8 -.5 Z" fill="${ZLOTO}"/>`,
    ),
    glowa: `<path d="M24 42 Q20 16 46 12 Q64 0 82 12 Q108 16 104 42 Q84 30 64 32 Q44 30 24 42 Z" fill="#e8604a" ${linia(3.8)}/><path d="M28 34 Q50 14 78 14 M40 32 Q62 14 94 22 M60 31 Q78 22 102 32" fill="none" stroke="#a83a2a" stroke-width="3" stroke-linecap="round"/><circle cx="64" cy="26" r="6" fill="#8fd3ff" ${linia(2.6)}/><path d="M64 8 L64 -4" ${linia(3)}/><path d="M50 -4 Q50 -18 64 -18 Q78 -18 78 -4 Q74 -8 71 -4 Q67 -8 64 -4 Q61 -8 57 -4 Q54 -8 50 -4 Z" fill="#8fd3ff" ${linia(2.8)}/>`,
    przed: grupa(
      104,
      98,
      0,
      `<path d="M-13 14 H13 L9 6 H-9 Z" fill="${ZLOTO}" ${linia(2.8)}/><circle cy="-6" r="15" fill="#cfe4ff" ${linia(3)}/><path d="M-9 -4 Q-9 -10 -3 -10 Q0 -15 5 -11 Q10 -10 9 -4 Z" fill="#8c97a8" ${linia(1.8)}/><path d="M-5 0 v4 M1 0 v5 M6 0 v3" stroke="#c4672f" stroke-width="2.4" stroke-linecap="round"/>`,
    ),
  },

  // ---------- Wypad 2½ ----------
  grajek: {
    piora: "#c99a72",
    uszy: "#8a6244",
    twarz: "#fbe9d2",
    skrzydla: "#8a6244",
    bezUszu: true,
    stroj: ubranie(
      "#c9566b",
      `<path d="M26 82 L64 112 L102 82 L104 92 L64 118 L24 92 Z" fill="#e3c07c" ${linia(2.6)}/><path d="M36 92 l5 7 M50 102 l4 6 M92 92 l-5 7 M78 102 l-4 6" stroke="#c4672f" stroke-width="3" stroke-linecap="round"/>`,
    ),
    glowa: `<path d="M2 32 Q14 44 64 40 Q114 44 126 32 Q112 20 92 32 Q64 40 36 32 Q16 20 2 32 Z" fill="#a8743f" ${linia(3.6)}/><path d="M36 34 Q36 8 50 8 Q58 14 64 13 Q70 14 78 8 Q92 8 92 34 Q64 42 36 34 Z" fill="#c29a5c" ${linia(3.6)}/><path d="M36 28 Q64 36 92 28" fill="none" ${linia(7)}/><path d="M36 28 Q64 36 92 28" fill="none" stroke="#e8465a" stroke-width="3"/>`,
    przed: `${grupa(16, 86, -24, `<path d="M0 0 V24" ${linia(7)}/><path d="M0 0 V24" stroke="#c99a5c" stroke-width="3" stroke-linecap="round"/><ellipse cy="-8" rx="11" ry="13" fill="#e8465a" ${linia(3)}/><path d="M-10 -10 l5 4 5 -4 5 4 5 -4" fill="none" stroke="${ZLOTO}" stroke-width="3"/>`)}${grupa(112, 84, 22, `<path d="M0 0 V24" ${linia(7)}/><path d="M0 0 V24" stroke="#c99a5c" stroke-width="3" stroke-linecap="round"/><ellipse cy="-8" rx="11" ry="13" fill="#3a9d8f" ${linia(3)}/><path d="M-10 -10 l5 4 5 -4 5 4 5 -4" fill="none" stroke="${ZLOTO}" stroke-width="3"/>`)}`,
  },
  blaszek: {
    piora: "#b9c7da",
    uszy: "#8fa3bf",
    twarz: "#e8eff8",
    skrzydla: "#8fa3bf",
    stroj: `<rect x="42" y="88" width="44" height="22" rx="5" fill="#8fa3bf" ${linia(3)}/><circle cx="52" cy="99" r="4" fill="#e8465a" ${linia(1.8)}/><circle cx="64" cy="99" r="4" fill="${ZLOTO}" ${linia(1.8)}/><circle cx="76" cy="99" r="4" fill="#7df58a" ${linia(1.8)}/><g fill="${K}"><circle cx="30" cy="84" r="1.8"/><circle cx="98" cy="84" r="1.8"/><circle cx="34" cy="104" r="1.8"/><circle cx="94" cy="104" r="1.8"/></g>`,
    glowa: `<path d="M64 26 V8" ${linia(4)}/><circle cx="64" cy="4" r="6" fill="#7df0e8" ${linia(3)}/><path d="M34 40 Q64 22 94 40" fill="none" stroke="#8fa3bf" stroke-width="5" stroke-linecap="round"/><path d="M14 52 h10 v14 h-10 Z M104 52 h10 v14 h-10 Z" fill="#6f7a8c" ${linia(3)}/>`,
    przed: `${grupa(112, 86, 16, `<path d="M0 0 V30" ${linia(7)}/><path d="M0 0 V30" stroke="#b98348" stroke-width="3" stroke-linecap="round"/><g fill="#ff9fd0" ${linia(2.4)}><circle cx="-8" cy="-6" r="8"/><circle cx="8" cy="-6" r="8"/><circle cx="0" cy="-16" r="9"/><circle cx="0" cy="-3" r="7"/></g>`)}${grupa(18, 98, -10, `<path d="M-12 -10 Q0 -4 12 -10 V8 Q0 14 -12 8 Z" fill="#8fd3ff" ${linia(2.6)}/><path d="M-8 -3 Q0 2 8 -3" fill="none" stroke="#ffffff" stroke-width="2.4"/>`)}`,
  },
  pilotka: {
    piora: "#e2b07a",
    uszy: "#a6743f",
    twarz: "#fff1da",
    skrzydla: "#8a5a3b",
    bezUszu: true,
    za: `<path d="M20 78 Q14 40 24 26" fill="none" ${linia(2.6)}/><path d="M26 22 Q2 12 6 -10 Q12 -30 32 -28 Q54 -26 54 -6 Q52 14 32 22 Z" fill="#e8604a" ${linia(3.4)}/><path d="M28 22 Q18 0 28 -28 M32 22 Q44 0 36 -28" fill="none" stroke="#ffd9a0" stroke-width="5"/><path d="M26 22 h6 l2 6 h-10 Z" fill="#c99a5c" ${linia(2.4)}/>`,
    stroj: ubranie(
      "#8a5a3b",
      `<path d="M34 82 Q64 98 94 82 L96 94 Q64 110 32 94 Z" fill="#fff6e8" ${linia(2.6)}/><path d="M84 96 L98 116 L88 118 L78 100 Z" fill="#fff6e8" ${linia(2.6)}/>${guziki([64, 108])}`,
    ),
    glowa: `<path d="M22 62 C16 28 40 12 64 12 C88 12 112 28 106 62 Q100 74 94 78 Q102 44 84 36 Q64 28 44 36 Q26 44 34 78 Q28 74 22 62 Z" fill="#8a5a3b" ${linia(3.8)}/><path d="M64 13 V30" stroke="#6b4433" stroke-width="3"/><path d="M28 30 Q64 12 100 30" fill="none" ${linia(8)}/><path d="M28 30 Q64 12 100 30" fill="none" stroke="#c99a5c" stroke-width="3.4"/><ellipse cx="49" cy="25" rx="11" ry="9" fill="#bfe0ff" ${linia(3)}/><ellipse cx="79" cy="25" rx="11" ry="9" fill="#bfe0ff" ${linia(3)}/><path d="M43 23 l5 -4 M73 23 l5 -4" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>`,
  },

  // ---------- Młotek Fantasy ----------
  bosy: {
    piora: "#d9a273",
    uszy: "#a06a3f",
    twarz: "#ffeeda",
    skrzydla: "#5f8a55",
    bezUszu: true,
    stroj: ubranie(
      "#5f8a55",
      `<path d="M46 86 L64 104 L82 86 L88 118 H40 Z" fill="#f3e3c0" ${linia(2.4)}/><path d="M64 88 q8 -9 14 0 q-7 7 -14 0 Z" fill="#8fd67f" ${linia(2)}/>${guziki([64, 104])}`,
    ),
    glowa: `<g fill="#8a5230" ${linia(3)}>${[
      [30, 40, 11],
      [98, 40, 11],
      [40, 26, 12],
      [88, 26, 12],
      [54, 17, 12],
      [74, 17, 12],
      [64, 26, 11],
    ]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`)
      .join(
        "",
      )}</g><path d="M50 19 q4 -5 8 0 M70 19 q4 -5 8 0 M36 28 q4 -5 8 0 M84 28 q4 -5 8 0" fill="none" stroke="#b5744a" stroke-width="2.6" stroke-linecap="round"/>`,
    przed: `${grupa(108, 96, 8, `<path d="M-14 -6 H12 V6 Q12 12 -1 12 Q-14 12 -14 6 Z" fill="#c4672f" ${linia(3)}/><ellipse cx="-1" cy="-6" rx="13" ry="4" fill="#ffe3a8" ${linia(2.4)}/><path d="M12 -2 H28" ${linia(7)}/><path d="M12 -2 H28" stroke="#8a5a3b" stroke-width="3" stroke-linecap="round"/><path d="M-6 -15 q-4 -5 0 -9 M3 -15 q-4 -5 0 -9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`)}<path d="M40 118 q-6 -8 2 -10 q3 -5 8 -1 q6 -3 9 3 q4 6 -1 9 Z M70 119 q-5 -7 0 -10 q3 -6 9 -2 q6 -3 9 2 q6 3 1 10 Z" fill="#b5744a" ${linia(2.4)}/>`,
  },
  uczennica: {
    piora: "#f0a868",
    uszy: "#c45a34",
    twarz: "#fff0dc",
    skrzydla: "#a3324e",
    stroj: ubranie(
      "#c2405a",
      `<path d="M50 86 L64 98 L78 86 L74 118 H54 Z" fill="#ffd98a" ${linia(2.4)}/><path d="M64 102 q-6 6 0 12 q6 -6 0 -12 Z" fill="#e8604a" ${linia(1.8)}/>`,
    ),
    glowa: `<path d="M32 36 Q28 18 40 8 Q42 18 48 20 Q46 4 60 -6 Q60 8 68 14 Q72 2 84 0 Q80 12 86 20 Q94 16 100 8 Q104 26 94 38 Q64 24 32 36 Z" fill="#e8604a" ${linia(3.6)}/><path d="M46 26 Q50 14 58 6 M70 24 Q74 14 80 8" fill="none" stroke="#ffb35c" stroke-width="3.4" stroke-linecap="round"/><path d="M26 66 q-3 6 2 8 M103 66 q3 6 -2 8 M88 84 q6 0 8 -4" stroke="#8a7f8c" stroke-width="4" stroke-linecap="round" fill="none" opacity=".75"/>`,
    przed: `${plomyk(112, 66, 1.5)}${grupa(18, 98, -8, `<path d="M-13 -9 Q-6 -13 0 -9 Q6 -13 13 -9 V9 Q6 5 0 9 Q-6 5 -13 9 Z" fill="#fff6e8" ${linia(2.6)}/><path d="M0 -9 V9 M-9 -4 h5 M-9 1 h5 M4 -4 h5" ${linia(1.6)}/><path d="M8 9 l5 -5 v7 Z" fill="#8a7f8c"/>`)}`,
  },
  rycerz: {
    piora: "#e6c08c",
    uszy: "#b98a4f",
    twarz: "#fff1da",
    skrzydla: "#8fa3bf",
    bezUszu: true,
    stroj: ubranie(
      "#b9c7da",
      `<path d="M44 86 H84 V104 Q84 114 64 118 Q44 114 44 104 Z" fill="#3f7fbf" ${linia(2.6)}/><path d="M64 88 V116 M46 100 H82" stroke="${ZLOTO}" stroke-width="5"/>`,
    ),
    glowa: `<path d="M20 60 C16 28 40 10 64 10 C88 10 112 28 108 60 L98 66 Q102 38 64 34 Q26 38 30 66 Z" fill="#b9c7da" ${linia(3.8)}/><path d="M30 34 Q64 14 98 34 L94 42 Q64 26 34 42 Z" fill="#dfe8f3" ${linia(3)}/><path d="M46 32 v6 M58 28 v6 M70 28 v6 M82 32 v6" ${linia(2.4)}/><path d="M64 11 Q60 -12 86 -14 Q104 -12 108 4 Q94 -2 88 6 Q80 -2 72 10 Z" fill="#e8465a" ${linia(3)}/>`,
    przed: `${grupa(20, 104, -8, `<path d="M4 18 V-6" ${linia(7)}/><path d="M4 18 V-6" stroke="#c99a5c" stroke-width="3"/><path d="M-6 -24 Q-14 -40 -4 -42 Q-4 -32 2 -28 M8 -26 Q6 -42 16 -40 Q14 -32 12 -26" fill="#f3e3c0" ${linia(2.6)}/><path d="M-16 -12 Q-20 -2 -10 0 L4 -2 Q14 -6 14 -18 Q12 -28 2 -28 Q-8 -28 -16 -12 Z" fill="#b5835a" ${linia(3)}/><circle cx="-2" cy="-17" r="3.4" fill="#fff" ${linia(1.6)}/><circle cx="-3" cy="-17" r="1.6" fill="${K}"/><path d="M-15 -5 h.1" ${linia(3)}/><path d="M10 -20 Q24 -22 24 -12 Q16 -12 10 -16 Z" fill="#b5835a" ${linia(2.4)}/><path d="M-12 1 q-2 8 4 10 q2 -5 0 -11 Z" fill="#fff6e8" ${linia(2)}/>`)}${grupa(112, 78, 8, `<path d="M0 34 V-18" ${linia(7)}/><path d="M0 34 V-18" stroke="#c99a5c" stroke-width="3"/><path d="M-6 -18 L0 -34 L6 -18 Z" fill="#dfe8f3" ${linia(2.8)}/><path d="M-3 -14 L-24 -9 L-3 -2 Z" fill="#e8465a" ${linia(2.4)}/>`)}`,
  },

  // ---------- Młotek 40 000 ----------
  komisarz: {
    piora: "#c4a68c",
    uszy: "#7d5f4b",
    twarz: "#f8eadb",
    skrzydla: "#3d3650",
    bezUszu: true,
    stroj: ubranie(
      "#4a4263",
      `<path d="M48 84 L64 100 L80 84 L74 118 H54 Z" fill="#8c2436" ${linia(2.4)}/><path d="M26 84 L54 90 M102 84 L74 90" stroke="${ZLOTO}" stroke-width="5" stroke-linecap="round"/>${guziki([44, 100], [46, 110], [84, 100], [82, 110])}`,
    ),
    glowa: `<path d="M6 22 Q16 -14 64 -16 Q112 -14 122 22 Q104 30 92 26 H36 Q24 30 6 22 Z" fill="#4a4263" ${linia(4)}/><path d="M34 22 H94 V36 Q64 28 34 36 Z" fill="#8c2436" ${linia(3.4)}/><path d="M28 38 Q64 24 100 38 Q92 48 64 44 Q36 48 28 38 Z" fill="#2b2540" ${linia(3.4)}/><path d="M64 0 C56 -8 42 -8 38 -3 C46 -3 46 2 41 5 C49 6 57 6 64 12 C71 6 79 6 87 5 C82 2 82 -3 90 -3 C86 -8 72 -8 64 0 Z" fill="${ZLOTO}" ${linia(2.4)}/><circle cx="64" cy="3" r="5" fill="#fff6e8" ${linia(2)}/>`,
    przed: grupa(
      110,
      92,
      14,
      `<path d="M0 24 V-22" ${linia(8)}/><path d="M0 24 V-22" stroke="#6b4a3a" stroke-width="3.4" stroke-linecap="round"/><circle cy="-26" r="6" fill="${ZLOTO}" ${linia(2.6)}/>`,
    ),
  },
  kucharka: {
    piora: "#e8b6a0",
    uszy: "#b9785f",
    twarz: "#fff0e8",
    skrzydla: "#6a8f5a",
    bezUszu: true,
    stroj: ubranie(
      "#7fa66c",
      `<path d="M44 88 H84 L88 116 Q64 121 40 116 Z" fill="#ffffff" ${linia(2.6)}/><path d="M50 100 h12 v9 h-12 Z" fill="#ffd9e1" ${linia(1.8)}/>`,
    ),
    glowa: `<path d="M24 50 Q18 14 64 12 Q110 14 104 50 Q84 34 64 34 Q44 34 24 50 Z" fill="#7fa66c" ${linia(3.8)}/><path d="M30 40 Q64 22 98 40" fill="none" stroke="#5a7d49" stroke-width="3"/><path d="M58 14 Q46 -8 60 -8 Q66 -6 64 8 Q66 -10 78 -8 Q86 -2 70 14 Z" fill="#7fa66c" ${linia(3)}/><path d="M40 28 l3 4 5 .6 -3.6 3.4 M84 26 l3 4 5 .6" fill="none" stroke="${ZLOTO}" stroke-width="3" stroke-linecap="round"/>`,
    przed: `${grupa(104, 96, 0, `<path d="M-18 -8 H18 V10 Q18 18 0 18 Q-18 18 -18 10 Z" fill="#8fa3bf" ${linia(3)}/><path d="M-18 0 h-5 v8 M18 0 h5 v8" fill="none" ${linia(3)}/><ellipse cy="-8" rx="18" ry="6" fill="#a7c65a" ${linia(2.8)}/><g fill="#7fa63c"><circle cx="-8" cy="-9" r="2.6"/><circle cx="0" cy="-7" r="2.6"/><circle cx="8" cy="-9" r="2.6"/></g><path d="M-10 -18 q-6 -6 0 -12 M4 -18 q-6 -6 0 -12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`)}${grupa(14, 84, -20, `<path d="M0 -4 V32" ${linia(7)}/><path d="M0 -4 V32" stroke="#cfd3de" stroke-width="3" stroke-linecap="round"/><path d="M-11 -14 Q-11 0 0 0 Q11 0 11 -14 Z" fill="#cfd3de" ${linia(3)}/>`)}`,
  },
  nawigatorka: {
    piora: "#8fa8d9",
    uszy: "#5870a8",
    twarz: "#eef3ff",
    skrzydla: "#3a4a86",
    bezUszu: true,
    stroj: ubranie(
      "#3f5296",
      `<g fill="#fff6c9"><circle cx="44" cy="98" r="2"/><circle cx="56" cy="108" r="1.6"/><circle cx="76" cy="106" r="2"/><circle cx="86" cy="96" r="1.6"/><circle cx="66" cy="98" r="1.4"/></g><path d="M36 86 Q64 100 92 86" fill="none" stroke="${ZLOTO}" stroke-width="4"/>`,
    ),
    glowa: `<path d="M22 56 C16 24 40 8 64 8 C88 8 112 24 106 56 C98 40 86 40 64 42 C42 40 30 40 22 56 Z" fill="#3f5296" ${linia(3.8)}/><path d="M26 46 C40 36 52 38 64 38 C76 38 88 36 102 46" fill="none" stroke="${ZLOTO}" stroke-width="3"/><ellipse cx="64" cy="26" rx="12" ry="8.4" fill="#fff" ${linia(3)}/><circle cx="64" cy="26" r="5.4" fill="#8f5fd0" ${linia(1.6)}/><circle cx="66" cy="24" r="1.8" fill="#fff"/><circle cx="64" cy="26" r="14" fill="none" stroke="${ZLOTO}" stroke-width="3.4"/><path d="M78 26 Q92 30 96 20" fill="none" stroke="${ZLOTO}" stroke-width="2.4"/>`,
    przed: grupa(
      106,
      94,
      0,
      `<circle r="15" fill="#2f2b55" ${linia(3)}/><path d="M-15 0 H15 M0 -15 V15 M-10 -11 Q0 -4 10 -11 M-10 11 Q0 4 10 11" fill="none" stroke="#8fa8d9" stroke-width="1.6"/><path d="M-8 6 L0 -6 L9 -2" fill="none" stroke="#7df0e8" stroke-width="2.6" stroke-linecap="round"/><circle cx="9" cy="-2" r="3" fill="#e8465a"/><ellipse rx="22" ry="6" fill="none" stroke="${ZLOTO}" stroke-width="2.6" transform="rotate(-20)"/>`,
    ),
  },

  // ---------- Lochy i Smoczki ----------
  barbarzynca: {
    piora: "#c98a5c",
    uszy: "#8f5530",
    twarz: "#fde5cc",
    skrzydla: "#e58fa8",
    bezUszu: true,
    stroj: ubranie(
      "#ff9fb8",
      `<path d="M42 86 L64 108 L86 86 L78 84 L64 98 L50 84 Z" fill="#ffd9e4" ${linia(2.4)}/><path d="M28 100 Q64 114 100 100" fill="none" ${linia(8)}/><path d="M28 100 Q64 114 100 100" fill="none" stroke="#ffd9e4" stroke-width="3.6"/><path d="M58 108 l-6 12 M66 108 l8 11" ${linia(6)}/><path d="M58 108 l-6 12 M66 108 l8 11" stroke="#ffd9e4" stroke-width="2.6"/><g fill="#fff"><circle cx="36" cy="92" r="2.4"/><circle cx="92" cy="92" r="2.4"/><circle cx="44" cy="112" r="2.4"/><circle cx="88" cy="110" r="2.4"/></g>`,
    ),
    glowa: `<path d="M30 34 Q14 28 10 6 Q26 10 40 24 Z M98 34 Q114 28 118 6 Q102 10 88 24 Z" fill="#fff1cf" ${linia(3.4)}/><path d="M28 40 Q32 12 64 12 Q96 12 100 40 Q82 30 64 30 Q46 30 28 40 Z" fill="#8f95a8" ${linia(3.8)}/><path d="M64 12 V30 M34 30 Q64 16 94 30" fill="none" stroke="#6b4a3a" stroke-width="4"/><path d="M34 44 L56 48 M94 44 L72 48" ${linia(5)}/>`,
    przed: grupa(
      110,
      90,
      16,
      `<path d="M0 30 V-4" ${linia(7)}/><path d="M0 30 V-4" stroke="#b98348" stroke-width="3" stroke-linecap="round"/><path d="M-9 -8 H9 V-34 M0 -8 V-34 M-9 -8 V-34" fill="none" ${linia(5)}/><path d="M-9 -8 H9 V-34 M0 -8 V-34 M-9 -8 V-34" fill="none" stroke="#dfe3ec" stroke-width="2"/><path d="M-13 -36 h26 v11 q-13 6 -26 0 Z" fill="#e0a45c" ${linia(2.6)}/><path d="M-9 -32 h18" stroke="#ffe3a8" stroke-width="3" stroke-linecap="round"/>`,
    ),
  },
  druidka: {
    piora: "#9cc48a",
    uszy: "#5f8f52",
    twarz: "#f1f9e4",
    skrzydla: "#5f8f52",
    stroj: ubranie(
      "#7a5b45",
      `<path d="M30 88 Q48 100 64 92 Q80 100 98 88" fill="none" stroke="#7bc86c" stroke-width="6" stroke-linecap="round"/><g fill="#ff9fb2" ${linia(1.6)}><circle cx="44" cy="96" r="4"/><circle cx="84" cy="96" r="4"/></g><circle cx="64" cy="94" r="4.4" fill="${ZLOTO}" ${linia(1.8)}/>`,
    ),
    glowa: `<path d="M28 38 Q64 16 100 38" fill="none" ${linia(9)}/><path d="M28 38 Q64 16 100 38" fill="none" stroke="#8a5a3b" stroke-width="4.4"/><g fill="#7bc86c" ${linia(2.4)}><path d="M34 34 q-12 -6 -10 -18 q12 2 14 14 Z M52 25 q-8 -10 0 -20 q9 8 4 19 Z M94 34 q12 -6 10 -18 q-12 2 -14 14 Z M80 26 q10 -8 6 -20 q-11 6 -10 18 Z"/></g><g fill="#ffffff" ${linia(1.8)}><circle cx="64" cy="12" r="4.6"/><circle cx="71" cy="18" r="4.6"/><circle cx="68.6" cy="26" r="4.6"/><circle cx="59.4" cy="26" r="4.6"/><circle cx="57" cy="18" r="4.6"/></g><circle cx="64" cy="20" r="4.4" fill="${ZLOTO}" ${linia(1.8)}/>`,
    przed: grupa(106, 100, 0, paproc, 0.94),
  },
  lotrzyk: {
    piora: "#8f8a9e",
    uszy: "#5a5470",
    twarz: "#edeaf4",
    skrzydla: "#3f6b72",
    bezUszu: true,
    stroj: ubranie(
      "#4a7d85",
      `<path d="M30 88 L92 114" ${linia(8)}/><path d="M30 88 L92 114" stroke="#8a5a3b" stroke-width="3.6"/><path d="M76 98 h18 v14 h-18 Z" fill="#a8743f" ${linia(2.4)}/><circle cx="85" cy="105" r="2.4" fill="${ZLOTO}"/>`,
    ),
    glowa: `<path d="M20 66 C12 26 40 6 64 0 C88 6 116 26 108 66 C102 46 88 34 64 34 C40 34 26 46 20 66 Z" fill="#3f6b72" ${linia(4)}/><path d="M24 58 C32 42 44 34 64 34 C84 34 96 42 104 58" fill="none" stroke="#2f5057" stroke-width="3"/><path d="M58 4 Q52 14 58 24" fill="none" stroke="#5f949c" stroke-width="3" stroke-linecap="round"/>`,
    przed: `${grupa(16, 88, -18, `<path d="M-5 12 V-8 Q-5 -14 0 -14 Q5 -14 5 -8 V14 Q5 20 -1 20 Q-8 20 -8 12 V-10" fill="none" ${linia(6)}/><path d="M-5 12 V-8 Q-5 -14 0 -14 Q5 -14 5 -8 V14 Q5 20 -1 20 Q-8 20 -8 12 V-10" fill="none" stroke="#dfe3ec" stroke-width="2.6" stroke-linecap="round"/>`)}<path d="M34 122 Q32 108 48 108 Q62 108 62 122 Z M66 122 Q66 108 80 108 Q96 108 94 122 Z" fill="#ffb3c4" ${linia(3)}/><path d="M42 108 q3 -7 6 0 M50 108 q3 -7 6 0 M72 108 q3 -7 6 0 M80 108 q3 -7 6 0" fill="#ffb3c4" ${linia(2)}/><circle cx="44" cy="115" r="1.6" fill="${K}"/><circle cx="53" cy="115" r="1.6" fill="${K}"/><circle cx="75" cy="115" r="1.6" fill="${K}"/><circle cx="84" cy="115" r="1.6" fill="${K}"/>`,
  },
  paladynka: {
    piora: "#f0c98a",
    uszy: "#c4934a",
    twarz: "#fff5de",
    skrzydla: "#cfd3de",
    bezUszu: true,
    za: `<path d="M34 80 Q10 100 16 122 Q40 118 48 104 Z M94 80 Q118 100 112 122 Q88 118 80 104 Z" fill="#7ab6e8" ${linia(3.4)}/>`,
    stroj: ubranie(
      "#dfe3ec",
      `<path d="M64 92 V116 M50 102 H78" stroke="#b9bfce" stroke-width="3"/><path d="M64 94 C58 88 50 92 54 99 L64 109 L74 99 C78 92 70 88 64 94 Z" fill="${ZLOTO}" ${linia(2.4)}/>`,
    ),
    glowa: `<path d="M18 30 H8 V18 H20 M110 30 H120 V18 H108" fill="none" ${linia(6)}/><path d="M18 30 H8 V18 H20 M110 30 H120 V18 H108" fill="none" stroke="#b9bfce" stroke-width="2.4"/><path d="M20 4 H108 V32 Q106 44 94 42 Q64 34 34 42 Q22 44 20 32 Z" fill="#cfd8e6" ${linia(4)}/><ellipse cx="64" cy="5" rx="44" ry="7" fill="#eef3fa" ${linia(3.4)}/><path d="M30 14 V30" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/><path d="M92 -8 l2.4 6 6 2.4 -6 2.4 -2.4 6 -2.4 -6 -6 -2.4 6 -2.4 Z" fill="#fff" ${linia(1.8)}/>`,
    przed: `${grupa(18, 96, -6, `<path d="M-15 -16 Q0 -22 15 -16 V2 Q14 16 0 22 Q-14 16 -15 2 Z" fill="#7ab6e8" ${linia(3.2)}/><path d="M-9 -4 q9 -7 18 0 M-6 4 q6 -5 12 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cy="12" r="2.6" fill="#fff"/>`)}${grupa(112, 80, 14, `<path d="M0 34 V2" ${linia(7)}/><path d="M0 34 V2" stroke="#b9bfce" stroke-width="3" stroke-linecap="round"/><path d="M-11 -10 Q-11 5 0 5 Q11 5 11 -10 Q6 -16 0 -16 Q-6 -16 -11 -10 Z" fill="#dfe3ec" ${linia(3)}/>`)}`,
  },
  czarodziej: {
    piora: "#d8d3e4",
    uszy: "#8f88b0",
    twarz: "#ffffff",
    skrzydla: "#4a6fc4",
    bezUszu: true,
    stroj: `${ubranie("#5b84d6", "")}<path d="M44 78 Q46 112 64 122 Q82 112 84 78 Q74 90 64 88 Q54 90 44 78 Z" fill="#f4f2fa" ${linia(3)}/><path d="M56 92 Q58 104 62 110 M72 92 Q70 104 67 110" fill="none" stroke="#c9c3dc" stroke-width="2.6" stroke-linecap="round"/>`,
    glowa: `<path d="M12 36 Q64 12 116 36 Q92 48 64 42 Q36 48 12 36 Z" fill="#3f5fb0" ${linia(3.8)}/><path d="M32 34 Q44 4 74 -22 Q82 -18 76 -8 Q92 14 96 34 Q64 22 32 34 Z" fill="#5b84d6" ${linia(3.8)}/><path d="M32 33 Q64 21 96 33 L97 38 Q64 28 31 38 Z" fill="${ZLOTO}" ${linia(2.4)}/><path d="M62 2 l2 4.6 5 .5 -3.8 3.4 1 5 -4.2 -2.6 -4.4 2.6 1.2 -5 -3.8 -3.4 5 -.5 Z" fill="#fff0b3" ${linia(1.8)}/><circle cx="78" cy="18" r="2.6" fill="#fff0b3"/>`,
    przed: grupa(
      112,
      84,
      8,
      `<path d="M0 36 V-10" ${linia(8)}/><path d="M0 36 V-10" stroke="#a8743f" stroke-width="3.6" stroke-linecap="round"/><circle cy="-20" r="17" fill="#9fe3d6" opacity=".4"/><circle cy="-20" r="9.6" fill="#9fe3d6" ${linia(3)}/><path d="M-4 -23 q3 -4 6 -2" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    ),
  },
  krasnolud: {
    piora: "#d9905c",
    uszy: "#a8552a",
    twarz: "#fde0c4",
    skrzydla: "#7a5b45",
    bezUszu: true,
    stroj: ubranie(
      "#8a6a4f",
      `<path d="M26 96 Q64 110 102 96" fill="none" ${linia(8)}/><path d="M26 96 Q64 110 102 96" fill="none" stroke="#5c4030" stroke-width="3.6"/>`,
    ),
    glowa: `<path d="M26 44 Q26 8 64 8 Q102 8 102 44 Q84 30 64 30 Q44 30 26 44 Z" fill="#8f95a8" ${linia(4)}/><path d="M28 36 Q64 20 100 36" fill="none" ${linia(9)}/><path d="M28 36 Q64 20 100 36" fill="none" stroke="${ZLOTO}" stroke-width="4"/><path d="M64 8 V26" stroke="#6f7a8c" stroke-width="4"/><path d="M26 40 Q8 34 10 16 Q22 18 32 30 Z M102 40 Q120 34 118 16 Q106 18 96 30 Z" fill="#fff1cf" ${linia(3)}/>
      <path d="M34 74 Q28 100 46 116 Q56 124 64 124 Q72 124 82 116 Q100 100 94 74 Q84 82 73 77 Q64 90 55 77 Q44 82 34 74 Z" fill="#e8752c" ${linia(3.6)}/><path d="M57 71 Q64 67 71 70 Q68 77 64 81 Q60 77 57 70 Z" fill="#f59e3b" ${linia(3)}/><path d="M50 92 q14 9 28 0 M52 103 q12 8 24 0 M56 113 q8 5 16 0" fill="none" stroke="#a8482a" stroke-width="3.4" stroke-linecap="round"/><path d="M42 84 L56 88 L54 100 L40 96 Z" fill="#ffe3a8" ${linia(2.2)}/><path d="M41 90 L55 94" stroke="#7bc86c" stroke-width="3"/>`,
    przed: grupa(
      112,
      92,
      18,
      `<path d="M0 28 V-14" ${linia(8)}/><path d="M0 28 V-14" stroke="#a8743f" stroke-width="3.6" stroke-linecap="round"/><path d="M-20 -12 Q0 -26 20 -12 L18 -6 Q0 -16 -18 -6 Z" fill="#cfd3de" ${linia(3)}/>`,
    ),
  },

  // ---------- Zew Kapciulhu ----------
  detektyw: {
    piora: "#c4a07a",
    uszy: "#8a6844",
    twarz: "#fbecd8",
    skrzydla: "#b08a5a",
    bezUszu: true,
    stroj: ubranie(
      "#cfa86f",
      `<path d="M40 82 L64 104 L88 82 L96 90 L76 104 L64 118 L52 104 L32 90 Z" fill="#e3c28c" ${linia(2.6)}/><path d="M58 100 h12 l-4 18 h-4 Z" fill="#3a9d8f" ${linia(2.2)}/>`,
    ),
    glowa: `<path d="M4 34 Q64 14 124 34 Q96 48 64 42 Q32 48 4 34 Z" fill="#a8804a" ${linia(3.8)}/><path d="M34 32 Q34 6 50 4 Q58 12 64 10 Q72 12 80 4 Q94 8 94 32 Q64 22 34 32 Z" fill="#c29a5c" ${linia(3.8)}/><path d="M34 24 Q64 15 94 24 L94 33 Q64 23 34 33 Z" fill="#3a9d8f" ${linia(2.6)}/>`,
    przed: grupa(
      108,
      90,
      20,
      `<path d="M0 12 V34" ${linia(9)}/><path d="M0 12 V34" stroke="#7a4a2e" stroke-width="4" stroke-linecap="round"/><circle cy="-4" r="16" fill="#cfeaff" opacity=".9" ${linia(4)}/><path d="M-9 -8 Q-7 -14 0 -15" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>`,
    ),
  },
  bibliotekarz: {
    piora: "#a89bc4",
    uszy: "#6b5c8f",
    twarz: "#f4effb",
    skrzydla: "#6b5c8f",
    stroj: ubranie(
      "#7a8f5a",
      `<path d="M50 84 L64 102 L78 84 L76 118 H52 Z" fill="#fff6e8" ${linia(2.4)}/><path d="M54 90 L64 96 L54 102 Z M74 90 L64 96 L74 102 Z" fill="#c22f55" ${linia(2.2)}/>${guziki([46, 108], [82, 108])}`,
    ),
    glowa: `${okulary("#8a5a3b", 4)}<path d="M46 34 Q50 22 64 24 Q78 22 82 34 Q64 28 46 34 Z" fill="#6b5c8f" ${linia(3)}/><path d="M60 24 L72 6 M66 6 h10" ${linia(3.4)}/><path d="M60 24 L72 6" stroke="${ZLOTO}" stroke-width="1.8"/>`,
    przed: `${grupa(18, 98, -8, `<path d="M-15 -12 H11 Q15 -12 15 -8 V12 H-15 Z" fill="#8c2436" ${linia(3)}/><path d="M-15 12 q-4 -4 0 -7 H15 V12 Z" fill="#fff6e8" ${linia(2.2)}/><path d="M-7 -5 H7 M-4 0 H4" stroke="${ZLOTO}" stroke-width="2.6" stroke-linecap="round"/>`)}${grupa(110, 92, 0, `<path d="M-7 -20 Q0 -30 7 -20" fill="none" ${linia(3)}/><path d="M-10 -18 H10 L8 12 H-8 Z" fill="#fff0b3" ${linia(3)}/><path d="M0 6 q-6 -6 0 -14 q6 8 0 14 Z" fill="#ffb35c" ${linia(1.8)}/><path d="M-12 -18 H12 M-11 13 H11" ${linia(5)}/>`)}`,
  },
  reporterka: {
    piora: "#e0a88c",
    uszy: "#a8644a",
    twarz: "#fff0e6",
    skrzydla: "#5a7a9f",
    bezUszu: true,
    stroj: ubranie(
      "#6f94bd",
      `<path d="M36 84 L64 98 L92 84 L88 96 L64 108 L40 96 Z" fill="${ZLOTO}" ${linia(2.4)}/><path d="M64 100 V118" ${linia(2.4)}/>`,
    ),
    glowa: `<path d="M20 34 Q18 8 58 6 Q104 4 108 30 Q100 40 64 34 Q36 36 20 34 Z" fill="#8a6a45" ${linia(3.8)}/><path d="M60 7 Q56 20 62 34 M36 12 Q38 24 34 34 M88 10 Q84 22 90 34" fill="none" stroke="#6b5033" stroke-width="2.6"/><path d="M22 34 Q40 26 72 32 Q74 42 50 42 Q28 44 22 34 Z" fill="#6b5033" ${linia(3.2)}/><g transform="rotate(12 94 18)"><rect x="80" y="8" width="26" height="14" rx="2" fill="#fff" ${linia(2.4)}/><path d="M85 13 h16 M85 17 h10" ${linia(1.8)}/></g><circle cx="60" cy="6" r="3.4" fill="#8a6a45" ${linia(2.2)}/>`,
    przed: grupa(
      104,
      96,
      0,
      `<rect x="-19" y="-10" width="38" height="26" rx="5" fill="#4a4554" ${linia(3)}/><circle cy="3" r="9.6" fill="#8fd3ff" ${linia(3)}/><circle cy="3" r="4" fill="#2f6fb0"/><path d="M-10 -10 V-16 H4 V-10" fill="#6f6a7a" ${linia(2.4)}/><path d="M14 -10 V-24" ${linia(3.4)}/><circle cx="14" cy="-30" r="9" fill="#fff6c9" ${linia(2.8)}/><path d="M14 -44 v-5 M28 -30 h5 M0 -30 h-5 M24 -40 l4 -4 M4 -40 l-4 -4" stroke="${ZLOTO}" stroke-width="3" stroke-linecap="round"/>`,
    ),
  },
  marynarz: {
    piora: "#b9d0e0",
    uszy: "#7a9ab5",
    twarz: "#ffffff",
    skrzydla: "#ffffff",
    bezUszu: true,
    stroj: ubranie(
      "#ffffff",
      `<path d="M27 92 Q64 106 101 92 M31 102 Q64 114 97 102 M42 112 Q64 119 86 112" fill="none" stroke="#3f7fbf" stroke-width="5"/><path d="M38 82 L64 102 L90 82 L98 90 L64 112 L30 90 Z" fill="#3f7fbf" ${linia(2.6)}/><path d="M64 104 l-7 10 h14 Z" fill="#e8465a" ${linia(2.2)}/>`,
    ),
    glowa: `<path d="M30 22 Q28 0 64 0 Q100 0 98 22 Z" fill="#ffffff" ${linia(3.8)}/><path d="M28 20 H100 V32 Q64 26 28 32 Z" fill="#3f7fbf" ${linia(3.4)}/><path d="M64 21 v9 M60 27 q4 5 8 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M98 28 l14 6 l-4 5 l8 6" fill="none" stroke="#3f7fbf" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    przed: grupa(
      20,
      98,
      0,
      `<circle r="17" fill="none" ${linia(13)}/><circle r="17" fill="none" stroke="#ffffff" stroke-width="8"/><path d="M-12 -12 A17 17 0 0 1 -1 -17 M12 12 A17 17 0 0 1 1 17 M12 -12 A17 17 0 0 1 17 -1 M-12 12 A17 17 0 0 1 -17 1" fill="none" stroke="#e8465a" stroke-width="8"/>`,
    ),
  },
  profesor: {
    piora: "#cfc3b4",
    uszy: "#f4f2ee",
    twarz: "#fffaf0",
    skrzydla: "#8a6a4f",
    bezUszu: true,
    stroj: ubranie(
      "#a3805e",
      `<path d="M48 84 L64 102 L80 84 L76 118 H52 Z" fill="#fff" ${linia(2.4)}/><path d="M64 94 L50 87 V101 Z M64 94 L78 87 V101 Z" fill="#8f5fd0" ${linia(2.4)}/><path d="M84 96 h10 v9 h-10 Z" fill="#8a6a4f" ${linia(2)}/><path d="M86 96 v-6 M91 96 v-5" ${linia(2)}/>`,
    ),
    glowa: `<path d="M36 40 Q16 44 8 30 Q18 30 20 24 Q6 20 6 6 Q18 14 28 12 Q24 0 34 -8 Q38 6 50 14 M92 40 Q112 44 120 30 Q110 30 108 24 Q122 20 122 6 Q110 14 100 12 Q104 0 94 -8 Q90 6 78 14 M36 40 Q34 22 50 14 Q64 22 78 14 Q94 22 92 40 Q64 26 36 40 Z" fill="#f7f5f0" ${linia(3.6)}/>${okulary(K, 3.6)}<path d="M52 84 Q58 78 64 82 Q70 78 76 84 Q70 90 64 86 Q58 90 52 84 Z" fill="#f7f5f0" ${linia(2.4)}/>`,
    przed: grupa(
      108,
      94,
      10,
      `<path d="M-12 -18 H12 V14 H-12 Z" fill="#fff0cf" ${linia(2.8)}/><path d="M-15 -20 H15 M-15 16 H15" ${linia(7)}/><path d="M-15 -20 H15 M-15 16 H15" stroke="#c99a5c" stroke-width="3" stroke-linecap="round"/><path d="M-6 -10 q6 -4 6 2 q-6 2 -2 6 q6 2 8 -4 M-6 6 q4 -4 6 0 t6 -1" fill="none" stroke="#8f5fd0" stroke-width="2.4" stroke-linecap="round"/>`,
    ),
  },
  medium: {
    piora: "#d9a6c4",
    uszy: "#a3668f",
    twarz: "#fdf0f8",
    skrzydla: "#8a4a7d",
    bezUszu: true,
    stroj: ubranie(
      "#5a3a6b",
      `<path d="M24 80 Q44 98 64 94 Q84 98 104 80 L102 96 Q84 110 64 106 Q44 110 26 96 Z" fill="#c9569a" ${linia(2.6)}/><path d="M30 98 l-2 8 M42 104 l-1 8 M54 107 v8 M74 107 v8 M86 104 l1 8 M98 98 l2 8" stroke="${ZLOTO}" stroke-width="3" stroke-linecap="round"/>`,
    ),
    glowa: `<path d="M24 44 Q18 16 64 14 Q110 16 104 44 Q84 32 64 32 Q44 32 24 44 Z" fill="#c9569a" ${linia(3.8)}/><path d="M28 36 Q64 18 100 36" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 5"/><circle cx="64" cy="23" r="6.4" fill="#7df0e8" ${linia(2.6)}/><path d="M66 16 Q58 -6 74 -20 Q90 -8 74 15 Z" fill="#8fdcaa" ${linia(3)}/><path d="M69 12 Q68 -4 75 -12" fill="none" ${linia(2)}/><circle cx="74" cy="-4" r="3.6" fill="#2f6fb0"/><g fill="none" stroke="${ZLOTO}" stroke-width="3.4"><circle cx="16" cy="76" r="5"/><circle cx="112" cy="76" r="5"/></g>`,
    przed: grupa(
      104,
      100,
      0,
      `<path d="M-13 12 Q-13 -4 0 -4 Q13 -4 13 12 Z" fill="#3a9d8f" ${linia(3)}/><circle cy="4" r="5" fill="#fff" ${linia(2)}/><g transform="rotate(-24 0 -12)"><path d="M-18 -12 Q0 -24 18 -12 L16 -4 H8 V-9 Q0 -13 -8 -9 V-4 H-16 Z" fill="#3a9d8f" ${linia(3)}/></g><path d="M20 -26 q5 4 2 10 M27 -31 q8 7 3 17" fill="none" stroke="#8fd3ff" stroke-width="3" stroke-linecap="round"/>`,
    ),
  },

  // ---------- Sowampir: Przebieranki ----------
  hrabina: {
    piora: "#d8cbe8",
    uszy: "#8a6fb0",
    twarz: "#ffffff",
    skrzydla: "#7a2a55",
    za: `<path d="M34 78 L4 40 Q10 34 22 40 L46 70 Z M94 78 L124 40 Q118 34 106 40 L82 70 Z" fill="#c22f55" ${linia(3.6)}/><path d="M30 72 Q2 100 10 124 H118 Q126 100 98 72 Z" fill="#4a1f3d" ${linia(3.6)}/>`,
    stroj: ubranie(
      "#8f3468",
      [90, 100, 110]
        .map((y, index) => {
          const w = [36, 34, 26][index];
          return `<path d="M${64 - w} ${y - 4} ${Array.from({ length: 6 }, () => `q${w / 6} 9 ${w / 3} 0`).join(" ")}" fill="#ffe3f0" ${linia(2.2)}/>`;
        })
        .join(""),
    ),
    glowa: `${KLY}<path d="M42 30 L38 8 L52 18 L64 0 L76 18 L90 8 L86 30 Q64 22 42 30 Z" fill="${ZLOTO}" ${linia(3.4)}/><circle cx="64" cy="18" r="4.6" fill="#c22f55" ${linia(2)}/><circle cx="50" cy="23" r="2.6" fill="#8fd3ff"/><circle cx="78" cy="23" r="2.6" fill="#8fd3ff"/><circle cx="100" cy="80" r="2" fill="${K}"/>`,
    przed: grupa(
      110,
      96,
      24,
      `<path d="M0 14 L-20 -12 Q-14 -20 -8 -20 Q0 -26 8 -20 Q14 -20 20 -12 Z" fill="#ff9fc4" ${linia(3)}/><path d="M0 14 L-9 -20 M0 14 L0 -23 M0 14 L9 -20" ${linia(1.8)}/><circle cy="14" r="3.4" fill="${ZLOTO}" ${linia(2)}/>`,
    ),
  },
  poeta: {
    piora: "#b4c4e0",
    uszy: "#7a8fb8",
    twarz: "#f7faff",
    skrzydla: "#4a4a78",
    bezUszu: true,
    stroj: ubranie(
      "#4a4a78",
      `<path d="M32 82 Q64 98 96 82 L98 94 Q64 110 30 94 Z" fill="#c22f55" ${linia(2.6)}/><path d="M42 94 L34 118 L46 116 L52 98 Z" fill="#c22f55" ${linia(2.6)}/>`,
    ),
    glowa: `${KLY}<path d="M20 30 Q24 2 72 0 Q112 4 108 26 Q98 38 64 32 Q34 40 20 30 Z" fill="#3b3560" ${linia(3.8)}/><path d="M70 1 q2 -8 8 -7" fill="none" ${linia(4)}/><path d="M36 22 Q52 12 72 12" fill="none" stroke="#5a5290" stroke-width="4" stroke-linecap="round"/><path d="M33 47 L56 41 M95 47 L72 41" ${linia(4)}/><path d="M36 72 q-5 8 0 10 q5 -2 0 -10 Z" fill="#8fd3ff" ${linia(1.8)}/>`,
    przed: `${grupa(18, 98, -10, `<path d="M-14 -14 H14 V14 H-14 Z" fill="#fff6e8" ${linia(2.8)}/><path d="M-14 -14 v28" ${linia(5)}/><path d="M-6 -7 h14 M-6 -1 h10 M-6 5 h13" stroke="#8f88b0" stroke-width="2.4" stroke-linecap="round"/>`)}${grupa(110, 82, 26, `<path d="M0 26 L0 -2" ${linia(3)}/><path d="M0 10 Q-14 -6 -4 -34 Q12 -20 6 4 Q4 10 0 10 Z" fill="#ffffff" ${linia(2.8)}/><path d="M0 8 Q-2 -10 -3 -26 M-1 -6 l-6 -3 M0 0 l6 -5" fill="none" ${linia(1.6)}/>`)}`,
  },
  motocyklistka: {
    piora: "#c9b3a8",
    uszy: "#6b5a6b",
    twarz: "#fff6f0",
    skrzydla: "#3a3548",
    bezUszu: true,
    stroj: ubranie(
      "#4a4460",
      `<path d="M64 88 V118" ${linia(4)}/><path d="M64 88 V118" stroke="#cfd3de" stroke-width="1.8" stroke-dasharray="3 2"/><path d="M40 82 L58 98 L48 106 L30 90 Z M88 82 L70 98 L80 106 L98 90 Z" fill="#6b6488" ${linia(2.6)}/><g fill="#cfd3de"><circle cx="42" cy="93" r="1.8"/><circle cx="86" cy="93" r="1.8"/></g>${nietoperz(84, 110, 0.46)}`,
    ),
    glowa: `${KLY}<path d="M28 26 L20 -4 L48 14 Z M100 26 L108 -4 L80 14 Z" fill="#c22f55" ${linia(3.6)}/><path d="M20 58 C16 24 40 8 64 8 C88 8 112 24 108 58 L98 60 Q98 38 64 34 Q30 38 30 60 Z" fill="#c22f55" ${linia(4)}/><path d="M58 9 V34 M70 9 V34" stroke="#ffffff" stroke-width="4"/><path d="M30 38 Q64 20 98 38 Q92 30 64 26 Q36 30 30 38 Z" fill="#8fd3ff" ${linia(2.8)}/>`,
    przed: `<path d="M8 96 Q18 88 30 98 M120 96 Q110 88 98 98" fill="none" ${linia(8)}/><path d="M22 96 Q64 112 106 96" fill="none" ${linia(9)}/><path d="M22 96 Q64 112 106 96" fill="none" stroke="#cfd3de" stroke-width="4"/><path d="M4 100 l12 -8 M124 100 l-12 -8" ${linia(11)}/><path d="M4 100 l12 -8 M124 100 l-12 -8" stroke="#c22f55" stroke-width="5" stroke-linecap="round"/><circle cx="64" cy="106" r="10" fill="#fff6c9" ${linia(3.4)}/>`,
  },
  opiekun: {
    piora: "#b9a184",
    uszy: "#7d6448",
    twarz: "#fff3e0",
    skrzydla: "#5a7048",
    stroj: ubranie(
      "#6f8a5a",
      `<path d="M50 84 L64 98 L78 84 L76 118 H52 Z" fill="#f3e3c0" ${linia(2.4)}/><path d="M34 98 h12 v10 h-12 Z M82 98 h12 v10 h-12 Z" fill="#5a7048" ${linia(2.2)}/><path d="M37 98 q3 -6 6 0" fill="#8a78a8" ${linia(1.8)}/>`,
    ),
    glowa: `${KLY}<path d="M34 40 Q40 24 64 24 Q88 24 94 40 Q64 30 34 40 Z" fill="#7d6448" ${linia(3)}/>${nietoperz(64, 14, 1.2)}`,
    przed: `${nietoperz(14, 66, 0.9, -12)}${nietoperz(116, 60, 0.9, 12)}${grupa(108, 104, 0, `<path d="M-14 -4 H14 L10 12 H-10 Z" fill="#e8465a" ${linia(2.8)}/><path d="M-9 -5 q3 -8 7 -2 q3 -8 8 0 q3 -5 5 2" fill="#ffd98a" ${linia(2.2)}/>`)}`,
  },
  bankier: {
    piora: "#c2c9d4",
    uszy: "#7a8494",
    twarz: "#ffffff",
    skrzydla: "#33415e",
    bezUszu: true,
    stroj: ubranie(
      "#3f4f73",
      `<path d="M48 84 L64 102 L80 84 L76 118 H52 Z" fill="#ffffff" ${linia(2.4)}/><path d="M59 90 h10 l-2 7 l4 17 l-7 5 l-7 -5 l4 -17 Z" fill="#c22f55" ${linia(2.2)}/><path d="M40 104 Q50 114 60 106" fill="none" stroke="${ZLOTO}" stroke-width="3"/>`,
    ),
    glowa: `${KLY}<path d="M20 32 Q64 20 108 32 Q92 44 64 40 Q36 44 20 32 Z" fill="#26304a" ${linia(3.8)}/><path d="M36 31 L34 -14 Q64 -20 94 -14 L92 31 Q64 24 36 31 Z" fill="#33415e" ${linia(3.8)}/><path d="M35.6 18 Q64 11 92.4 18 L92 29 Q64 22 36 29 Z" fill="#c22f55" ${linia(2.6)}/><circle cx="82" cy="57" r="17" fill="none" stroke="${ZLOTO}" stroke-width="4"/><path d="M98 64 Q108 80 98 96" fill="none" stroke="${ZLOTO}" stroke-width="2.6"/>`,
    przed: grupa(
      108,
      100,
      8,
      `<path d="M0 -14 V-22" ${linia(5)}/><circle r="14" fill="${ZLOTO}" ${linia(3)}/><circle r="10" fill="#fff" ${linia(2)}/><path d="M0 0 V-7 M0 0 H1" ${linia(2.8)}/>`,
    ),
  },
  kaptur: {
    piora: "#a9b89a",
    uszy: "#76866a",
    twarz: "#eef5e2",
    skrzydla: "#5b5f4e",
    bezUszu: true,
    stroj: ubranie(
      "#6b705c",
      `<path d="M46 100 Q64 94 82 100 L86 114 Q64 120 42 114 Z" fill="#7d836c" ${linia(2.6)}/><path d="M56 84 V98 M72 84 V98" ${linia(4)}/><path d="M56 84 V98 M72 84 V98" stroke="#f3e3c0" stroke-width="2"/>`,
    ),
    glowa: `${KLY}<path d="M16 76 C4 30 34 4 64 4 C94 4 124 30 112 76 Q108 84 100 82 C106 50 90 36 64 36 C38 36 22 50 28 82 Q20 84 16 76 Z" fill="#6b705c" ${linia(4)}/><path d="M24 70 C22 40 42 30 64 30 C86 30 106 40 104 70" fill="none" stroke="#50543f" stroke-width="3"/><path d="M34 46 L54 42 M94 46 L74 42" ${linia(3.6)}/>`,
    przed: grupa(
      106,
      100,
      0,
      `<circle r="13" fill="#e0a45c" ${linia(3)}/><g fill="#6b4433"><circle cx="-5" cy="-4" r="2.4"/><circle cx="4" cy="-6" r="2"/><circle cx="6" cy="3" r="2.4"/><circle cx="-3" cy="5" r="2"/></g><path d="M8 -11 q-1 6 6 7" fill="none" stroke="#fbeedb" stroke-width="5"/>`,
    ),
  },
});
