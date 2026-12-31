// Event „Krytyczne Hu-hu” — rysunki dwunastu scen (320 × 168) i czterech zakończeń przygód. Scena ma trzy wersje: przed
// rzutem, po udanym i po nieudanym (inne miny i dodatki, bo także pudło prowadzi dalej). Bohater wybrany przez gracza stoi po
// lewej. Światy są własne: pustkowie z ekspresem do kawy, schron z pralką, ponure miasto z serowym księżycem i pałac z kocykiem.
import { bohater, karaluch, linia, rzepa, sowa, ubranie } from "./bohaterowie.js";

const K = "#3b2f4a";
const ZLOTO = "#ffc933";
const wstaw = (x, y, skala, rysunek, dodatek = "") =>
  `<g transform="translate(${x} ${y}) scale(${skala})${dodatek}">${rysunek}</g>`;
const napis = (tekst, x, y, wielkosc, kolor = K, dodatek = "") =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${wielkosc}" fill="${kolor}" ${dodatek}>${tekst}</text>`;
const oczka = (x, y, r = 4, mina = "zwykla") =>
  mina === "zadowolona"
    ? `<path d="M${x - r * 2.4} ${y + 1} q${r} ${-r * 1.6} ${r * 2} 0 M${x + r * 0.4} ${y + 1} q${r} ${-r * 1.6} ${r * 2} 0" fill="none" ${linia(2.2)}/>`
    : `<circle cx="${x - r * 1.4}" cy="${y}" r="${r}" fill="#fff" ${linia(1.8)}/><circle cx="${x + r * 1.4}" cy="${y}" r="${r}" fill="#fff" ${linia(1.8)}/><circle cx="${x - r * 1.3}" cy="${y}" r="${r * (mina === "zdziwiona" ? 0.35 : 0.55)}" fill="${K}"/><circle cx="${x + r * 1.5}" cy="${y}" r="${r * (mina === "zdziwiona" ? 0.35 : 0.55)}" fill="${K}"/>`;
const gwiazdka = (x, y, s, kolor = ZLOTO) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -9 l2.6 6 6.4 .6 -4.8 4.4 1.4 6.4 -5.6 -3.4 -5.6 3.4 1.4 -6.4 -4.8 -4.4 6.4 -.6 Z" fill="${kolor}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>`;
const serce = (x, y, s) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 6 C-10 -1 -8 -9 -3 -8 Q0 -7 0 -4 Q0 -7 3 -8 C8 -9 10 -1 0 6 Z" fill="#ff7f98" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/>`;
const dymek = (x, y, w, tekst, wielkosc = 10) =>
  `<path d="M${x} ${y} h${w} q7 0 7 7 v10 q0 7 -7 7 h${-w * 0.55} l-7 8 v-8 h${-(w * 0.45 - 7)} q-7 0 -7 -7 v-10 q0 -7 7 -7 Z" fill="#ffffff" ${linia(2.2)}/>${napis(tekst, x + w / 2, y + 12 + wielkosc / 3, wielkosc)}`;
// Gwiazdki przy bohaterze po udanym rzucie.
const ISKRY = [
  [10, 92, 0.65],
  [98, 90, 0.8],
  [106, 118, 0.5],
];
const iskry = (miejsca) => miejsca.map(([x, y, s], index) => gwiazdka(x, y, s, index % 2 ? "#ffe9a8" : ZLOTO)).join("");
const kaluza = (x, y, w, kolor) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.22}" fill="${kolor}" ${linia(2.4)}/>`;

// ---------- Tła światów ----------

// Neurosowa: rdzawe pustkowie z ruinami miasta.
const RDZA = `<rect width="320" height="168" fill="#f7cb95"/><circle cx="258" cy="42" r="26" fill="#fff1c4"/><circle cx="258" cy="42" r="36" fill="#fff1c4" opacity=".35"/>
  <path d="M0 112 V74 H16 V60 H34 V82 H44 V50 L58 44 V88 H74 V66 H92 V96 H112 V58 L124 66 V92 H146 V78 H160 V100 H182 V70 H194 V56 H208 V90 H232 V80 H246 V98 H268 V62 L282 70 V88 H300 V76 H320 V112 Z" fill="#d98e5c"/>
  <path d="M20 66 h6 v6 h-6 Z M50 56 h5 v6 h-5 Z M80 72 h6 v6 h-6 Z M116 70 h5 v6 h-5 Z M198 64 h5 v6 h-5 Z M272 72 h5 v6 h-5 Z" fill="#b9673a"/>
  <path d="M0 106 Q80 96 160 104 T320 102 V168 H0 Z" fill="#c4774a" ${linia(3)}/>`;
// Wypad 2½: pustynia ze skałami.
const PUSTYNIA = `<rect width="320" height="168" fill="#f6eeb4"/><circle cx="58" cy="34" r="20" fill="#fff9dc"/>
  <path d="M0 104 L22 62 H60 L80 104 Z M210 104 L228 50 H284 L306 104 Z" fill="#d8a866"/><path d="M22 62 H60 L64 72 H18 Z M228 50 H284 L288 62 H224 Z" fill="#c48f4e"/>
  <path d="M0 100 Q100 92 180 100 T320 96 V168 H0 Z" fill="#e3c07c" ${linia(3)}/><path d="M112 132 q8 -5 16 0 M226 142 q8 -5 16 0 M150 156 q8 -5 16 0" fill="none" stroke="#c48f4e" stroke-width="2.6" stroke-linecap="round"/>`;
const kaktus = (x, y, s) =>
  wstaw(
    x,
    y,
    s,
    `<path d="M-7 0 V-34 Q0 -44 7 -34 V0 Z" fill="#7fb56a" ${linia(3)}/><path d="M-7 -14 h-9 v-10 M7 -20 h9 v-10" fill="none" ${linia(9)}/><path d="M-7 -14 h-9 v-10 M7 -20 h9 v-10" fill="none" stroke="#7fb56a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-39" r="4" fill="#ff9fb2" ${linia(2)}/>`,
  );
