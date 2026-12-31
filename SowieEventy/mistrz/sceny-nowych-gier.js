// Event „Krytyczne Hu-hu” — osiemnaście scen (320 × 168), trzy zakończenia i trzy drobiazgi na stół do gier z rozbudowy: Lochy
// i Smoczki, Zew Kapciulhu, Sowampir. Rysunek sceny zależy od miny: zwykla (przed rzutem), zadowolona (po udanym), zdziwiona
// (po nieudanym). Po lewej jest miejsce na bohatera. Wszystkie postacie są własne.
import { PARA, PROMIENIE, dymek, gwiazdka, kaluza, napis, oczka, serce, swieca, wstaw, zzz } from "./sceny-klocki.js";
import { linia, sowa, ubranie } from "./sowa.js";

const K = "#3b2f4a";
const ZLOTO = "#ffc933";
const usmiech = (mina, x, y, w = 8, grubosc = 2.6) =>
  `<path d="${mina === "zadowolona" ? `M${x - w} ${y} Q${x} ${y + w} ${x + w} ${y}` : mina === "zdziwiona" ? `M${x - w * 0.4} ${y + 2} q${w * 0.4} ${-w * 0.7} ${w * 0.8} 0 q${-w * 0.4} ${w * 0.7} ${-w * 0.8} 0` : `M${x - w} ${y + 2} H${x + w}`}" fill="none" ${linia(grubosc)}/>`;
const rumience = (x, y, d, r = 4) =>
  `<circle cx="${x - d}" cy="${y}" r="${r}" fill="#ff9fb2" opacity=".85"/><circle cx="${x + d}" cy="${y}" r="${r}" fill="#ff9fb2" opacity=".85"/>`;
const KLY = `<path d="M55 75 l2.6 8 l3.4 -6 Z M73 75 l-2.6 8 l-3.4 -6 Z" fill="#ffffff" ${linia(1.8)}/>`;
// Ramię albo macka: gruby obrys i kolor na wierzchu.
const macka = (d, kolor, w = 10) =>
  `<path d="${d}" fill="none" ${linia(w + 5)}/><path d="${d}" fill="none" stroke="${kolor}" stroke-width="${w}" stroke-linecap="round"/>`;

// ---------- Lochy i Smoczki ----------

const pochodnia = (x, y) =>
  `<path d="M${x} ${y} v20" ${linia(7)}/><path d="M${x} ${y} v20" stroke="#a8743f" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y - 10}" r="22" fill="#ffd98a" opacity=".22"/><path d="M${x} ${y} q-10 -5 -5 -14 q2 4 4 2 q-2 -8 4 -13 q0 8 5 12 q4 8 -8 13 Z" fill="#ffb35c" ${linia(2.4)}/>`;
const LOCH = `<rect width="320" height="168" fill="#6f6a80"/><path d="M0 28 H320 M0 56 H320 M0 84 H320 M0 112 H320 M44 0 V28 M118 0 V28 M196 0 V28 M270 0 V28 M80 28 V56 M158 28 V56 M236 28 V56 M44 56 V84 M118 56 V84 M196 56 V84 M270 56 V84 M80 84 V112 M236 84 V112" stroke="#5d586e" stroke-width="3"/><path d="M0 128 Q160 120 320 128 V168 H0 Z" fill="#8a8499" ${linia(3)}/><path d="M120 150 h18 M214 156 h20 M286 146 h14" stroke="#6f6a80" stroke-width="3" stroke-linecap="round"/>`;
const kolatka = (mina) =>
  `<circle r="25" fill="${ZLOTO}" ${linia(3.6)}/><circle r="19" fill="#ffe08a"/><path d="M-20 -16 Q-30 -34 -14 -30 M20 -16 Q30 -34 14 -30" fill="${ZLOTO}" ${linia(3)}/>${oczka(0, -5, 6, mina)}${mina === "zwykla" ? `<path d="M-15 -15 L-4 -12 M15 -15 L4 -12" ${linia(2.8)}/>` : ""}${rumience(0, 4, 14, 3.4)}<path d="M-9 9 Q-16 34 0 36 Q16 34 9 9" fill="none" ${linia(8)}/><path d="M-9 9 Q-16 34 0 36 Q16 34 9 9" fill="none" stroke="#cfd3de" stroke-width="3.6" stroke-linecap="round"/>`;
const sowomis = (mina) =>
  `${mina === "zwykla" ? macka("M-34 4 Q-58 -6 -62 -26 M34 4 Q58 -6 62 -26", "#8a5f42", 15) : macka("M-34 6 Q-52 18 -30 26 M34 6 Q52 18 30 26", "#8a5f42", 15)}<path d="M-40 60 Q-54 0 -34 -26 Q0 -50 34 -26 Q54 0 40 60 Z" fill="#a8764f" ${linia(3.8)}/><path d="M-24 60 Q-28 18 0 14 Q28 18 24 60 Z" fill="#e8cba4"/><path d="M-10 26 q5 5 10 0 M0 26 q5 5 10 0 M-6 36 q5 5 10 0" fill="none" stroke="#a8764f" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="-31" cy="-60" r="12" fill="#a8764f" ${linia(3.4)}/><circle cx="-31" cy="-60" r="5.4" fill="#e8cba4"/><path d="M20 -62 L42 -80 L40 -50 Z" fill="#8a5f42" ${linia(3.4)}/><path d="M-44 -36 Q-44 -70 0 -70 Q44 -70 44 -36 Q44 -4 0 -2 Q-44 -4 -44 -36 Z" fill="#a8764f" ${linia(3.8)}/><path d="M0 -44 C-8 -56 -36 -54 -36 -34 C-36 -16 -12 -12 0 -20 C12 -12 36 -16 36 -34 C36 -54 8 -56 0 -44 Z" fill="#fff1d8"/>
  ${oczka(0, -35, 9.4, mina)}<path d="M-7 -23 Q0 -27 7 -23 Q4 -15 0 -11 Q-4 -15 -7 -23 Z" fill="#f59e3b" ${linia(2.6)}/>${rumience(0, -18, 28, 5)}`;
const mimik = (mina) =>
  `<path d="M-46 -4 H46 V36 Q46 42 40 42 H-40 Q-46 42 -46 36 Z" fill="#a8743f" ${linia(3.8)}/><path d="M-28 -4 V42 M28 -4 V42" ${linia(9)}/><path d="M-28 -4 V42 M28 -4 V42" stroke="${ZLOTO}" stroke-width="5"/><path d="M-44 -4 H44 L38 -16 H-38 Z" fill="#6b2b45" ${linia(3)}/><path d="M-40 -5 l5 9 l6 -9 l6 9 l6 -9 M17 -5 l6 9 l6 -9 l6 9 l5 -9" fill="#fff" ${linia(2.2)}/>
  <path d="M-10 -8 Q-14 18 ${mina === "zadowolona" ? "-30 26 Q-34 36 -22 36 Q0 32 10 -8" : "0 30 Q14 32 12 -8"} Z" fill="#ff7f98" ${linia(2.8)}/><g transform="rotate(${mina === "zadowolona" ? -12 : -3} -46 -16)"><path d="M-46 -16 V-28 Q-46 -54 0 -54 Q46 -54 46 -28 V-16 Z" fill="#b9834a" ${linia(3.8)}/><path d="M-28 -16 V-50 M28 -16 V-50" ${linia(9)}/><path d="M-28 -16 V-49 M28 -16 V-49" stroke="${ZLOTO}" stroke-width="5"/>${oczka(0, -36, 8, mina)}<path d="M-38 -16 l5 8 l6 -8 l6 8 l6 -8 M15 -16 l6 8 l6 -8 l6 8 l5 -8" fill="#fff" ${linia(2.2)}/></g>`;
