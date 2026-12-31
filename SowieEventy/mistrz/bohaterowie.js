// Event „Krytyczne Hu-hu” — dwunastu bohaterów do wyboru (128 × 128, proporcje Sówki): po trzech na przygodę. Każdy to ta
// sama sowa w innych kolorach i przebraniu, bo przecież ktoś ją gra przy stole. Teksty i cechy: przygody.js.

const K = "#3b2f4a";
export const linia = (grubosc = 3) =>
  `stroke="${K}" stroke-width="${grubosc}" stroke-linejoin="round" stroke-linecap="round"`;

const BIALKA = `<g fill="#fff" stroke="${K}" stroke-width="4"><circle cx="46" cy="57" r="14"/><circle cx="82" cy="57" r="14"/></g>`;
const OCZY = Object.freeze({
  zwykla: `${BIALKA}<circle cx="47" cy="58" r="8.5" fill="${K}"/><circle cx="83" cy="58" r="8.5" fill="${K}"/><circle cx="50" cy="55" r="3" fill="#fff"/><circle cx="86" cy="55" r="3" fill="#fff"/>
  <circle cx="44.4" cy="61.4" r="1.5" fill="#fff"/><circle cx="80.4" cy="61.4" r="1.5" fill="#fff"/>`,
  zdziwiona: `${BIALKA}<circle cx="46" cy="57" r="5" fill="${K}"/><circle cx="82" cy="57" r="5" fill="${K}"/><circle cx="47.8" cy="55" r="1.8" fill="#fff"/><circle cx="83.8" cy="55" r="1.8" fill="#fff"/>`,
  zadowolona: `<path d="M36 61 Q46 48 56 61 M72 61 Q82 48 92 61" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
  spi: `<path d="M35 56 Q46 66 57 56 M71 56 Q82 66 93 56" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
});
const stopa = (x) =>
  `<path d="M${x} 121 Q${x - 1} 113 ${x + 8} 111 Q${x + 17} 113 ${x + 16} 121 Q${x + 13} 124 ${x + 11} 121 Q${x + 8} 124 ${x + 5} 121 Q${x + 2} 124 ${x} 121 Z" fill="#f59e3b" ${linia(3.5)}/>`;

/**
 * Sowa w przebraniu; mina: zwykla, zdziwiona, zadowolona, spi. `piora`, `uszy`, `twarz`, `skrzydla` — kolory; `za` — rysunek za plecami, `stroj` — na brzuchu,
 * `glowa` — czapka i to, co na głowie (nad oczami), `przed` — rzeczy trzymane przed sobą.
 */
export function sowa(
  { piora, uszy, twarz, skrzydla, za = "", stroj = "", glowa = "", przed = "", bezUszu = false },
  mina = "zwykla",
) {
  const S = `fill="${skrzydla}" ${linia(4)}`;
  return `${za}${stopa(42)}${stopa(70)}
    ${bezUszu ? "" : `<path d="M36 46 L21 24 Q38 25 52 35 Z M92 46 L107 24 Q90 25 76 35 Z" fill="${uszy}" ${linia(4)}/>`}
    <path d="M64 26 C92 26 106 46 106 74 C106 102 88 118 64 118 C40 118 22 102 22 74 C22 46 36 26 64 26 Z" fill="${piora}" ${linia(4)}/>
    <path d="M64 44 C58 38 50 36 44 37 C32 39 26 48 26 58 C26 70 36 78 46 78 C54 78 60 74 64 70 C68 74 74 78 82 78 C92 78 102 70 102 58 C102 48 96 39 84 37 C78 36 70 38 64 44 Z" fill="${twarz}"/>
    ${stroj}<path d="M34 67 C23 71 16 86 18 103 C28 99 35 91 38 81 C39 74 37 68 34 67 Z M94 67 C105 71 112 86 110 103 C100 99 93 91 90 81 C89 74 91 68 94 67 Z" ${S}/>
    ${OCZY[mina] || OCZY.zwykla}<ellipse cx="35" cy="75.4" rx="6" ry="3.2" fill="#ff9fb2"/><ellipse cx="93" cy="75.4" rx="6" ry="3.2" fill="#ff9fb2"/>
    <path d="M57 70 Q64 67 71 70 Q68 77 64 81 Q60 77 57 70 Z" fill="#f59e3b" ${linia(3)}/>${glowa}${przed}`;
}
/** Ubranie od szyi w dół, w jednym kolorze. */
export const ubranie = (kolor, dodatki = "") =>
  `<path d="M23 78 C34 87 48 91 64 91 C80 91 94 87 105 78 C105 101 90 118 64 118 C38 118 23 101 23 78 Z" fill="${kolor}" ${linia(3)}/>${dodatki}`;