// Młotek Fantasy: domki z pruskiego muru i zielony księżyc z sera.
const KSIEZYC = `<circle r="24" fill="#b9e07a" ${linia(3)}/><circle cx="-8" cy="-8" r="5" fill="#97c65a"/><circle cx="9" cy="2" r="6.4" fill="#97c65a"/><circle cx="-5" cy="11" r="3.6" fill="#97c65a"/><circle cx="11" cy="-12" r="2.8" fill="#97c65a"/>`;
const domek = (x, y, w, h, kolor) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d9cbb4" ${linia(2.6)}/><path d="M${x - 5} ${y} L${x + w / 2} ${y - w * 0.62} L${x + w + 5} ${y} Z" fill="${kolor}" ${linia(2.6)}/><path d="M${x} ${y + h * 0.4} H${x + w} M${x + w / 2} ${y} V${y + h}" stroke="#7a5b45" stroke-width="3"/><rect x="${x + w * 0.18}" y="${y + 6}" width="${w * 0.2}" height="9" fill="#ffd97a" ${linia(1.6)}/>`;
// Młotek 40 000: katedra wielkości planety.
const luk = (x) =>
  `<path d="M${x} 126 V56 Q${x + 24} 14 ${x + 48} 56 V126 Z" fill="#3a3664" ${linia(3)}/><path d="M${x + 24} 38 V126 M${x} 78 H${x + 48}" stroke="#575092" stroke-width="3"/><path d="M${x + 14} 62 l10 -14 10 14 -10 12 Z" fill="#8f7fe0" opacity=".75"/>`;
const swieca = (x, y) =>
  `<rect x="${x - 4}" y="${y - 18}" width="8" height="18" rx="2" fill="#fff6e3" ${linia(2.2)}/><path d="M${x} ${y - 32} q6 7 0 12 q-6 -5 0 -12 Z" fill="${ZLOTO}" ${linia(1.8)}/><circle cx="${x}" cy="${y - 25}" r="12" fill="#ffe08a" opacity=".22"/>`;
const KATEDRA = `<rect width="320" height="168" fill="#2f2b55"/>${luk(20)}${luk(94)}${luk(178)}${luk(252)}<path d="M80 0 V126 M156 0 V126 M164 0 V126 M240 0 V126" stroke="#4b4585" stroke-width="8"/>
  <path d="M0 122 H320 V168 H0 Z" fill="#5a4a8a" ${linia(3)}/><path d="M0 144 H320 M40 122 L24 168 M120 122 L112 168 M200 122 L208 168 M280 122 L296 168" stroke="#463a70" stroke-width="2.6"/>`;

// ---------- Postacie w scenach ----------

