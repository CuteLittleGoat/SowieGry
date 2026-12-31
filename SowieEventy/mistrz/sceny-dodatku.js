// Event „Krytyczne Hu-hu” — dwanaście scen z rozbudowy do czterech pierwszych przygód (320 × 168), po trzy na przygodę. Rysunek
// zależy od miny: zwykla (przed rzutem), zadowolona (po udanym), zdziwiona (po nieudanym). Po lewej jest miejsce na bohatera.
import { KATEDRA, KSIEZYC, RDZA, domek, dymek, gwiazdka, napis, oczka, serce, wstaw } from "./sceny-klocki.js";
import { linia, sowa, ubranie } from "./sowa.js";

const K = "#3b2f4a";
const ZLOTO = "#ffc933";
const usmiech = (mina, x, y, w = 8, grubosc = 2.6) =>
  `<path d="${mina === "zadowolona" ? `M${x - w} ${y} Q${x} ${y + w} ${x + w} ${y}` : mina === "zdziwiona" ? `M${x - w * 0.4} ${y + 2} q${w * 0.4} ${-w * 0.7} ${w * 0.8} 0 q${-w * 0.4} ${w * 0.7} ${-w * 0.8} 0` : `M${x - w} ${y + 2} H${x + w}`}" fill="none" ${linia(grubosc)}/>`;

// ---------- Neurosowa ----------

const kolo = (r) =>
  `<circle r="${r}" fill="#4a4554" ${linia(3.4)}/><circle r="${r * 0.5}" fill="#cfd3de" ${linia(2.4)}/><circle r="${r * 0.16}" fill="${K}"/>`;
const buldozerek = (mina) =>
  `<path d="M32 -46 V-62 h7 v18" fill="#8b8496" ${linia(3)}/><path d="M-30 -14 V-40 Q-30 -56 -14 -56 H18 Q30 -56 30 -42 V-14 Z" fill="#ffc933" ${linia(3.6)}/><path d="M-24 -30 H24" stroke="#e0a92c" stroke-width="4"/>
  <rect x="-40" y="-18" width="82" height="30" rx="15" fill="#4a4554" ${linia(3.6)}/><g fill="#8b8496" ${linia(2.2)}><circle cx="-24" cy="-3" r="8"/><circle cx="0" cy="-3" r="8"/><circle cx="25" cy="-3" r="8"/></g>
  <path d="M-34 -28 H-50" ${linia(6)}/><path d="M-50 -44 Q-66 -24 -52 6 L-44 4 Q-54 -22 -42 -42 Z" fill="#e8604a" ${linia(3.2)}/>${oczka(-2, -41, 7, mina)}${usmiech(mina, -2, -28, 7)}<circle cx="-19" cy="-32" r="3.4" fill="#ff9fb2"/><circle cx="16" cy="-32" r="3.4" fill="#ff9fb2"/>`;
const mutant = (kolor, mina, oczy = 3) =>
  `<path d="M-8 0 V14 M8 0 V14" ${linia(8)}/><path d="M-8 0 V14 M8 0 V14" stroke="${kolor}" stroke-width="3.4"/><path d="M-13 0 h9 v6 h-9 Z M4 0 h9 v6 h-9 Z" fill="#ff9fb2" ${linia(2)}/><path d="M-22 34 Q-24 12 0 12 Q24 12 22 34 Q22 58 0 58 Q-22 58 -22 34 Z" fill="${kolor}" ${linia(3)}/><path d="M-21 34 Q-34 48 -26 60 M21 34 Q34 48 26 60" fill="none" ${linia(6)}/>
  <g transform="rotate(180 0 36)">${mina === "zwykla" ? `<path d="M-12 36 q4 4 8 0 M4 36 q4 4 8 0" fill="none" ${linia(2.2)}/>` : oczka(0, 36, 4.6, mina)}${oczy > 2 ? `<circle cy="25" r="4" fill="#fff" ${linia(1.8)}/><circle cy="25" r="1.8" fill="${K}"/>` : ""}<path d="M-4 45 Q0 49 4 45" fill="none" ${linia(2)}/></g>`;
