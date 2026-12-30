// Event „Listy z Wysokiej Dziupli” — adresaci listów (Analiza 18, rozdz. 3): małe rysunki SVG 64 × 64 z konturem jak
// w całym Sowim Świecie. Ten sam rysunek widać w grze (postać czekająca na list) i na liście w Dziupli. Plik wczytują gry
// razem z event.js, dlatego jest tu tylko osiem prostych postaci; sceny rozmów są w grafiki.js.

const K = "#3b2f4a";
const LINIA = `stroke="${K}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"`;
const RUMIENIEC = "#ff9fb2";

// Dwoje wesołych oczu z odblaskami: środki (x1, y) i (x2, y).
const oczy = (x1, x2, y, r = 3.6) =>
  [x1, x2]
    .map(
      (x) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/><circle cx="${x + r * 0.32}" cy="${y - r * 0.36}" r="${(r * 0.36).toFixed(2)}" fill="#ffffff"/>`,
    )
    .join("");
const policzki = (x1, x2, y, rx = 3.6) =>
  `<ellipse cx="${x1}" cy="${y}" rx="${rx}" ry="${(rx * 0.6).toFixed(2)}" fill="${RUMIENIEC}"/><ellipse cx="${x2}" cy="${y}" rx="${rx}" ry="${(rx * 0.6).toFixed(2)}" fill="${RUMIENIEC}"/>`;

// Głowa sowy (sąsiadki): środek (x, y), kolor piór.
const sowka = (x, y, kolor) =>
  `<g transform="translate(${x} ${y})"><path d="M-9 -6 L-11 -15 L-3 -11 Z M9 -6 L11 -15 L3 -11 Z" fill="${kolor}" ${LINIA}/>
    <path d="M-11 14 C-13 -2 -9 -12 0 -12 C9 -12 13 -2 11 14 Z" fill="${kolor}" ${LINIA}/>
    <circle cx="-4.6" cy="-2" r="4.4" fill="#ffffff" stroke="${K}" stroke-width="1.6"/><circle cx="4.6" cy="-2" r="4.4" fill="#ffffff" stroke="${K}" stroke-width="1.6"/>
    <circle cx="-4" cy="-1.8" r="2" fill="${K}"/><circle cx="4" cy="-1.8" r="2" fill="${K}"/><path d="M-2 2 H2 L0 5.4 Z" fill="#f59e3b" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/></g>`;

/** Rysunki adresatów bez znacznika `<svg>`, po jednym na zadanie z event.js. */
export const ADRESACI = Object.freeze({
  // Pan Dymek z Pracu Pracu, wzruszony, że ktoś do niego napisał.
  dymek: `<path d="M14 5 H50 Q61 5 61 16 V37 Q61 48 50 48 H27 L14 60 L16.4 48 H14 Q3 48 3 37 V16 Q3 5 14 5 Z" fill="#e8465a" ${LINIA}/>
    <rect x="8.4" y="10.4" width="47.2" height="32.2" rx="8" fill="#ffffff"/>
    <path d="M17 17.4 Q21 14.6 25 16.4 M47 17.4 Q43 14.6 39 16.4" fill="none" ${LINIA}/>
    ${oczy(22, 42, 25.4, 4.8)}${policzki(15.4, 48.6, 33.4)}
    <path d="M27.4 33 Q32 39.4 36.6 33 Z" fill="#8a3b4f" ${LINIA}/>`,

  // Dzik, który je listy: szczecina, ryjek i dwa kiełki.
  dzik: `<path d="M12 24 C5 18 5 9 10 5 C17 7 21 13 21 19 Z M52 24 C59 18 59 9 54 5 C47 7 43 13 43 19 Z" fill="#8a6350" ${LINIA}/>
    <path d="M32 11 C49 11 58 23 58 37 C58 51 47 60 32 60 C17 60 6 51 6 37 C6 23 15 11 32 11 Z" fill="#a97b62" ${LINIA}/>
    <path d="M21 14 L24 5 L29 10 L32 2.6 L35 10 L40 5 L43 14 Q32 20 21 14 Z" fill="#5f4436" ${LINIA}/>
    ${oczy(20, 44, 30)}${policzki(13.6, 50.4, 38.4)}
    <ellipse cx="32" cy="43.4" rx="13" ry="9.6" fill="#e6b19c" ${LINIA}/>
    <ellipse cx="27.4" cy="42.6" rx="2" ry="3" fill="${K}"/><ellipse cx="36.6" cy="42.6" rx="2" ry="3" fill="${K}"/>
    <path d="M18.4 47 L16.6 40 Q21 41.4 22 46.4 Z M45.6 47 L47.4 40 Q43 41.4 42 46.4 Z" fill="#fffaf2" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>`,

  // Chmurka Kapka — wzrusza się i pada.
  chmurka: `<g fill="#5cc8e8" stroke="${K}" stroke-width="2" stroke-linejoin="round"><path d="M20 48 q4.6 6 0 9.6 q-4.6 -3.6 0 -9.6 Z M33 51 q4.6 6 0 9.6 q-4.6 -3.6 0 -9.6 Z M46 48 q4.6 6 0 9.6 q-4.6 -3.6 0 -9.6 Z"/></g>
    <path d="M16 46 C4 46 1 32 11 28 C9 16 23 10 30 17 C36 6 53 11 51 24 C63 25 63 45 49 46 Z" fill="#f4fbff" ${LINIA}/>
    <path d="M11 38 Q13 43 19 43 H46" fill="none" stroke="#c4e5f3" stroke-width="3" stroke-linecap="round"/>
    ${oczy(24, 41, 29, 3.8)}${policzki(17.6, 47.4, 35)}<path d="M28.6 34 Q32.5 38.6 36.4 34" fill="none" ${LINIA}/>`,

  // Złota Kózka z Sowich Ogrodów.
  kozka: `<path d="M25 18 C17 16 9 9 10 2.4 C16 7 25 6 30 14 Z M39 18 C47 16 55 9 54 2.4 C48 7 39 6 34 14 Z" fill="#c98a4b" ${LINIA}/>
    <path d="M17 13.6 L18.6 9.4 M22 15.4 L23.4 10 M47 13.6 L45.4 9.4 M42 15.4 L40.6 10" fill="none" stroke="${K}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M17 26 C10 21 3 24 3 30 C7 37 14 36 18 32 Z M47 26 C54 21 61 24 61 30 C57 37 50 36 46 32 Z" fill="#ffb3a1" ${LINIA}/>
    <path d="M26 49 L32 62.4 L38 49 Z" fill="#fff0b3" ${LINIA}/>
    <path d="M32 12 C43 12 50 20 48.6 31 C47 43 42 53 32 53 C22 53 17 43 15.4 31 C14 20 21 12 32 12 Z" fill="#ffd45e" ${LINIA}/>
    <path d="M22 15 Q24 23 29 20 Q33 26 37 20 Q41 22 42 15 Q32 6.6 22 15 Z" fill="#fff0b3" ${LINIA}/>
    ${oczy(24, 40, 31, 4)}${policzki(19.6, 44.4, 38.6)}
    <ellipse cx="32" cy="43.6" rx="9" ry="6.6" fill="#fff0b3"/><path d="M29.2 40.6 l1.3 1.7 M34.8 40.6 l-1.3 1.7" fill="none" stroke="${K}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M27 46 Q32 49.8 37 46" fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/>`,

  // Trzy sąsiadki z Łącz i Hoduj, podsłuchują zza ściany.
  sasiadki: `${sowka(14, 28, "#a8784f")}${sowka(50, 28, "#8f9bb8")}${sowka(32, 22, "#e7b45c")}
    <path d="M2 38 H62 V61 H2 Z" fill="#e9a58c" ${LINIA}/>
    <path d="M2 46 H62 M2 54 H62 M17 38 V46 M46 38 V46 M32 46 V54 M12 54 V61 M51 54 V61" fill="none" stroke="#c27c66" stroke-width="2.2"/>
    <path d="M2 38 H62" fill="none" ${LINIA}/>
    <g fill="#ffffff" stroke="${K}" stroke-width="1.8"><circle cx="9" cy="38" r="2.4"/><circle cx="19" cy="38" r="2.4"/><circle cx="45" cy="38" r="2.4"/><circle cx="55" cy="38" r="2.4"/></g>`,

  // Myszka, która mieszka pod kafelkiem, i kafelek na jej głowie.
  myszka: `<circle cx="13" cy="25" r="10.6" fill="#b9a7a0" ${LINIA}/><circle cx="51" cy="25" r="10.6" fill="#b9a7a0" ${LINIA}/>
    <circle cx="13" cy="25" r="5.6" fill="#ffc6d3"/><circle cx="51" cy="25" r="5.6" fill="#ffc6d3"/>
    <path d="M32 18 C46 18 53 28 52 39 C51 51 42 58 32 61 C22 58 13 51 12 39 C11 28 18 18 32 18 Z" fill="#cdbdb5" ${LINIA}/>
    ${oczy(23.6, 40.4, 38, 4.2)}${policzki(18.4, 45.6, 46)}
    <path d="M28.4 48 H35.6 L32 52.4 Z" fill="#ff7f9c" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M19 51 L8 49.6 M19.6 54 L9.6 56 M45 51 L56 49.6 M44.4 54 L54.4 56" fill="none" stroke="${K}" stroke-width="1.8" stroke-linecap="round"/>
    <g transform="rotate(-7 32 15)"><rect x="16" y="3" width="32" height="22" rx="6" fill="#6cc3f0" ${LINIA}/><path d="M22 8.6 H36" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/><path d="m32 11 1.7 3.4 3.8 .5 -2.8 2.6 .7 3.8 -3.4 -1.8 -3.4 1.8 .7 -3.8 -2.8 -2.6 3.8 -.5 Z" fill="#fff0b3"/></g>`,

  // Wujek Roman — humbak, który całe życie pisze listy.
  roman: `<path d="M49 25 C48 16 42 10 36 11 C38 16 42 20 45 23 C51 17 57 13 61 16.6 C60 23 56 27 51 29 Z" fill="#3a86b8" ${LINIA}/>
    <path d="M53 27 C57 44 47 59 28 59 C12 59 2 50 2 38 C2 26 13 19 26 20 C38 21 45 31 53 27 Z" fill="#3a86b8" ${LINIA}/>
    <path d="M3 41 C12 47 26 49 40 54 C36 57.4 32 59 28 59 C12 59 3.4 51 3 41 Z" fill="#dff5fb" ${LINIA}/>
    <path d="M9 48.4 Q18 53 29 55" fill="none" stroke="#9fd6e8" stroke-width="2" stroke-linecap="round"/>
    ${oczy(15, 15, 35, 3.6)}<ellipse cx="22.6" cy="41.4" rx="3.6" ry="2.2" fill="${RUMIENIEC}"/>
    <path d="M20 16 Q17 9 11 9 M20 16 Q22 8 28 7 M20 16 V5" fill="none" stroke="#5cc8e8" stroke-width="3" stroke-linecap="round"/>
    <path d="M34 47 C39 47 44 43 45 38 C38 37 33 41 34 47 Z" fill="#2f74a3" ${LINIA}/>`,

  // Babcia Uszatka z Sowiego Pupila: okulary, chustka i kłębek włóczki.
  babcia: `<path d="M14 15 L10 1.8 L24 8 Z M50 15 L54 1.8 L40 8 Z" fill="#c9c3d3" ${LINIA}/>
    <path d="M9 61 C3 32 9 6.6 32 6.6 C55 6.6 61 32 55 61 Z" fill="#c9c3d3" ${LINIA}/>
    <circle cx="23" cy="25" r="8.4" fill="#ffffff" ${LINIA}/><circle cx="41" cy="25" r="8.4" fill="#ffffff" ${LINIA}/>
    <path d="M30.6 23.6 Q32 22 33.4 23.6" fill="none" ${LINIA}/>${oczy(23.6, 40.4, 25.4, 3.6)}
    <path d="M28 31.6 H36 L32 38 Z" fill="#f59e3b" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>${policzki(14.6, 49.4, 34.6)}
    <path d="M8 42 C20 51 44 51 56 42 L56.6 53 C44 60 20 60 7.4 53 Z" fill="#ff6f91" ${LINIA}/>
    <circle cx="49" cy="54" r="8.4" fill="#8fdcaa" ${LINIA}/><path d="M43 51 Q49 47.6 55 52 M42.6 56 Q49 52 55.4 57" fill="none" stroke="#4fae78" stroke-width="2" stroke-linecap="round"/>`,
});

/** Skrzynka na listy Wujka Romana — stoi na ulicy Sowiogrodu; na daszku ma ogon humbaka. */
export const SKRZYNKA = `<path d="M28 40 H36 V61 H28 Z" fill="#a5774a" ${LINIA}/>
    <path d="M32 11 C31 6 26 2 21 3.4 C22 8 26 11 29 13 H35 C38 11 42 8 43 3.4 C38 2 33 6 32 11 Z" fill="#5cc8e8" ${LINIA}/>
    <path d="M8 42 V27 C8 18 14 13 22 13 H42 C50 13 56 18 56 27 V42 Z" fill="#3a86b8" ${LINIA}/>
    <path d="M8 42 V27 C8 18 13 13 19 13 C26 13 30 18 30 27 V42 Z" fill="#dff5fb" ${LINIA}/>
    <path d="M13 26 H25" fill="none" ${LINIA}/><path d="M12.6 25 V34 H25.4 V25" fill="#fff6e3" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/><path d="M12.6 25 L19 30.6 L25.4 25" fill="none" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="19" cy="30.4" r="2" fill="#a3324e"/>
    <path d="M44 28 V17 H54 V23 H47" fill="#e8465a" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="44" cy="29" r="2.4" fill="#ffc933" stroke="${K}" stroke-width="1.8"/>`;

/** Cały obrazek SVG (do gier: także na płótno, dlatego z `xmlns` i rozmiarem). */
export const obrazekGry = (rysunek) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${rysunek}</svg>`;