const opona = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#4a4554" ${linia(3.4)}/><circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="#c4774a" ${linia(2.6)}/><g stroke="#8b8496" stroke-width="2.6" stroke-linecap="round">${[
    0, 45, 90, 135, 180, 225, 270, 315,
  ]
    .map((kat) => `<path transform="rotate(${kat} ${x} ${y})" d="M${x} ${y - r + 2} v${r * 0.2}"/>`)
    .join("")}</g>`;
const kolce = `<path d="M34 36 L40 14 L50 30 L64 6 L78 30 L88 14 L94 36 Q64 26 34 36 Z" fill="#8b8496" ${linia(3.4)}/>`;
const gangus = (piora, twarz, mina) =>
  sowa(
    {
      piora,
      uszy: "#5a4653",
      twarz,
      skrzydla: "#4a4554",
      stroj: ubranie(
        "#4a4554",
        `<circle cx="46" cy="96" r="3" fill="${ZLOTO}"/><circle cx="64" cy="100" r="3" fill="${ZLOTO}"/><circle cx="82" cy="96" r="3" fill="${ZLOTO}"/>`,
      ),
      glowa: kolce,
    },
    mina,
  );
const robot = (
  mina,
) => `<g ${linia(3.2)}><path d="M-9 44 V62 M9 44 V62" stroke-width="7"/><path d="M-16 62 H-3 M3 62 H16" stroke-width="7"/><rect x="-23" y="2" width="46" height="44" rx="9" fill="#9fb4c8"/><path d="M-14 10 L0 18 L14 10 L10 24 L0 18 L-10 24 Z" fill="#e8465a" stroke-width="2.4"/>
    <rect x="-28" y="-38" width="56" height="38" rx="12" fill="#c3d2df"/><path d="M0 -38 V-48" /><circle cy="-51" r="4.6" fill="#7df0e8"/></g>
  ${oczka(0, -21, 6.4, mina)}<path d="${mina === "zadowolona" ? "M-9 -9 Q0 -1 9 -9" : "M-8 -7 H8"}" fill="none" ${linia(2.6)}/><path d="M23 10 Q38 12 38 -6" fill="none" ${linia(7)}/><path d="M23 10 Q38 12 38 -6" fill="none" stroke="#9fb4c8" stroke-width="3"/>`;
const ekspres = (
  mina,
) => `<g ${linia(3.4)}><rect x="-44" y="-62" width="88" height="112" rx="12" fill="#a9485a"/><rect x="-36" y="-54" width="72" height="46" rx="9" fill="#d9697a"/><path d="M-20 -4 H20 V8 H-20 Z" fill="#6f7a8c"/><path d="M-10 8 V16 M10 8 V16" stroke-width="7"/><rect x="-32" y="38" width="64" height="12" rx="3" fill="#6f7a8c"/><path d="M-44 -30 H-60 V-8 M44 -30 H60 V-8" fill="none" stroke-width="8"/>
    <rect x="-24" y="-80" width="48" height="18" rx="6" fill="#ffd23f"/></g>${napis("MOCNA", 0, -67.4, 11)}${oczka(0, -34, 9, mina)}<path d="${mina === "zadowolona" ? "M-14 -17 Q0 -6 14 -17" : mina === "zdziwiona" ? "M-6 -15 q6 -6 12 0 q-6 6 -12 0" : "M-14 -14 Q0 -21 14 -14"}" fill="none" ${linia(3)}/>${mina === "zwykla" ? `<path d="M-24 -48 L-6 -42 M24 -48 L6 -42" ${linia(3.4)}/>` : ""}
  <path d="M-16 34 q0 -14 6 -14 M10 20 v12" fill="none" stroke="#e9d3b0" stroke-width="3" stroke-linecap="round"/><path d="M-14 26 H12 V36 Q-1 42 -14 36 Z" fill="#fff" ${linia(2.6)}/>`;
const PARA = `<path d="M-6 0 q-7 -8 0 -15 t0 -15 M8 2 q-7 -8 0 -15 t0 -15" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".85"/>`;
const nadzorca = (mina) =>
  sowa(
    {
      piora: "#b7a08c",
      uszy: "#8f7864",
      twarz: "#f5e9d8",
      skrzydla: "#6f7a8c",
      stroj: ubranie(
        "#8c97a8",
        `<path d="M52 90 L64 98 L76 90 L70 104 L64 117 L58 104 Z" fill="#e8465a" ${linia(2.4)}/>`,
      ),
      glowa: `<path d="M40 30 Q64 14 88 30 Q76 22 64 26 Q52 22 40 30 Z" fill="#8f7864" ${linia(2.6)}/><path d="M50 82 Q64 74 78 82 L74 88 Q64 82 54 88 Z" fill="#f2ede6" ${linia(2.4)}/>`,
    },
    mina,
  );
const glowaKozki = (mina, kolor) =>
  `<path d="M-10 -13 Q-18 -26 -10 -31 Q-7 -20 -3 -16 M10 -13 Q18 -26 10 -31 Q7 -20 3 -16" fill="#d9c08a" ${linia(2.4)}/><path d="M-13 -9 Q-26 -14 -30 -5 Q-22 0 -13 -3 Z M13 -9 Q26 -14 30 -5 Q22 0 13 -3 Z" fill="${kolor}" ${linia(2.6)}/><path d="M-14 -6 Q-14 -17 0 -17 Q14 -17 14 -6 Q14 14 0 16 Q-14 14 -14 -6 Z" fill="${kolor}" ${linia(2.8)}/>${oczka(0, -4, 4, mina)}<path d="M-4 8 Q0 11 4 8" fill="none" ${linia(1.8)}/>`;
const dwuglowa = (
  mina,
) => `<path d="M-24 40 V58 M-10 42 V58 M12 42 V58 M25 40 V58" ${linia(7)}/><path d="M-34 24 Q-34 4 0 4 Q36 4 36 24 Q36 46 0 46 Q-34 46 -34 24 Z" fill="#f6efe4" ${linia(3)}/><path d="M-22 14 Q-26 -8 -24 -14 M22 14 Q28 -8 26 -14" fill="none" stroke="${K}" stroke-width="18"/><path d="M-22 18 Q-26 -8 -24 -14 M22 18 Q28 -8 26 -14" fill="none" stroke="#f6efe4" stroke-width="12"/><circle cx="0" cy="26" r="6" fill="#ffd9a0"/><circle cx="18" cy="32" r="4" fill="#ffd9a0"/>
  ${wstaw(-26, -20, 1, glowaKozki(mina === "zadowolona" ? "zadowolona" : "zwykla", "#f6efe4"), " rotate(-8)")}${wstaw(28, -20, 1, glowaKozki(mina === "zwykla" ? "zwykla" : "zadowolona", "#ffe3c2"), " rotate(8)")}`;
const czip = `<rect x="-9" y="-9" width="18" height="18" rx="3" fill="#4fae7a" ${linia(2.2)}/><path d="M-13 -5 h4 M-13 2 h4 M9 -5 h4 M9 2 h4 M-4 -13 v4 M4 -13 v4 M-4 9 v4 M4 9 v4" ${linia(1.8)}/><rect x="-4" y="-4" width="8" height="8" rx="1.4" fill="#2d6b4a"/>`;
const pazur = (
  mina,
) => `<path d="M-24 -44 Q-58 -44 -60 -84 Q-46 -66 -12 -62 Z M24 -44 Q58 -44 60 -84 Q46 -66 12 -62 Z" fill="#e6d3a8" ${linia(3.2)}/><path d="M-50 -62 l-5 7 M-40 -54 l-4 8 M50 -62 l5 7 M40 -54 l4 8" ${linia(2.4)}/><path d="M-36 52 Q-48 0 -32 -34 Q-18 -60 0 -60 Q18 -60 32 -34 Q48 0 36 52 Z" fill="#a98a6a" ${linia(3.6)}/><path d="M-22 52 Q-26 6 0 2 Q26 6 22 52 Z" fill="#d9c09a"/>
  ${oczka(0, -32, 8, mina)}<path d="${mina === "zadowolona" ? "M-10 -14 Q0 -5 10 -14" : "M-9 -8 Q0 -16 9 -8"}" fill="none" ${linia(3)}/>${mina === "zadowolona" ? "" : `<path d="M-20 -22 q-5 8 0 10 q5 -2 0 -10 Z" fill="#8fd3ff" ${linia(1.8)}/>`}
  <path d="M-36 -10 Q-64 0 -62 24" fill="none" ${linia(14)}/><path d="M-36 -10 Q-64 0 -62 24" fill="none" stroke="#a98a6a" stroke-width="8" stroke-linecap="round"/><path d="M36 -10 Q64 -6 66 14" fill="none" ${linia(14)}/><path d="M36 -10 Q64 -6 66 14" fill="none" stroke="#a98a6a" stroke-width="8" stroke-linecap="round"/>
  <g fill="${mina === "zadowolona" ? "#ff9fd0" : "#f2e2c0"}" ${linia(2.4)}><path d="M-72 24 Q-82 38 -78 52 Q-68 42 -66 28 Z M-62 26 Q-66 44 -58 56 Q-54 42 -56 26 Z M-54 22 Q-46 34 -42 46 Q-40 32 -48 20 Z"/><path d="M58 16 Q50 30 54 44 Q64 34 64 18 Z M66 16 Q66 34 76 44 Q80 30 72 14 Z"/></g>${mina === "zadowolona" ? "" : `<g transform="rotate(-20 68 36)"><rect x="60" y="30" width="16" height="7" rx="3.4" fill="#ffd9b8" ${linia(2)}/></g>`}`;
const karczmarz = (mina) =>
  sowa(
    {
      piora: "#c79a72",
      uszy: "#94694a",
      twarz: "#f8e6cd",
      skrzydla: "#94694a",
      stroj: ubranie("#f3ead9", `<path d="M40 94 H88 M42 104 H86" stroke="#c7b79c" stroke-width="2.4"/>`),
      glowa: `<path d="M44 84 Q54 74 64 81 Q74 74 84 84 Q76 92 64 86 Q52 92 44 84 Z" fill="#94694a" ${linia(2.6)}/>`,
    },
    mina,
  );
const prorok = (mina) =>
  sowa(
    {
      piora: "#c9ccd6",
      uszy: "#9a9fb0",
      twarz: "#f3f4f8",
      skrzydla: "#8287a0",
      bezUszu: true,
      stroj: ubranie(
        "#8287a0",
        `<path d="M44 84 L64 112 L84 84 Q64 94 44 84 Z" fill="#ffffff" ${linia(2.4)}/><path d="M52 90 h24 M57 98 h14" stroke="#ff9fb2" stroke-width="2.4"/>`,
      ),
      glowa: `<path d="M20 60 C16 26 40 8 64 -2 C88 8 112 26 108 60 C98 42 84 32 64 32 C44 32 30 42 20 60 Z" fill="#8287a0" ${linia(4)}/>`,
    },
    mina,
  );