const wielkooki = (mina) => {
  const futro = Array.from({ length: 20 }, (_, index) => {
    const kat = (index / 20) * Math.PI * 2;
    return `<circle cx="${(Math.cos(kat) * 37).toFixed(1)}" cy="${(Math.sin(kat) * 37).toFixed(1)}" r="9"/>`;
  }).join("");
  const male = [
    [-26, -25, 5],
    [-9, -35, 4.4],
    [10, -36, 5],
    [27, -24, 4.4],
    [-36, -4, 4.4],
    [37, -3, 5],
    [-30, 19, 5],
    [31, 20, 4.4],
    [-13, 33, 4.4],
    [15, 33, 5],
  ];
  const okulary = mina === "zadowolona";
  return `<g fill="#b58fd8" ${linia(3.4)}>${futro}</g><circle r="38" fill="#c9a6f2"/>${male
    .map(([x, y, r], index) =>
      okulary
        ? `<path d="M${x - r} ${y} q${r} ${-r * 1.5} ${r * 2} 0" fill="none" ${linia(2)}/>`
        : `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${linia(1.8)}/><circle cx="${x + ((index % 3) - 1) * 1.6}" cy="${y + (index % 2)}" r="${mina === "zdziwiona" ? 1.2 : 2.2}" fill="${K}"/>`,
    )
    .join(
      "",
    )}<circle cy="-3" r="17" fill="#fff" ${linia(3.2)}/><circle cx="${mina === "zwykla" ? 5 : 0}" cy="-3" r="${mina === "zdziwiona" ? 6 : 9}" fill="#3a9d8f" ${linia(2)}/><circle cx="${mina === "zwykla" ? 6 : 1}" cy="-3" r="${mina === "zdziwiona" ? 2 : 4.4}" fill="${K}"/>${mina === "zdziwiona" ? "" : `<circle cx="4" cy="-7" r="2.6" fill="#fff"/>`}${okulary ? `<circle cy="-3" r="22" fill="#bfe0ff" opacity=".35"/><circle cy="-3" r="22" fill="none" ${linia(4.6)}/><path d="M-22 -5 L-46 -12 M22 -5 L46 -12" ${linia(4)}/>` : mina === "zwykla" ? `<path d="M-15 -17 Q0 -10 15 -17" fill="none" ${linia(5)}/>` : ""}${usmiech(mina, 0, 22, 7)}`;
};
const galareta = (mina) =>
  `<path d="M-50 -34 L-32 -54 H56 L38 -34 Z" fill="#ffc4d4" ${linia(3.4)}/><path d="M38 -34 L56 -54 V28 L38 48 Z" fill="#e87f9c" ${linia(3.4)}/><g><g transform="translate(22 6) rotate(24)"><path d="M-3 -30 L0 -36 L3 -30 V8 H-3 Z" fill="#dfe3ec" ${linia(2)}/><path d="M-9 8 H9 M0 8 V18" ${linia(4)}/></g><path d="M-36 34 q0 -13 14 -13 t14 13 Z M-40 34 h36" fill="#6b8fc4" ${linia(2.4)}/><g transform="translate(-34 -10) rotate(-24)"><ellipse cy="-8" rx="6" ry="8" fill="#cfd3de" ${linia(2)}/><path d="M0 0 V18" ${linia(3.4)}/></g></g><path d="M-50 -34 H38 V48 H-50 Z" fill="#ff9fb8" opacity=".62"/><path d="M-50 -34 H38 V48 H-50 Z" fill="none" ${linia(3.8)}/><path d="M-42 -24 V-2 M-42 6 v5" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>${oczka(-5, 2, 8, mina)}${usmiech(mina, -5, 16, 9, 3)}${rumience(-5, 14, 22, 4.6)}`;
const SMOCZEK = `<circle cy="9" r="8" fill="none" ${linia(6)}/><circle cy="9" r="8" fill="none" stroke="#8fd3ff" stroke-width="2.6"/><path d="M-11 -2 Q0 -8 11 -2 Q8 5 0 5 Q-8 5 -11 -2 Z" fill="#ff9fc4" ${linia(2.4)}/><path d="M-4 -6 Q-5 -14 0 -14 Q5 -14 4 -6 Z" fill="#ffe3b8" ${linia(2)}/>`;
const smok = (mina, zeSmoczkiem = mina === "zadowolona") =>
  `<path d="M-22 6 Q-50 -26 -46 -2 Q-54 0 -44 10 Q-46 18 -24 16 Z M22 6 Q50 -26 46 -2 Q54 0 44 10 Q46 18 24 16 Z" fill="#ffd97a" ${linia(3)}/><path d="M20 34 Q48 40 46 20 l7 -4 l-1 -9 l-9 3 l1 6" fill="#7bc86c" ${linia(3)}/><path d="M-24 38 Q-28 2 0 0 Q28 2 24 38 Q0 46 -24 38 Z" fill="#7bc86c" ${linia(3.4)}/><path d="M-13 40 Q-16 14 0 12 Q16 14 13 40 Z" fill="#e9f8cf"/><path d="M-18 40 q-8 -6 -14 1 q2 5 14 4 Z M18 40 q8 -6 14 1 q-2 5 -14 4 Z" fill="#7bc86c" ${linia(2.6)}/>
  <path d="M-16 -52 L-20 -66 L-7 -56 Z M16 -52 L20 -66 L7 -56 Z" fill="#fff1cf" ${linia(2.6)}/><path d="M-4 -57 L0 -69 L4 -57 Z" fill="#ffb35c" ${linia(2.4)}/><path d="M-32 -26 Q-32 -56 0 -56 Q32 -56 32 -26 Q32 2 0 4 Q-32 2 -32 -26 Z" fill="#8fd67f" ${linia(3.4)}/>${mina === "zwykla" ? `<path d="M-20 -33 q6 -6 12 0 M8 -33 q6 -6 12 0" fill="none" ${linia(3)}/><path d="M-22 -28 q-7 11 0 14 q7 -3 0 -14 Z M22 -28 q-7 11 0 14 q7 -3 0 -14 Z" fill="#8fd3ff" ${linia(2)}/><path d="M-13 -14 Q0 -24 13 -14 Q12 1 0 1 Q-12 1 -13 -14 Z" fill="#8c2436" ${linia(2.8)}/><path d="M-6 -3 Q0 -8 6 -3 Q3 1 0 1 Q-3 1 -6 -3 Z" fill="#ff7f98"/><path d="M-8 -17 l2 5 l3 -6 M8 -17 l-2 5 l-3 -6" fill="#fff" ${linia(1.4)}/>` : `${oczka(0, -30, 8.4, mina)}${rumience(0, -18, 22, 4.6)}${zeSmoczkiem ? wstaw(0, -9, 0.92, SMOCZEK) : usmiech(mina, 0, -12, 8)}`}`;
const monety = (d) => `<path d="${d}" fill="${ZLOTO}" ${linia(3.4)}/>`;
const moneta = (x, y, r = 7) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe08a" ${linia(2.2)}/><path d="M${x} ${y - r * 0.45} V${y + r * 0.45}" stroke="#e0a92c" stroke-width="2.4" stroke-linecap="round"/>`;

// ---------- Zew Kapciulhu ----------

const mgla = (...pasy) =>
  pasy
    .map(
      ([x, y, w, o = 0.5]) =>
        `<path d="M${x} ${y} q${w * 0.12} -13 ${w * 0.3} -7 q${w * 0.18} -12 ${w * 0.36} -2 q${w * 0.22} -6 ${w * 0.34} 9 Z" fill="#ffffff" opacity="${o}"/>`,
    )
    .join("");
const ksiega = (mina) =>
  `<path d="M12 -58 Q26 -78 18 -86 Q8 -92 6 -82" fill="none" ${linia(12)}/><path d="M12 -56 Q26 -78 18 -86 Q8 -92 6 -82" fill="none" stroke="#7bc8a4" stroke-width="6.4" stroke-linecap="round"/><path d="M34 -50 L44 -44 V44 L34 50 Z" fill="#fff0cf" ${linia(3)}/><path d="M-36 -56 H34 V48 H-36 Q-44 48 -44 40 V-48 Q-44 -56 -36 -56 Z" fill="#8a5a86" ${linia(3.8)}/><path d="M-34 -56 V48" stroke="#6b4068" stroke-width="5"/><path d="M-26 -48 H26 V40 H-26 Z" fill="none" stroke="${ZLOTO}" stroke-width="2.6"/>${mina === "zwykla" ? `<path d="M-19 -26 L-5 -22 M21 -26 L7 -22" ${linia(3)}/>` : ""}${oczka(1, -13, 8.6, mina)}<path d="M-16 6 Q1 ${mina === "zadowolona" ? 24 : 14} 18 6 Q14 ${mina === "zadowolona" ? 26 : 20} 1 ${mina === "zadowolona" ? 27 : 20} Q-12 ${mina === "zadowolona" ? 26 : 20} -16 6 Z" fill="#6b2b45" ${linia(2.6)}/><path d="M4 16 Q8 32 16 26 Q18 18 13 13 Z" fill="#ff7f98" ${linia(2.2)}/>${rumience(1, 2, 22, 4)}`;
const latarnik = (mina) =>
  sowa(
    {
      piora: "#c9ccd6",
      uszy: "#8f95a8",
      twarz: "#f6f7fa",
      skrzydla: "#e0a92c",
      bezUszu: true,
      stroj: `${ubranie(ZLOTO, `<path d="M64 90 V118" ${linia(3)}/>`)}<path d="M46 80 Q50 104 64 108 Q78 104 82 80 Q64 94 46 80 Z" fill="#ffffff" ${linia(2.6)}/>`,
      glowa: `<path d="M12 42 Q22 34 34 34 Q36 8 64 8 Q92 8 94 34 Q106 34 116 42 Q92 46 64 40 Q36 46 12 42 Z" fill="${ZLOTO}" ${linia(3.8)}/><path d="M36 28 Q64 20 92 28" fill="none" stroke="#e0a92c" stroke-width="4"/>`,
    },
    mina,
  );
