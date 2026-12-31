// Event „Krytyczne Hu-hu” — rysunki rzeczy porwanych przez przeciąg (siatka 64 × 64): siedem podręczników, kostki, wiadro, cola,
// właz schronu, złota k20 w gniazdku, a z dodatku kostki ze smoczkiem, kapeć i barszcz. Osobny mały plik, bo pokazują je gry (event.js) i Dziupla (grafiki.js). Okładki są
// własne: nawiązują do znanych gier fabularnych, ale nie kopiują ich znaków.

const K = "#3b2f4a";
const linia = (grubosc = 3) => `stroke="${K}" stroke-width="${grubosc}" stroke-linejoin="round" stroke-linecap="round"`;
const napis = (tekst, x, y, rozmiar, kolor = K) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${rozmiar}" fill="${kolor}">${tekst}</text>`;

/** Kostka k20: sześciokąt z trójkątem w środku; (x, y) — środek, `r` — promień. */
export function k20(x, y, r, kolor, jasny, liczba, atrament = K) {
  const p = (kat, promien = r) => {
    const rad = ((kat - 90) * Math.PI) / 180;
    return `${(x + Math.cos(rad) * promien).toFixed(1)} ${(y + Math.sin(rad) * promien).toFixed(1)}`;
  };
  const t = [0, 120, 240].map((kat) => p(kat, r * 0.62));
  const naroza = [0, 60, 120, 180, 240, 300].map((kat) => p(kat));
  return `<path d="M${naroza.join(" L")} Z" fill="${kolor}" ${linia(r * 0.16)}/><path d="M${t.join(" L")} Z" fill="${jasny}" ${linia(r * 0.1)}/>
    <path d="M${naroza[0]} L${t[0]} M${naroza[1]} L${t[0]} M${naroza[1]} L${t[1]} M${naroza[2]} L${t[1]} M${naroza[3]} L${t[1]} M${naroza[3]} L${t[2]} M${naroza[4]} L${t[2]} M${naroza[5]} L${t[2]} M${naroza[5]} L${t[0]}" fill="none" ${linia(r * 0.08)}/>
    ${napis(liczba, x, y + r * 0.24, r * 0.52, atrament)}`;
}

/** Kostka k10: latawiec z cyfrą. */
export const k10 = (x, y, r, kolor, jasny, liczba, atrament = K) =>
  `<path d="M${x} ${y - r} L${x + r * 0.95} ${y + r * 0.1} L${x} ${y + r} L${x - r * 0.95} ${y + r * 0.1} Z" fill="${kolor}" ${linia(r * 0.16)}/>
    <path d="M${x} ${y - r} L${x + r * 0.55} ${y + r * 0.2} L${x} ${y + r * 0.52} L${x - r * 0.55} ${y + r * 0.2} Z" fill="${jasny}" ${linia(r * 0.1)}/><path d="M${x + r * 0.55} ${y + r * 0.2} L${x + r * 0.95} ${y + r * 0.1} M${x - r * 0.55} ${y + r * 0.2} L${x - r * 0.95} ${y + r * 0.1} M${x} ${y + r * 0.52} V${y + r}" ${linia(r * 0.08)}/>
    ${napis(liczba, x, y + r * 0.26, r * 0.6, atrament)}`;

const OCZKA = {
  1: [[0, 0]],
  2: [
    [-1, -1],
    [1, 1],
  ],
  3: [
    [-1, -1],
    [0, 0],
    [1, 1],
  ],
  4: [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ],
  5: [
    [-1, -1],
    [1, -1],
    [0, 0],
    [-1, 1],
    [1, 1],
  ],
  6: [
    [-1, -1],
    [1, -1],
    [-1, 0],
    [1, 0],
    [-1, 1],
    [1, 1],
  ],
};
/** Kostka k6 z oczkami; `r` — pół boku, `kat` — obrót. */
export const k6 = (x, y, r, kolor, oczka, kat = 0, kropka = K) =>
  `<g transform="translate(${x} ${y}) rotate(${kat})"><rect x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" rx="${r * 0.34}" fill="${kolor}" ${linia(Math.max(1.6, r * 0.2))}/>${OCZKA[
    oczka
  ]
    .map(
      ([a, b]) =>
        `<circle cx="${(a * r * 0.5).toFixed(1)}" cy="${(b * r * 0.5).toFixed(1)}" r="${(r * 0.18).toFixed(1)}" fill="${kropka}"/>`,
    )
    .join("")}</g>`;