const LYZKA = `<path d="M0 8 V92" ${linia(10)}/><path d="M0 8 V92" stroke="#d9dde8" stroke-width="4.4" stroke-linecap="round"/><ellipse cy="-12" rx="17" ry="23" fill="#d9dde8" ${linia(3.4)}/><path d="M-7 -22 Q-10 -12 -5 -2" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>`;
const duchMaszyny = (
  mina,
) => `<rect x="-34" y="-52" width="68" height="98" rx="9" fill="#6f7a8c" ${linia(3.6)}/><rect x="-26" y="-44" width="52" height="42" rx="6" fill="#1d3b2a" ${linia(2.6)}/><path d="M-13 -9 V-25 Q-13 -36 0 -36 Q13 -36 13 -25 V-9 Q9 -5 6.4 -9 Q3 -13 0 -9 Q-3 -13 -6.4 -9 Q-9 -5 -13 -9 Z" fill="#9df5b0"/>
  ${mina === "zadowolona" ? `<path d="M-8 -22 q3 -5 6 0 M2 -22 q3 -5 6 0" fill="none" ${linia(2)}/><path d="M-4 -16 Q0 -12 4 -16" fill="none" ${linia(1.8)}/><circle cx="-9" cy="-17" r="2" fill="#ff9fb2"/><circle cx="9" cy="-17" r="2" fill="#ff9fb2"/>` : `<circle cx="-5" cy="-23" r="2.6" fill="${K}"/><circle cx="5" cy="-23" r="2.6" fill="${K}"/><path d="${mina === "zdziwiona" ? "M-3 -15 q3 -4 6 0 q-3 4 -6 0" : "M-4 -14 Q0 -18 4 -14"}" fill="none" ${linia(1.8)}/>${mina === "zwykla" ? `<path d="M-9 -29 L-3 -26 M9 -29 L3 -26" ${linia(1.8)}/>` : ""}`}
  <rect x="-22" y="8" width="44" height="8" rx="3" fill="${K}"/><circle cx="-14" cy="30" r="4.6" fill="${mina === "zadowolona" ? "#7df58a" : "#e8465a"}" ${linia(2)}/><path d="M0 26 h18 M0 33 h12" stroke="#c3cddb" stroke-width="2.6" stroke-linecap="round"/>`;
const inkwizytor = (mina) =>
  sowa(
    {
      piora: "#a39aa8",
      uszy: "#5a4653",
      twarz: "#eee9f0",
      skrzydla: "#4a3a52",
      bezUszu: true,
      stroj: ubranie(
        "#4a3a52",
        `<path d="M44 84 L64 100 L84 84 L92 92 Q64 112 36 92 Z" fill="#8c2436" ${linia(2.4)}/><circle cx="64" cy="103" r="5" fill="${ZLOTO}" ${linia(2)}/>`,
      ),
      glowa: `<path d="M-2 40 Q64 14 130 40 Q98 48 64 43 Q30 48 -2 40 Z" fill="#33283d" ${linia(4)}/><path d="M34 37 L40 -4 H88 L94 37 Q64 28 34 37 Z" fill="#4a3a52" ${linia(4)}/><path d="M36.4 26 Q64 18 91.6 26 L93 36 Q64 28 35 36 Z" fill="#8c2436" ${linia(2.4)}/><rect x="56" y="21" width="16" height="12" rx="2" fill="${ZLOTO}" ${linia(2.4)}/>`,
    },
    mina,
  );
const herezja = (x, y, kat, s = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${kat}) scale(${s})"><rect x="-31" y="-9" width="62" height="18" rx="4" fill="none" stroke="#ff6f7d" stroke-width="2.6"/>${napis("HEREZJA!", 0, 4.6, 12, "#ff6f7d")}</g>`;
const imperator = (mina) =>
  sowa(
    {
      piora: "#e9c77a",
      uszy: "#c99a3a",
      twarz: "#fff4d9",
      skrzydla: "#c99a3a",
      stroj: ubranie(
        "#b0344a",
        `<path d="M26 82 Q44 92 64 92 Q84 92 102 82 L100 90 Q64 104 28 90 Z" fill="#fff6e8" ${linia(2.4)}/>`,
      ),
      glowa: `<path d="M38 32 L32 4 L48 16 L64 -4 L80 16 L96 4 L90 32 Q64 24 38 32 Z" fill="${ZLOTO}" ${linia(3.6)}/><circle cx="64" cy="18" r="4" fill="#e8465a" ${linia(1.8)}/>`,
    },
    mina,
  );
const FOTEL = `<path d="M-58 62 V-30 Q-58 -74 0 -78 Q58 -74 58 -30 V62 Z" fill="#e0a92c" ${linia(4)}/><path d="M-44 56 V-26 Q-44 -60 0 -64 Q44 -60 44 -26 V56 Z" fill="#a3324e" ${linia(3)}/><path d="M-70 14 H-46 V64 H-70 Z M46 14 H70 V64 H46 Z" fill="${ZLOTO}" ${linia(3.4)}/><path d="M-46 32 Q0 22 46 32 V52 H-46 Z" fill="#c9566b" ${linia(3)}/><circle cx="0" cy="-80" r="8" fill="#ffe08a" ${linia(3)}/><path d="M-26 -30 h.1 M26 -30 h.1 M0 -46 h.1" stroke="${ZLOTO}" stroke-width="5" stroke-linecap="round"/>`;
const kaczka = (x, y) =>
  `<path transform="translate(${x} ${y})" d="M-7 2 Q-7 7 0 7 Q8 7 8 0 Q4 1 3 -2 Q4 -7 0 -8 Q-4 -7 -3.4 -3 Q-7 -2 -7 2 Z M-3.4 -4 L-7 -4.6" fill="${ZLOTO}" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>`;
const kocyk = (w, h) =>
  `<path d="M${-w / 2} 0 Q${-w / 4} -6 0 0 T${w / 2} 0 V${h} Q${w / 4} ${h + 6} 0 ${h} T${-w / 2} ${h} Z" fill="#8fd3ff" ${linia(3)}/>${[-0.3, 0, 0.3].map((u, index) => kaczka(u * w, h * (index % 2 ? 0.66 : 0.42))).join("")}`;
const zzz = (x, y) =>
  napis("z", x, y, 11, "#ffffff") + napis("z", x + 9, y - 9, 15, "#ffffff") + napis("Z", x + 21, y - 21, 20, "#ffffff");
const swiecaceOczy = (x, y) =>
  `<circle cx="${x - 4}" cy="${y}" r="3.2" fill="#ffe08a"/><circle cx="${x + 4}" cy="${y}" r="3.2" fill="#ffe08a"/><circle cx="${x - 4}" cy="${y}" r="1.3" fill="${K}"/><circle cx="${x + 4}" cy="${y}" r="1.3" fill="${K}"/>`;