const ryba = (mina, kolor, luska) =>
  `<path d="M-14 44 V56 M14 44 V56 M-22 57 h13 M9 57 h13" ${linia(4)}/><path d="M-26 48 Q-32 10 0 8 Q32 10 26 48 Q0 56 -26 48 Z" fill="#3a3548" ${linia(3.2)}/><path d="M-9 12 L0 48 L9 12 Z" fill="#ffffff" ${linia(2.2)}/><path d="M0 16 L-10 11 V21 Z M0 16 L10 11 V21 Z" fill="#e8465a" ${linia(2)}/><path d="M-30 -18 L-44 -30 L-42 -6 Z M30 -18 L44 -30 L42 -6 Z" fill="${luska}" ${linia(3)}/><path d="M-14 -40 Q0 -62 14 -40 Z" fill="${luska}" ${linia(3)}/><ellipse cy="-18" rx="32" ry="26" fill="${kolor}" ${linia(3.4)}/><path d="M-22 -34 q5 5 10 0 M12 -34 q5 5 10 0" fill="none" stroke="${luska}" stroke-width="3" stroke-linecap="round"/>${oczka(0, -22, 8.6, mina)}<path d="${mina === "zadowolona" ? "M-11 -6 Q0 4 11 -6" : "M-10 -3 Q0 -11 10 -3"}" fill="none" ${linia(4.4)}/>`;
const osmiornica = (mina) =>
  `${macka("M-18 22 Q-34 40 -48 28 M-8 26 Q-14 48 -28 48 M8 26 Q14 48 28 48 M18 22 Q34 40 48 28", "#e88fb8", 7)}<path d="M-28 6 Q-32 -36 0 -36 Q32 -36 28 6 Q26 30 0 30 Q-26 30 -28 6 Z" fill="#e88fb8" ${linia(3.4)}/>${oczka(0, -6, 8, mina)}${usmiech(mina, 0, 10, 8)}${rumience(0, 6, 20, 4)}<path d="M-14 -34 Q0 -48 14 -34 Z" fill="#c22f55" ${linia(2.6)}/>`;
const zakapturzona = (mina, kolor, zdjety) =>
  `${`<path d="M-28 56 Q-34 -6 0 -8 Q34 -6 28 56 Z" fill="${kolor}" ${linia(3.4)}/>`}${
    zdjety
      ? `<circle cy="-46" r="11" fill="#e6e1ea" ${linia(3)}/><path d="M-27 -14 Q-28 -42 0 -42 Q28 -42 27 -14 Q24 8 0 8 Q-24 8 -27 -14 Z" fill="#cbb8a6" ${linia(3.2)}/><path d="M-27 -16 Q-22 -42 0 -42 Q22 -42 27 -16 Q14 -30 0 -30 Q-14 -30 -27 -16 Z" fill="#e6e1ea" ${linia(2.6)}/>${oczka(0, -14, 7, mina)}<path d="M-5 -5 L0 2 L5 -5 Z" fill="#f59e3b" ${linia(2)}/>${rumience(0, -4, 17, 3.6)}`
      : `<path d="M-30 4 Q-34 -44 0 -52 Q34 -44 30 4 Q16 14 0 14 Q-16 14 -30 4 Z" fill="${kolor}" ${linia(3.4)}/><path d="M-20 0 Q-22 -30 0 -32 Q22 -30 20 0 Q10 8 0 8 Q-10 8 -20 0 Z" fill="#2b2440" ${linia(2.6)}/><g fill="#ffe08a"><ellipse cx="-8" cy="-12" rx="${mina === "zdziwiona" ? 5 : 4.4}" ry="${mina === "zdziwiona" ? 6 : 3}"/><ellipse cx="8" cy="-12" rx="${mina === "zdziwiona" ? 5 : 4.4}" ry="${mina === "zdziwiona" ? 6 : 3}"/></g>`
  }<path d="M-14 24 L10 40 M14 24 L-10 40" ${linia(4.6)}/><path d="M-14 24 L10 40 M14 24 L-10 40" stroke="#ffd97a" stroke-width="2" stroke-linecap="round"/><path d="M-10 38 H10 L13 54 Q0 60 -13 54 Z" fill="#ff9fc4" ${linia(2.4)}/><path d="M-10 45 q5 4 10 0 t10 0" fill="none" stroke="#fff" stroke-width="2"/>`;
const klebek = (r, kolor, ciemny) =>
  `<circle r="${r}" fill="${kolor}" ${linia(3.2)}/><path d="M${-r * 0.8} ${-r * 0.3} Q0 ${-r * 0.9} ${r * 0.8} ${-r * 0.2} M${-r * 0.9} ${r * 0.2} Q0 ${-r * 0.4} ${r * 0.9} ${r * 0.3} M${-r * 0.6} ${r * 0.65} Q${r * 0.1} ${r * 0.1} ${r * 0.7} ${r * 0.6} M${-r * 0.3} ${-r * 0.9} Q${-r * 0.9} 0 ${-r * 0.2} ${r * 0.9}" fill="none" stroke="${ciemny}" stroke-width="2.8" stroke-linecap="round"/>`;
const halinka = (mina) =>
  sowa(
    {
      piora: "#c99a72",
      uszy: "#8f6844",
      twarz: "#fdf0df",
      skrzydla: "#8f6844",
      bezUszu: true,
      stroj: ubranie(
        "#6fa8b0",
        `<path d="M44 88 H84 L88 116 Q64 121 40 116 Z" fill="#fff6e8" ${linia(2.6)}/><path d="M56 98 q8 -8 16 0 q-2 10 -8 12 q-6 -2 -8 -12 Z" fill="#e8465a" ${linia(2)}/>`,
      ),
      glowa: `<path d="M20 60 C14 26 40 8 64 8 C88 8 114 26 108 60 C98 42 86 34 64 34 C42 34 30 42 20 60 Z" fill="#e8465a" ${linia(3.8)}/><g fill="#fff"><circle cx="42" cy="24" r="3.4"/><circle cx="64" cy="18" r="3.4"/><circle cx="86" cy="24" r="3.4"/><circle cx="28" cy="40" r="3"/><circle cx="100" cy="40" r="3"/></g>`,
    },
    mina,
  );
const sloik = (x, y, kolor, s = 1, kat = 0, dodatek = "") =>
  `<g transform="translate(${x} ${y}) rotate(${kat}) scale(${s})"><path d="M-10 -20 H10 Q13 -16 13 -10 V0 H-13 V-10 Q-13 -16 -10 -20 Z" fill="${kolor}" ${linia(2.6)}/><rect x="-11" y="-26" width="22" height="7" rx="2" fill="#fff1d6" ${linia(2.2)}/><path d="M-8 -14 V-6" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>${dodatek}</g>`;
const kapciulhu = (mina, spi = true) =>
  `${macka("M-58 34 Q-92 16 -86 -10 Q-80 -24 -70 -14 M58 34 Q92 18 90 -8 Q84 -22 74 -14", "#6fb89a", 13)}<path d="M-60 50 Q-72 -40 0 -50 Q72 -40 60 50 Z" fill="#7bc8a4" ${linia(4)}/><g fill="#5fa588"><circle cx="-40" cy="8" r="6"/><circle cx="44" cy="0" r="7"/><circle cx="-48" cy="28" r="4"/><circle cx="36" cy="-24" r="4"/></g><path d="M-50 -30 Q-30 -76 30 -72 Q62 -66 76 -40 Q50 -52 46 -32 Q0 -52 -50 -30 Z" fill="#c22f55" ${linia(3.6)}/><path d="M-52 -26 Q0 -48 48 -28 L46 -18 Q0 -38 -50 -16 Z" fill="#fff6e8" ${linia(3)}/><circle cx="78" cy="-38" r="8" fill="#fff6e8" ${linia(3)}/>
  ${spi ? `<path d="M-26 -4 q9 8 18 0 M8 -4 q9 8 18 0" fill="none" ${linia(3.6)}/>` : oczka(0, -4, 10, mina)}${rumience(0, 10, 32, 6)}${macka("M-16 14 Q-22 30 -14 40 M-5 16 Q-8 34 -2 44 M6 16 Q8 34 4 44 M17 14 Q22 30 14 40", "#8fd8b6", 6)}`;
const KAPEC = `<path d="M-34 8 Q-36 -14 -10 -16 Q12 -16 34 -4 Q42 2 38 10 Q0 18 -34 8 Z" fill="#8f6fae" ${linia(3.4)}/><path d="M-32 6 Q-32 -8 -12 -10 Q2 -8 4 4 Z" fill="#4a3560" ${linia(2.4)}/><path d="M-36 9 Q0 20 40 9 L38 16 Q0 26 -34 16 Z" fill="#f0a84a" ${linia(2.8)}/><g fill="#fff" ${linia(2.2)}><circle cx="16" cy="-9" r="6.4"/><circle cx="24" cy="-7" r="6"/><circle cx="19" cy="-14" r="6"/></g>${oczka(20, 2, 3.2)}`;
const stopa = (naga) =>
  `<path d="M-14 26 V0 Q-14 -8 -4 -8 Q6 -8 6 2 Q26 4 28 18 Q28 26 20 26 Z" fill="#7bc8a4" ${linia(3.4)}/>${naga ? `<path d="M22 10 v7 M15 7 v7" ${linia(2.4)}/>` : ""}`;