const dj = (mina) =>
  sowa(
    {
      piora: "#c4774a",
      uszy: "#8a4a2e",
      twarz: "#fbe3c8",
      skrzydla: "#8a4a2e",
      stroj: ubranie(
        "#3a9d8f",
        `<path d="M50 96 l8 14 l8 -14 l8 14 l8 -14" fill="none" stroke="${ZLOTO}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
      ),
      glowa: `<path d="M22 58 Q18 14 64 12 Q110 14 106 58" fill="none" ${linia(10)}/><path d="M22 58 Q18 14 64 12 Q110 14 106 58" fill="none" stroke="#6b5a86" stroke-width="5"/><rect x="10" y="48" width="18" height="28" rx="8" fill="#e8465a" ${linia(3.4)}/><rect x="100" y="48" width="18" height="28" rx="8" fill="#e8465a" ${linia(3.4)}/>`,
    },
    mina,
  );

// ---------- Wypad 2½ ----------

const klient = (piora, twarz, szalik, mina) =>
  sowa(
    {
      piora,
      uszy: "#5f8f5a",
      twarz,
      skrzydla: "#6f9a62",
      stroj: ubranie(
        szalik,
        `<path d="M64 90 V118" ${linia(3)}/><circle cx="56" cy="100" r="2.6" fill="${ZLOTO}"/><circle cx="56" cy="110" r="2.6" fill="${ZLOTO}"/>`,
      ),
      glowa: `<path d="M34 34 Q64 10 94 34 Q64 26 34 34 Z" fill="${szalik}" ${linia(3.4)}/>`,
      przed: `<path d="M94 94 q10 -12 20 0" fill="none" ${linia(3.4)}/><path d="M88 94 H120 L116 122 H92 Z" fill="#ffd97a" ${linia(3)}/>`,
    },
    mina,
  );
const mucha = (mina, kolor = "#b8f07a") =>
  `<circle r="30" fill="#e9ff9c" opacity=".35"/><path d="M-6 -10 Q-34 -40 -34 -14 Q-30 0 -8 -2 Z M6 -10 Q34 -40 34 -14 Q30 0 8 -2 Z" fill="#e6f7ff" opacity=".9" ${linia(2.4)}/><path d="M-6 -16 q-4 -10 -10 -10 M6 -16 q4 -10 10 -10" fill="none" ${linia(2.4)}/><ellipse cy="2" rx="18" ry="19" fill="${kolor}" ${linia(3)}/><path d="M-16 10 Q0 18 16 10" fill="none" stroke="#7fb84e" stroke-width="4"/>${oczka(0, -4, 6.4, mina)}${usmiech(mina, 0, 7, 4, 2)}`;
const gogiel = (mina) =>
  `<path d="M34 10 Q52 ${mina === "zadowolona" ? -22 : 2} ${mina === "zadowolona" ? 58 : 60} ${mina === "zadowolona" ? -18 : 8}" fill="none" ${linia(11)}/><path d="M34 10 Q52 ${mina === "zadowolona" ? -22 : 2} ${mina === "zadowolona" ? 58 : 60} ${mina === "zadowolona" ? -18 : 8}" fill="none" stroke="#e0a45c" stroke-width="5" stroke-linecap="round"/><path d="M-14 26 V42 M0 28 V42 M22 28 V42 M34 24 V42" ${linia(10)}/><path d="M-14 26 V42 M0 28 V42 M22 28 V42 M34 24 V42" stroke="#e0a45c" stroke-width="4.4" stroke-linecap="round"/>
  <path d="M-22 14 Q-20 -8 10 -6 Q42 -4 42 14 Q42 32 10 32 Q-20 32 -22 14 Z" fill="#e0a45c" ${linia(3.2)}/><path d="M-20 18 Q-6 24 -4 -4" fill="none" stroke="#e8465a" stroke-width="6"/>
  <path d="M-40 -36 Q-56 -30 -52 -8 Q-42 -8 -36 -22 Z M4 -36 Q20 -30 16 -8 Q6 -8 0 -22 Z" fill="#a8703a" ${linia(3)}/><path d="M-42 -18 Q-42 -44 -18 -44 Q6 -44 6 -18 Q6 8 -18 8 Q-42 8 -42 -18 Z" fill="#e0a45c" ${linia(3.2)}/><path d="M-32 -4 Q-30 -14 -18 -14 Q-6 -14 -4 -4 Q-6 8 -18 8 Q-30 8 -32 -4 Z" fill="#fff1d6"/>
  <path d="M-42 -26 H6" ${linia(5)}/><circle cx="-28" cy="-26" r="10.4" fill="#9fe3d6" ${linia(3.4)}/><circle cx="-8" cy="-26" r="10.4" fill="#9fe3d6" ${linia(3.4)}/>${mina === "zadowolona" ? `<path d="M-33 -25 q5 -6 10 0 M-13 -25 q5 -6 10 0" fill="none" ${linia(2.6)}/>` : `<circle cx="-27" cy="-26" r="${mina === "zdziwiona" ? 2.4 : 4}" fill="${K}"/><circle cx="-7" cy="-26" r="${mina === "zdziwiona" ? 2.4 : 4}" fill="${K}"/>`}
  <ellipse cx="-18" cy="-9" rx="4.6" ry="3.4" fill="${K}"/><path d="M-24 -2 Q-21 2 -18 -2 Q-15 2 -12 -2" fill="none" ${linia(2)}/>${mina === "zadowolona" ? `<path d="M-21 0 q3 10 6 0 Z" fill="#ff7f98" ${linia(1.8)}/>` : ""}`;

// ---------- Młotek Fantasy ----------

const troll = (mina) =>
  `<path d="M-34 60 Q-50 6 -30 -22 Q0 -46 30 -22 Q50 6 34 60 Z" fill="#8fa88a" ${linia(3.6)}/><path d="M-20 60 Q-24 26 0 24 Q24 26 20 60 Z" fill="#c2d1b4"/><path d="M-36 6 Q-58 22 -48 50 M36 6 Q58 22 48 50" fill="none" ${linia(17)}/><path d="M-36 6 Q-58 22 -48 50 M36 6 Q58 22 48 50" fill="none" stroke="#8fa88a" stroke-width="10.6" stroke-linecap="round"/>
  <path d="M-40 -52 Q-62 -60 -64 -46 Q-54 -36 -40 -40 Z M40 -52 Q62 -60 64 -46 Q54 -36 40 -40 Z" fill="#8fa88a" ${linia(3)}/><path d="M-42 -40 Q-44 -78 0 -80 Q44 -78 42 -40 Q42 -10 0 -8 Q-42 -10 -42 -40 Z" fill="#9db596" ${linia(3.6)}/><path d="M-16 -80 q-6 -12 2 -18 M0 -81 q0 -12 8 -16 M14 -79 q8 -8 14 -8" fill="none" stroke="#5f8f52" stroke-width="5" stroke-linecap="round"/><circle cx="-30" cy="-66" r="4" fill="#7fa06f"/><circle cx="34" cy="-60" r="3" fill="#7fa06f"/>
  ${oczka(0, -50, 7.4, mina)}<ellipse cy="-34" rx="9" ry="7.4" fill="#7fa06f" ${linia(2.6)}/>${usmiech(mina, 0, -21, 11, 3)}<path d="M-9 -20 l2 -7 l4 6 Z M9 -20 l-2 -7 l-4 6 Z" fill="#fff" ${linia(1.8)}/><circle cx="-26" cy="-32" r="5" fill="#ff9fb2" opacity=".8"/><circle cx="26" cy="-32" r="5" fill="#ff9fb2" opacity=".8"/>`;
const sedzia = (mina) =>
  sowa(
    {
      piora: "#b59a86",
      uszy: "#8a705c",
      twarz: "#fbeedd",
      skrzydla: "#4a3a52",
      bezUszu: true,
      stroj: ubranie("#4a3a52", `<path d="M54 84 H74 L70 112 L64 106 L58 112 Z" fill="#ffffff" ${linia(2.4)}/>`),
      glowa: `<g fill="#f4f2ee" ${linia(3)}><circle cx="22" cy="72" r="9"/><circle cx="106" cy="72" r="9"/><circle cx="20" cy="56" r="10"/><circle cx="108" cy="56" r="10"/><circle cx="26" cy="40" r="11"/><circle cx="102" cy="40" r="11"/><path d="M32 40 Q30 12 64 10 Q98 12 96 40 Q80 26 64 26 Q48 26 32 40 Z"/></g><path d="M44 22 q8 -6 14 0 M70 22 q8 -6 14 0" fill="none" stroke="#c9c3b8" stroke-width="3" stroke-linecap="round"/>`,
    },
    mina,
  );
const kura = (mina) =>
  `<path d="M22 -8 Q40 -26 44 -8 Q42 8 26 10 Z" fill="#f0d9bd" ${linia(2.8)}/><path d="M-24 0 Q-26 -20 -14 -34 Q-4 -46 6 -34 Q12 -20 24 -14 Q34 6 18 18 Q0 26 -14 18 Q-24 12 -24 0 Z" fill="#fffaf0" ${linia(3)}/><path d="M-12 -40 q-4 -10 2 -11 q2 -7 7 -2 q7 -3 7 5 q5 2 1 9 Z" fill="#e8465a" ${linia(2.2)}/><path d="M-19 -26 L-31 -21 L-18 -18 Z" fill="#f59e3b" ${linia(2.2)}/><path d="M-18 -17 q-3 8 2 9 q5 -2 2 -9 Z" fill="#e8465a" ${linia(1.8)}/>${oczka(-5, -28, 4, mina)}<path d="M0 -4 Q12 -10 20 0 Q12 12 2 8 Z" fill="#f0d9bd" ${linia(2.2)}/><path d="M-6 20 V29 M8 20 V29 M-11 30 h9 M3 30 h9" ${linia(2.6)}/>`;
const chochlik = (mina, czapka = "#e8465a") =>
  `<path d="M-15 -4 L-28 -14 L-14 -16 Z M15 -4 L28 -14 L14 -16 Z" fill="#8fc7e8" ${linia(2.4)}/><path d="M-10 18 V30 M8 18 V30" ${linia(6)}/><path d="M-13 8 Q-15 24 0 24 Q15 24 13 8 Z" fill="#6b8fc4" ${linia(2.6)}/><circle cy="-6" r="17" fill="#a9daf2" ${linia(2.8)}/>${oczka(0, -6, 4.8, mina)}${usmiech(mina, 0, 3, 5, 2)}<path d="M-17 -12 Q-14 -28 0 -28 Q14 -28 17 -12 Q0 -20 -17 -12 Z" fill="${czapka}" ${linia(2.6)}/><circle cy="-31" r="5" fill="#fff" ${linia(2.2)}/>`;
const BALWAN = `<circle cy="14" r="22" fill="#ffffff" ${linia(3)}/><circle cy="-18" r="15" fill="#ffffff" ${linia(3)}/><circle cx="-5" cy="-21" r="2.2" fill="${K}"/><circle cx="6" cy="-21" r="2.2" fill="${K}"/><path d="M0 -17 L15 -13 L1 -12 Z" fill="#f59e3b" ${linia(1.8)}/><path d="M-6 -9 Q0 -5 6 -9" fill="none" ${linia(1.8)}/><circle cy="6" r="2.4" fill="${K}"/><circle cy="16" r="2.4" fill="${K}"/><path d="M-13 -29 Q0 -44 13 -29 Z" fill="#6b8fc4" ${linia(2.6)}/>`;

// ---------- Młotek 40 000 ----------

const urzednik = (mina) =>
  sowa(
    {
      piora: "#a8a3b8",
      uszy: "#75708c",
      twarz: "#efedf5",
      skrzydla: "#5a5470",
      stroj: ubranie(
        "#6f8a8c",
        `<path d="M58 88 h12 l-3 8 l4 18 l-7 4 l-7 -4 l4 -18 Z" fill="#8c2436" ${linia(2.2)}/>`,
      ),
      glowa: `<g fill="none" stroke="${K}" stroke-width="3.6"><circle cx="46" cy="58" r="16.6"/><circle cx="82" cy="58" r="16.6"/><path d="M62 55 h4"/></g><path d="M36 30 Q64 16 92 30 L96 38 Q64 26 32 38 Z" fill="#7bc86c" opacity=".9" ${linia(3)}/>`,
    },
    mina,
  );
const zieleniec = (mina, helm = "#8b8496") =>
  sowa(
    {
      piora: "#8fc05a",
      uszy: "#5f8f3a",
      twarz: "#dff0b8",
      skrzydla: "#5f8f3a",
      stroj: ubranie(
        "#8a5a3b",
        `<path d="M30 88 L98 108" ${linia(7)}/><path d="M30 88 L98 108" stroke="#e8465a" stroke-width="3"/>`,
      ),
      glowa: `<path d="M55 76 l2 9 l4 -7 Z M73 76 l-2 9 l-4 -7 Z" fill="#fff" ${linia(1.8)}/><path d="M28 40 Q28 12 64 12 Q100 12 100 40 Q64 26 28 40 Z" fill="${helm}" ${linia(3.8)}/><path d="M34 22 L22 0 L48 14 Z M94 22 L106 0 L80 14 Z" fill="#fff1cf" ${linia(3)}/>`,
    },
    mina,
  );
const lasuch = (mina, kolor = "#c98fe0") =>
  `<g fill="none" ${linia(3)}><path d="M-12 12 l-6 9 M-3 14 l-2 9 M6 14 l2 9 M14 12 l6 9"/><path d="M-9 -14 q-2 -10 -9 -9 M4 -15 q2 -10 9 -9"/></g><path d="M-18 4 Q-20 -15 0 -15 Q24 -15 24 2 Q22 15 2 15 Q-16 15 -18 4 Z" fill="${kolor}" ${linia(2.8)}/><path d="M8 -14 Q14 0 9 14 M17 -11 Q22 1 17 11" fill="none" stroke="${K}" stroke-width="2" opacity=".5"/>${oczka(-4, -4, 4.6, mina)}<path d="M-11 5 h13 l-2 5 h-9 Z" fill="#fff" ${linia(1.8)}/><path d="M-7 5 v5 M-3 5 v5" ${linia(1.2)}/>`;
const skrzynka = (x, y, w, h, nadgryziona = false) =>
  `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="3" fill="#8b7ab8" ${linia(3)}/><path d="M0 ${h / 2} H${w} M${w / 2} 0 V${h}" stroke="#6b5a96" stroke-width="4"/>${nadgryziona ? `<path d="M${w + 2} -2 h-16 q-1 7 5 8 q-1 7 5 8 q1 5 6 5 Z" fill="#5a4a8a" stroke="#3b2f4a" stroke-width="2.4"/>` : ""}</g>`;

export const SCENY_DODATKU = {
  zlomowisko: (mina) =>
    `${RDZA}<path d="M196 112 Q206 78 232 84 Q240 58 268 66 Q300 56 320 86 V124 H196 Z" fill="#8b8496" ${linia(3)}/><g ${linia(2.6)}><rect x="236" y="76" width="30" height="20" rx="4" fill="#6fa8b0" transform="rotate(-9 250 86)"/><path d="M282 74 h22 v24 h-22 Z" fill="#c9566b" transform="rotate(12 293 86)"/><path d="M214 100 q8 -14 18 0" fill="none"/></g>${wstaw(306, 110, 0.7, kolo(16))}
      <g transform="translate(120 60)"><path d="M0 60 V8" ${linia(6)}/><rect x="-36" y="-14" width="72" height="26" rx="5" fill="#ffd97a" ${linia(3)}/>${napis("ZŁOM", 0, 5, 15)}</g>
      ${wstaw(208, 142, 1, buldozerek(mina))}${mina === "zwykla" ? `${wstaw(136, 142, 1, kolo(17))}${dymek(186, 50, 40, "Brum?", 12)}` : mina === "zadowolona" ? `${wstaw(112, 146, 1, kolo(17))}${serce(172, 78, 1.1)}<path d="M134 134 h14 M136 146 h12" ${linia(2.4)}/>` : `${wstaw(210, 72, 1, kolo(17))}${dymek(134, 14, 44, "Tit-tit!", 12)}`}`,
  tunel: (mina) =>
    `<rect width="320" height="168" fill="#4b4660"/><path d="M0 168 V60 Q0 -10 90 -10 H230 Q320 -10 320 60 V168 Z" fill="#5d5776"/><path d="M196 168 V92 Q196 58 236 58 Q276 58 276 92 V168 Z" fill="${mina === "zadowolona" ? "#ffe9a8" : "#2b2740"}" ${linia(3.4)}/>${mina === "zadowolona" ? `<path d="M206 140 Q236 124 266 140 V168 H206 Z" fill="#f7cb95"/><circle cx="236" cy="92" r="13" fill="#fff6d8"/>` : ""}
      <path d="M0 18 Q160 0 320 18" fill="none" stroke="#3a3552" stroke-width="8"/><path d="M0 140 Q160 130 320 140 V168 H0 Z" fill="#6f6785" ${linia(3)}/><path d="M112 156 l84 -6 l4 12 l-84 5 Z" fill="#8f7fe0" ${linia(2.6)}/>
      ${wstaw(128, 12, 0.94, mutant("#8fdcaa", mina))}${wstaw(292, 14, 0.86, mutant("#f2b880", mina))}${mina === "zdziwiona" ? `<g transform="translate(176 160) rotate(180)">${mutant("#c9a6f2", mina, 2)}</g>${dymek(196, 30, 46, "Wdech…", 12)}` : wstaw(210, 10, 0.9, mutant("#c9a6f2", mina, 2))}
      ${mina === "zwykla" ? dymek(148, 88, 38, "Ciii…", 12) : ""}${mina === "zadowolona" ? `${napis("ommm", 168, 108, 15, "#fff6d8")}${serce(168, 84, 1)}` : ""}`,
  radio: (mina) =>
    `<rect width="320" height="168" fill="#e58f6b"/><circle cx="72" cy="40" r="22" fill="#ffe0a3"/><path d="M0 120 V88 H20 V74 H44 V96 H70 V82 H92 V120 Z M250 120 V86 H276 V70 H300 V92 H320 V120 Z" fill="#b9673a"/><path d="M0 124 H320 V168 H0 Z" fill="#8f8a9e" ${linia(3)}/><path d="M0 136 H320" stroke="#726d84" stroke-width="3"/>
      <path d="M264 124 L282 30 L300 124 M270 96 H294 M275 70 H289 M270 96 L289 70 M294 96 L275 70" fill="none" ${linia(3.4)}/><circle cx="282" cy="26" r="6" fill="#e8465a" ${linia(2.6)}/>${[14, 24, 34].map((r) => `<path d="M${282 - r} 26 A${r} ${r} 0 0 1 ${282 - r * 0.7} ${26 - r * 0.7} M${282 + r} 26 A${r} ${r} 0 0 0 ${282 + r * 0.7} ${26 - r * 0.7}" fill="none" stroke="#fff6d8" stroke-width="3" stroke-linecap="round" opacity="${mina === "zdziwiona" ? 0.35 : 1}"/>`).join("")}
      <rect x="110" y="16" width="86" height="25" rx="7" fill="${mina === "zdziwiona" ? "#6b4a55" : "#e8465a"}" ${linia(3)}/>${napis(mina === "zdziwiona" ? "TRZASK" : "NA ŻYWO", 153, 33.4, 14, "#ffffff")}
      ${wstaw(148, 46, 0.72, dj(mina))}<path d="M120 116 H262 L254 154 H128 Z" fill="#59657d" ${linia(3.4)}/><g ${linia(2)}><circle cx="146" cy="132" r="7" fill="#7df0e8"/><circle cx="168" cy="132" r="7" fill="${ZLOTO}"/><path d="M188 124 v18 M200 124 v18 M212 124 v18"/><rect x="184" y="${mina === "zadowolona" ? 124 : 134}" width="8" height="6" fill="#ff9fb2"/><rect x="196" y="128" width="8" height="6" fill="#ff9fb2"/><rect x="208" y="${mina === "zadowolona" ? 126 : 136}" width="8" height="6" fill="#ff9fb2"/><rect x="224" y="124" width="22" height="16" rx="3" fill="#1d3b2a"/></g><path d="M227 133 l4 -5 l4 8 l4 -6 l4 4" fill="none" stroke="#9df5b0" stroke-width="2"/>
      <path d="M126 116 Q118 92 134 84" fill="none" ${linia(4)}/><rect x="130" y="74" width="14" height="19" rx="7" fill="#cfd3de" ${linia(2.8)} transform="rotate(24 137 84)"/>${mina === "zadowolona" ? `${napis("♪", 118, 66, 20, "#fff6d8")}${napis("♫", 246, 62, 20, "#fff6d8")}${serce(236, 92, 1)}` : ""}${mina === "zdziwiona" ? `<path d="M226 60 l8 -6 l2 8 l9 -7" fill="none" stroke="#fff6d8" stroke-width="3"/>` : ""}`,

  supersam: (mina) =>
    `<rect width="320" height="168" fill="#a9cfc0"/><path d="M0 44 H320 M0 84 H320 M80 0 V126 M160 0 V126 M240 0 V126" stroke="#93bcab" stroke-width="3"/><rect x="104" y="8" width="118" height="26" rx="6" fill="#e8465a" ${linia(3)}/>${napis("SUPERSAM", 163, 26.6, 16, "#ffffff")}
      <g ${linia(2.8)}><path d="M10 34 H92 M10 62 H92" stroke-width="5"/><path d="M12 30 V88 M90 30 V88"/><path d="M22 62 v-14 h11 v14 Z" fill="#8fd67f"/><path d="M70 34 v-12 h10 v12 Z" fill="#ffd97a"/></g><path d="M0 128 H320 V168 H0 Z" fill="#d8cbb0" ${linia(3)}/><path d="M0 146 H320" stroke="#c2b290" stroke-width="3"/>
      <path d="M252 84 H320 V150 H252 Z" fill="#c9708a" ${linia(3.4)}/><path d="M246 84 H320" ${linia(7)}/><rect x="270" y="56" width="38" height="28" rx="4" fill="#8fa3bf" ${linia(3)}/><rect x="275" y="60" width="28" height="9" fill="#1d3b2a" ${linia(1.8)}/>${mina === "zadowolona" ? `<g transform="translate(282 116) rotate(-8)"><rect x="-17" y="-12" width="34" height="24" fill="#fff1d6" ${linia(2.4)}/><path d="M-10 -4 l8 6 l6 -8 l6 6" fill="none" stroke="#e8465a" stroke-width="2.4"/></g>${serce(300, 44, 1)}` : ""}
      ${wstaw(mina === "zadowolona" ? 108 : 196, 74, 0.5, klient("#a9c98a", "#eef6d8", "#8f6fae", mina))}${wstaw(mina === "zadowolona" ? 156 : 150, 78, 0.52, klient("#9cc48a", "#e9f5d6", "#c98a4a", mina))}${wstaw(mina === "zadowolona" ? 204 : 102, 82, 0.54, klient("#b4cf94", "#f1f8dc", "#5a7a9f", mina))}
      ${mina === "zwykla" ? dymek(126, 46, 64, "Tu się stoi!", 11.5) : mina === "zdziwiona" ? dymek(130, 46, 64, "No wiecie co?!", 9.6) : ""}`,
  kino: (mina) =>
    `<rect width="320" height="168" fill="#39406b"/><g fill="#fff6d8"><circle cx="22" cy="20" r="1.8"/><circle cx="60" cy="44" r="1.6"/><circle cx="88" cy="16" r="1.8"/><circle cx="300" cy="30" r="1.8"/><circle cx="306" cy="80" r="1.6"/></g><path d="M118 108 V120 M264 108 V120" ${linia(6)}/><rect x="104" y="10" width="178" height="98" rx="5" fill="#fff6e8" ${linia(4)}/>
      ${mina === "zdziwiona" ? `${napis("KONIEC?", 193, 68, 30, "#8a7f8c")}` : `<g fill="#6b5a86"><path d="M150 108 Q146 62 172 56 Q196 58 190 84 L190 108 Z M196 108 L196 84 Q192 58 214 56 Q240 62 236 108 Z"/><path d="M158 60 l-4 -12 l12 6 Z M228 60 l4 -12 l-12 6 Z"/></g>${serce(193, 40, mina === "zadowolona" ? 2.2 : 1.5)}`}
      <path d="M0 130 Q160 118 320 130 V168 H0 Z" fill="#7a6a58" ${linia(3)}/><g ${linia(3)}><path d="M108 132 q18 -10 36 0 v36 h-36 Z M166 132 q18 -10 36 0 v36 h-36 Z M224 132 q18 -10 36 0 v36 h-36 Z" fill="#c22f55"/></g>
      ${wstaw(126, 116, 0.78, mucha(mina))}${wstaw(184, 114, 0.78, mucha(mina, "#d4f07a"))}${wstaw(242, 116, 0.78, mucha(mina, "#9fe88a"))}${mina === "zwykla" ? `<path d="M116 122 q-3 6 0 8 q3 -2 0 -8 Z M174 120 q-3 6 0 8 q3 -2 0 -8 Z" fill="#8fd3ff" ${linia(1.6)}/>` : ""}
      <path d="M276 140 h22 l-3 24 h-16 Z" fill="#ffffff" ${linia(2.6)}/><path d="M281 140 v23 M288 140 v24 M294 140 v23" stroke="#e8465a" stroke-width="3"/><g fill="#fff0b3" ${linia(2)}><circle cx="280" cy="137" r="5"/><circle cx="288" cy="134" r="5"/><circle cx="295" cy="137" r="5"/></g>`,
  stacja: (mina) =>
    `<rect width="320" height="168" fill="${mina === "zadowolona" ? "#bfe6d2" : "#8fae7a"}"/>${mina === "zadowolona" ? `<circle cx="80" cy="34" r="18" fill="#fff6c9"/>` : `<g fill="#6f9a5a"><ellipse cx="60" cy="22" rx="64" ry="24"/><ellipse cx="140" cy="12" rx="58" ry="20"/><ellipse cx="290" cy="16" rx="66" ry="24"/></g><path d="M70 40 l-12 20 h12 l-10 22" fill="none" ${linia(7)}/><path d="M70 40 l-12 20 h12 l-10 22" fill="none" stroke="#e9ff9c" stroke-width="3.4" stroke-linejoin="round"/>`}
      <path d="M0 126 Q160 116 320 124 V168 H0 Z" fill="#e3c07c" ${linia(3)}/><rect x="206" y="62" width="98" height="66" fill="#f3e3c0" ${linia(3.4)}/><path d="M140 48 H314 V64 H140 Z" fill="#e8465a" ${linia(3.4)}/><path d="M150 64 V126" ${linia(7)}/><path d="M150 64 V126" stroke="#cfd3de" stroke-width="3"/>${napis("BĄBEL", 262, 61, 13, "#ffffff")}<rect x="218" y="78" width="26" height="50" fill="${mina === "zadowolona" ? "#fff0b3" : "#7a5b45"}" ${linia(2.8)}/><rect x="256" y="78" width="36" height="24" fill="#8fd3ff" ${linia(2.8)}/>
      <g transform="translate(118 100)"><rect x="-13" y="-30" width="26" height="58" rx="6" fill="#3a9d8f" ${linia(3.2)}/><circle cy="-34" r="10" fill="#ff9fb2" ${linia(2.8)}/><rect x="-8" y="-20" width="16" height="13" rx="2" fill="#fff" ${linia(2)}/><path d="M13 -10 Q24 -6 20 14" fill="none" ${linia(3.4)}/></g>
      ${wstaw(202, 118, 0.92, gogiel(mina))}${mina === "zwykla" ? dymek(160, 26, 40, "Wrrr…?", 12) : mina === "zadowolona" ? `${serce(172, 62, 1.2)}` : `<path d="M120 40 q14 -8 28 0 t28 0 M96 58 q14 -8 28 0" fill="none" stroke="#e9ff9c" stroke-width="3.4" stroke-linecap="round"/>${dymek(150, 24, 36, "Hau!", 13)}`}`,

  most: (mina) =>
    `<rect width="320" height="168" fill="#b4c7d9"/>${wstaw(290, 28, 0.6, KSIEZYC)}<path d="M0 90 Q60 66 120 88 T320 76 V168 H0 Z" fill="#7f9a78"/><path d="M0 138 Q80 128 160 138 T320 136 V168 H0 Z" fill="#6fa8c9" ${linia(3)}/><path d="M112 154 q10 -6 20 0 t20 0 M240 156 q10 -6 20 0 t20 0" fill="none" stroke="#cfeaff" stroke-width="3" stroke-linecap="round"/>
      <path d="M92 86 Q206 54 320 86 V112 Q300 104 290 138 H258 Q250 92 206 92 Q162 92 154 138 H122 Q112 104 92 112 Z" fill="#a39aa8" ${linia(3.6)}/><path d="M118 94 h16 M140 86 h14 M250 86 h16 M280 96 h14 M196 78 h20" stroke="#7f7689" stroke-width="3" stroke-linecap="round"/><path d="M92 84 Q206 50 320 84" fill="none" ${linia(8)}/><path d="M92 84 Q206 50 320 84" fill="none" stroke="#c99a5c" stroke-width="3.4"/>
      ${wstaw(206, 122, 0.82, troll(mina))}${mina === "zwykla" ? `${dymek(104, 28, 66, "Małe, czerwone…", 9)}` : mina === "zadowolona" ? `${serce(254, 44, 1.3)}${dymek(110, 26, 50, "Barszcz!", 12)}` : dymek(112, 26, 38, "Hmmm", 13)}`,
  targ: (mina) =>
    `<rect width="320" height="168" fill="#cfd8c0"/>${domek(8, 62, 40, 60, "#8a4a55")}${domek(276, 58, 40, 60, "#6b6f96")}<g ${linia(2.8)}><path d="M58 60 H110 V70 Q104 78 97 70 Q91 78 84 70 Q78 78 71 70 Q64 78 58 70 Z" fill="#e8604a"/><path d="M62 72 V118 M106 72 V118" stroke-width="4"/></g><path d="M0 120 Q160 110 320 120 V168 H0 Z" fill="#c2a47c" ${linia(3)}/><path d="M110 156 h14 M236 158 h14 M280 146 h14" stroke="#a3845c" stroke-width="3" stroke-linecap="round"/>
      ${wstaw(200, 24, 0.7, sedzia(mina))}<path d="M182 98 H306 V146 H182 Z" fill="#8a5a3b" ${linia(3.6)}/><path d="M176 98 H312" ${linia(8)}/><path d="M176 98 H312" stroke="#c99a5c" stroke-width="3.6"/>${napis("SĄD", 244, 128, 18, ZLOTO)}<g transform="translate(290 88) rotate(${mina === "zdziwiona" ? 40 : -20})"><path d="M0 0 V-22" ${linia(5)}/><rect x="-11" y="-32" width="22" height="12" rx="3" fill="#c99a5c" ${linia(2.6)}/></g>
      <path d="M118 142 H168 L162 166 M124 166 L118 142" fill="none" ${linia(4)}/><path d="M112 134 H174 V143 H112 Z" fill="#c99a5c" ${linia(2.8)}/>${wstaw(144, 104, 1, kura(mina))}${mina === "zadowolona" ? `${serce(176, 66, 1.2)}${dymek(106, 26, 58, "Niewinna!", 12)}` : `<g transform="translate(184 158) scale(1.4)">${gwiazdka(0, 0, 1, "#fff6e8")}</g>`}${mina === "zwykla" ? dymek(112, 36, 40, "Ko-ko?", 12) : ""}${mina === "zdziwiona" ? dymek(116, 34, 34, "Ko!", 13) : ""}`,
  mlyn: (mina) =>
    `<rect width="320" height="168" fill="#bfd9ea"/><path d="M0 100 Q80 82 160 98 T320 92 V168 H0 Z" fill="#8fb07a"/><path d="M232 122 L242 48 H290 L300 122 Z" fill="#f3e3c0" ${linia(3.6)}/><path d="M236 50 Q266 14 296 50 Z" fill="#a3324e" ${linia(3.4)}/><rect x="256" y="90" width="20" height="32" rx="9" fill="#7a5b45" ${linia(2.8)}/>
      <g transform="translate(266 52) rotate(${mina === "zadowolona" ? 45 : 18})">${[0, 90, 180, 270].map((kat) => `<g transform="rotate(${kat})"><path d="M0 0 V-46" ${linia(5)}/><path d="M2 -14 H16 V-44 H2 Z" fill="#fff6e8" ${linia(2.4)}/><path d="M2 -24 H16 M2 -34 H16" ${linia(1.6)}/></g>`).join("")}<circle r="6" fill="#c99a5c" ${linia(2.6)}/></g>
      <path d="M0 132 Q60 118 130 128 Q200 114 320 124 V168 H0 Z" fill="#ffffff" ${linia(3)}/><g fill="#ffffff">${[
        [110, 20],
        [132, 54],
        [160, 28],
        [186, 66],
        [206, 24],
        [94, 74],
        [152, 84],
        [306, 92],
        [216, 92],
      ]
        .map(([x, y], index) => `<circle cx="${x}" cy="${y}" r="${2.6 + (index % 3)}"/>`)
        .join("")}</g>
      ${wstaw(132, 118, 0.9, chochlik(mina))}${wstaw(218, 126, 0.9, chochlik(mina, "#7bc86c"))}${mina === "zadowolona" ? `${wstaw(176, 128, 0.9, BALWAN)}${serce(150, 72, 1)}` : mina === "zdziwiona" ? `<path d="M156 150 Q176 108 196 150 Z" fill="#fff" ${linia(3)}/>${oczka(176, 136, 4, "zdziwiona")}${dymek(150, 66, 40, "Hi hi!", 13)}` : `<path d="M158 152 Q176 126 194 152 Z" fill="#fff" ${linia(3)}/>${dymek(100, 48, 66, "Gdzie czapka?", 10)}`}`,

  okienko: (mina) =>
    `${KATEDRA}<rect x="138" y="24" width="124" height="106" rx="6" fill="#8b7ab8" ${linia(4)}/><rect x="150" y="50" width="100" height="58" fill="#2b2440" ${linia(3.4)}/>${mina === "zwykla" ? "" : `<rect x="152" y="52" width="96" height="55" fill="#ffe9a8"/>${wstaw(168, 50, 0.5, urzednik(mina))}`}
      ${mina === "zwykla" ? `<path d="M151 51 H249 V104 H151 Z" fill="#cfd3de" ${linia(2.8)}/><path d="M151 61 H249 M151 71 H249 M151 81 H249 M151 91 H249" stroke="#9fa6b8" stroke-width="2.6"/><rect x="164" y="66" width="72" height="22" rx="3" fill="#fff6e8" ${linia(2.4)} transform="rotate(-3 200 77)"/>${napis("PRZERWA", 200, 82, 14, "#c22f55", 'transform="rotate(-3 200 77)"')}` : `<path d="M151 51 H249 V58 H151 Z" fill="#cfd3de" ${linia(2.6)}/>`}
      <circle cx="200" cy="36" r="13" fill="${ZLOTO}" ${linia(3)}/>${napis("7", 200, 42, 17)}<path d="M132 108 H268 V120 H132 Z" fill="#c99a5c" ${linia(3.2)}/>${mina === "zadowolona" ? `<g transform="translate(150 138) rotate(-10)"><rect x="-19" y="-14" width="38" height="28" rx="3" fill="#fff" ${linia(2.6)}/>${napis("K-40", 0, 3, 13, "#c22f55")}<path d="M-12 8 h24" stroke="#9fb4c8" stroke-width="2"/></g>${serce(272, 66, 1.1)}` : ""}
      <g transform="translate(290 128)"><rect x="-13" y="-46" width="26" height="54" rx="6" fill="#e8465a" ${linia(3)}/><rect x="-8" y="-38" width="16" height="11" rx="2" fill="#fff" ${linia(1.8)}/><path d="M-5 -20 h10 v${mina === "zdziwiona" ? 40 : 14} h-10 Z" fill="#fff6e8" ${linia(2)}/></g>${mina === "zdziwiona" ? dymek(96, 34, 26, "Hm?", 12) : ""}`,
  rakieta: (mina) => {
    const lot = mina === "zadowolona" ? -26 : 0;
    return `${KATEDRA}${mina === "zadowolona" ? `<g fill="#e6e1f2" ${linia(2.6)}><circle cx="196" cy="140" r="13"/><circle cx="222" cy="146" r="15"/><circle cx="246" cy="140" r="12"/></g>` : ""}<g transform="translate(220 ${84 + lot}) rotate(${mina === "zdziwiona" ? 12 : -4})"><path d="M-24 34 L-46 58 L-20 52 Z M24 34 L46 58 L20 52 Z" fill="#a3324e" ${linia(3.4)}/>${mina === "zadowolona" ? `<path d="M-16 54 Q-10 84 0 90 Q10 84 16 54 Z" fill="#ffb35c" ${linia(3)}/><path d="M-7 54 Q-4 70 0 74 Q4 70 7 54 Z" fill="#fff0b3"/>` : ""}<path d="M-26 52 V-22 Q-22 -58 0 -72 Q22 -58 26 -22 V52 Z" fill="#e8465a" ${linia(4)}/><path d="M-22 -38 Q0 -28 22 -38 Q16 -60 0 -72 Q-16 -60 -22 -38 Z" fill="#8b8496" ${linia(3.2)}/><circle cy="-10" r="12" fill="#ffe08a" ${linia(3.2)}/><path d="M-26 20 l8 6 l9 -6 l9 6 l9 -6 l9 6 l8 -6" fill="none" stroke="#fff" stroke-width="4"/><g transform="rotate(-6)">${napis("ŁAAAP!", 0, 44, 14, "#fff6e8")}</g></g>
      ${wstaw(116, 84, 0.58, zieleniec(mina))}${wstaw(252, 88, 0.56, zieleniec(mina, "#e8465a"))}${mina === "zwykla" ? `${dymek(110, 40, 40, "JA!", 15)}${dymek(262, 48, 34, "NIE, JA!", 9)}` : mina === "zadowolona" ? `${dymek(108, 42, 56, "ŁAAAP!", 14)}` : dymek(104, 42, 56, "CHYBA JA?", 10)}`;
  },
  roj: (mina) =>
    `${KATEDRA}${skrzynka(222, 74, 46, 46, mina !== "zadowolona")}${skrzynka(268, 88, 40, 40, true)}${skrzynka(234, 36, 38, 38)}
      ${mina === "zadowolona" ? `${wstaw(130, 144, 1, lasuch(mina))}${wstaw(180, 138, 1.05, lasuch(mina, "#f2b880"))}${wstaw(232, 146, 1, lasuch(mina, "#8fdcaa"))}${wstaw(284, 150, 0.9, lasuch(mina, "#ff9fc4"))}${serce(156, 104, 1.1)}${serce(206, 98, 0.9)}${dymek(112, 60, 46, "Proszę!", 12)}` : `${wstaw(128, 132, 0.9, lasuch(mina))}${wstaw(172, 118, 0.9, lasuch(mina, "#f2b880"))}${wstaw(160, 152, 1, lasuch(mina, "#8fdcaa"))}${wstaw(212, 146, 1.05, lasuch(mina, "#ff9fc4"))}${wstaw(262, 152, 0.94, lasuch(mina))}${wstaw(250, 24, 0.7, lasuch(mina, "#ffd97a"))}${mina === "zwykla" ? dymek(126, 72, 50, "Chrup?", 13) : `${dymek(118, 64, 66, "Chrup-chrup!", 11)}<g fill="${ZLOTO}" ${linia(1.8)}><circle cx="112" cy="150" r="4"/><circle cx="104" cy="160" r="4"/></g>`}`}`,
};
