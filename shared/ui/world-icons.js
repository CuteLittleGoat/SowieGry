// Rysowane ikonki Sowiego Świata dla gier, menu i Dziupli (zadanie 6.12, 2026-12-21 — „ikonki SVG zamiast emoji”):
// każda to tekst SVG 40 × 40 bez plików (bez pobrań) — kontur #3b2f4a, zaokrąglone łączenia, pastelowe kolory
// (te same tokeny co ikonki Sowiego Butiku, shared/dziupla/butik-icons.js) i biały błysk. Klasa `sowie-world-icon`
// (rozmiar w shared/ui/ui.css: 1,25 em, w tekście `is-inline` — 1,1 em). Ikonka nie ma własnego opisu: obok zawsze stoi
// napis albo opis ma przycisk (`aria-hidden`). Sówka i oczko mają kopie w shared/password-gate.js (klasyczny skrypt
// ekranu hasła nie importuje modułów) — zgodność pilnuje tests/unit/ikonki-swiata.test.mjs.
import { OWL_PALETTE as OWL } from "../world/species.js";

const K = "#3b2f4a";

const C = Object.freeze({
  gold: "#f4c542",
  goldD: "#d99a1e",
  pink: "#ff6f91",
  pinkL: "#ffc2d1",
  blue: "#4d9de0",
  sky: "#bfe9ff",
  violet: "#9b6ddb",
  lavender: "#c9a7f0",
  green: "#3fae6a",
  greenL: "#8fdcaa",
  wood: "#c98a4f",
  woodD: "#a8743f",
  soil: "#8a5a3b",
  clay: "#e98a5b",
  clayD: "#c96a3f",
  whale: "#3e5f8a",
  whaleL: "#c9d9ea",
  silver: "#d5dde6",
  amic: "#d9303e",
  amicG: "#2fa84f",
  grey: "#7d7590",
  greyL: "#c9c3d3",
  glass: "#dff5fb",
  seed: "#b07a4a",
  seedL: "#e0b07a",
});

/** Zaokrąglenie do 0,01 (krótszy tekst SVG). */
const r1 = (value) => Math.round(value * 100) / 100;

/** Ścieżka gwiazdki pięcioramiennej (środek, promień zewnętrzny; wewnętrzny 0,45 — jak w Sowim Butiku). */
function starPath(cx, cy, r, inner = 0.45) {
  const points = [];
  for (let index = 0; index < 10; index += 1) {
    const radius = index % 2 ? r * inner : r;
    const angle = -Math.PI / 2 + (index * Math.PI) / 5;
    points.push(`${r1(cx + radius * Math.cos(angle))} ${r1(cy + radius * Math.sin(angle))}`);
  }
  return `M${points.join(" L")} Z`;
}

/** Biały błysk (przechylona elipsa). */
const shine = (x, y, rx = 2.4, ry = 1.2, angle = -25) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${x} ${y})" fill="#fff" opacity=".85"/>`;