// ---------- Sowampir: Przebieranki ----------

const okna = (x, y, ile, wiersze, co = 3) =>
  Array.from({ length: ile * wiersze }, (_, i) =>
    i % co === 0
      ? ""
      : `<rect x="${x + (i % ile) * 10}" y="${y + Math.floor(i / ile) * 13}" width="5" height="7" fill="#ffd98a"/>`,
  ).join("");
const NOC = `<rect width="320" height="168" fill="#3d3560"/><circle cx="282" cy="30" r="19" fill="#fff3cf"/><circle cx="276" cy="25" r="3" fill="#ecdcae"/><circle cx="288" cy="36" r="4" fill="#ecdcae"/><path d="M0 130 V62 H34 V44 H64 V80 H96 V130 Z M222 130 V72 H254 V56 H290 V84 H320 V130 Z" fill="#2c2548"/>${okna(8, 72, 3, 4)}${okna(40, 52, 2, 5, 4)}${okna(70, 90, 2, 3)}${okna(260, 64, 3, 4)}${okna(230, 80, 2, 3)}<path d="M0 126 H320 V168 H0 Z" fill="#5a4a6b" ${linia(3)}/><path d="M0 140 H320" stroke="#6f5d82" stroke-width="3" stroke-dasharray="22 10"/>`;
const SALA = `<rect width="320" height="168" fill="#6b2f4f"/><path d="M24 0 V126 M72 0 V126 M120 0 V126 M168 0 V126 M216 0 V126 M264 0 V126 M312 0 V126" stroke="#7d3b5e" stroke-width="7"/><path d="M0 124 H320 V168 H0 Z" fill="#4a2540" ${linia(3)}/><path d="M0 124 L-20 168 M80 124 L60 168 M160 124 L156 168 M240 124 L256 168 M320 124 L350 168 M0 144 H320" stroke="#5d3150" stroke-width="3"/>`;
const peleryna = (kolor) =>
  `<path d="M34 78 L8 46 Q16 40 28 46 L48 70 Z M94 78 L120 46 Q112 40 100 46 L80 70 Z" fill="#c22f55" ${linia(3.4)}/><path d="M30 72 Q4 100 12 122 H116 Q124 100 98 72 Z" fill="${kolor}" ${linia(3.4)}/>`;
const ochroniarz = (mina) =>
  sowa(
    {
      piora: "#a8968c",
      uszy: "#6b5a55",
      twarz: "#efe6de",
      skrzydla: "#2f2a3d",
      stroj: ubranie(
        "#3a3448",
        `<path d="M52 84 L64 102 L76 84 L72 118 H56 Z" fill="#fff" ${linia(2.4)}/><path d="M64 94 L54 88 V100 Z M64 94 L74 88 V100 Z" fill="${K}" ${linia(2)}/>`,
      ),
      glowa: `${mina === "zadowolona" ? "" : `<path d="M28 48 H100 V56 Q98 72 82 72 Q68 72 65 58 H63 Q60 72 46 72 Q30 72 28 56 Z" fill="#2b2438" ${linia(3.4)}/><path d="M36 54 l8 8 M74 54 l8 8" stroke="#8f88b0" stroke-width="3" stroke-linecap="round"/>`}<path d="M106 58 Q116 70 108 84" fill="none" stroke="#cfd3de" stroke-width="3" stroke-dasharray="3 3"/>`,
    },
    mina,
  );
const baron = (mina) =>
  sowa(
    {
      piora: "#d8cbe8",
      uszy: "#4a3a6b",
      twarz: "#ffffff",
      skrzydla: "#3a2f55",
      bezUszu: true,
      za: peleryna("#3a2f55"),
      stroj: ubranie(
        "#6b5a96",
        `<path d="M54 84 L64 100 L74 84 L70 108 H58 Z" fill="#fff" ${linia(2.4)}/>${"<circle cx='64' cy='92' r='4' fill='#e8465a'/>".replaceAll("'", '"')}`,
      ),
      glowa: `${KLY}<path d="M28 38 L30 -4 Q64 -12 98 -4 L100 38 Q64 26 28 38 Z" fill="#3a2f55" ${linia(3.8)}/><path d="M12 42 Q64 22 116 42 Q92 48 64 42 Q36 48 12 42 Z" fill="#3a2f55" ${linia(3.8)}/><path d="M30 26 Q64 16 98 26 L99 35 Q64 24 29 35 Z" fill="#c22f55" ${linia(2.4)}/>`,
      przed: mina === "zadowolona" ? "" : `<path d="M66 74 q8 -6 14 0 q-4 8 -12 5 Z" fill="#7bc86c" ${linia(2)}/>`,
    },
    mina,
  );
const lowca = (mina) =>
  sowa(
    {
      piora: "#c4a07a",
      uszy: "#8a6844",
      twarz: "#fbecd8",
      skrzydla: "#6b5033",
      bezUszu: true,
      stroj: ubranie(
        "#8a6a45",
        [
          [36, 86],
          [47, 93],
          [59, 96],
          [71, 96],
          [82, 93],
          [93, 86],
        ]
          .map(
            ([x, y]) => `<path d="M${x} ${y - 7} q9 4 6 11 q-6 5 -12 0 q-3 -7 6 -11 Z" fill="#fff6f0" ${linia(2.2)}/>`,
          )
          .join(""),
      ),
      glowa: `<path d="M8 38 Q64 16 120 38 Q94 50 64 44 Q34 50 8 38 Z" fill="#6b5033" ${linia(3.8)}/><path d="M36 34 Q36 0 52 4 Q64 10 76 4 Q92 0 92 34 Q64 24 36 34 Z" fill="#8a6a45" ${linia(3.8)}/><path d="M36 28 Q64 18 92 28 V34 Q64 24 36 34 Z" fill="#c22f55"/><g fill="#cfeaff" fill-opacity=".45" stroke="${K}" stroke-width="5"><circle cx="46" cy="58" r="17"/><circle cx="82" cy="58" r="17"/></g>`,
      przed: `<g transform="translate(110 84) rotate(16)"><path d="M-5 30 V-18 L0 -30 L5 -18 V30 Z" fill="${ZLOTO}" ${linia(3)}/><path d="M-3 -24 L0 -30 L3 -24 Z" fill="${K}"/><path d="M-5 22 H5 V30 H-5 Z" fill="#ff9fb2" ${linia(2.4)}/></g>`,
    },
    mina,
  );
const dentysta = (mina) =>
  sowa(
    {
      piora: "#b4c4e0",
      uszy: "#7a8fb8",
      twarz: "#f7faff",
      skrzydla: "#ffffff",
      stroj: ubranie(
        "#ffffff",
        `<path d="M64 92 V118" stroke="#cfd8e6" stroke-width="3"/><path d="M76 96 h14 v10 h-14 Z" fill="#fff" ${linia(2)}/><path d="M80 96 v-7 M86 96 v-6" ${linia(2.2)}/>`,
      ),
      glowa: `${mina === "zadowolona" ? KLY : `<path d="M40 70 Q64 62 88 70 L84 88 Q64 96 44 88 Z" fill="#bfe6d2" ${linia(3)}/>`}<path d="M30 34 Q64 14 98 34" fill="none" ${linia(9)}/><path d="M30 34 Q64 14 98 34" fill="none" stroke="#cfd3de" stroke-width="4"/><circle cx="64" cy="20" r="12" fill="#eef5ff" ${linia(3.4)}/><circle cx="64" cy="20" r="4" fill="${K}"/>`,
      przed: `<g transform="translate(112 82) rotate(18)"><path d="M0 28 V-10" ${linia(5)}/><circle cy="-17" r="8" fill="#e6f4ff" ${linia(3)}/></g>`,
    },
    mina,
  );
const kasjerka = (mina) =>
  sowa(
    {
      piora: "#e8b6c8",
      uszy: "#c22f55",
      twarz: "#fff4f8",
      skrzydla: "#8c2436",
      bezUszu: true,
      stroj: ubranie(
        "#8c2436",
        `<path d="M50 84 L64 98 L78 84 L82 94 L64 108 L46 94 Z" fill="#fff" ${linia(2.4)}/><circle cx="64" cy="100" r="4" fill="${ZLOTO}" ${linia(1.8)}/>`,
      ),
      glowa: `${KLY}<path d="M20 62 Q10 34 30 22 Q34 2 64 2 Q94 2 98 22 Q118 34 108 62 Q100 38 64 34 Q28 38 20 62 Z" fill="#c22f55" ${linia(3.8)}/><path d="M40 20 q8 -8 16 0 M72 20 q8 -8 16 0 M28 38 q6 -6 12 -2" fill="none" stroke="#e86a88" stroke-width="3.4" stroke-linecap="round"/><g fill="none" stroke="${ZLOTO}" stroke-width="3"><path d="M30 62 Q30 44 46 44 Q62 44 62 62 Z M66 62 Q66 44 82 44 Q98 44 98 62 Z" opacity=".9"/></g>`,
    },
    mina,
  );
