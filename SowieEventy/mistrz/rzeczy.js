// Event „Krytyczne Hu-hu” — rysunki rzeczy porwanych przez przeciąg (siatka 64 × 64): cztery podręczniki, kostki, wiadro, cola,
// właz schronu i złota k20 w gniazdku. Osobny mały plik, bo pokazują je gry (event.js) i Dziupla (grafiki.js). Okładki są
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
  "zlota-k20": `<path d="M8 44 Q6 60 32 61 Q58 60 56 44 Q46 52 32 52 Q18 52 8 44 Z" fill="#c99a5c" ${linia(3)}/>${k20(32, 28, 23, "#f0b429", "#ffe08a", "20")}<path d="M5 42 Q20 52 32 52 Q44 52 59 42 Q58 54 46 57 M12 54 L22 46 M24 58 L30 49 M52 53 L42 47 M40 58 L36 50" fill="none" stroke="#8a5a3b" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M50 6 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 Z M10 12 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2 Z" fill="#ffffff" ${linia(1.2)}/>`,
});

/** Rysunek jako samodzielny plik SVG (gra zamienia go na obrazek). */
export const obrazekRzeczy = (id) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${RZECZY[id]}</svg>`;