/** Linia z konturem: gruba ciemna pod spodem i węższa kolorowa na wierzchu (fale dźwięku, krzyżyk). */
const rod = (d, color, width = 2.6) =>
  `<path d="${d}" fill="none" stroke="${K}" stroke-width="${width + 2.4}"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;

// Głośnik (przycisk muzyki w menu dema): lawendowa skrzynka i fioletowy lejek z błyskiem.
const speaker = `<rect x="4.6" y="14.6" width="9" height="10.8" rx="2.4" fill="${C.lavender}" stroke="${K}" stroke-width="2"/>
  <path d="M13.4 15 L22 8.2 Q24.4 6.8 24.4 9.6 V30.4 Q24.4 33.2 22 31.8 L13.4 25 Z" fill="${C.violet}" stroke="${K}" stroke-width="2"/>
  ${shine(18.4, 13.6, 2.4, 1.1, -40)}`;

// Główka Sówki (z przodu): ta sama co Sówka-maskotka w Sowim Butiku (owlHead w shared/dziupla/butik-icons.js, siatka
// 44 × 44 zmniejszona do 40 × 40) i biały błysk na czubku głowy.
const owl = `<g transform="scale(.909)">
  <path d="M9 15 L6 4 Q12 6 16 11 Z M35 15 L38 4 Q32 6 28 11 Z" fill="${OWL.dark}" stroke="${K}" stroke-width="2.4"/>
  <circle cx="22" cy="24" r="17" fill="${OWL.body}" stroke="${K}" stroke-width="2.8"/>
  <ellipse cx="22" cy="35" rx="9" ry="5.5" fill="${OWL.belly}"/>
  <path d="M22 17 C17 12 9 13 9 21 C9 28 17 30 22 26 C27 30 35 28 35 21 C35 13 27 12 22 17 Z" fill="${OWL.face}"/>
  <circle cx="16" cy="21" r="3.6" fill="#fff" stroke="${K}" stroke-width="1.6"/>
  <circle cx="28" cy="21" r="3.6" fill="#fff" stroke="${K}" stroke-width="1.6"/>
  <circle cx="16.6" cy="21.4" r="1.7" fill="${K}"/><circle cx="28.6" cy="21.4" r="1.7" fill="${K}"/>
  <path d="M20 26 L24 26 L22 30 Z" fill="${OWL.beak}" stroke="${K}" stroke-width="1.3"/>
  <circle cx="12.5" cy="27" r="2.2" fill="#ff9fb2" opacity=".7"/><circle cx="31.5" cy="27" r="2.2" fill="#ff9fb2" opacity=".7"/>
  </g>${shine(14.2, 9.6, 2.6, 1.2, -30)}`;

// Daszek Kramu: pięć zaokrąglonych pasków na zmianę różowych i białych, z falbanką u dołu.
const awning = [0, 1, 2, 3, 4]
  .map((index) => {
    const x0 = r1(4.4 + index * 6.24);
    const x1 = r1(x0 + 6.24);
    const xm = r1((x0 + x1) / 2);
    return `<path d="M${x0} 6.4 H${x1} V12.4 Q${xm} 16.6 ${x0} 12.4 Z" fill="${index % 2 ? "#fff" : C.pink}" stroke="${K}" stroke-width="1.6"/>`;
  })
  .join("");

// Sowia doniczka: terakotowa doniczka z sowimi oczkami i dziobkiem, w niej kiełek (dwa listki).
const owlPot = `<path d="M20 19 Q19.6 12 15.4 9.6 Q11 7.4 8.6 10.4 Q12.4 14.6 19.2 15.4" fill="${C.greenL}" stroke="${K}" stroke-width="1.8"/>
  <path d="M20 19 Q20.6 10.6 26 7.4 Q31 5 33 8.4 Q28.8 13.2 20.6 14" fill="${C.green}" stroke="${K}" stroke-width="1.8"/>
  <path d="M20 21 V12" fill="none" stroke="${K}" stroke-width="2"/>
  <path d="M8.4 21.6 H31.6 L28.8 36 Q28.4 37.6 26.6 37.6 H13.4 Q11.6 37.6 11.2 36 Z" fill="${C.clay}" stroke="${K}" stroke-width="2.2"/>
  <rect x="6.6" y="18.4" width="26.8" height="5.4" rx="2.2" fill="${C.clayD}" stroke="${K}" stroke-width="2.2"/>
  <circle cx="16.2" cy="29" r="2.8" fill="#fff" stroke="${K}" stroke-width="1.4"/><circle cx="23.8" cy="29" r="2.8" fill="#fff" stroke="${K}" stroke-width="1.4"/>
  <circle cx="16.6" cy="29.3" r="1.3" fill="${K}"/><circle cx="24.2" cy="29.3" r="1.3" fill="${K}"/>
  <path d="M18.6 32 H21.4 L20 34.4 Z" fill="${C.gold}" stroke="${K}" stroke-width="1"/>${shine(11.6, 20.4, 2.4, 0.9, -8)}`;