const ksiaze = (mina, maska) =>
  `<path d="M-34 6 Q-58 40 -46 58 H46 Q58 40 34 6 Z" fill="#8c2436" ${linia(3.6)}/><path d="M26 30 Q58 24 52 -4 Q66 10 60 30 Q54 50 28 48 Z" fill="#3a9d8f" ${linia(3)}/><path d="M-26 52 Q-36 4 -20 -22 Q0 -44 20 -22 Q36 4 26 52 Q0 60 -26 52 Z" fill="#fff6e8" ${linia(3.6)}/><path d="M-22 4 L-36 -18 Q-26 -22 -14 -8 Z M22 4 L36 -18 Q26 -22 14 -8 Z" fill="#c22f55" ${linia(3)}/><path d="M-14 -34 Q-24 -56 -10 -54 Q-8 -68 2 -58 Q12 -66 13 -52 Q24 -50 14 -32 Q0 -42 -14 -34 Z" fill="#e8465a" ${linia(3.2)}/>${maska ? `<path d="M-24 -26 Q0 -34 24 -26 Q24 -8 10 -10 Q4 -12 0 -17 Q-4 -12 -10 -10 Q-24 -8 -24 -26 Z" fill="#6b5a96" ${linia(3)}/><path d="M-24 -24 l-6 -7 M24 -24 l6 -7" stroke="${ZLOTO}" stroke-width="4" stroke-linecap="round"/>` : ""}${oczka(0, -19, 6, mina)}<path d="M-6 -9 L0 -13 L6 -9 L0 2 Z" fill="#f59e3b" ${linia(2.4)}/><path d="M-4 3 q-3 9 2 11 q6 -2 5 -11 Z" fill="#e8465a" ${linia(2.2)}/><circle cy="26" r="5" fill="${ZLOTO}" ${linia(2.2)}/>${rumience(0, -8, 17, 3.6)}`;
const MASKA = `<path d="M-26 -8 Q0 -18 26 -8 Q28 12 12 12 Q4 10 0 3 Q-4 10 -12 12 Q-28 12 -26 -8 Z" fill="#6b5a96" ${linia(3.4)}/><ellipse cx="-12" cy="-1" rx="7" ry="5" fill="#fff" ${linia(2.4)}/><ellipse cx="12" cy="-1" rx="7" ry="5" fill="#fff" ${linia(2.4)}/><path d="M-26 -8 q-7 -8 -14 -9 M26 -8 q7 -8 14 -9" fill="none" stroke="${ZLOTO}" stroke-width="4" stroke-linecap="round"/><circle cy="-11" r="4.4" fill="#e8465a" ${linia(2.2)}/>`;
const lustro = (x, y, s, srodek = "") =>
  `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="24" ry="33" fill="${ZLOTO}" ${linia(3.4)}/><ellipse rx="18" ry="27" fill="#dff1fb" ${linia(2.4)}/>${srodek}<path d="M-10 -12 L-2 -22 M-10 -2 L4 -20" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></g>`;
const neon = (tekst, x, y, w, wielkosc, kolor) =>
  `<rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="27" rx="8" fill="#241d3a" ${linia(3)}/><rect x="${x - w / 2 + 4}" y="${y - 11}" width="${w - 8}" height="19" rx="5" fill="none" stroke="${kolor}" stroke-width="2.4"/>${napis(tekst, x, y + 2.6 + wielkosc * 0.12, wielkosc, kolor)}`;

