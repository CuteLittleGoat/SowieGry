// Event „Pogotowie Duszkowe” — osiem duszków i Buurmistrz: małe rysunki SVG 64 × 64 z konturem jak w całym Sowim
// Świecie. Ten sam rysunek widać w grze (duszek do wytropienia), na strychu i w słoiku w Dziupli. Plik wczytują gry razem
// z event.js, dlatego są tu tylko postacie; sceny rozmów, strych i słoik są w grafiki.js.

const K = "#3b2f4a";
const LINIA = `stroke="${K}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"`;
const RUMIENIEC = "#ff9fb2";

// Dwoje oczu z odblaskami; `dx`, `dy` — w którą stronę patrzą.
const oczy = (x1, x2, y, r = 3.8) =>
  [x1, x2]
    .map(
      (x) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/><circle cx="${x + r * 0.32}" cy="${y - r * 0.36}" r="${(r * 0.38).toFixed(2)}" fill="#ffffff"/>`,
    )
    .join("");
const policzki = (x1, x2, y, rx = 3.8) =>
  `<ellipse cx="${x1}" cy="${y}" rx="${rx}" ry="${(rx * 0.62).toFixed(2)}" fill="${RUMIENIEC}"/><ellipse cx="${x2}" cy="${y}" rx="${rx}" ry="${(rx * 0.62).toFixed(2)}" fill="${RUMIENIEC}"/>`;

// Prześcieradełko: zaokrąglona główka, dwie łapki i falbanka na dole.
const cialo = (kolor, cien) => `
  <path d="M13 34 C6 33 2 37 3 42 C6 44 11 43 14 41 Z M51 34 C58 33 62 37 61 42 C58 44 53 43 50 41 Z" fill="${kolor}" ${LINIA}/>
  <path d="M12 54 V32 C12 17 20 9 32 9 C44 9 52 17 52 32 V54 Q48.6 61 44 55.6 Q40 50.6 36.4 56 Q32 62 27.6 56 Q24 50.6 20 55.6 Q15.4 61 12 54 Z" fill="${kolor}" ${LINIA}/>
  <path d="M46.4 24 C49 30 48.6 42 48.6 51" fill="none" stroke="${cien}" stroke-width="4" stroke-linecap="round"/>
  <path d="M19.6 22 Q22 16.6 27 15" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".9"/>`;

const NUTKA = (x, y) =>
  `<path d="M${x} ${y} v-8 l5 -1.6 v7.6" fill="none" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><circle cx="${x - 1.6}" cy="${y}" r="2" fill="${K}"/><circle cx="${x + 3.4}" cy="${y - 2}" r="2" fill="${K}"/>`;

// Kwiatek o pięciu płatkach.
const kwiatek = (x, y, r, kolor) =>
  `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288]
    .map(
      (kat) =>
        `<circle cx="0" cy="${-r}" r="${(r * 0.78).toFixed(1)}" fill="${kolor}" stroke="${K}" stroke-width="1.6" transform="rotate(${kat})"/>`,
    )
    .join("")}<circle r="${(r * 0.62).toFixed(1)}" fill="#ffd23f" stroke="${K}" stroke-width="1.6"/></g>`;

const serce = (x, y, skala, kolor = "#e8465a") =>
  `<path transform="translate(${x} ${y}) scale(${skala})" d="M0 3 C-5 -5 -12 1 -8 7 L0 14 L8 7 C12 1 5 -5 0 3 Z" fill="${kolor}" stroke="${K}" stroke-width="${(2.2 / skala).toFixed(1)}" stroke-linejoin="round"/>`;

/** Bułeczki osobno (na strychu lata każda sama): kajzerka, grahamka, bagietka. Każda w pudełku 64 × 64. */
export const BUULECZKI = Object.freeze({
  kajzerka: `<path d="M10 34 C9 18 19 10 32 10 C45 10 55 18 54 34 C54 42 52 50 50 56 Q45 60 41 55 Q36.6 50.6 32 55.6 Q27.4 50.6 23 55 Q19 60 14 56 C12 50 10 42 10 34 Z" fill="#f2bf6b" ${LINIA}/>
    <path d="M32 11 C30 17 26 19 20 18 M32 11 C37 15 38 20 35 25 M32 11 C39 11 44 14 45 20" fill="none" stroke="#c98a3b" stroke-width="2.8" stroke-linecap="round"/>
    ${oczy(24, 40, 34)}${policzki(17.6, 46.4, 41)}<path d="M28.4 40.6 Q32 44.8 35.6 40.6" fill="none" ${LINIA}/>`,
  grahamka: `<path d="M6 36 C6 22 17 14 32 14 C47 14 58 22 58 36 C58 42 57 48 55 53 Q49.6 58.6 45 53 Q38.6 47.6 32 53.6 Q25.4 47.6 19 53 Q14.4 58.6 9 53 C7 48 6 42 6 36 Z" fill="#b9793c" ${LINIA}/>
    <g fill="#f7dca4"><ellipse cx="20" cy="22.6" rx="2.6" ry="1.4" transform="rotate(-24 20 22.6)"/><ellipse cx="32" cy="19.4" rx="2.6" ry="1.4"/><ellipse cx="43" cy="22.4" rx="2.6" ry="1.4" transform="rotate(22 43 22.4)"/><ellipse cx="26" cy="26.4" rx="2.4" ry="1.3" transform="rotate(12 26 26.4)"/><ellipse cx="38" cy="26.4" rx="2.4" ry="1.3" transform="rotate(-12 38 26.4)"/></g>
    ${oczy(23, 41, 36)}${policzki(15.6, 48.4, 42.6)}<path d="M29 42 H35" fill="none" ${LINIA}/>`,
  bagietka: `<path d="M20 53 V20 C20 9 25 3 32 3 C39 3 44 9 44 20 V53 Q41.4 60.6 37.6 55.4 Q34.6 51 32 56 Q29.4 51 26.4 55.4 Q22.6 60.6 20 53 Z" fill="#e8a84c" ${LINIA}/>
    <path d="M26 12.6 L38 8.6 M25.6 19.6 L38.4 15.4" stroke="#fff0c8" stroke-width="3.6" stroke-linecap="round"/><path d="M26 45.6 L38 41.6" stroke="#fff0c8" stroke-width="3.6" stroke-linecap="round"/>
    ${oczy(27.4, 36.6, 27, 3.2)}${policzki(24.6, 39.4, 33, 2.6)}<circle cx="32" cy="34.4" r="2.6" fill="#8a3b4f" stroke="${K}" stroke-width="2"/>`,
});

/** Jeden kalosz Buutów (64 × 64) — do złapania osobno. */
export const KALOSZ = `<path d="M22 8 H42 V36 C42 40 46 41 52 43 C59 45.6 60 50 59.4 56 H22 Z" fill="#e8465a" ${LINIA}/>
  <path d="M22 8 H42 V15 H22 Z" fill="#ffd23f" ${LINIA}/><path d="M22 56 H59.4 V60 H22 Z" fill="#8a2f3f" ${LINIA}/><path d="M27.6 21 V44" stroke="#ff9aa6" stroke-width="3.4" stroke-linecap="round"/>
  <circle cx="33" cy="31" r="2.6" fill="${K}"/><circle cx="41" cy="33" r="2.6" fill="${K}"/><path d="M33 38.6 Q37 42 41 40" fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/>`;

/** Rysunki duszków bez znacznika `<svg>` (identyfikatory zadań z event.js). */
export const DUCHY = Object.freeze({
  // Buudzik: dwa dzwonki, młoteczek i tarcza na brzuszku, na której zawsze jest piąta rano.
  budzik: `<path d="M20 10 L15 5 M44 10 L49 5" ${LINIA}/>
    <path d="M9 16 C7 8 14 2 21 6 Z M55 16 C57 8 50 2 43 6 Z" fill="#ffd23f" ${LINIA}/><path d="M32 9 V3 M28 2.6 H36" ${LINIA}/>
    ${cialo("#fff0a8", "#f2cf5f")}
    ${oczy(24.6, 39.4, 24)}${policzki(18, 46, 29.6)}<path d="M29.6 28.6 Q32 31.4 34.4 28.6" fill="none" ${LINIA}/>
    <circle cx="32" cy="42" r="9.4" fill="#ffffff" stroke="${K}" stroke-width="2.4"/><path d="M32 42 L28.6 47.6 M32 42 V35.6" fill="none" stroke="#e8465a" stroke-width="2.6" stroke-linecap="round"/><circle cx="32" cy="42" r="1.6" fill="${K}"/>`,

  // Buusola: igła pokazuje jedno, oczy patrzą drugie, a czapka przewodnika trzecie.
  busola: `${cialo("#bff0d8", "#8fd8b8")}
    <path d="M15 17 C18 5 44 3 49 14 L52 20 Q32 11 13 22 Z" fill="#2f8f88" ${LINIA}/><path d="M50 17 L59 21 Q55 25 48 22 Z" fill="#20665f" ${LINIA}/><circle cx="31" cy="10.6" r="2.6" fill="#ffd23f" stroke="${K}" stroke-width="1.6"/>
    <circle cx="25" cy="27" r="6" fill="#ffffff" stroke="${K}" stroke-width="2.2"/><circle cx="39" cy="27" r="6" fill="#ffffff" stroke="${K}" stroke-width="2.2"/><circle cx="22.6" cy="26.4" r="2.8" fill="${K}"/><circle cx="41.6" cy="28.6" r="2.8" fill="${K}"/>
    ${policzki(17.6, 46.6, 33.6, 3.2)}
    <circle cx="32" cy="44" r="8.6" fill="#ffffff" stroke="${K}" stroke-width="2.4"/><path d="M32 44 L36.4 38.4 L34 45.6 Z" fill="#e8465a" stroke="${K}" stroke-width="1.2" stroke-linejoin="round"/><path d="M32 44 L27.6 49.6 L30 42.4 Z" fill="#8fd3ff" stroke="${K}" stroke-width="1.2" stroke-linejoin="round"/>`,

  // Buurza: mała groźna chmura, która boi się własnych grzmotów.
  burza: `<path d="M22 47 L15 57 L21 56 L18 63 L28 52 L22.4 53 L27 46 Z" fill="#ffd23f" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>
    <g fill="#5cc8e8" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"><path d="M38 50 q4 5.4 0 8.6 q-4 -3.2 0 -8.6 Z M48 48 q4 5.4 0 8.6 q-4 -3.2 0 -8.6 Z"/></g>
    <path d="M14 48 C2 48 0 33 9 29 C5 16 20 9 28 16 C34 4 53 8 51 23 C63 24 64 44 51 47 Q46 51 41 47.6 Q35 52 29 48 Q21 51.4 14 48 Z" fill="#b3a6dd" ${LINIA}/>
    <path d="M12 41 Q16 44.6 22 44" fill="none" stroke="#8f80c4" stroke-width="3" stroke-linecap="round"/><path d="M28 17.6 Q33 10.6 41 12.6" fill="none" stroke="#e3dcfa" stroke-width="3" stroke-linecap="round"/>
    <path d="M18.6 22.6 L26.4 25 M44.4 22.6 L36.6 25" fill="none" ${LINIA}/>${oczy(24, 39, 31, 4.2)}${policzki(16.6, 46.4, 37.6)}
    <path d="M26.6 40 q2.4 -3 4.8 0 q2.4 3 4.8 0" fill="none" ${LINIA}/>`,

  // Buurak: udaje buraka tak dobrze, że sam się nabrał.
  burak: `<path d="M27 14 C18 11 12 3 15 -1 C24 0 29 6 31 12 Z M37 14 C46 11 52 3 49 -1 C40 0 35 6 33 12 Z" fill="#7cc46a" ${LINIA}/><path d="M32 14 C28 8 28 2 32 -2 C36 2 36 8 32 14 Z" fill="#9be08a" ${LINIA}/>
    <path d="M17 4 L25 11 M47 4 L39 11 M32 2 V12" stroke="#c4527f" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M10 33 C4 31 1 35 2 40 C5 42 9 41 12 39 Z M54 33 C60 31 63 35 62 40 C59 42 55 41 52 39 Z" fill="#c4527f" ${LINIA}/>
    <path d="M32 12 C46 12 55 21 55 33 C55 45 45 52 38 55 C36 59 34 61 32 64 C30 61 28 59 26 55 C19 52 9 45 9 33 C9 21 18 12 32 12 Z" fill="#c4527f" ${LINIA}/>
    <path d="M48 24 C51 32 48 41 41 46" fill="none" stroke="#9a3862" stroke-width="3.6" stroke-linecap="round"/><path d="M16 27 Q18.4 20.4 25 18" fill="none" stroke="#e88fb2" stroke-width="3.2" stroke-linecap="round"/>
    ${oczy(24, 40, 32, 4.2)}${policzki(17, 47, 39.4)}<path d="M28 40 Q32 44.6 36 40" fill="none" ${LINIA}/>`,

  // Buukiet: ma alergię na własne kwiatki.
  bukiet: `${cialo("#ffd3e2", "#f2a9c4")}
    <path d="M14 20 Q10 13 15 9 M50 20 Q54 13 49 9" fill="none" stroke="#5fae5a" stroke-width="3.4" stroke-linecap="round"/>
    ${kwiatek(17, 13, 4.4, "#8fd3ff")}${kwiatek(32, 8.4, 5, "#ffffff")}${kwiatek(47, 13, 4.4, "#c9a6f2")}${kwiatek(24.4, 7.4, 3.6, "#ff9f6b")}${kwiatek(39.8, 7.4, 3.6, "#ffe066")}
    <path d="M20 29 Q24 25.6 28 29 M36 29 Q40 25.6 44 29" fill="none" ${LINIA}/>${policzki(18.6, 45.4, 35.4)}
    <circle cx="32" cy="35" r="4" fill="#ff6f86" stroke="${K}" stroke-width="2.2"/><circle cx="30.8" cy="33.8" r="1.1" fill="#ffffff"/><path d="M27.6 43.4 Q32 40 36.4 43.4 Q32 48.6 27.6 43.4 Z" fill="#8a3b4f" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>`,

  // Buułeczki: zawsze we trzy.
  buleczki: `<g transform="translate(20 -2) scale(.62)">${BUULECZKI.bagietka}</g><g transform="translate(-1 22) scale(.62)">${BUULECZKI.kajzerka}</g><g transform="translate(27 22) scale(.6)">${BUULECZKI.grahamka}</g>`,

  // Buuty: para kaloszy, a w nich ktoś, komu bardzo wesoło.
  buty: `<g transform="translate(2 -2)"><path d="M12 42 V26 C12 12 19 4 30 4 C41 4 48 12 48 26 V42 Z" fill="#e6f1ff" ${LINIA}/><path d="M42.6 17 C45 24 44.6 32 44.6 38" fill="none" stroke="#b9d2ee" stroke-width="3.6" stroke-linecap="round"/><path d="M18.6 17 Q21 11.6 26 10" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      <path d="M19 22.6 Q22.6 18.4 26.2 22.6 M33.8 22.6 Q37.4 18.4 41 22.6" fill="none" ${LINIA}/>${policzki(17.6, 42.4, 28.4)}<path d="M25.4 26.6 Q30 34.6 34.6 26.6 Z" fill="#8a3b4f" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/></g>
    <g transform="translate(-2.4 33) scale(.52)">${KALOSZ}</g><g transform="translate(27.4 33) scale(.52)">${KALOSZ}</g>`,

  // Buuziak: przyleciał, żeby dać buziaka. Każdemu.
  buziak: `${cialo("#ffb3c6", "#f28aa6")}
    <path d="M19 26 Q23.4 21.6 27.8 26 M36.2 26 Q40.6 21.6 45 26" fill="none" ${LINIA}/>${policzki(18.4, 45.6, 33, 4.6)}
    <path d="M32 33.4 C28.6 29.6 24.6 32 26.4 35.4 C24.6 38.8 28.6 41.4 32 37.6 C35.4 41.4 39.4 38.8 37.6 35.4 C39.4 32 35.4 29.6 32 33.4 Z" fill="#e8465a" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>
    ${serce(53, 7, 0.62)}${serce(9, 11, 0.44, "#ff7f98")}`,
});

/** Buurmistrz strychu (128 × 128): cylinder, monokl, łańcuch z klucza do strychu i szarfa. */
export const BUURMISTRZ = `
  <path d="M22 70 C10 68 3 75 5 84 C11 88 20 86 25 82 Z M106 70 C118 68 125 75 123 84 C117 88 108 86 103 82 Z" fill="#dfeaff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M20 110 V66 C20 40 38 26 64 26 C90 26 108 40 108 66 V110 Q101 124 92 112 Q83 102 74 113 Q64 125 54 113 Q45 102 36 112 Q27 124 20 110 Z" fill="#dfeaff" stroke="${K}" stroke-width="4.4" stroke-linejoin="round"/>
  <path d="M98 52 C103 66 102 90 102 104" fill="none" stroke="#b7c9ee" stroke-width="7" stroke-linecap="round"/><path d="M32 50 Q37 40 47 36" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
  <path d="M27 92 L95 62 L103 72 L31 105 Z" fill="#a3324e" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M31 95.6 L97 66.4" stroke="#ffd23f" stroke-width="2.6"/>
  <text transform="translate(67 86.4) rotate(-24)" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="11.4" fill="#ffffff">STRYCH</text>
  <g stroke="${K}" stroke-width="3.6" stroke-linejoin="round"><path d="M40 2 H88 L85 26 H43 Z" fill="#4d4368"/><path d="M42 18 H86 L85 26 H43 Z" fill="#a3324e" stroke-width="3"/><path d="M30 26 H98 Q100 33 92 33 H36 Q28 33 30 26 Z" fill="#4d4368"/></g>
  <circle cx="48" cy="55" r="8" fill="${K}"/><circle cx="51" cy="52" r="2.8" fill="#ffffff"/><circle cx="82" cy="55" r="8" fill="${K}"/><circle cx="85" cy="52" r="2.8" fill="#ffffff"/>
  <circle cx="82" cy="55" r="12.6" fill="#ffffff" fill-opacity=".25" stroke="#e0a63a" stroke-width="3"/><path d="M93 62 Q99 74 94 84" fill="none" stroke="#e0a63a" stroke-width="2" stroke-dasharray="3 3"/>
  <ellipse cx="38" cy="66" rx="6.4" ry="4" fill="${RUMIENIEC}"/><ellipse cx="94" cy="69" rx="5.4" ry="3.6" fill="${RUMIENIEC}"/>
  <path d="M65 65 C58 60 49 64 46 71 C54 74 61 73 65 69 C69 73 76 74 84 71 C81 64 72 60 65 65 Z" fill="#8f9cc4" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/>`;

const obrazek = (tresc, bok = 64) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -4 ${bok + 4} ${bok + 6}" width="${bok}" height="${bok}">${tresc}</svg>`;

/** Duszek jako samodzielny obrazek SVG (do pokazania w grze na płótnie). */
export const obrazekDuszka = (id) => obrazek(DUCHY[id]);

export { serce };