// Główka kózki z przodu (jak `goatHead` w Sowim Butiku, shared/dziupla/butik-icons.js — siatka 40 × 40): rogi, uszy,
// pyszczek, bródka, oczka i błysk; kolory sierści, rogów, uszu, wnętrza uszu i pyszczka.
const goatHead = ({ fill, horn, ear, inner, muzzle }) => `<g stroke="${K}" stroke-width="2">
  <path d="M14.5 11 Q10 3.5 15 1.6 Q14.6 6 17.6 9.6 Z" fill="${horn}"/><path d="M25.5 11 Q30 3.5 25 1.6 Q25.4 6 22.4 9.6 Z" fill="${horn}"/>
  <ellipse cx="8.6" cy="16" rx="5.6" ry="2.8" transform="rotate(18 8.6 16)" fill="${ear}"/>
  <ellipse cx="31.4" cy="16" rx="5.6" ry="2.8" transform="rotate(-18 31.4 16)" fill="${ear}"/>
  <path d="M18.4 32 L20 38 L21.6 32 Z" fill="${fill}"/>
  <path d="M12 13.5 Q12 8.6 20 8.6 Q28 8.6 28 13.5 L27.2 26 Q26.4 33.4 20 33.4 Q13.6 33.4 12.8 26 Z" fill="${fill}"/>
  <ellipse cx="20" cy="28.2" rx="5" ry="3.6" fill="${muzzle}" stroke-width="1.5"/></g>
  <ellipse cx="8.4" cy="16" rx="3" ry="1.1" transform="rotate(18 8.4 16)" fill="${inner}"/>
  <ellipse cx="31.6" cy="16" rx="3" ry="1.1" transform="rotate(-18 31.6 16)" fill="${inner}"/>
  <circle cx="16.2" cy="18.6" r="1.8" fill="${K}"/><circle cx="23.8" cy="18.6" r="1.8" fill="${K}"/>
  <circle cx="15.7" cy="18" r=".6" fill="#fff"/><circle cx="23.3" cy="18" r=".6" fill="#fff"/>
  <circle cx="18.4" cy="28" r=".8" fill="${K}"/><circle cx="21.6" cy="28" r=".8" fill="${K}"/>${shine(15.5, 12, 2.2, 1)}`;

/** Iskierka (czteroramienna gwiazdka) w (x, y) o promieniu r. */
const sparkle = (x, y, r, fill = "#fff") =>
  `<path d="M${x} ${r1(y - r)} Q${r1(x + r * 0.18)} ${r1(y - r * 0.18)} ${r1(x + r)} ${y} Q${r1(x + r * 0.18)} ${r1(y + r * 0.18)} ${x} ${r1(y + r)} Q${r1(x - r * 0.18)} ${r1(y + r * 0.18)} ${r1(x - r)} ${y} Q${r1(x - r * 0.18)} ${r1(y - r * 0.18)} ${x} ${r1(y - r)} Z" fill="${fill}" stroke="${K}" stroke-width="1.2"/>`;