export const SCENY_NOWYCH_GIER = {
  // ---------- Lochy i Smoczki ----------
  kolatka: (mina) =>
    `${LOCH}${pochodnia(112, 62)}${pochodnia(300, 62)}<path d="M140 134 V66 Q140 14 208 14 Q276 14 276 66 V134 Z" fill="${mina === "zadowolona" ? "#ffe9a8" : "#4a4558"}" ${linia(5)}/>${mina === "zadowolona" ? `<path d="M150 134 V70 Q150 24 208 24 Q230 24 246 36 V134 Z" fill="#fff6d8"/>` : ""}<g transform="translate(${mina === "zadowolona" ? 62 : 0} 0)"><g transform="${mina === "zadowolona" ? "translate(78 0) scale(.62 1)" : ""}"><path d="M148 134 V68 Q148 22 208 22 Q268 22 268 68 V134 Z" fill="#a8743f" ${linia(3.6)}/><path d="M172 32 V134 M208 22 V134 M244 32 V134" stroke="#8a5a2e" stroke-width="3.4"/><path d="M148 52 H200 M216 52 H268 M148 116 H268" ${linia(8)}/><path d="M148 52 H268 M148 116 H268" stroke="#8f95a8" stroke-width="4"/></g></g>
      ${wstaw(mina === "zadowolona" ? 268 : 208, 82, mina === "zadowolona" ? 0.86 : 1.06, kolatka(mina))}${mina === "zwykla" ? dymek(104, 20, 40, "Hmpf.", 13) : mina === "zadowolona" ? `${serce(232, 46, 1.2)}` : dymek(100, 20, 46, "Apsik!", 13)}`,
  sowomis: (mina) =>
    `${LOCH}<path d="M118 128 V60 Q118 8 210 8 Q302 8 302 60 V128 Z" fill="#4f4a60" ${linia(4)}/>${pochodnia(108, 52)}${wstaw(210, 104, 0.98, sowomis(mina))}${mina === "zwykla" ? `${serce(144, 38, 0.9)}${dymek(238, 14, 46, "Hu-grrr?", 11)}` : mina === "zadowolona" ? `${serce(138, 50, 1.3)}${serce(284, 44, 1.5)}${serce(268, 22, 0.8)}` : `<path d="M262 18 q8 -4 6 6 M274 26 q8 -2 5 7" fill="none" ${linia(2.6)}/>${dymek(106, 16, 42, "Huuu…", 13)}`}`,
  mimik: (mina) =>
    `${LOCH}${pochodnia(120, 44)}${pochodnia(300, 44)}<ellipse cx="212" cy="150" rx="74" ry="11" fill="#5d586e"/>${wstaw(212, 104, 1.02, mimik(mina))}<g transform="translate(${mina === "zdziwiona" ? 134 : 206} ${mina === "zdziwiona" ? 156 : 140}) rotate(-5)"><rect x="-39" y="-9" width="78" height="17" rx="2" fill="#fff6e8" ${linia(2.4)}/>${napis("Zwykła skrzynia", 0, 3.6, 9.4)}</g>${mina === "zadowolona" ? `${serce(146, 40, 1.2)}${moneta(150, 154)}${moneta(276, 156)}${moneta(286, 148, 6)}` : mina === "zdziwiona" ? dymek(128, 26, 38, "Mlask", 12) : dymek(122, 24, 44, "Skrzyp?", 11)}`,
  wielkooki: (mina) =>
    `${LOCH}<path d="M320 168 V68 H292 V86 H268 V104 H244 V122 H222 V140 H200 V168 Z" fill="#a39db4" ${linia(3.4)}/><path d="M292 86 H320 M268 104 H320 M244 122 H320 M222 140 H320" stroke="#837d96" stroke-width="3"/>${pochodnia(112, 50)}<ellipse cx="184" cy="152" rx="36" ry="6" fill="#5d586e" opacity=".7"/>${wstaw(186, 78, 1.08, wielkooki(mina))}${mina === "zwykla" ? dymek(226, 14, 54, "Kto tu?!", 13) : mina === "zadowolona" ? `${dymek(228, 14, 60, "Ooo, widzę!", 10.5)}${serce(126, 120, 1)}` : dymek(226, 14, 60, "To ściana?", 11)}`,
  galareta: (mina) =>
    `${LOCH}${pochodnia(110, 48)}${pochodnia(302, 40)}<path d="M150 158 Q206 148 280 156 L320 152 V164 H146 Z" fill="#ffd0dd" opacity=".75"/>${wstaw(210, 100, 1.02, galareta(mina))}${mina === "zadowolona" ? `${gwiazdka(136, 70, 0.8, "#ffffff")}${gwiazdka(290, 100, 0.7, "#ffffff")}${serce(142, 44, 1.2)}` : mina === "zdziwiona" ? `${kaluza(128, 154, 18, "#ff9fb8")}${dymek(112, 14, 36, "Bul!", 13)}` : dymek(104, 14, 60, "Bul. Bul-bul?", 10)}`,
  smoczek: (mina) =>
    `${LOCH}<path d="M100 0 L112 34 L124 0 Z M252 0 L262 26 L272 0 Z M286 0 L300 42 L314 0 Z" fill="#5d586e" ${linia(3)}/>${monety("M98 168 Q120 124 160 128 Q176 102 214 104 Q256 102 270 128 Q306 126 320 150 V168 Z")}<g>${[
      [128, 152],
      [150, 140],
      [176, 128],
      [256, 130],
      [284, 142],
      [304, 156],
      [160, 160],
      [270, 158],
      [234, 156],
      [196, 154],
    ]
      .map(([x, y]) => moneta(x, y))
      .join(
        "",
      )}</g><path d="M124 132 l4 -14 h14 l4 14 Z" fill="#e8465a" ${linia(2.6)}/><path d="M122 116 q13 5 26 0" fill="none" stroke="${ZLOTO}" stroke-width="4"/>
      ${wstaw(218, 78, 0.98, smok(mina))}${mina === "zwykla" ? `${wstaw(154, 146, 0.86, SMOCZEK, " rotate(200)")}${dymek(104, 28, 50, "BUUUU!", 13)}` : mina === "zadowolona" ? `${zzz(254, 40)}${serce(168, 50, 1.2)}` : `${wstaw(156, 140, 0.86, SMOCZEK, " rotate(160)")}<path d="M184 66 Q162 60 150 72 Q160 72 154 82 Q168 78 176 82 Q184 78 186 70 Z" fill="#ffb35c" ${linia(2.6)}/>${dymek(108, 22, 30, "Hik!", 13)}`}`,

  // ---------- Zew Kapciulhu ----------
  ksiega: (mina) =>
    `<rect width="320" height="168" fill="#5a4a4a"/><g ${linia(2.4)}>${[
      [96, 12],
      [96, 56],
      [264, 12],
      [264, 56],
    ]
      .map(
        ([x, y]) =>
          `<rect x="${x}" y="${y}" width="56" height="40" fill="#3f3338"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${x + 4 + i * 10}" y="${y + 8 + (i % 3) * 3}" width="8" height="${30 - (i % 3) * 3}" fill="${["#7a9a8f", "#c9886a", "#8a7ab0", "#d9b36a", "#a35a6a"][(i + y) % 5]}"/>`).join("")}`,
      )
      .join(
        "",
      )}</g><path d="M0 128 H320 V168 H0 Z" fill="#8a5a3b" ${linia(3.4)}/><path d="M0 140 H320" stroke="#a9744c" stroke-width="4"/>${swieca(128, 146)}${swieca(292, 146)}<circle cx="210" cy="84" r="66" fill="#ffe08a" opacity=".12"/>
      ${wstaw(208, 92, 0.98, ksiega(mina))}${mina === "zwykla" ? dymek(236, 18, 42, "Mlask?", 12) : mina === "zadowolona" ? `<g transform="translate(150 146) rotate(-8)"><rect x="-22" y="-15" width="44" height="30" rx="2" fill="#fff0cf" ${linia(2.6)}/><path d="M-15 6 q8 -14 14 -4 t14 -4" fill="none" stroke="#3f7fbf" stroke-width="3"/><path d="M8 -9 l6 6 M14 -9 l-6 6" stroke="#e8465a" stroke-width="3" stroke-linecap="round"/></g>${serce(154, 44, 1.2)}` : `${dymek(236, 18, 40, "Mniam!", 12)}<g fill="#c99a5c" ${linia(1.8)}><circle cx="160" cy="150" r="3.4"/><circle cx="170" cy="156" r="2.6"/><circle cx="150" cy="158" r="2.6"/></g>`}`,
  latarnia: (mina) =>
    `<rect width="320" height="168" fill="${mina === "zadowolona" ? "#5f87a8" : "#7f9fae"}"/><path d="M0 118 Q80 110 160 118 T320 116 V168 H0 Z" fill="#3f6f86" ${linia(3)}/><path d="M112 134 q9 -6 18 0 t18 0 M20 130 q9 -6 18 0" fill="none" stroke="#8fc4d4" stroke-width="3" stroke-linecap="round"/><path d="M248 46 L88 ${mina === "zadowolona" ? 6 : 8} V96 Z" fill="${mina === "zadowolona" ? "#fff3b0" : "#2b2740"}" opacity="${mina === "zadowolona" ? 0.8 : 0.78}"/>${mina === "zadowolona" ? "" : `<g fill="#fff"><circle cx="112" cy="40" r="1.8"/><circle cx="140" cy="60" r="1.6"/><circle cx="166" cy="44" r="1.8"/><circle cx="108" cy="70" r="1.6"/></g>`}
      <path d="M200 168 Q210 132 258 130 Q308 132 320 160 V168 Z" fill="#7f7689" ${linia(3.4)}/><path d="M240 134 L246 62 H282 L288 134 Z" fill="#fff6e8" ${linia(3.6)}/><path d="M244.6 80 H283.4 L284.6 96 H243.4 Z M242 112 H286 L287.4 128 H240.6 Z" fill="#e8465a"/><rect x="246" y="36" width="36" height="26" rx="4" fill="${mina === "zadowolona" ? "#ffe08a" : "#2b2740"}" ${linia(3.4)}/><path d="M240 36 Q264 10 288 36 Z" fill="#e8465a" ${linia(3.4)}/><path d="M238 62 H290" ${linia(6)}/>
      ${mina === "zdziwiona" ? `<path d="M258 40 v18 M264 40 v18 M270 40 v18" stroke="#ffe08a" stroke-width="2.4" stroke-dasharray="4 5"/>` : ""}${wstaw(150, 82, 0.66, latarnik(mina))}${mina === "zwykla" ? dymek(104, 64, 44, "Ciemno?", 10.5) : mina === "zadowolona" ? serce(226, 92, 1.2) : `<path d="M182 76 l4 -10 M192 80 l9 -7" ${linia(2.8)}/>`}${mgla([96, 164, 110, 0.35])}`,
  orkiestra: (mina) =>
    `<rect width="320" height="168" fill="#3f5f6b"/><path d="M92 0 H320 V22 Q306 34 292 22 Q278 34 264 22 Q250 34 236 22 Q222 34 208 22 Q194 34 180 22 Q166 34 152 22 Q138 34 124 22 Q108 34 92 22 Z" fill="#a3324e" ${linia(3)}/><path d="M0 40 H86 M0 72 H86" stroke="#365460" stroke-width="4"/><path d="M92 128 H320 V168 H92 Z" fill="#a9744c" ${linia(3.4)}/><path d="M0 146 H92 V168 H0 Z" fill="#6b4a3a"/><path d="M92 140 H320" stroke="#c99a5c" stroke-width="4"/>
      ${wstaw(134, 88, 0.84, ryba(mina, "#f0a868", "#c4672f"))}<path d="M160 84 L176 ${mina === "zwykla" ? 96 : 62}" ${linia(4)}/>${wstaw(286, 92, 0.76, ryba(mina, "#8fc4d4", "#4f8aa3"))}<g transform="translate(262 108)"><path d="M0 -44 V28" ${linia(6)}/><path d="M-11 -8 Q-17 4 -9 10 Q-18 26 0 28 Q18 26 9 10 Q17 4 11 -8 Q0 -14 -11 -8 Z" fill="#c4672f" ${linia(3)}/><path d="M0 -44 V22" stroke="#ffe3a8" stroke-width="1.8"/></g>
      ${wstaw(208, 92, 0.76, osmiornica(mina))}<path d="M186 122 h44 v22 q-22 9 -44 0 Z" fill="#e8465a" ${linia(3)}/><ellipse cx="208" cy="122" rx="22" ry="6" fill="#fff6e8" ${linia(2.6)}/>${mina === "zwykla" ? napis("♪", 176, 50, 17, "#8fc4d4") : `${napis("♪", 172, 48, 22, ZLOTO)}${napis("♫", 244, 50, 22, "#ffb3c4")}${mina === "zadowolona" ? serce(208, 46, 1.2) : ""}`}`,
  kolko: (mina) =>
    `<rect width="320" height="168" fill="#54506b"/><path d="M96 0 Q104 60 96 126 M196 0 Q204 60 196 126 M296 0 Q304 60 296 126" fill="none" stroke="#454160" stroke-width="12"/><path d="M0 128 H320 V168 H0 Z" fill="#7a6a80" ${linia(3)}/><ellipse cx="208" cy="152" rx="100" ry="12" fill="#c9566b" ${linia(2.8)}/><ellipse cx="208" cy="152" rx="80" ry="8" fill="none" stroke="#ffd9e1" stroke-width="2.6" stroke-dasharray="6 5"/>${swieca(112, 122)}${swieca(306, 122)}
      ${wstaw(146, 94, 0.86, zakapturzona(mina, "#6b4a8a", mina !== "zwykla"))}${wstaw(270, 94, 0.86, zakapturzona(mina, "#4a5a8a", mina === "zadowolona"))}${wstaw(208, 84, 0.9, zakapturzona(mina, "#8a3f5a", mina === "zadowolona"))}${wstaw(mina === "zdziwiona" ? 120 : 208, 150, 1, klebek(mina === "zdziwiona" ? 12 : 15, "#8fd3ff", "#4f9bd9"))}${mina === "zadowolona" ? `${serce(178, 30, 1.2)}${serce(242, 34, 1)}` : `${mgla([90, 122, 130, 0.42], [196, 134, 124, 0.42], [120, 48, 120, 0.25])}${mina === "zwykla" ? dymek(218, 8, 58, "Oczko prawe…", 9) : dymek(222, 8, 34, "Ups.", 13)}`}`,
  spizarnia: (mina) =>
    `<rect width="320" height="168" fill="#6b5a7a"/><path d="M0 0 L160 84 L320 0 M0 168 L160 84 L320 168" fill="none" stroke="#5c4c6b" stroke-width="5"/><rect x="136" y="62" width="48" height="40" fill="#54465f" stroke="#4a3d55" stroke-width="4"/><g transform="rotate(-14 110 60)"><path d="M84 58 H164" ${linia(8)}/><path d="M84 58 H164" stroke="#c99a5c" stroke-width="3.6"/>${sloik(100, 54, "#8fd67f")}${sloik(126, 54, "#e8465a")}${sloik(150, 54, "#ffb35c")}</g><g transform="rotate(18 270 70)"><path d="M224 76 H318" ${linia(8)}/><path d="M224 76 H318" stroke="#c99a5c" stroke-width="3.6"/>${sloik(238, 72, "#c9a6f2")}${sloik(264, 72, "#8fd67f")}${sloik(292, 72, "#ff9fc4")}</g>
      <g transform="translate(0 6)">${sloik(196, 0, "#c22f55", 1.1, 180)}${sloik(230, -2, "#ffb35c", 1, 180)}</g><path d="M196 34 q-4 8 0 11 q4 -3 0 -11 Z" fill="#c22f55" ${linia(1.8)}/><path d="M0 134 Q70 118 160 136 T320 128 V168 H0 Z" fill="#8f7a94" ${linia(3)}/>${wstaw(174, 74, 0.7, halinka(mina))}
      ${sloik(mina === "zadowolona" ? 142 : 288, 152, "#fff0cf", 1.25, mina === "zdziwiona" ? 24 : 0, `<path d="M-7 -4 q4 -8 7 -3 t7 -4" fill="none" stroke="#3f7fbf" stroke-width="2.4"/><path d="M4 -13 l4 4 M8 -13 l-4 4" stroke="#e8465a" stroke-width="2.2"/>`)}${mina === "zwykla" ? dymek(112, 88, 56, "Nogi wytrzeć!", 9) : mina === "zadowolona" ? serce(256, 104, 1.2) : `${oczka(107, 152, 4, "zdziwiona")}<path d="M100 164 V148 Q100 142 107 142 Q114 142 114 148 V164 Z" fill="none" ${linia(2.4)}/>`}`,
  przedwieczny: (mina) =>
    `<rect width="320" height="168" fill="#2f4a63"/><circle cx="118" cy="28" r="15" fill="#fff3cf"/><circle cx="125" cy="24" r="13" fill="#2f4a63"/><g fill="#fff6d8"><circle cx="40" cy="30" r="1.8"/><circle cx="74" cy="56" r="1.6"/><circle cx="160" cy="18" r="1.8"/><circle cx="302" cy="24" r="1.8"/><circle cx="16" cy="66" r="1.6"/></g><path d="M0 98 Q60 78 120 96 T320 90 V168 H0 Z" fill="#264054"/>
      ${wstaw(212, 78, 0.94, kapciulhu(mina, mina !== "zdziwiona"))}<path d="M0 124 Q40 116 80 124 T160 124 T240 124 T320 122 V168 H0 Z" fill="#4f8aa3" ${linia(3)}/><path d="M176 144 q9 -6 18 0 t18 0 M256 150 q9 -6 18 0" fill="none" stroke="#9fd4e2" stroke-width="3" stroke-linecap="round"/>
      <g transform="translate(150 118)">${stopa(mina !== "zadowolona")}</g><g transform="translate(274 120)">${stopa(false)}<g transform="translate(10 16) scale(.62)">${KAPEC}</g></g>${mina === "zadowolona" ? `<g transform="translate(160 134) scale(.72)">${KAPEC}</g>${serce(150, 78, 1.3)}` : `<g transform="translate(${mina === "zwykla" ? 118 : 116} ${mina === "zwykla" ? 152 : 96}) rotate(${mina === "zwykla" ? 0 : -24}) scale(.62)">${KAPEC}</g>`}${mina === "zdziwiona" ? dymek(94, 50, 40, "Hę?", 13) : zzz(286, 44)}`,

  // ---------- Sowampir: Przebieranki ----------
  bramka: (mina) =>
    `${NOC}<path d="M128 126 V34 H296 V126 Z" fill="#5d3a63" ${linia(3.6)}/><path d="M128 58 H296 M128 82 H296 M128 106 H296 M160 34 V58 M224 34 V58 M192 58 V82 M264 58 V82 M160 82 V106 M224 82 V106" stroke="#6f4876" stroke-width="2.6"/>${neon("POD CZOSNKIEM", 212, 28, 142, 15, "#ff9fd0")}<path d="M232 126 V60 H280 V126 Z" fill="${mina === "zwykla" ? "#241d3a" : "#ffd98a"}" ${linia(3.6)}/>${mina === "zwykla" ? `<circle cx="270" cy="96" r="3.4" fill="${ZLOTO}"/>` : `<path d="M240 126 V72 H272 V126 Z" fill="#fff3cf"/>${napis("♪", 256, 100, 22, "#c22f55")}`}
      <path d="M132 146 V122 M176 154 V130" ${linia(6)}/><path d="M132 146 V122 M176 154 V130" stroke="${ZLOTO}" stroke-width="2.6"/><path d="M132 124 Q152 144 176 132" fill="none" ${linia(6)}/><path d="M132 124 Q152 144 176 132" fill="none" stroke="#c22f55" stroke-width="3"/>${wstaw(mina === "zwykla" ? 172 : 138, 58, 0.82, ochroniarz(mina))}${mina === "zwykla" ? dymek(104, 60, 50, "Sowampir?", 9.6) : mina === "zadowolona" ? `${serce(128, 60, 1.2)}` : dymek(98, 58, 36, "Hmmm", 11)}`,
  lustra: (mina) =>
    `${SALA}${lustro(124, 48, 0.9)}${lustro(286, 46, 0.9)}${lustro(242, 34, 0.66)}${lustro(296, 116, 0.8)}${wstaw(140, 50, 0.8, baron(mina))}
      <g transform="translate(264 92) rotate(${mina === "zdziwiona" ? 10 : 0})">${lustro(0, 0, 1.2, `<g transform="translate(0 ${mina === "zadowolona" ? 2 : 6})"><path d="M-10 -4 L-9 -18 Q0 -21 9 -18 L10 -4 Z M-15 -3 Q0 -9 15 -3 Q0 2 -15 -3 Z" fill="#3a2f55" ${linia(1.8)}/>${mina === "zadowolona" ? serce(0, 9, 0.9) : `<path d="M-3 6 q4 -4 8 0 q-2 5 -7 3 Z" fill="#7bc86c" ${linia(1.4)}/>`}</g>`)}<path d="M0 40 V56 M-14 58 H14" ${linia(5)}/></g>${mina === "zwykla" ? dymek(98, 84, 28, "I jak?", 10) : mina === "zadowolona" ? `${gwiazdka(140, 96, 0.8, "#fff")}${gwiazdka(218, 52, 0.7, "#fff")}` : dymek(98, 86, 28, "Gdzie?", 9)}`,
  lowca: (mina) =>
    `${NOC}<path d="M92 126 V20 H142 V126 Z M268 126 V10 H320 V126 Z" fill="#4a3a5c" ${linia(3.4)}/>${okna(100, 32, 4, 6, 4)}${okna(276, 24, 4, 7, 5)}<path d="M162 126 V62" ${linia(7)}/><path d="M162 126 V62" stroke="#6f6a80" stroke-width="3"/><path d="M152 62 L156 46 H168 L172 62 Z" fill="#ffe9a8" ${linia(3)}/><path d="M152 64 L118 140 H206 L172 64 Z" fill="#ffe9a8" opacity=".2"/>
      ${wstaw(176, 62, 0.8, lowca(mina))}${mina === "zadowolona" ? `${dymek(190, 34, 62, "Miłej nocy!", 11.5)}${serce(160, 100, 1)}` : mina === "zwykla" ? dymek(188, 32, 44, "Aha!", 14) : `${dymek(188, 32, 54, "Notuję…", 13)}<g transform="translate(142 146) rotate(-12)"><rect x="-13" y="-15" width="26" height="30" rx="2" fill="#fff" ${linia(2.6)}/><path d="M-8 -7 h16 M-8 0 h12 M-8 7 h15" stroke="#8a7f8c" stroke-width="2.2" stroke-linecap="round"/></g>`}<g transform="translate(290 146)"><path d="M-14 10 Q-18 -12 0 -12 Q18 -12 14 10 Z" fill="#8a6a45" ${linia(3)}/><path d="M-6 -12 q6 -10 12 0" fill="none" ${linia(3)}/><path d="M-4 -2 h8 M0 -6 v8" stroke="#fff6e8" stroke-width="3" stroke-linecap="round"/></g>`,
  dentysta: (mina) =>
    `<rect width="320" height="168" fill="#7a94a8"/><path d="M0 40 H320 M0 76 H320 M40 0 V126 M100 0 V126 M160 0 V126 M220 0 V126 M280 0 V126" stroke="#6b8498" stroke-width="3"/><path d="M0 126 H320 V168 H0 Z" fill="#c3d2df" ${linia(3)}/><path d="M214 12 h84 v44 h-84 Z" fill="#2c2548" ${linia(3.4)}/><circle cx="278" cy="28" r="9" fill="#fff3cf"/><path d="M256 12 V56" ${linia(3)}/>
      <g transform="translate(130 34)"><rect x="-24" y="-20" width="48" height="40" rx="3" fill="#fff" ${linia(2.8)}/><path d="M-10 -10 Q0 -14 10 -10 Q13 2 7 12 Q4 14 2 5 H-2 Q-4 14 -7 12 Q-13 2 -10 -10 Z" fill="#fff6e8" ${linia(2.4)}/></g><path d="M246 140 V156 M226 158 H268" ${linia(7)}/><path d="M212 122 Q210 140 226 140 H284 Q296 138 294 124 L302 76 Q300 66 290 70 L278 114 H222 Q212 114 212 122 Z" fill="#c22f55" ${linia(3.6)}/>
      ${wstaw(148, 58, 0.8, dentysta(mina))}${mina === "zwykla" ? dymek(94, 62, 52, "Aaa… proszę", 9.4) : mina === "zadowolona" ? `<g transform="translate(276 92) rotate(8)"><circle r="14" fill="${ZLOTO}" ${linia(3)}/>${usmiech("zadowolona", 0, 2, 6, 2.4)}<circle cx="-5" cy="-4" r="1.8" fill="${K}"/><circle cx="5" cy="-4" r="1.8" fill="${K}"/></g>${serce(242, 84, 1.1)}` : `<g fill="#fff" ${linia(2)}><circle cx="262" cy="104" r="8"/><circle cx="274" cy="98" r="6"/><circle cx="250" cy="100" r="5"/></g>${dymek(106, 62, 38, "Bzzz", 12)}`}`,
  barszczbank: (mina) =>
    `${SALA}<rect x="118" y="6" width="176" height="25" rx="6" fill="#241d3a" ${linia(3)}/>${napis("BANK BARSZCZU", 206, 24, 16, "#ff9fb2")}<g transform="translate(278 76)"><rect x="-30" y="-34" width="60" height="62" rx="8" fill="#8f95a8" ${linia(3.6)}/><circle r="19" fill="#cfd3de" ${linia(3.2)}/><path d="M0 -12 V12 M-12 0 H12" ${linia(4.4)}/><circle r="4" fill="${ZLOTO}" ${linia(2)}/></g><g>${sloik(118, 84, "#c22f55", 1.1)}${sloik(146, 84, "#c22f55", 1.1)}${sloik(132, 58, "#c22f55", 1.1)}<path d="M100 86 H164" ${linia(6)}/></g>
      ${wstaw(166, 38, 0.76, kasjerka(mina))}<path d="M104 116 H312 V160 H104 Z" fill="#8a5a3b" ${linia(3.6)}/><path d="M98 116 H318" ${linia(9)}/><path d="M98 116 H318" stroke="${ZLOTO}" stroke-width="4"/><path d="M196 128 h36 v20 h-36 Z" fill="#fff6e8" ${linia(2.4)}/>${napis("KASA", 214, 142.4, 12)}<g transform="translate(272 108)"><path d="M-16 -10 H16 Q16 8 0 8 Q-16 8 -16 -10 Z" fill="#fff" ${linia(2.8)}/><ellipse cy="-10" rx="16" ry="5" fill="#c22f55" ${linia(2.4)}/><path d="M-6 -11 q4 -4 8 0" fill="none" stroke="#ffe3b8" stroke-width="3.4" stroke-linecap="round"/></g>
      ${mina === "zadowolona" ? `<g transform="translate(140 104) rotate(-6) scale(.92)">${MASKA}</g>${serce(250, 56, 1.1)}` : mina === "zwykla" ? dymek(100, 92, 44, "Słucham?", 10) : `<g transform="translate(146 140) rotate(-10)"><rect x="-32" y="-11" width="64" height="22" rx="4" fill="none" stroke="#ff9fb2" stroke-width="3"/>${napis("ODRZUCONY", 0, 3.4, 8.8, "#ff9fb2")}</g>`}`,
  ksiaze: (mina) =>
    `${SALA}<g transform="translate(210 0)"><path d="M0 0 V14" ${linia(3)}/><path d="M-30 14 H30 M-30 14 q0 12 10 12 M30 14 q0 12 -10 12 M0 14 v12" fill="none" ${linia(3.4)}/>${[-30, -10, 10, 30].map((x) => `<path d="M${x} 13 q-4 -6 0 -11 q4 5 0 11 Z" fill="${ZLOTO}" ${linia(1.6)}/>`).join("")}</g><path d="M92 18 H146 V124 H92 Z" fill="${mina === "zadowolona" ? "#ffc9a3" : "#2c2548"}" ${linia(3.6)}/>${mina === "zadowolona" ? `<circle cx="119" cy="104" r="17" fill="#fff3b0"/><path d="M94 104 H144 V122 H94 Z" fill="#8f6f8a"/>` : `<circle cx="126" cy="44" r="10" fill="#fff3cf"/>`}<path d="M119 18 V124 M92 70 H146" ${linia(3)}/>
      ${mina === "zadowolona" ? `${wstaw(220, 100, 1.02, ksiaze(mina, true))}<path d="M286 0 H320 V140 Q300 146 292 138 Q300 70 286 0 Z" fill="#c22f55" ${linia(3.4)}/><path d="M308 4 V136" stroke="#8c2436" stroke-width="4"/>${serce(166, 52, 1.3)}${napis("♪", 268, 42, 24, ZLOTO)}` : `${wstaw(222, 100, 1.02, ksiaze(mina, false))}<path d="M190 0 H320 V146 Q306 152 292 144 Q276 154 260 146 Q244 154 ${mina === "zwykla" ? "230 146 Q214 100 236 60 Q214 40 190 0" : "250 146 Q262 90 246 60 Q236 30 190 0"} Z" fill="#c22f55" ${linia(3.6)}/><path d="M262 6 Q272 80 264 140 M292 6 Q300 80 292 138" fill="none" stroke="#8c2436" stroke-width="4"/>${mina === "zwykla" ? dymek(150, 40, 36, "Ko… khm", 9) : `${dymek(146, 36, 44, "Kukuryk?", 9.4)}`}`}`,
};

// ---------- Zakończenia ----------

export const KONCE_NOWYCH_GIER = {
  lochy: () =>
    `<rect width="320" height="168" fill="#8f86b0"/>${PROMIENIE("#ffe9a8")}${monety("M142 152 Q156 128 188 128 Q206 112 236 114 Q270 114 284 130 Q306 134 314 152 Z")}${[
      [170, 140],
      [196, 132],
      [262, 130],
      [288, 142],
      [226, 142],
    ]
      .map(([x, y]) => moneta(x, y))
      .join("")}${wstaw(228, 86, 1.06, smok("zadowolona"))}${zzz(268, 40)}`,
  kapciulhu: () =>
    `<rect width="320" height="168" fill="#6fa3a8"/>${PROMIENIE("#d9f2e6")}<g transform="translate(224 96) scale(1.72)">${KAPEC}</g>${macka("M288 150 Q318 110 292 80 Q276 70 272 86", "#7bc8a4", 11)}${serce(196, 44, 1.6)}${zzz(248, 44)}`,
  sowampir: () =>
    `<rect width="320" height="168" fill="#c9708a"/>${PROMIENIE("#ffd9b8")}${wstaw(226, 92, 1.2, ksiaze("zadowolona", true))}${napis("♪", 168, 58, 26, ZLOTO)}${napis("♫", 292, 52, 24, "#fff6e8")}`,
};

/** Drobiazgi na stół: po jednym na grę (środek dołu w 0, 0). */
export const REKWIZYTY_NOWYCH_GIER = {
  lochy: `${wstaw(0, -15, 0.36, smok("zadowolona", false))}<g>${moneta(-17, -4, 4.4)}${moneta(19, -4, 4.4)}</g>`,
  kapciulhu: `<g transform="translate(0 -10) scale(.62)">${KAPEC}</g>`,
  sowampir: `<path d="M-13 -22 H13 Q14 -2 0 -1 Q-14 -2 -13 -22 Z" fill="#fff" ${linia(2.8)}/><ellipse cy="-22" rx="13" ry="4.4" fill="#c22f55" ${linia(2.4)}/><path d="M12 -18 q9 0 7 7 q-2 5 -9 4" fill="none" ${linia(2.8)}/><path d="M-4 -23 q4 -4 8 0" fill="none" stroke="#ffe3b8" stroke-width="3" stroke-linecap="round"/><g transform="translate(-1 -27) scale(.5)">${PARA}</g>`,
};