const skarpeta = (x, y, kolor) =>
  `<path transform="translate(${x} ${y})" d="M-4 0 H4 V10 Q12 11 12 16 Q12 19 8 19 H0 Q-4 19 -4 14 Z" fill="${kolor}" ${linia(2)}/><path transform="translate(${x} ${y})" d="M-4 4 H4" ${linia(1.6)}/>`;

// ---------- Dwanaście scen: rysunek zależy od miny (przed rzutem, po udanym, po nieudanym) ----------

const SCENY = {
  opony: (mina) => {
    const zboku = mina === "zadowolona";
    return `${RDZA}<path d="M96 168 L176 108 H214 L300 168 Z" fill="#7a5a5a" ${linia(3)}/><path d="M196 116 L196 126 M197 136 L198 150" stroke="#f7cb95" stroke-width="4" stroke-linecap="round"/>
      ${wstaw(zboku ? 236 : 132, 64, 0.5, gangus("#b98a6a", "#f0d9bd", mina))}${wstaw(zboku ? 262 : 224, 66, 0.48, gangus("#8f9a72", "#e6ead0", mina))}${wstaw(zboku ? 210 : 176, 74, 0.56, gangus("#c78a4a", "#ffe9cf", mina))}
      ${opona(zboku ? 292 : 213, zboku ? 146 : 142, 19)}${mina === "zdziwiona" ? dymek(238, 34, 46, "HI HI HI", 11) : ""}${zboku ? serce(238, 54, 1) : ""}`;
  },
  robot: (mina) =>
    `<rect width="320" height="168" fill="#6a4250"/><path d="M0 34 H320 M0 68 H320" stroke="#7d5260" stroke-width="3"/><rect x="6" y="12" width="140" height="28" rx="8" fill="#2b2438" ${linia(3)}/>${napis("POD BEZPIECZNIKIEM", 76, 30.4, 11.6, "#ffb35c")}<path d="M16 12 V2 M136 12 V2" ${linia(2.6)}/>
      <g ${linia(2.6)}><rect x="250" y="44" width="52" height="58" rx="5" fill="#8fa3bf"/><path d="M250 72 H302" /><circle cx="294" cy="58" r="2" fill="${K}"/><circle cx="294" cy="82" r="2" fill="${K}"/></g>${mina === "zdziwiona" ? `${oczka(274, 60, 3.6, "zadowolona")}<path d="M269 67 Q274 71 279 67" fill="none" ${linia(1.8)}/>${napis("♪", 312, 52, 18, "#ffe08a")}${napis("♪", 238, 58, 14, "#ffe08a")}` : ""}
      <path d="M0 126 H320 V168 H0 Z" fill="#8a5a3b" ${linia(3)}/><path d="M0 138 H320" stroke="#a9744c" stroke-width="4"/>
      ${wstaw(178, 66, 1, robot(mina))}<path d="M220 56 H246 V${mina === "zadowolona" ? "72 q-6 5 -13 0 t-13 0" : "148 Q252 158 262 152 V164 Q236 166 220 150"} Z" fill="#ffffff" ${linia(2.4)}/><path d="M225 64 H241 ${mina === "zadowolona" ? "" : "M225 74 H241 M225 84 H237 M225 94 H241 M225 104 H239 M225 114 H241 M225 124 H237 M225 134 H241"}" stroke="#9fb4c8" stroke-width="2.4" stroke-linecap="round"/>
      ${mina === "zadowolona" ? `<path d="M152 108 Q178 98 204 108 L206 122 Q178 128 150 122 Z" fill="#fff6e8" ${linia(2.4)}/>${zzz(208, 34)}` : ""}<path d="M112 126 q-8 -16 8 -18 h12 q14 2 8 18 Z" fill="#e8604a" ${linia(2.6)}/><path d="M114 114 h24" stroke="#fff1d6" stroke-width="3"/>`,
  molokawa: (mina) =>
    `${RDZA}${wstaw(214, 96, 1.18, ekspres(mina))}${mina === "zadowolona" ? `${wstaw(178, 52, 1, PARA)}${wstaw(262, 50, 1, PARA)}${serce(214, 138, 0.9)}` : ""}${mina === "zdziwiona" ? `${kaluza(214, 158, 70, "#fff6e8")}<path d="M160 156 q6 -8 12 0 M250 158 q6 -8 12 0" fill="none" ${linia(2)}/>` : ""}
      ${mina === "zwykla" ? `${dymek(96, 26, 44, "pssss…", 12)}` : ""}`,

  nadzorca: (mina) => {
    const x = mina === "zwykla" ? 204 : mina === "zadowolona" ? 262 : 146;
    return `<rect width="320" height="168" fill="#7d8aa3"/><path d="M0 26 H320 M0 52 H320 M0 78 H320 M0 104 H320 M52 0 V130 M106 0 V130" stroke="#69768e" stroke-width="3"/><circle cx="204" cy="66" r="58" fill="${mina === "zwykla" ? "#4a5468" : "#fff3b0"}" ${linia(4)}/>${mina === "zwykla" ? "" : `<path d="M150 84 Q204 66 258 84 A58 58 0 0 1 150 84 Z" fill="#e3c07c"/><circle cx="222" cy="40" r="10" fill="#ffffff"/>`}
      <path d="M0 126 H320 V168 H0 Z" fill="#59657d" ${linia(3)}/><path d="M0 134 H320" stroke="${ZLOTO}" stroke-width="5" stroke-dasharray="16 12"/>
      <circle cx="${x}" cy="66" r="52" fill="#8c97a8" ${linia(4)}/><circle cx="${x}" cy="66" r="38" fill="${ZLOTO}" ${linia(3)}/><circle cx="${x}" cy="66" r="30" fill="#2f6fb0" ${linia(2.6)}/>${napis("113½", x, 74, 22, ZLOTO)}
      ${wstaw(218, 70, 0.72, nadzorca(mina))}${wstaw(136, 142, 0.86, karaluch(true))}${mina === "zadowolona" ? serce(156, 116, 0.9) : `<path d="M146 134 Q176 118 222 132" fill="none" stroke="#e8465a" stroke-width="3" stroke-linecap="round"/>`}`;
  },
  megatonka: (mina) =>
    `${PUSTYNIA}<circle cx="246" cy="62" r="46" fill="#c9a6f2" ${linia(3.6)}/><path d="M205 42 Q246 62 287 42 M202 74 Q246 96 290 74" fill="none" stroke="#efe0ff" stroke-width="7"/><circle cx="230" cy="34" r="5" fill="#ffffff" opacity=".9"/><path d="M246 20 l4 -10 m4 12 l10 -6 m-28 4 l-8 -8" ${linia(2.6)}/>
      <g ${linia(2.8)}><path d="M110 100 V72 L134 60 L158 72 V100 Z" fill="#b98a5c"/><path d="M104 74 L134 56 L164 74" fill="none" stroke-width="5"/><rect x="126" y="80" width="15" height="20" fill="#7a5b45"/><path d="M286 108 V84 L304 74 L322 84 V108 Z" fill="#c9708a"/></g>${napis("MEGATONKA", 134, 52, 11)}
      ${wstaw(212, 104, 0.92, dwuglowa(mina))}${mina === "zwykla" ? wstaw(212, 84, 0.86, czip) : mina === "zadowolona" ? wstaw(118, 132, 1.1, czip) : `${wstaw(150, 146, 1.1, czip)}${kaluza(150, 160, 16, "#bfe0ff")}`}`,
  pazur: (mina) =>
    `<rect width="320" height="168" fill="#f6d9a0"/><path d="M0 0 H70 Q86 60 60 110 L0 130 Z M320 0 H262 Q242 50 268 112 L320 130 Z" fill="#c4824e" ${linia(3)}/><path d="M0 34 H72 M0 66 H74 M262 40 H320 M254 74 H320" stroke="#a96a3c" stroke-width="4"/><path d="M0 122 Q160 108 320 122 V168 H0 Z" fill="#dcae6c" ${linia(3)}/>
      ${kaktus(296, 150, 0.9)}${wstaw(200, 104, 1, pazur(mina))}${mina === "zadowolona" ? `${serce(142, 34, 1.2)}${serce(262, 46, 1)}` : ""}${mina === "zdziwiona" ? `<path d="M116 106 q-10 -4 -6 -12 M108 112 h-12" fill="none" ${linia(2.4)}/>` : ""}`,

  karczma: (mina) =>
    `<rect width="320" height="168" fill="#8a5e48"/><path d="M0 0 H320 V20 H0 Z M60 0 V118 M262 0 V118" stroke="#6b4536" stroke-width="10" fill="#6b4536"/><rect x="92" y="26" width="136" height="24" rx="6" fill="#c99a5c" ${linia(2.8)}/>${napis("POD ZEZOWATYM GRYFEM", 160, 42.4, 10)}
      <g ${linia(2.4)}><rect x="268" y="46" width="46" height="8" fill="#c99a5c"/><path d="M274 46 v-14 h9 v14 Z" fill="#7bc86c"/><path d="M288 46 v-10 h8 v10 Z" fill="#8fd3ff"/><path d="M301 46 v-16 h8 v16 Z" fill="#e8604a"/></g>
      ${wstaw(222, 54, 0.62, karczmarz(mina))}<path d="M92 122 H320 V168 H92 Z" fill="#a9744c" ${linia(3)}/><path d="M92 132 H320" stroke="#c99a5c" stroke-width="5"/><path d="M0 146 H92 V168 H0 Z" fill="#6b4536"/>
      <path d="M120 98 H200 L192 130 Q160 142 128 130 Z" fill="#59657d" ${linia(3.4)}/><ellipse cx="160" cy="98" rx="40" ry="11" fill="#c4672f" ${linia(3)}/>${oczka(160, 95, 6, mina === "zadowolona" ? "zadowolona" : mina === "zdziwiona" ? "zdziwiona" : "zwykla")}<circle cx="136" cy="98" r="4" fill="#ffb35c"/><circle cx="184" cy="100" r="4" fill="#7bc86c"/>${wstaw(130, 84, 0.7, PARA)}${wstaw(188, 84, 0.7, PARA)}${mina === "zadowolona" ? dymek(86, 58, 44, "Smacznego!", 9) : ""}`,
  kanaly: (mina) =>
    `<rect width="320" height="168" fill="#5f6b62"/><path d="M0 26 H320 M0 54 H320 M0 82 H320 M0 110 H320 M40 0 V26 M120 0 V26 M200 0 V26 M280 0 V26 M80 26 V54 M260 26 V54 M40 54 V82 M300 54 V82" stroke="#4d574f" stroke-width="3"/><path d="M128 124 V70 Q128 20 194 20 Q260 20 260 70 V124 Z" fill="#26202f" ${linia(4)}/>
      <path d="M0 124 H320 V168 H0 Z" fill="#6fae9c" ${linia(3)}/><path d="M20 142 q10 -6 20 0 t20 0 M130 150 q10 -6 20 0 t20 0 M230 142 q10 -6 20 0 t20 0" fill="none" stroke="#a7dccd" stroke-width="3" stroke-linecap="round"/><path d="M0 124 H320 V134 H0 Z" fill="#8c97a8" ${linia(2.6)}/>
      ${mina === "zwykla" ? `${swiecaceOczy(168, 84)}${swiecaceOczy(212, 96)}` : `${swiecaceOczy(164, 70)}${swiecaceOczy(222, 66)}${[158, 194, 230].map((x, index) => wstaw(x, 104, 0.8, `<path d="M-14 24 Q-16 -2 0 -4 Q16 -2 14 24 Z" fill="${["#a58a78", "#8f7f8c", "#b59a7a"][index]}" ${linia(2.8)}/><circle cx="-10" cy="-6" r="6" fill="#ff9fb2" ${linia(2.4)}/><circle cx="10" cy="-6" r="6" fill="#ff9fb2" ${linia(2.4)}/>${oczka(0, 6, 3.4, mina === "zadowolona" ? "zadowolona" : "zwykla")}<circle cy="13" r="2.4" fill="#ff7f98"/>`)).join("")}`}
      <g transform="rotate(-4 80 60)"><rect x="26" y="42" width="108" height="34" rx="4" fill="#fff6e8" ${linia(3)}/>${napis("TU NIE MA", 80, 57, 11)}${napis("SZCZUROLUDZI", 80, 70, 11)}</g><path d="M104 78 q0 8 -3 10" stroke="${K}" stroke-width="2.4" fill="none"/>
      <path d="M256 60 Q290 72 322 56" fill="none" ${linia(2.4)}/>${skarpeta(272, 65, "#ff9fb2")}${skarpeta(292, 66, "#8fd3ff")}${skarpeta(311, 61, ZLOTO)}${mina === "zadowolona" ? `<path d="M182 112 h24 v14 h-24 Z" fill="#ff9fb2" ${linia(2.4)}/><path d="M194 112 v-8" ${linia(2.6)}/><circle cx="194" cy="102" r="3" fill="${ZLOTO}"/>` : mina === "zdziwiona" ? dymek(140, 34, 60, "Przerwa!", 11) : ""}`,
  prorok: (mina) =>
    `<rect width="320" height="168" fill="#4a4d74"/><circle cx="110" cy="26" r="1.8" fill="#fff"/><circle cx="140" cy="60" r="1.6" fill="#fff"/><circle cx="170" cy="20" r="1.8" fill="#fff"/><circle cx="24" cy="38" r="1.8" fill="#fff"/><circle cx="60" cy="16" r="1.6" fill="#fff"/><circle cx="306" cy="70" r="1.8" fill="#fff"/>
      <circle cx="270" cy="44" r="42" fill="#d4f09a" opacity=".25"/>${wstaw(270, 44, 1.3, KSIEZYC)}${mina === "zadowolona" ? `${oczka(270, 42, 5, "zadowolona")}<path d="M263 54 Q270 60 277 54" fill="none" ${linia(2.2)}/>` : `${oczka(270, 42, 5, mina === "zwykla" ? "zdziwiona" : "zwykla")}<path d="M265 56 h10" ${linia(2.2)}/>`}
      ${domek(12, 98, 34, 40, "#8a4a55")}${domek(288, 104, 32, 40, "#6b6f96")}<path d="M108 168 V112 H98 V96 H112 V104 H128 V96 H144 V104 H160 V96 H176 V104 H192 V96 H208 V104 H224 V96 H238 V112 H228 V168 Z" fill="#8f8a9e" ${linia(3.4)}/><path d="M126 128 h16 M170 140 h16 M196 124 h16 M140 154 h16" stroke="#726d84" stroke-width="3" stroke-linecap="round"/>
      ${wstaw(138, 30, 0.6, prorok(mina))}${mina === "zadowolona" ? `<g transform="translate(236 140) rotate(68) scale(.72)">${LYZKA}</g>` : wstaw(mina === "zwykla" ? 224 : 118, 34, 0.68, LYZKA, mina === "zwykla" ? " rotate(8)" : " rotate(-10)")}<path d="M0 142 Q40 134 100 142 V168 H0 Z" fill="#7a7488" ${linia(3)}/>`,

  duch: (mina) =>
    `${KATEDRA}<path d="M206 122 V48 Q236 6 266 48 V122 Z" fill="${mina === "zadowolona" ? "#fff3b0" : "#6f5a3a"}" ${linia(4)}/>${mina === "zadowolona" ? "" : `<path d="M236 26 V122 M206 70 H266 M206 98 H266" stroke="${K}" stroke-width="3"/><circle cx="228" cy="84" r="3.4" fill="${ZLOTO}"/><circle cx="244" cy="84" r="3.4" fill="${ZLOTO}"/>`}
      ${swieca(292, 124)}${swieca(120, 124)}${wstaw(166, 100, 0.92, duchMaszyny(mina))}${mina === "zwykla" ? dymek(92, 26, 50, "Hmpf!", 12) : ""}${mina === "zadowolona" ? `${napis("♪", 204, 50, 18, "#ffe08a")}${serce(128, 64, 1)}` : ""}${mina === "zdziwiona" ? `<path d="M134 56 l-10 -6 l4 -6 l-12 -8 M200 58 l10 -8 l-6 -6 l10 -8" fill="none" ${linia(6)}/><path d="M134 56 l-10 -6 l4 -6 l-12 -8 M200 58 l10 -8 l-6 -6 l10 -8" fill="none" stroke="${ZLOTO}" stroke-width="3"/>` : ""}`,
  inkwizytor: (mina) =>
    `${KATEDRA}${herezja(118, 40, -10)}${herezja(286, 34, 9, 0.9)}<g transform="translate(284 126)"><path d="M0 0 Q-22 -26 -26 -46 M0 0 Q-10 -34 -6 -56 M0 0 Q12 -32 20 -50 M0 0 Q24 -20 32 -32" fill="none" stroke="${K}" stroke-width="9" stroke-linecap="round"/><path d="M0 0 Q-22 -26 -26 -46 M0 0 Q-10 -34 -6 -56 M0 0 Q12 -32 20 -50 M0 0 Q24 -20 32 -32" fill="none" stroke="#7bc86c" stroke-width="5" stroke-linecap="round"/><path d="M-15 0 H15 L11 22 H-11 Z" fill="#c4672f" ${linia(3)}/>${herezja(0, 10, -5, 0.4)}</g>
      ${wstaw(158, 58, 0.78, inkwizytor(mina))}${mina === "zadowolona" ? "" : `<g transform="translate(146 110) rotate(-18)"><path d="M-4 -26 Q0 -34 4 -26 L5 -8 H-5 Z" fill="#b98348" ${linia(2.8)}/><rect x="-14" y="-8" width="28" height="11" rx="3" fill="#8c2436" ${linia(2.8)}/><path d="M-12 6 H12" stroke="#ff6f7d" stroke-width="3" stroke-linecap="round"/></g>`}${mina === "zadowolona" ? `${serce(150, 48, 1)}${dymek(110, 60, 38, "Papa!", 12)}` : ""}${mina === "zdziwiona" ? herezja(60, 86, 12, 0.7) : ""}`,
  fotel: (mina) =>
    `<rect width="320" height="168" fill="#241f45"/>${[
      [30, 24],
      [74, 60],
      [112, 18],
      [140, 74],
      [286, 26],
      [304, 78],
      [98, 96],
    ]
      .map(([x, y]) => gwiazdka(x, y, 0.5, "#ffe9a8"))
      .join(
        "",
      )}<circle cx="52" cy="52" r="11" fill="#c9a6f2" ${linia(2.6)}/><path d="M34 56 Q52 66 70 48" fill="none" stroke="#efe0ff" stroke-width="3"/>
      <path d="M0 136 H320 V168 H0 Z" fill="#5a4a8a" ${linia(3)}/><path d="M136 136 H288 L304 168 H120 Z" fill="#a3324e" ${linia(3)}/>
      ${wstaw(212, 88, 0.94, FOTEL)}${wstaw(172, 46, 0.64, imperator("spi"))}${swieca(134, 140)}${swieca(292, 140)}${mina === "zwykla" ? `${wstaw(150, 142, 0.8, kocyk(78, 22))}` : mina === "zadowolona" ? wstaw(212, 104, 1, kocyk(80, 34)) : `${wstaw(212, 118, 1, kocyk(80, 24))}`}${zzz(246, 48)}`,
};