/** Karaluch z kokardką (środek w 0, 0); `swieci` — zielona poświata z Wypadu 2½. */
export const karaluch = (swieci = false) =>
  `${swieci ? `<circle r="24" fill="#c6f77a" opacity=".45"/>` : ""}<path d="M-5 -13 Q-12 -22 -18 -20 M5 -13 Q12 -22 18 -20" fill="none" ${linia(2)}/><path d="M-10 -3 L-18 -6 M-11 4 L-19 5 M-9 10 L-16 15 M10 -3 L18 -6 M11 4 L19 5 M9 10 L16 15" ${linia(2.4)}/>
  <ellipse cy="3" rx="11.6" ry="14" fill="${swieci ? "#a7d94c" : "#b5713f"}" ${linia(2.6)}/><path d="M0 -3 V16" ${linia(1.8)}/><path d="M-11 -6 Q0 -18 11 -6 Q0 -1 -11 -6 Z" fill="${swieci ? "#8bbf36" : "#8f5530"}" ${linia(2.4)}/>
  <circle cx="-4" cy="-8" r="2.8" fill="#fff" ${linia(1.2)}/><circle cx="4" cy="-8" r="2.8" fill="#fff" ${linia(1.2)}/><circle cx="-3.6" cy="-7.8" r="1.2" fill="${K}"/><circle cx="4.4" cy="-7.8" r="1.2" fill="${K}"/><path d="M-6 -14 L0 -12 L-6 -9.6 Z M6 -14 L0 -12 L6 -9.6 Z" fill="#ff7f98" ${linia(1.2)}/>`;

/** Mały, ale zawzięty piesek (środek dołu w 0, 0). */
export const piesek = `<path d="M16 -14 Q26 -18 24 -28" fill="none" ${linia(5)}/><path d="M16 -14 Q26 -18 24 -28" fill="none" stroke="#fff6e8" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M-10 0 V-14 Q-10 -20 0 -20 H10 Q19 -20 19 -10 V0 H13 V-6 H-3 V0 Z" fill="#fff6e8" ${linia(2.8)}/><path d="M8 -20 Q19 -20 19 -10 Q10 -10 8 -20 Z" fill="#c98f5c"/>
  <path d="M-24 -30 Q-30 -20 -24 -14 Q-17 -9 -8 -12 Q1 -16 -1 -28 Q-10 -36 -24 -30 Z" fill="#fff6e8" ${linia(2.8)}/><path d="M-2 -32 Q8 -32 6 -18 Q-2 -20 -4 -30 Z" fill="#c98f5c" ${linia(2.4)}/><path d="M-22 -32 Q-30 -34 -31 -22 Q-25 -21 -21 -28 Z" fill="#c98f5c" ${linia(2.4)}/>
  <circle cx="-18" cy="-24" r="2" fill="${K}"/><circle cx="-8" cy="-25" r="2" fill="${K}"/><path d="M-22 -28.4 L-16 -27 M-4 -29.4 L-10 -28" ${linia(1.8)}/><ellipse cx="-14" cy="-19.6" rx="2.8" ry="2" fill="${K}"/><path d="M-18 -15.4 H-10 M-16 -15.4 v2 M-12 -15.4 v2" ${linia(1.4)}/>`;

/** Rzepa z listkami (środek w 0, 0). */
export const rzepa = `<path d="M0 -7 Q-9 -10 -10 -19 Q-2 -18 0 -9 Q2 -19 11 -20 Q10 -10 0 -7 Z" fill="#7bc86c" ${linia(2)}/><path d="M-11 -2 Q-11 -9 0 -9 Q11 -9 11 -2 Q11 7 0 13 Q-11 7 -11 -2 Z" fill="#fff1f6" ${linia(2.4)}/><path d="M-10.4 -4 Q-9 -8 0 -8 Q9 -8 10.4 -4 Q5 -1 0 -2.4 Q-5 -1 -10.4 -4 Z" fill="#c77fc4"/><circle cx="-3.4" cy="2" r="1.2" fill="${K}"/><circle cx="3.4" cy="2" r="1.2" fill="${K}"/><path d="M-1.8 4.8 Q0 6.4 1.8 4.8" fill="none" ${linia(1.2)}/>`;