// Podręcznik: okładka z grzbietem i kartkami, na niej znak gry.
const ksiazka = (okladka, grzbiet, znak) => `<g transform="rotate(-5 32 32)">
  <path d="M14 55 Q10 55 10 51 V50 H52 V58 H16 Q12 58 12 54" fill="#fff6e0" ${linia(2.6)}/>
  <path d="M10 51 V10 Q10 5 15 5 H54 V51 H16 Q10 51 10 55 Q10 60 16 60 H54 V57" fill="none" ${linia(3)}/>
  <path d="M10 53 V10 Q10 5 15 5 H54 V50 H16 Q11 50 10 53 Z" fill="${okladka}" ${linia(3)}/><path d="M10 53 V10 Q10 5 15 5 H18 V50 H16 Q11 50 10 53 Z" fill="${grzbiet}" ${linia(2.4)}/>
  <path d="M14 54 H52 M15 57 H52" stroke="#d8c9a4" stroke-width="1.4"/>${znak}</g>`;

// Smoczek dla smoka: kółko, tarczka i gumka; na tarczce mieści się kostka (środek w 0, 0).
const smoczek = (kolor, kostka) =>
  `<circle cy="17" r="8" fill="none" ${linia(6.4)}/><circle cy="17" r="8" fill="none" stroke="#8fd3ff" stroke-width="2.8"/><path d="M-6 -11 Q-9 -26 0 -26 Q9 -26 6 -11 Z" fill="#ffe3b8" ${linia(2.6)}/><path d="M-20 0 Q-18 -12 0 -13 Q18 -12 20 0 Q18 12 0 13 Q-18 12 -20 0 Z" fill="${kolor}" ${linia(3)}/>${kostka}`;