// Rzęsy oczka: trzy krótkie kreski (u góry przy otwartym oku, u dołu przy zamkniętym).
const lashes = (d) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="2.2"/>`;

const ICONS = {
  // Muzyka włączona: głośnik i dwie błękitne fale dźwięku.
  glosnik: `${speaker}${rod("M28.6 14.6 Q31.8 20 28.6 25.4", C.sky)}${rod("M32.6 10.2 Q38.4 20 32.6 29.8", C.blue, 2.4)}`,
  // Muzyka wyłączona: głośnik i różowy krzyżyk.
  "glosnik-cichy": `${speaker}${rod("M28.6 15.4 L36.4 24.6 M36.4 15.4 L28.6 24.6", C.pink)}`,
  // Sówka (ekran „Hasło sowy”, sówka „Wczytuję postęp…”, okno „Nowszy postęp”).
  sowka: owl,
  // Oczko otwarte (przycisk „Pokaż hasło”): białe oko z niebieską tęczówką, źrenicą, błyskiem i rzęsami.
  oko: `${lashes("M12.4 12 L10.6 8.2 M20 10 V5.8 M27.6 12 L29.4 8.2")}
  <path d="M3.4 21 Q20 6 36.6 21 Q20 34 3.4 21 Z" fill="#fff" stroke="${K}" stroke-width="2.2"/>
  <circle cx="20" cy="20.6" r="7" fill="${C.blue}" stroke="${K}" stroke-width="2"/>
  <circle cx="20" cy="20.6" r="3.2" fill="${K}"/>${shine(17.4, 17.8, 1.9, 1.3, -30)}`,
  // Oczko zamknięte (przycisk „Ukryj hasło”, gdy hasło widać): lawendowa kopułka powieki z błyskiem i rzęsami w dół.
  "oko-zamkniete": `${lashes("M11.7 24 L9.6 28.2 M20 25 V29.8 M28.3 24 L30.4 28.2")}
  <path d="M3.4 21 Q20 3.6 36.6 21 Q20 29 3.4 21 Z" fill="${C.lavender}" stroke="${K}" stroke-width="2.2"/>
  ${shine(13.6, 14.2, 3, 1.3, -32)}`,
  // Liść (od części I3 — portfel liści w Łącz i Hoduj): zielony liść z żyłką, ogonkiem i błyskiem.
  lisc: `<path d="M7.6 33.4 Q5 17 19 9 Q29 3.6 34.6 5.4 Q36.4 11 31 21 Q23 35.6 7.6 33.4 Z" fill="${C.green}" stroke="${K}" stroke-width="2.2"/>
  <path d="M8.6 32.4 Q18 22 30.6 9.4 M15.4 25.4 Q14.6 20.4 15.8 16.6 M21.4 19.4 Q26 19.4 29.4 17.4" fill="none" stroke="${C.greenL}" stroke-width="1.8"/>
  <path d="M8.6 32.4 L4.4 36.6" fill="none" stroke="${K}" stroke-width="2.4"/>${shine(22, 11.6, 3, 1.2, -32)}`,
  // Gwiazdka (I3 — portfel gwiazdek odnowy): złota gwiazdka z konturem i błyskiem.
  gwiazdka: `<path d="${starPath(20, 21.4, 17.4)}" fill="${C.gold}" stroke="${K}" stroke-width="2.2"/>
  <path d="${starPath(20, 22.4, 7.6)}" fill="#ffe08a"/>${shine(15.6, 14.6, 2.4, 1.2, -30)}`,
  // Kłódka (I3 — zamknięte pomieszczenie): srebrny pałąk, złoty korpus z dziurką od klucza.
  klodka: `<path d="M12.6 19 V13.4 Q12.6 5.4 20 5.4 Q27.4 5.4 27.4 13.4 V19" fill="none" stroke="${K}" stroke-width="6.2"/>
  <path d="M12.6 19 V13.4 Q12.6 5.4 20 5.4 Q27.4 5.4 27.4 13.4 V19" fill="none" stroke="${C.silver}" stroke-width="2.6"/>
  <rect x="7.6" y="17.6" width="24.8" height="18.4" rx="4.4" fill="${C.gold}" stroke="${K}" stroke-width="2.2"/>
  <circle cx="20" cy="25" r="2.8" fill="${K}"/><path d="M18.8 26 L18 31 H22 L21.2 26 Z" fill="${K}"/>${shine(12.6, 21.4, 2.6, 1.1, -20)}`,
  // Humbak (I3 — Basen Humbaka): granatowy humbak z boku (jak w Sowim Butiku, patrzy w lewo) z fontanną wody.
  humbak: `<path d="M11.6 14.6 Q10 9.8 6.8 8.8 M11.6 14.6 Q13 9.6 16.6 8.4 M11.6 14.6 V7.8" fill="none" stroke="${K}" stroke-width="4"/>
  <path d="M11.6 14.6 Q10 9.8 6.8 8.8 M11.6 14.6 Q13 9.6 16.6 8.4 M11.6 14.6 V7.8" fill="none" stroke="${C.sky}" stroke-width="1.8"/>
  <g transform="translate(1 13) scale(.86)">
  <path d="M2.6 13 Q3.6 5.8 16 5.4 Q30 5 36 11 L42.4 6.4 Q42.8 12 40.2 14 Q42.8 16 42.4 21.4 L36 16.6 Q31 21 18 21 Q4.6 20.6 2.6 13 Z" fill="${C.whale}" stroke="${K}" stroke-width="2.2"/>
  <path d="M5 15.4 Q11 19.6 22 19.8 M7 14.6 Q13 17.6 22 17.8" fill="none" stroke="${C.whaleL}" stroke-width="1.3"/>
  <path d="M17 16.8 Q16 23.4 9 24.6 Q12.2 21.2 13 16.8 Z" fill="${C.whaleL}" stroke="${K}" stroke-width="1.8"/>
  <circle cx="9.6" cy="12.6" r="1.6" fill="#fff"/><circle cx="9.9" cy="12.8" r=".9" fill="${K}"/>
  <ellipse cx="16" cy="8.4" rx="3.6" ry="1.2" fill="#fff" opacity=".55"/></g>`,
  // Kram (I3 — Kram ogrodnika): budka z różowo-białym daszkiem w paski, drewniana lada i dwie doniczki z listkami.
  kram: `<path d="M9 18 V36 M31 18 V36" fill="none" stroke="${K}" stroke-width="2.4"/>
  <rect x="5.6" y="27.4" width="28.8" height="8.6" rx="1.8" fill="${C.wood}" stroke="${K}" stroke-width="2.2"/>
  <path d="M9 31.4 H31" fill="none" stroke="${C.woodD}" stroke-width="1.6"/>
  <path d="M13.2 21 Q12 17.4 14.4 16.6 Q16.2 18.4 15 21 M25.6 21 Q24.6 17.2 27 16.6 Q28.6 18.6 27.4 21" fill="${C.green}" stroke="${K}" stroke-width="1.4"/>
  <path d="M11.6 21 H16.8 L16 27.4 H12.4 Z M24 21 H29.2 L28.4 27.4 H24.8 Z" fill="${C.clay}" stroke="${K}" stroke-width="1.6"/>
  ${awning}
  ${shine(8.6, 8.4, 1.8, 0.8, -10)}`,
  // Sowia doniczka (I3 — przycisk doniczki w Łącz i Hoduj): doniczka z sowimi oczkami i kiełkiem.
  doniczka: owlPot,
  // Kompost (I3 — przycisk kompostownika): drewniana skrzynka z deskami, ziemią i dwoma listkami.
  kompost: `<path d="M12.6 15.4 Q10 9.4 13.4 6.6 Q17.6 9 16 15.4 M22.6 15.4 Q23.6 8.8 29 8 Q30.4 12.6 25.6 15.6" fill="${C.green}" stroke="${K}" stroke-width="1.8"/>
  <path d="M7 16.6 Q20 10.6 33 16.6 Z" fill="${C.soil}" stroke="${K}" stroke-width="2"/>
  <rect x="6" y="16" width="28" height="20.4" rx="2.4" fill="${C.wood}" stroke="${K}" stroke-width="2.2"/>
  <path d="M6.6 22.8 H33.4 M6.6 29.6 H33.4" fill="none" stroke="${K}" stroke-width="1.8"/>
  <path d="M10 19.4 H17 M22 26.2 H29 M11 33 H18" fill="none" stroke="${C.woodD}" stroke-width="1.6"/>
  ${shine(10.4, 18.4, 2.2, 0.8, -6)}`,
  // Telefon wyciszony (I4 — „Odrzuć” telefon Pracu Pracu w Sowich Ogrodach): lawendowy telefon z białym ekranem
  // i biało-różowy znak zakazu w rogu.
  "telefon-cichy": `<rect x="8.6" y="3.4" width="17" height="31.2" rx="4.4" fill="${C.lavender}" stroke="${K}" stroke-width="2.2"/>
  <rect x="11.4" y="8.4" width="11.4" height="19.4" rx="2" fill="#fff" stroke="${K}" stroke-width="1.6"/>
  <path d="M14.6 5.8 H19.6" fill="none" stroke="${K}" stroke-width="1.6"/><circle cx="17.1" cy="31.2" r="1.5" fill="#fff" stroke="${K}" stroke-width="1.2"/>
  ${shine(12.6, 6.4, 1.6, 0.7, -10)}
  <circle cx="28.4" cy="27.6" r="9" fill="#fff" stroke="${K}" stroke-width="2"/>
  ${rod("M22.6 21.8 L34.2 33.4", C.pink, 2.8)}<circle cx="28.4" cy="27.6" r="6.4" fill="none" stroke="${C.pink}" stroke-width="2.8"/>`,
  // Ciężarówka Amic (I4 — „Przegoń” w Sowich Ogrodach): cysterna jak na planszy — czerwona kabina z szybką, biały
  // zbiornik z czerwonymi końcami i zielonym paskiem, szare koła.
  ciezarowka: `<rect x="11.4" y="24" width="27" height="3.4" rx="1.2" fill="${C.grey}" stroke="${K}" stroke-width="1.6"/>
  <rect x="12.6" y="11.4" width="25.8" height="13" rx="6.5" fill="#fff" stroke="${K}" stroke-width="2"/>
  <path d="M17 11.8 Q13 12.2 13 17.9 Q13 23.6 17 24 Z M34.8 11.8 Q38 12.4 38 17.9 Q38 23.4 34.8 24 Z" fill="${C.amic}"/>
  <path d="M13.2 20.6 H37.8" fill="none" stroke="${C.amicG}" stroke-width="2"/>
  <rect x="12.6" y="11.4" width="25.8" height="13" rx="6.5" fill="none" stroke="${K}" stroke-width="2"/>
  <path d="M17 11.8 V24 M34.8 11.8 V24" fill="none" stroke="${K}" stroke-width="1.4"/>
  <path d="M2.4 28.4 V18.6 Q2.4 13.4 7.4 13 L9.8 12.8 Q12.4 12.8 12.4 15.4 V28.4 Z" fill="${C.amic}" stroke="${K}" stroke-width="2"/>
  <path d="M4.6 18.8 Q4.6 15.6 7.8 15.4 L10.2 15.2 V19.4 Z" fill="${C.glass}" stroke="${K}" stroke-width="1.3"/>
  <rect x="1.4" y="26" width="13.6" height="3" rx="1" fill="${C.greyL}" stroke="${K}" stroke-width="1.4"/>
  <circle cx="7.4" cy="30.2" r="3.7" fill="${C.grey}" stroke="${K}" stroke-width="1.8"/><circle cx="24.4" cy="30.2" r="3.7" fill="${C.grey}" stroke="${K}" stroke-width="1.8"/>
  <circle cx="33" cy="30.2" r="3.7" fill="${C.grey}" stroke="${K}" stroke-width="1.8"/>
  <circle cx="7.4" cy="30.2" r="1.3" fill="${C.greyL}"/><circle cx="24.4" cy="30.2" r="1.3" fill="${C.greyL}"/><circle cx="33" cy="30.2" r="1.3" fill="${C.greyL}"/>
  ${shine(25.4, 14, 4.4, 0.9, -3)}`,
  // Złota kózka (I4 — „Złap kózkę!” w Sowich Ogrodach): złota główka kózki (jak Złota kózka w Sowim Butiku) z iskierką.
  "kozka-zlota": `${goatHead({ fill: "#ffe08a", horn: C.goldD, ear: C.gold, inner: C.goldD, muzzle: "#fff1c2" })}${sparkle(34.4, 5.6, 3.6)}`,
  // Kózka (I5 — panel admina Sowiego Banku: obrazek nad hasłem i „To nie to hasło”): biała główka kózki (jak Kózka
  // w Sowim Butiku).
  kozka: goatHead({ fill: "#fffaf2", horn: "#d9c7a0", ear: "#f3e3c8", inner: "#ffc2d1", muzzle: "#ffc2d1" }),
  // Nasionko (I4 — nasiona Wielkiego Przesadzania w Sowich Ogrodach): brązowe nasionko z jasnym paskiem i kiełkiem.
  nasionko: `<path d="M20 14.6 Q19 9.6 15.2 7.2 Q11.6 5.4 9.6 7.8 Q12.8 11.8 19 12.4" fill="${C.greenL}" stroke="${K}" stroke-width="1.6"/>
  <path d="M20 14.6 Q20.6 8.6 24.8 6.2 Q28.8 4.2 30.6 7 Q27.2 10.8 20.8 11.4" fill="${C.green}" stroke="${K}" stroke-width="1.6"/>
  <path d="M20 38 Q11.4 31.4 12 22.6 Q12.6 14.4 20 12.4 Q27.4 14.4 28 22.6 Q28.6 31.4 20 38 Z" fill="${C.seed}" stroke="${K}" stroke-width="2.2"/>
  <path d="M20 35.4 V15.6" fill="none" stroke="${C.seedL}" stroke-width="2"/>
  <path d="M16.6 31.4 Q14.8 25.4 16 18.6 M23.4 31.4 Q25.2 25.4 24 18.6" fill="none" stroke="#8a5a3b" stroke-width="1.3"/>
  ${shine(24.6, 18.6, 1.8, 1, 30)}`,
  // Sen (I4 — humbak odpoczywa po rejsie w Sowiej Ucieczce): trzy literki „z” — fioletowa, lawendowa i błękitna.
  sen: `${rod("M5.4 22.4 H17.4 L5.4 34.4 H17.4", C.violet, 3)}${rod("M20.6 12.4 H28.6 L20.6 20.8 H28.6", C.lavender, 2.6)}
  ${rod("M30.8 4.4 H35.8 L30.8 9.8 H35.8", C.sky, 2.2)}${shine(9.4, 22.4, 1.8, 0.6, 0)}`,
};

/** Opakowanie rysunku 40 × 40 w `<svg class="sowie-world-icon">` (też dla ikonek gier, np. LaczIHoduj/icons.js);
 * `inline` — w wierszu tekstu (klasa `is-inline`). */
export const worldSvg = (body, { inline = false } = {}) =>
  `<svg class="sowie-world-icon${inline ? " is-inline" : ""}" viewBox="0 0 40 40" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;

/** Sam rysunek ikonki `name` (bez opakowania `<svg>`) — do złożenia w większy rysunek; nieznana nazwa — pusty tekst. */
export const worldDrawing = (name) => ICONS[name] ?? "";

/** Ikonka Sowiego Świata `name` (tekst SVG); `inline` — w wierszu tekstu (klasa `is-inline`). Nieznana nazwa — pusty
 * tekst. */
export function worldIcon(name, { inline = false } = {}) {
  const body = ICONS[name];
  return body ? worldSvg(body, { inline }) : "";
}

/** Nazwy wszystkich ikonek (testy, Atlas grafik). */
export const WORLD_ICON_IDS = Object.freeze(Object.keys(ICONS));