/** Identyfikatory scen (jak w przygody.js). */
export const SCENY_PRZYGOD = Object.freeze(Object.keys(SCENY));

/**
 * Scena przygody (treść 320 × 168): `udany` — undefined przed rzutem, potem true albo false; `kto` — bohater gracza (stoi po
 * lewej).
 */
export function scenaPrzygody(id, udany, kto) {
  const mina = udany === undefined ? "zwykla" : udany ? "zadowolona" : "zdziwiona";
  return `${SCENY[id](mina)}${kto ? wstaw(8, 88, 0.6, bohater(kto, mina)) : ""}${udany ? iskry(ISKRY) : ""}`;
}

// ---------- Zakończenia ----------

const PROMIENIE = (kolor) =>
  `<g fill="${kolor}" opacity=".5">${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((kat) => `<path transform="rotate(${kat} 160 84)" d="M160 84 L148 -130 H172 Z"/>`).join("")}</g>`;
const KUBEK = `<path d="M-26 -22 H26 L21 26 Q0 33 -21 26 Z" fill="#ffffff" ${linia(4)}/><path d="M24 -12 Q42 -12 40 4 Q38 16 22 14" fill="none" ${linia(5)}/><ellipse cy="-22" rx="26" ry="8" fill="#8a5a3b" ${linia(3.6)}/><path d="M0 -17 C-9 -23 -7 -27 -3 -26 Q0 -25 0 -23 Q0 -25 3 -26 C7 -27 9 -23 0 -17 Z" fill="#fff1d6"/>${napis("3½", 0, 12, 18, "#c4672f")}${wstaw(0, -34, 1, PARA)}`;
const PRALKA = `<rect x="-34" y="-40" width="68" height="78" rx="9" fill="#ffffff" ${linia(4)}/><path d="M-34 -22 H34" ${linia(3)}/><circle cx="-22" cy="-31" r="3.6" fill="${ZLOTO}" ${linia(2)}/><circle cx="-10" cy="-31" r="3.6" fill="#7df58a" ${linia(2)}/><rect x="4" y="-36" width="24" height="9" rx="2" fill="#2f6fb0" ${linia(2)}/><circle cy="8" r="23" fill="#8fd3ff" ${linia(4)}/><path d="M-20 12 Q-8 2 0 10 T20 8 Q18 28 0 29 Q-18 28 -20 12 Z" fill="#4f9bd9"/><circle cx="-5" cy="14" r="5" fill="#ff9fb2"/><circle cx="8" cy="18" r="4" fill="${ZLOTO}"/><g fill="#ffffff" ${linia(2)}><circle cx="-42" cy="-46" r="7"/><circle cx="42" cy="-52" r="9"/><circle cx="50" cy="-34" r="5"/><circle cx="-48" cy="-28" r="4.4"/></g>`;
const POMNIK = `<path d="M-34 22 H34 L38 40 H-38 Z" fill="#8f8a9e" ${linia(3.6)}/><path d="M-30 22 V-10 L24 -34 Q34 -20 30 22 Z" fill="${ZLOTO}" ${linia(4)}/><path d="M-30 -10 L24 -34 Q32 -24 31 -12 Z" fill="#ffe08a" ${linia(3)}/><circle cx="-14" cy="6" r="6" fill="#e0a92c" ${linia(2.2)}/><circle cx="8" cy="-2" r="4.6" fill="#e0a92c" ${linia(2.2)}/><circle cx="14" cy="13" r="5.4" fill="#e0a92c" ${linia(2.2)}/>${napis("DZIĘKUJEMY", 0, 34.6, 8.4, "#ffffff")}`;
const SPIACY = `${wstaw(0, 0, 0.68, FOTEL)}${wstaw(-30, -34, 0.47, imperator("spi"))}${wstaw(0, 12, 0.8, kocyk(74, 28))}`;