export const RZECZY = Object.freeze({
  // Neurosowa: rdza, plama po kawie i sowa z anteną.
  "ksiega-neurosowa": ksiazka(
    "#c4672f",
    "#8f4320",
    `<circle cx="42" cy="15" r="7" fill="none" stroke="#7a3a1c" stroke-width="2.4" opacity=".7"/><path d="M23 44 L31 24 L37 34 L42 27 L50 44 Z" fill="#7a3a1c" ${linia(2)}/>
      <circle cx="35" cy="32" r="8.6" fill="#ffd9a0" ${linia(2.6)}/><path d="M28.4 27 L27 20 L33 24 M41.6 27 L43 20 L37 24" fill="#ffd9a0" ${linia(2)}/><circle cx="31.8" cy="31.4" r="2.6" fill="#fff" ${linia(1.4)}/><circle cx="38.2" cy="31.4" r="2.6" fill="#e8465a" ${linia(1.4)}/><circle cx="31.8" cy="31.6" r="1" fill="${K}"/><path d="M33.6 35.4 L36.4 35.4 L35 38 Z" fill="#f59e3b" ${linia(1.2)}/>
      ${napis("1,5", 44, 48.4, 8, "#ffd9a0")}`,
  ),
  // Wypad 2½: granat i żółć schronu, sówka z kciukiem w górę.
  "ksiega-wypad": ksiazka(
    "#2f6fb0",
    "#ffc933",
    `<circle cx="36" cy="26" r="15.4" fill="#ffc933" ${linia(2.4)}/><path d="M24.6 23 L25 12.6 L32 17 Z M46 23 L46.6 12.6 L39.6 17 Z" fill="#fff1cf" ${linia(2)}/><circle cx="35.4" cy="26" r="11" fill="#fff1cf" ${linia(2.4)}/>
      <path d="M28 25.4 Q31 21.6 33.6 25.4" fill="none" ${linia(2.2)}/><circle cx="40" cy="25" r="2" fill="${K}"/><path d="M33.6 29 L38 29 L35.8 32.6 Z" fill="#f59e3b" ${linia(1.4)}/>
      <path d="M44 41 V35 Q44 31.6 47 32.6 V36 H51 Q52.4 38 51 41.6 H45 Z" fill="#fff1cf" ${linia(2)}/>${napis("2½", 28, 48, 9, "#ffc933")}`,
  ),
  // Młotek Fantasy: pergamin, ciemna czerwień i młotek z gwiazdką.
  "ksiega-mlotek": ksiazka(
    "#8b2f3c",
    "#5c1f2a",
    `<path d="M21 9 H51 V46 H21 Z" fill="none" stroke="#e9c46a" stroke-width="1.6"/><path d="M36 22 V43" stroke="${K}" stroke-width="6.6" stroke-linecap="round"/><path d="M36 22 V43" stroke="#b98348" stroke-width="3" stroke-linecap="round"/>
      <rect x="24.6" y="13" width="22.8" height="13" rx="3" fill="#cfd3de" ${linia(2.6)}/><path d="M29 13 V26 M43 13 V26" stroke="#8f95a8" stroke-width="1.8"/><path d="M36 15.6 L37.6 18.4 L40.6 18.8 L38.4 21 L39 24 L36 22.6 L33 24 L33.6 21 L31.4 18.8 L34.4 18.4 Z" fill="#ffc933" ${linia(1)}/>
      <path d="M47 41 q5 -1 6 4" fill="none" stroke="#e9a9b2" stroke-width="2.2" stroke-linecap="round"/><path d="M24 40 L28 44 M28 40 L24 44" stroke="#e9c46a" stroke-width="1.6" stroke-linecap="round"/>`,
  ),
  // Młotek 40 000: czerń, złoto i ten sam młotek, tylko ze skrzydłami i świeczką.
  "ksiega-40": ksiazka(
    "#2b2a3a",
    "#c9952c",
    `<path d="M36 17 C30 10 22 11 20.4 15 C24 15 24 17.4 21 18.6 C25 19 26 21 23.6 22.6 C28 24 33 22 36 19 C39 22 44 24 48.4 22.6 C46 21 47 19 51 18.6 C48 17.4 48 15 51.6 15 C50 11 42 10 36 17 Z" fill="#ffc933" ${linia(1.8)}/>
      <path d="M36 21 V39" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M36 21 V39" stroke="#c9952c" stroke-width="2.8" stroke-linecap="round"/><rect x="28" y="13.6" width="16" height="9.6" rx="2.4" fill="#e8465a" ${linia(2.2)}/><circle cx="36" cy="18.4" r="2.6" fill="#fff6e0" ${linia(1.4)}/>
      <path d="M48.6 45 V38 h3.6 V45 Z" fill="#fff6e0" ${linia(1.4)}/><path d="M50.4 37 q-2 -2.6 0 -5 q2 2.4 0 5 Z" fill="#ffb35c" ${linia(1)}/>${napis("40 000", 33, 47.6, 7.4, "#ffc933")}`,
  ),
  // Lochy i Smoczki: mały smok ze smoczkiem na tarczy.
  "ksiega-lochy": ksiazka(
    "#3f8f5a",
    "#8a2c46",
    `<path d="M22 11 H50 V32 Q50 45 36 48 Q22 45 22 32 Z" fill="#ffe9a8" ${linia(2.4)}/><path d="M28 18.6 Q25 15 26.4 10.6 Q30 12 31.6 16 Z M44 18.6 Q47 15 45.6 10.6 Q42 12 40.4 16 Z" fill="#fff6e0" ${linia(1.8)}/><path d="M33 16 L36 9.4 L39 16 Z" fill="#ffb35c" ${linia(1.8)}/><circle cx="36" cy="26" r="11.4" fill="#8fd67f" ${linia(2.4)}/>
      <path d="M28.6 25 Q31 21.6 33.4 25 M38.6 25 Q41 21.6 43.4 25" fill="none" ${linia(2)}/><circle cx="28.4" cy="29" r="2" fill="#ff9fb2"/><circle cx="43.6" cy="29" r="2" fill="#ff9fb2"/><circle cx="36" cy="38.6" r="4" fill="none" ${linia(3.6)}/><circle cx="36" cy="38.6" r="4" fill="none" stroke="#8fd3ff" stroke-width="1.6"/><path d="M30.6 32 Q36 29.4 41.4 32 Q40 35.6 36 35.6 Q32 35.6 30.6 32 Z" fill="#ff9fc4" ${linia(1.8)}/>`,
  ),
  // Zew Kapciulhu: kapeć z mackami i jednym okiem otwartym.
  "ksiega-kapciulhu": ksiazka(
    "#2f6f78",
    "#1f4a55",
    `<path d="M24 40 q-4 -10 2 -12 M31 42 q-3 -8 0 -14 M41 42 q4 -6 1 -14 M48 40 q5 -9 -1 -12" fill="none" ${linia(6)}/><path d="M24 40 q-4 -10 2 -12 M31 42 q-3 -8 0 -14 M41 42 q4 -6 1 -14 M48 40 q5 -9 -1 -12" fill="none" stroke="#7bc8a4" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M22 28 Q20 14 32 12 Q44 12 50 21 Q53 27 49 29 Q36 33 22 28 Z" fill="#8f6fae" ${linia(2.6)}/><path d="M24 26 Q24 17 31 16 Q37 17 38 23 Z" fill="#4a3560" ${linia(1.8)}/><circle cx="43" cy="19" r="4" fill="#fff" ${linia(1.8)}/><circle cx="43.6" cy="19.4" r="1.6" fill="${K}"/>${napis("psst", 36, 47.6, 7.6, "#d9f2e6")}`,
  ),
  // Sowampir: zielony aksamit i zamiast róży burak z kłami.
  "ksiega-sowampir": ksiazka(
    "#2f5a48",
    "#1f2a2a",
    `<path d="M21 9 H51 V46 H21 Z" fill="none" stroke="#7fae98" stroke-width="1.4"/><path d="M35 21 Q30 12 24 13 Q26 20 34 22 Z M37 21 Q42 12 48 13 Q46 20 38 22 Z M36 21 Q32 13 36 8 Q40 13 36 21 Z" fill="#7bc86c" ${linia(1.8)}/><path d="M24.6 29 Q25 20 36 20 Q47 20 47.4 29 Q47 37 38 40 Q36.4 41 36 45 Q35.6 41 34 40 Q25 37 24.6 29 Z" fill="#c22f55" ${linia(2.4)}/>
      <circle cx="31.4" cy="28" r="2.2" fill="#fff" ${linia(1.3)}/><circle cx="40.6" cy="28" r="2.2" fill="#fff" ${linia(1.3)}/><path d="M31 33 Q36 36 41 33" fill="none" ${linia(1.8)}/><path d="M32.6 34 l1.4 3.4 l1.6 -2.8 Z M39.4 34 l-1.4 3.4 l-1.6 -2.8 Z" fill="#fff" ${linia(1)}/>`,
  ),
  // Dwie k20 na tarczkach smoczków: jedna gra, druga usypia.
  "kostki-smoczki": `<g transform="translate(20 34) rotate(-12) scale(.86)">${smoczek("#ff9fc4", k20(0, 0, 11, "#7a5bd0", "#b9a4f2", "20"))}</g><g transform="translate(44 31) rotate(14) scale(.86)">${smoczek("#ffd97a", k20(0, 0, 11, "#3a9d8f", "#9fe3d6", "20"))}</g><path d="M8 13 v7 M4.6 16.4 h6.8" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>`,
  "kostki-k20": `${k20(20, 24, 17, "#7a5bd0", "#b9a4f2", "13")}${k20(45, 22, 15, "#e8604a", "#ffb3a3", "13")}${k20(35, 45, 16, "#3a9d8f", "#9fe3d6", "13")}`,
  "kostki-k10": `<path d="M32 60 Q30 50 22 46 M32 60 Q34 50 43 47" fill="none" stroke="#5fae5a" stroke-width="3" stroke-linecap="round"/><path d="M26 60 q-7 -1 -9 -7 q8 -1 9 7 Z M38 60 q7 -1 9 -7 q-8 -1 -9 7 Z" fill="#8fd67f" ${linia(2)}/>${k10(19, 28, 17, "#ff9fb2", "#ffd9e1", "7")}${k10(45, 30, 17, "#4f9bd9", "#bfe0ff", "0")}<path d="M10 61 H54" ${linia(3)}/>`,
  "wiadro-k6": `<path d="M12 22 Q32 -8 52 22" fill="none" ${linia(3.4)}/>${k6(20, 20, 7, "#ffffff", 5, -14)}${k6(33, 15, 7.4, "#e8465a", 6, 12, "#ffffff")}${k6(45, 20, 7, "#ffffff", 3, 22)}${k6(27, 26, 6.6, "#ffffff", 2, 30)}${k6(39, 27, 6.6, "#ffffff", 4, -8)}
    <path d="M9 26 H55 L49 58 Q48 61 45 61 H19 Q16 61 15 58 Z" fill="#8fa3bf" ${linia(3.4)}/><path d="M9 26 H55 L54 32 H10 Z" fill="#b9c7da" ${linia(2.6)}/><path d="M20 38 L22 55" stroke="#dfe8f3" stroke-width="3" stroke-linecap="round"/>${napis("k6", 34, 52, 14, K)}`,
  cola: `<circle cx="32" cy="36" r="27" fill="#bff7ff" opacity=".55"/><path d="M26 14 H38 V22 Q46 28 46 38 V56 Q46 61 41 61 H23 Q18 61 18 56 V38 Q18 28 26 22 Z" fill="#59d3ea" ${linia(3.2)}/><path d="M19 44 H45 V56 Q45 60 41 60 H23 Q19 60 19 56 Z" fill="#2fb0d0"/>
    <path d="M18 33 H46 V48 H18 Z" fill="#fff1cf" ${linia(2.4)}/><circle cx="27.4" cy="39" r="3.4" fill="#fff" ${linia(1.4)}/><circle cx="36.6" cy="39" r="3.4" fill="#fff" ${linia(1.4)}/><circle cx="27.8" cy="39.4" r="1.5" fill="${K}"/><circle cx="36.2" cy="39.4" r="1.5" fill="${K}"/><path d="M30.4 43 H33.6 L32 45.6 Z" fill="#f59e3b" ${linia(1)}/>
    <path d="M23 10 L25 6 H39 L41 10 L39.6 15 H24.4 Z" fill="#e8465a" ${linia(2.6)}/><path d="M28 7 V14 M32 7 V14 M36 7 V14" stroke="#a3324e" stroke-width="1.4"/><circle cx="24" cy="27" r="1.6" fill="#fff"/><circle cx="37" cy="55" r="1.8" fill="#d9fbff"/><circle cx="30" cy="53" r="1.3" fill="#d9fbff"/>`,
  // Okrągły właz schronu w bruku Sowiogrodu; wystaje z niego róg podręcznika.
  wlaz: `<ellipse cx="32" cy="54" rx="29" ry="7" fill="${K}" opacity=".22"/><circle cx="32" cy="32" r="27" fill="#8c97a8" ${linia(3.4)}/><g fill="#6f7a8c" ${linia(2)}>${[
    0, 45, 90, 135, 180, 225, 270, 315,
  ]
    .map((kat) => `<rect x="28" y="2.6" width="8" height="8" rx="2" transform="rotate(${kat} 32 32)"/>`)
    .join(
      "",
    )}</g><circle cx="32" cy="32" r="18.6" fill="#ffc933" ${linia(2.8)}/><circle cx="32" cy="32" r="14" fill="#2f6fb0" ${linia(2)}/>${napis("113½", 32, 36, 10.6, "#ffc933")}`,
  // Ogromny mokry kapeć z pomponem; ze środka wygląda karp.
  kapec: `<path d="M4 54 Q10 50 20 53 T40 53 T60 54 Q50 62 32 61 Q12 62 4 54 Z" fill="#8fd3ff" ${linia(2.4)}/><path d="M13 30 L5 23 L6 37 Z" fill="#c4672f" ${linia(2.2)}/><ellipse cx="22" cy="29" rx="11" ry="10" fill="#f0a868" ${linia(2.6)}/><circle cx="18" cy="26" r="3.2" fill="#fff" ${linia(1.5)}/><circle cx="26" cy="26" r="3.2" fill="#fff" ${linia(1.5)}/><circle cx="18.6" cy="26.4" r="1.4" fill="${K}"/><circle cx="25.4" cy="26.4" r="1.4" fill="${K}"/><ellipse cx="22" cy="32.4" rx="2.6" ry="2" fill="#8c2436" ${linia(1.4)}/>
    <path d="M5 47 Q3 34 12 34 Q18 38 30 36 Q30 25 42 27 Q58 31 60 42 Q61 50 56 51 Q30 57 8 51 Q5 50 5 47 Z" fill="#8f6fae" ${linia(3)}/><path d="M5 47 Q32 55 60 44 Q61 52 55 54 Q30 59 9 55 Q5 53 5 47 Z" fill="#f0a84a" ${linia(2.4)}/><g fill="#fff6e8" ${linia(2)}><circle cx="43" cy="26" r="5"/><circle cx="50" cy="28" r="4.6"/><circle cx="46" cy="21" r="4.6"/></g><circle cx="45" cy="39" r="3.4" fill="#fff" ${linia(1.6)}/><circle cx="54" cy="40" r="3" fill="#fff" ${linia(1.6)}/><circle cx="45.6" cy="39.6" r="1.5" fill="${K}"/><circle cx="53.6" cy="40.4" r="1.4" fill="${K}"/>`,
  // Barszcz o Północy: butla z nietoperzem na kapslu, uszko pływa w środku.
  barszcz: `<circle cx="32" cy="36" r="27" fill="#ffc1cf" opacity=".5"/><path d="M26 15 H38 V23 Q50 29 50 43 Q50 61 32 61 Q14 61 14 43 Q14 29 26 23 Z" fill="#ffe3ea" ${linia(3.2)}/><path d="M16 39 Q24 35 32 39 T48 39 Q49 42 48.6 45 Q47 59.6 32 59.6 Q17 59.6 15.4 45 Q15 42 16 39 Z" fill="#c22f55"/><path d="M23 49 q-1 -7 6 -8 q8 -1 11 6 q-2 6 -9 6 q-6 0 -8 -4 Z" fill="#ffe3b8" ${linia(2.2)}/><path d="M27 48 q4 -4 9 0" fill="none" ${linia(1.6)}/>
    <path d="M32 9 Q24 1 14 5 Q17 8 16 12 Q21 10 25 13 Q28 11 32 15 Q36 11 39 13 Q43 10 48 12 Q47 8 50 5 Q40 1 32 9 Z" fill="#4a3a6b" ${linia(2.4)}/><path d="M25 14 H39 V19 H25 Z" fill="#e8465a" ${linia(2.4)}/><circle cx="29.6" cy="9.8" r="1.1" fill="#ffe08a"/><circle cx="34.4" cy="9.8" r="1.1" fill="#ffe08a"/><circle cx="42" cy="50" r="1.8" fill="#ff9fb2"/><circle cx="21" cy="54" r="1.4" fill="#ff9fb2"/><path d="M20 34 Q22 30 26 28" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  "zlota-k20": `<path d="M8 44 Q6 60 32 61 Q58 60 56 44 Q46 52 32 52 Q18 52 8 44 Z" fill="#c99a5c" ${linia(3)}/>${k20(32, 28, 23, "#f0b429", "#ffe08a", "20")}<path d="M5 42 Q20 52 32 52 Q44 52 59 42 Q58 54 46 57 M12 54 L22 46 M24 58 L30 49 M52 53 L42 47 M40 58 L36 50" fill="none" stroke="#8a5a3b" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M50 6 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 Z M10 12 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2 Z" fill="#ffffff" ${linia(1.2)}/>`,
});

/** Rysunek jako samodzielny plik SVG (gra zamienia go na obrazek). */
export const obrazekRzeczy = (id) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${RZECZY[id]}</svg>`;