const RDZA = "#c4672f";

const STROJE = Object.freeze({
  // ---------- Neurosowa ----------
  kurierka: {
    piora: "#e59a5c",
    uszy: "#a8552a",
    twarz: "#ffe9cf",
    skrzydla: "#8a4a3a",
    bezUszu: true,
    za: `<path d="M94 20 L122 8 M94 20 L122 34 M94 20 L96 48" ${linia(9)}/><path d="M94 20 L122 8 M94 20 L122 34 M94 20 L96 48" stroke="#cfd3de" stroke-width="4" stroke-linecap="round"/><circle cx="94" cy="20" r="6" fill="${RDZA}" ${linia(3)}/>`,
    stroj: ubranie(
      "#8a4a3a",
      `<path d="M30 82 L88 116" ${linia(9)}/><path d="M30 82 L88 116" stroke="#ffc933" stroke-width="4"/><path d="M74 96 h26 v18 h-26 Z" fill="#c99a5c" ${linia(2.8)}/><path d="M74 96 l13 9 l13 -9" fill="none" ${linia(2.4)}/>`,
    ),
    glowa: `<path d="M22 50 C22 28 40 16 64 16 C88 16 106 28 106 50 Q86 36 64 36 Q42 36 22 50 Z" fill="${RDZA}" ${linia(4)}/><path d="M64 17 V36" stroke="#ffc933" stroke-width="5"/><rect x="38" y="20" width="52" height="14" rx="7" fill="#8fd3ff" ${linia(3)}/><path d="M44 27 h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  },
  monter: {
    piora: "#a98b74",
    uszy: "#7c6250",
    twarz: "#f2e3cd",
    skrzydla: "#7c6250",
    stroj: ubranie(
      "#4f7fb0",
      `<path d="M44 88 V100 H84 V88" fill="#4f7fb0" ${linia(2.6)}/><circle cx="48" cy="93" r="2.6" fill="#ffc933" ${linia(1.4)}/><circle cx="80" cy="93" r="2.6" fill="#ffc933" ${linia(1.4)}/><path d="M54 102 h20 v10 h-20 Z" fill="#6d9bca" ${linia(2)}/>`,
    ),
    glowa: `<path d="M34 34 C34 12 50 8 64 8 C78 8 94 12 94 34 Z" fill="#ffd23f" ${linia(4)}/><path d="M26 34 H102" ${linia(8)}/><path d="M27 34 H101" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/><path d="M58 9 V26 M70 9 V26" ${linia(2.6)}/><path d="M50 82 Q57 77 64 82 Q71 77 78 82 Q72 88 64 84.6 Q56 88 50 82 Z" fill="#6b4f3d" ${linia(2.4)}/>`,
    przed: `<g transform="translate(108 92) rotate(24)"><path d="M-4 -8 V22 H4 V-8" fill="#cfd3de" ${linia(3)}/><path d="M-9 -24 Q-13 -12 -4 -8 H4 Q13 -12 9 -24 L4 -18 H-4 Z" fill="#cfd3de" ${linia(3)}/></g>`,
  },
  treserka: {
    piora: "#b98fc4",
    uszy: "#87609b",
    twarz: "#f7eafa",
    skrzydla: "#87609b",
    stroj: ubranie(
      "#7a4a2e",
      `<path d="M30 92 H98 M34 104 H94" stroke="#ffc933" stroke-width="3"/><circle cx="64" cy="98" r="4" fill="#ffc933" ${linia(2)}/>`,
    ),
    glowa: `<path d="M26 40 Q40 16 64 18 Q88 16 102 40 Q84 28 64 30 Q44 28 26 40 Z" fill="#e8604a" ${linia(3.6)}/><g fill="#fff1cf"><circle cx="46" cy="26" r="2.4"/><circle cx="64" cy="23.6" r="2.4"/><circle cx="82" cy="26" r="2.4"/></g><g transform="translate(64 8) scale(.72)">${karaluch()}</g>`,
    przed: `<g transform="translate(18 84) scale(.82) rotate(-14)">${karaluch()}</g><g transform="translate(111 78) scale(.7) rotate(16)">${karaluch()}</g>`,
  },

  // ---------- Wypad 2½ ----------
  schronowiec: {
    piora: "#c9a27e",
    uszy: "#94704f",
    twarz: "#fbeedb",
    skrzydla: "#2f6fb0",
    stroj: ubranie(
      "#2f6fb0",
      `<path d="M64 91 V118" stroke="#ffc933" stroke-width="6"/><path d="M40 86 Q52 91 64 91 Q76 91 88 86" fill="none" stroke="#ffc933" stroke-width="5"/><path d="M36 104 h18 v9 h-15 Z" fill="#ffc933" ${linia(1.8)}/><text x="46" y="111.4" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="7.4" fill="${K}">113½</text>`,
    ),
    glowa: `<path d="M50 30 Q56 14 70 18 Q82 20 80 30 Q72 24 66 30 Q58 24 50 30 Z" fill="#94704f" ${linia(3)}/>`,
    przed: `<g transform="translate(104 88) rotate(-8)"><rect x="-13" y="-11" width="26" height="22" rx="5" fill="#6f7a5a" ${linia(3)}/><rect x="-9" y="-7.4" width="14" height="13" rx="2" fill="#183a22" ${linia(1.8)}/><path d="M-6 -1 q2 -4 4 0 q2 4 4 0" fill="none" stroke="#7df58a" stroke-width="1.8"/><circle cx="8.6" cy="-4" r="1.8" fill="#e8465a"/><circle cx="8.6" cy="3" r="1.8" fill="#ffc933"/></g>`,
  },
  handlarka: {
    piora: "#d9b77c",
    uszy: "#a1804a",
    twarz: "#fff2d6",
    skrzydla: "#a1804a",
    za: `<path d="M16 34 Q10 8 40 6 H88 Q118 8 112 34 V90 H16 Z" fill="#8a6a45" ${linia(3.6)}/><path d="M14 26 H114" ${linia(3)}/><path d="M96 8 V-6 h12 V10" fill="#cfd3de" ${linia(2.6)}/><rect x="14" y="-6" width="30" height="11" rx="5" fill="#c9708a" ${linia(2.6)}/><path d="M112 44 h9 v13 h-9 Z" fill="#8fa3bf" ${linia(2.4)}/>`,
    stroj: ubranie("#6f8a5a", `<path d="M38 88 Q64 100 90 88 L86 98 Q64 108 42 98 Z" fill="#e0574a" ${linia(2.4)}/>`),
    glowa: `<path d="M18 38 Q64 22 110 38 Q88 44 64 40 Q40 44 18 38 Z" fill="#a1804a" ${linia(3.4)}/><path d="M38 34 Q40 14 64 14 Q88 14 90 34 Q64 28 38 34 Z" fill="#c29a5c" ${linia(3.4)}/>${[44, 57, 71, 84].map((x, index) => `<circle cx="${x}" cy="${index % 3 ? 29.6 : 31}" r="4" fill="${index % 2 ? "#4fb0d9" : "#e8465a"}" stroke="${K}" stroke-width="1.8" stroke-dasharray="1.6 1"/>`).join("")}`,
  },
  osilek: {
    piora: "#94b85c",
    uszy: "#6f913f",
    twarz: "#dcecae",
    skrzydla: "#7ca047",
    stroj: ubranie(
      "#6b4a3a",
      `<path d="M40 86 L46 117 M88 86 L82 117" stroke="#c99a5c" stroke-width="6"/><path d="M56 97 h16 v12 h-16 Z" fill="#ff9fb2" ${linia(2.2)}/><path d="M60 97 v12 M68 97 v12" stroke="#ffd9e1" stroke-width="2"/>`,
    ),
    glowa: `<path d="M34 40 L58 45 M94 40 L70 45" ${linia(5)}/><path d="M56.6 78 l3 -8 l3 8 Z" fill="#fff" ${linia(2)}/><g transform="translate(64 22)"><path d="M0 8 V0" ${linia(3)}/><g fill="#fff6e3" ${linia(1.8)}><circle cx="0" cy="-9" r="4.4"/><circle cx="6.6" cy="-4" r="4.4"/><circle cx="4" cy="3.4" r="4.4"/><circle cx="-4" cy="3.4" r="4.4"/><circle cx="-6.6" cy="-4" r="4.4"/></g><circle r="3.8" cy="-2.4" fill="#ffc933" ${linia(1.6)}/></g>`,
    przed: `<g transform="translate(105 104)"><path d="M-9 0 H9 L6 15 H-6 Z" fill="#c4672f" ${linia(2.6)}/><path d="M-6 0 V-13 Q0 -21 6 -13 V0 Z" fill="#5fae5a" ${linia(2.6)}/><path d="M-6 -8 h-4 v-5 M6 -5 h4 v-5" fill="none" ${linia(4)}/><path d="M0 -6 v2 M-3 -11 v2 M3 -10 v2" stroke="#d6f2c4" stroke-width="1.6"/></g>`,
  },

  // ---------- Młotek Fantasy ----------
  szczurolap: {
    piora: "#a3805e",
    uszy: "#6f553c",
    twarz: "#f0dfc4",
    skrzydla: "#5c6b52",
    za: `<path d="M110 118 V14" ${linia(7)}/><path d="M110 118 V14" stroke="#b98348" stroke-width="3" stroke-linecap="round"/><path d="M96 18 L122 6 L124 22 Z" fill="#ffd23f" ${linia(3)}/><circle cx="112" cy="14.6" r="2" fill="#e0a92c"/><circle cx="118.4" cy="17" r="1.6" fill="#e0a92c"/>`,
    stroj: ubranie(
      "#5c6b52",
      `<path d="M34 88 L94 88 L88 97 H40 Z" fill="#8a5a3b" ${linia(2.4)}/><rect x="58" y="86" width="12" height="12" rx="2" fill="#ffc933" ${linia(2.2)}/>`,
    ),
    glowa: `<path d="M20 36 Q62 22 108 34 Q86 42 62 39 Q38 44 20 36 Z" fill="#4e5a45" ${linia(3.4)}/><path d="M38 33 Q36 8 60 10 Q88 6 88 31 Q62 26 38 33 Z" fill="#6f7f62" ${linia(3.4)}/><path d="M84 28 Q92 6 110 4 Q108 20 86 31 Z" fill="#e8604a" ${linia(2.4)}/>`,
    przed: `<g transform="translate(28 125) scale(.84)">${piesek}</g>`,
  },
  pogromca: {
    piora: "#e0b48c",
    uszy: "#b0794f",
    twarz: "#fbe6cf",
    skrzydla: "#e0b48c",
    bezUszu: true,
    stroj: `<path d="M27 84 Q40 104 64 118 Q88 104 101 84 Q84 80 64 90 Q44 80 27 84 Z" fill="#f08a2c" ${linia(3.4)}/><path d="M44 92 L52 106 M64 94 V112 M84 92 L76 106" ${linia(2.4)}/><circle cx="52" cy="107" r="3.4" fill="#ffc933" ${linia(1.8)}/><circle cx="76" cy="107" r="3.4" fill="#ffc933" ${linia(1.8)}/>`,
    glowa: `<path d="M52 34 Q42 14 50 -2 Q54 4 57 6 Q58 -6 65 -9 Q69 -2 71 5 Q76 0 81 -2 Q86 16 76 34 Q64 28 52 34 Z" fill="#f08a2c" ${linia(3.6)}/><path d="M60 26 Q58 12 63 2 M69 27 Q71 14 70 8" fill="none" ${linia(2)}/><path d="M28 48 Q31 40 37 41 M26 54 h5" fill="none" stroke="#4f7fb0" stroke-width="3.4" stroke-linecap="round"/><path d="M34 40 L56 45 M94 40 L72 45" stroke="#f08a2c" stroke-width="6" stroke-linecap="round"/>`,
    przed: `<path d="M38 116 Q38 110 50 110 Q62 110 61 122 H39 Q36 122 38 116 Z M67 122 Q66 110 78 110 Q90 110 90 116 Q92 122 89 122 Z" fill="#7a5bd0" ${linia(3)}/><circle cx="50" cy="113" r="3.4" fill="#fff" ${linia(1.6)}/><circle cx="78" cy="113" r="3.4" fill="#fff" ${linia(1.6)}/>`,
  },
  rzepa: {
    piora: "#cf9f86",
    uszy: "#99685a",
    twarz: "#fdeadd",
    skrzydla: "#b06f63",
    bezUszu: true,
    stroj: ubranie(
      "#6d8fb8",
      `<path d="M46 90 H82 L86 116 Q64 121 42 116 Z" fill="#fff6e8" ${linia(2.6)}/><path d="M48 99 H81" stroke="#e9a9b2" stroke-width="2.4" stroke-dasharray="4 3"/>`,
    ),
    glowa: `<path d="M22 58 C18 32 38 14 64 14 C90 14 110 32 106 58 C98 42 84 34 64 34 C44 34 30 42 22 58 Z" fill="#c9566b" ${linia(3.8)}/><g fill="#fff1cf"><circle cx="40" cy="31" r="2.8"/><circle cx="56" cy="23" r="2.8"/><circle cx="74" cy="23" r="2.8"/><circle cx="90" cy="32" r="2.8"/></g><path d="M58 86 L46 82 L50 94 Z M70 86 L82 82 L78 94 Z" fill="#c9566b" ${linia(2.6)}/><circle cx="64" cy="86.6" r="4.6" fill="#c9566b" ${linia(2.4)}/>`,
    przed: `<g transform="translate(103 102)"><g transform="translate(-8 -12) scale(.86)">${rzepa}</g><g transform="translate(8 -13) scale(.86)">${rzepa}</g><path d="M-19 -6 H19 L14 15 H-14 Z" fill="#c99a5c" ${linia(3)}/><path d="M-17 1 H17 M-15 8 H15 M-8 -6 L-6 15 M0 -6 V15 M8 -6 L6 15" ${linia(1.6)}/></g>`,
  },

  // ---------- Młotek 40 000 ----------
  sowiarz: {
    piora: "#e3c79f",
    uszy: "#2f55a4",
    twarz: "#fff0d8",
    skrzydla: "#3f69bf",
    za: `<path d="M36 40 h12 v30 h-12 Z M80 40 h12 v30 h-12 Z" fill="#8fa3bf" ${linia(3)}/>`,
    stroj: ubranie(
      "#3f69bf",
      `<path d="M40 88 Q64 100 88 88 V104 Q64 114 40 104 Z" fill="#5b84d6" ${linia(2.6)}/><path d="M64 94 C58 88 48 88 46 92 C52 92 52 96 48 97 C54 98 60 98 64 101 C68 98 74 98 80 97 C76 96 76 92 82 92 C80 88 70 88 64 94 Z" fill="#ffc933" ${linia(2)}/>`,
    ),
    glowa: `<path d="M30 42 C30 20 46 12 64 12 C82 12 98 20 98 42 Q82 32 64 34 Q46 32 30 42 Z" fill="#3f69bf" ${linia(4)}/><path d="M64 13 V33" stroke="#ffc933" stroke-width="6"/><path d="M30 42 Q46 32 64 34 Q82 32 98 42" fill="none" stroke="#ffc933" stroke-width="3"/>`,
    przed: `<path d="M2 88 C0 62 20 54 36 66 C42 76 40 90 32 98 C20 100 8 98 2 88 Z" fill="#3f69bf" ${linia(4)}/><path d="M7 86 C6 68 20 62 32 71 C36 78 35 87 29 93" fill="none" stroke="#ffc933" stroke-width="4" stroke-linecap="round"/><path d="M20 74 l2.4 4.6 5 .6 -3.8 3.4 1 5 -4.6 -2.4 -4.6 2.4 1 -5 -3.8 -3.4 5 -.6 Z" fill="#fff" ${linia(1.8)}/><path d="M94 76 C100 68 114 68 120 80 C122 90 116 97 106 97 C96 94 92 86 94 76 Z" fill="#3f69bf" ${linia(4)}/><path d="M98 78 C104 73 112 74 116 82" fill="none" stroke="#ffc933" stroke-width="4" stroke-linecap="round"/>`,
  },
  kaplan: {
    piora: "#b9b2c0",
    uszy: "#8c2436",
    twarz: "#efeaf2",
    skrzydla: "#b0344a",
    za: `<path d="M20 96 Q-2 90 6 70 Q14 60 8 50" fill="none" ${linia(8)}/><path d="M20 96 Q-2 90 6 70 Q14 60 8 50" fill="none" stroke="#8fa3bf" stroke-width="3.4" stroke-linecap="round"/><path d="M0 44 L8 52 L16 44" fill="none" ${linia(4)}/>`,
    stroj: ubranie(
      "#b0344a",
      `<path d="M48 90 H80 V110 Q64 114 48 110 Z" fill="#fff" ${linia(2.6)}/><path d="M53 96 H75 M53 101 H75 M53 106 H67" stroke="#8fa3bf" stroke-width="2.4" stroke-linecap="round"/><path d="M28 96 l8 4 l-4 8 M100 96 l-8 4 l4 8" fill="none" stroke="#ffc933" stroke-width="3" stroke-linejoin="round"/>`,
    ),
    glowa: `<path d="M24 62 C18 30 40 12 64 6 C88 12 110 30 104 62 C98 44 86 34 64 34 C42 34 30 44 24 62 Z" fill="#b0344a" ${linia(4)}/><path d="M24 62 C30 44 42 34 64 34 C86 34 98 44 104 62" fill="none" stroke="#ffc933" stroke-width="3"/><circle cx="82" cy="57" r="15" fill="#2b2a3a" ${linia(4)}/><circle cx="82" cy="57" r="8" fill="#7df58a" ${linia(2)}/><circle cx="85" cy="54" r="2.6" fill="#fff"/><path d="M97 57 h9 v-10" fill="none" ${linia(3)}/>`,
    przed: `<g transform="translate(108 100) rotate(10)"><rect x="-13" y="-8" width="26" height="15" rx="3" fill="#565161" ${linia(2.8)}/><path d="M-8 -8 V-16 H8 V-8 Z" fill="#fff" ${linia(2.2)}/><circle cx="8" cy="-1" r="1.8" fill="#7df58a"/><path d="M-7 7 V13 H7 V7" fill="#fff" ${linia(2.2)}/></g>`,
  },
  zielony: {
    piora: "#6fae4a",
    uszy: "#4d8332",
    twarz: "#b9dd8c",
    skrzydla: "#5a963a",
    stroj: ubranie(
      "#8a5a3b",
      `<path d="M34 92 h14 v12 h-14 Z M54 95 h20 v14 h-20 Z M80 92 h14 v12 h-14 Z" fill="#e8465a" ${linia(2.4)}/><circle cx="58" cy="99" r="1.6" fill="${K}"/><circle cx="70" cy="99" r="1.6" fill="${K}"/>`,
    ),
    glowa: `<path d="M34 36 Q32 14 64 14 Q96 14 94 36 Q64 28 34 36 Z" fill="#e8465a" ${linia(4)}/><path d="M36 26 L20 8 L22 30 Z M92 26 L108 8 L106 30 Z" fill="#fff1cf" ${linia(3)}/><path d="M64 14 V30 M44 21 h.1 M84 21 h.1" ${linia(4)}/><path d="M34 42 L57 47 M94 42 L71 47" ${linia(5)}/><path d="M54 80 l2.6 -9 l4 8 Z M74 80 l-2.6 -9 l-4 8 Z" fill="#fff" ${linia(2)}/>`,
    przed: `<g transform="translate(110 92) rotate(16)"><path d="M-4 -16 V22 H4 V-16 Z" fill="#b98348" ${linia(2.8)}/><path d="M-14 -30 H12 Q18 -20 12 -10 H-14 Q-8 -20 -14 -30 Z" fill="#e8465a" ${linia(3)}/><path d="M-6 -24 h12 M-5 -17 h10" stroke="#ff9aa6" stroke-width="2.4" stroke-linecap="round"/></g>`,
  },
});

/** Identyfikatory bohaterów (jak w przygody.js). */
export const BOHATEROWIE = Object.freeze(Object.keys(STROJE));
/** Bohater (128 × 128) z miną. */
export const bohater = (id, mina) => sowa(STROJE[id], mina);