const KONCE = {
  neurosowa: () =>
    `<rect width="320" height="168" fill="#f7cb95"/>${PROMIENIE("#fff1c4")}${wstaw(226, 96, 1.2, KUBEK)}`,
  wypad: () => `<rect width="320" height="168" fill="#b9dcef"/>${PROMIENIE("#ffffff")}${wstaw(226, 94, 1.2, PRALKA)}`,
  mlotek: () =>
    `<rect width="320" height="168" fill="#6b6f96"/>${PROMIENIE("#d4f09a")}${wstaw(226, 86, 1.24, POMNIK)}${wstaw(286, 30, 0.7, KSIEZYC)}${wstaw(166, 128, 1, rzepa)}`,
  mlotek40: () =>
    `<rect width="320" height="168" fill="#3a3370"/>${PROMIENIE("#8f7fe0")}${wstaw(226, 96, 1.24, SPIACY)}${zzz(262, 40)}`,
};

/** Zakończenie przygody: zadowolony bohater i to, po co wyruszył. */
export const koniecPrzygody = (gra, kto) =>
  `${KONCE[gra]()}<path d="M0 144 Q160 134 320 144 V168 H0 Z" fill="${{ neurosowa: "#c4774a", wypad: "#59657d", mlotek: "#7a7488", mlotek40: "#5a4a8a" }[gra]}" ${linia(3)}/>${wstaw(44, 26, 0.96, bohater(kto, "zadowolona"))}${iskry(
    [
      [22, 34, 0.9],
      [160, 22, 0.8],
      [28, 112, 0.6],
      [302, 96, 0.8],
    ],
  )}`;

/** Drobiazgi na stół: po jednym na grę (środek dołu w 0, 0). */
export const REKWIZYTY = Object.freeze({
  neurosowa: wstaw(0, -20, 0.6, KUBEK),
  wypad: `<path d="M-6 0 V-20 Q-6 -26 -3 -30 V-36 H3 V-30 Q6 -26 6 -20 V0 Z" fill="#7a3d2c" ${linia(2.6)}/><path d="M-6 -16 H6 V-7 H-6 Z" fill="#fff1d6"/><g fill="${ZLOTO}" stroke="${K}" stroke-width="1.6" stroke-dasharray="1.8 1"><circle cx="14" cy="-4" r="4.4"/><circle cx="23" cy="-3" r="4.4"/><circle cx="18" cy="-10" r="4.4"/></g>`,
  mlotek: `${wstaw(-8, -13, 0.95, rzepa)}<g transform="translate(14 0)"><rect x="-5" y="-18" width="10" height="18" rx="2" fill="#fff6e3" ${linia(2.2)}/><path d="M0 -32 q6 7 0 12 q-6 -5 0 -12 Z" fill="${ZLOTO}" ${linia(1.8)}/></g>`,
  mlotek40: `<g>${wstaw(-24, -31, 0.25, bohater("sowiarz"))}${wstaw(0, -31, 0.25, bohater("zielony"))}<path d="M-24 0 H8 M0 0 H32" ${linia(5)}/></g>`,
});
