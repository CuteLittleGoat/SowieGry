// Sowia Farma — rysowane ikonki Farmy zamiast emoji (etap 3, P9; Analiza 9, rozdz. 10.9, decyzja 9): tekst SVG 40 × 40
// w stylu Sowiego Świata (jak ui/friend-icons.js — `iconSvg`): kontur #3b2f4a, zaokrąglone łączenia, pastelowe kolory,
// biały błysk. Linijki karty „Poranek” (`MORNING_ICONS` — klucze `icon` z ui/texts.js `morningLines`), mapa (miejsca,
// zadania od Wujka Romana, przycisk mapy w nagłówku), kalendarz (namiot festynu), tablica zamówień i festyn
// (serduszka Rangi), kopalnia (klasy, miejsca wypraw, kłódka, iskierka, umiejętności, serduszka zdrowia, łupy).
// Ikonka nie ma własnego opisu — obok stoi tekst albo opis ma przycisk (`aria-hidden`). Pogoda — rysunek z płótna
// (render/items.js `weatherCanvas`, jak w nagłówku i prognozie), nie z tego pliku.
import { K, checkIcon, iconSvg, letterIcon } from "./friend-icons.js";

const shine = (x, y, rx = 2.4, ry = 1.2, angle = -30) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${x} ${y})" fill="#fff" opacity=".85"/>`;
const r2 = (value) => Math.round(value * 100) / 100;

/** Linia z konturem: gruba ciemna pod spodem i węższa kolorowa na wierzchu (trzonki, laski, wiatr). */
const rod = (d, color, width = 3.4) =>
  `<path d="${d}" fill="none" stroke="${K}" stroke-width="${width + 2.6}"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;

/** Ścieżka gwiazdki o `points` ramionach (środek `cx`, `cy`; promienie `outer` i `inner`, pierwsze ramię do góry). */
export function starPath(cx, cy, outer, inner, points = 5) {
  const parts = [];
  for (let index = 0; index < points * 2; index += 1) {
    const radius = index % 2 ? inner : outer;
    const angle = -Math.PI / 2 + (index * Math.PI) / points;
    parts.push(`${index ? "L" : "M"}${r2(cx + Math.cos(angle) * radius)} ${r2(cy + Math.sin(angle) * radius)}`);
  }
  return `${parts.join(" ")} Z`;
}

const HEART = "M20 33 C6 24 7 11 15 11 C18 11 20 14 20 15.5 C20 14 22 11 25 11 C33 11 34 24 20 33 Z";
const HEART_LEFT = "M20 15.5 C20 14 18 11 15 11 C7 11 6 24 20 33 Z";

// ---------- Poranek ----------

/** Kiełek: dwa listki na łodyżce nad kopczykiem ziemi (rośliny urosły). */
export const sproutIcon = (options) =>
  iconSvg(
    `${rod("M20 31 L20 17", "#5cb85f", 2.4)}
     <path d="M20 21 C12.5 22 8 16.5 8.5 10.5 C15 10 20.5 14 20 21 Z" fill="#7cc96a" stroke="${K}" stroke-width="2"/>
     <path d="M20 18 C21 11.5 27 8 33 9 C33 15.5 27.5 19.5 20 18 Z" fill="#a6e07f" stroke="${K}" stroke-width="2"/>
     <path d="M5 34 Q20 25 35 34 Z" fill="#c98d5e" stroke="${K}" stroke-width="2"/>
     ${shine(12.5, 14, 2.2, 1.1, 40)}`,
    options,
  );

/** Księżyc z literkami „z” (rośliny śpią poza swoją porą roku). */
export const sleepIcon = (options) =>
  iconSvg(
    `<path d="M21 6 A14 14 0 1 0 34 26 A11 11 0 0 1 21 6 Z" fill="#c9a7f0" stroke="${K}" stroke-width="2"/>
     <path d="M25 7 H31 L25 13.5 H31" fill="none" stroke="${K}" stroke-width="2"/>
     <path d="M31.5 16.5 H35.5 L31.5 21 H35.5" fill="none" stroke="${K}" stroke-width="1.7"/>
     ${shine(11, 15, 2.4, 1.2, -60)}`,
    options,
  );

/** Namiot festynu w różowe paski z chorągiewką (festyn w Sowiogrodzie, dzień festynu w kalendarzu). */
export const tentIcon = (options) =>
  iconSvg(
    `<path d="M20 11 L20 3.5" stroke="${K}" stroke-width="2"/>
     <path d="M20 3.5 L28 6 L20 8.5 Z" fill="#ff6f91" stroke="${K}" stroke-width="1.6"/>
     <path d="M4.5 33 L20 10 L35.5 33 Z" fill="#fff6e3"/>
     <path d="M20 10 L9.6 33 L14.8 33 Z M20 10 L25.2 33 L30.4 33 Z" fill="#ff9fb2"/>
     <path d="M4.5 33 L20 10 L35.5 33 Z" fill="none" stroke="${K}" stroke-width="2"/>
     <path d="M15.5 33 L20 22 L24.5 33 Z" fill="#9b6ddb" stroke="${K}" stroke-width="1.8"/>
     ${shine(15.5, 18.5, 2, 1, -55)}`,
    options,
  );

/** Pory roku: wiosna — tulipan, lato — słońce, jesień — liść, zima — śnieżynka (nowa pora roku). */
const SEASON_ART = Object.freeze({
  wiosna: `${rod("M20 23 L20 36", "#5cb85f", 2.4)}
     <path d="M20 33 C14 32 11 28 11 24 C16 25 19 28 20 33 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.6"/>
     <path d="M12 9 L16 14 L20 7 L24 14 L28 9 L28 17 Q28 24 20 24 Q12 24 12 17 Z" fill="#ff9fb2" stroke="${K}" stroke-width="2"/>
     ${shine(15.5, 17, 1.8, 1, -70)}`,
  lato: `<path d="M20 3.5 V8 M20 32 V36.5 M3.5 20 H8 M32 20 H36.5 M8.3 8.3 L11.5 11.5 M28.5 28.5 L31.7 31.7 M31.7 8.3 L28.5 11.5 M11.5 28.5 L8.3 31.7" stroke="${K}" stroke-width="2.6"/>
     <circle cx="20" cy="20" r="9" fill="#f4c542" stroke="${K}" stroke-width="2"/>
     ${shine(16.5, 16.5, 2.4, 1.3)}`,
  jesien: `<path d="M20 6 C28 9.5 33 17 29 25.5 C26.5 30.5 20 32 20 32 C20 32 13.5 30.5 11 25.5 C7 17 12 9.5 20 6 Z" fill="#ff9d4d" stroke="${K}" stroke-width="2"/>
     <path d="M20 9 V36 M20 17 L25 13.5 M20 23 L26 19.5 M20 17 L15 13.5 M20 23 L14 19.5" fill="none" stroke="#c2662a" stroke-width="1.6"/>
     <path d="M20 32 V36.5" stroke="${K}" stroke-width="2.2"/>
     ${shine(14.5, 14, 2.2, 1.1, -50)}`,
  zima: `${rod("M20 5 V35 M7 12.5 L33 27.5 M7 27.5 L33 12.5", "#bfe9ff", 2.2)}
     ${rod("M16.5 7.5 L20 10.5 L23.5 7.5 M16.5 32.5 L20 29.5 L23.5 32.5 M7.6 16.8 L12 16 L10.4 11.8 M32.4 23.2 L28 24 L29.6 28.2 M7.6 23.2 L12 24 L10.4 28.2 M32.4 16.8 L28 16 L29.6 11.8", "#bfe9ff", 1.8)}
     <circle cx="20" cy="20" r="3" fill="#fff" stroke="${K}" stroke-width="1.6"/>`,
});
export const SEASON_ICON_IDS = Object.freeze(Object.keys(SEASON_ART));
// Ikonka pory roku (nieznana — wiosna).
export const seasonIcon = (season, options) => iconSvg(SEASON_ART[season] || SEASON_ART.wiosna, options);

/** Szary gołąb z opalizującą szyją (gołębie na polu). */
export const pigeonIcon = (options) =>
  iconSvg(
    `<path d="M17 30 L16 35.5 M21.5 30 L21.5 35.5" stroke="#ff9d4d" stroke-width="2.2"/>
     <path d="M7 24 C7 16 14 12.5 21 14 C23.5 9 30.5 8.5 32 13.5 L36.5 15.5 L32 17.5 C33 25.5 26 31 17 30 L7.5 33.5 L10 28 C8 27 7 25.5 7 24 Z" fill="#c3c9d6" stroke="${K}" stroke-width="2"/>
     <path d="M21.5 14.5 C22.5 18.5 26.5 19.5 31 18" fill="none" stroke="#7fd8c4" stroke-width="2.2"/>
     <path d="M11.5 22 C15.5 18 22 19 25 23.5 C21 26.5 14.5 26 11.5 22 Z" fill="#9aa4b8" stroke="${K}" stroke-width="1.6"/>
     <circle cx="28.4" cy="13.4" r="1.5" fill="${K}"/>
     ${shine(14, 17.5, 2.2, 1.1)}`,
    options,
  );

/** Strach-sowa: brązowa sówka na kiju z poprzeczką (przegonił gołębie). */
export const scarecrowIcon = (options) =>
  iconSvg(
    `${rod("M20 26 V38 M11 30.5 H29", "#a8724a", 3)}
     <path d="M11.5 9.5 L10 3.5 L16 7 Z M28.5 9.5 L30 3.5 L24 7 Z" fill="#c98d5e" stroke="${K}" stroke-width="1.6"/>
     <ellipse cx="20" cy="17" rx="11" ry="11" fill="#c98d5e" stroke="${K}" stroke-width="2"/>
     <ellipse cx="20" cy="23.5" rx="6" ry="3.6" fill="#fff6e3" opacity=".8"/>
     <circle cx="15.5" cy="15" r="4" fill="#fff" stroke="${K}" stroke-width="1.6"/>
     <circle cx="24.5" cy="15" r="4" fill="#fff" stroke="${K}" stroke-width="1.6"/>
     <circle cx="15.8" cy="15.4" r="1.9" fill="${K}"/><circle cx="24.2" cy="15.4" r="1.9" fill="${K}"/>
     <path d="M18.4 19 H21.6 L20 22.2 Z" fill="#f4c542" stroke="${K}" stroke-width="1.2"/>
     ${shine(13, 9.5, 2, 1)}`,
    options,
  );

/** Dzik: brązowa głowa z ryjkiem i kłami (dziki pod płotem). */
export const boarIcon = (options) =>
  iconSvg(
    `<path d="M9.5 12 L5 4 L13.5 7.5 Z M30.5 12 L35 4 L26.5 7.5 Z" fill="#6e4630" stroke="${K}" stroke-width="1.6"/>
     <path d="M8 15 C8 8.5 13 6 20 6 C27 6 32 8.5 32 15 C32 23 28 30.5 20 32.5 C12 30.5 8 23 8 15 Z" fill="#8a5a3b" stroke="${K}" stroke-width="2"/>
     <path d="M16 6.5 L18 3 L20 6 L22 3 L24 6.5" fill="none" stroke="${K}" stroke-width="1.6"/>
     <path d="M13.5 26.5 Q10.5 24.5 11 20.5 Q13.5 23.5 15.5 24.8 Z M26.5 26.5 Q29.5 24.5 29 20.5 Q26.5 23.5 24.5 24.8 Z" fill="#fffaf2" stroke="${K}" stroke-width="1.4"/>
     <ellipse cx="20" cy="24.5" rx="6.5" ry="4.8" fill="#e0a57d" stroke="${K}" stroke-width="2"/>
     <ellipse cx="17.6" cy="24.5" rx="1.1" ry="1.6" fill="${K}"/><ellipse cx="22.4" cy="24.5" rx="1.1" ry="1.6" fill="${K}"/>
     <circle cx="15" cy="15.5" r="1.7" fill="${K}"/><circle cx="25" cy="15.5" r="1.7" fill="${K}"/>
     ${shine(13.5, 10.5, 2.2, 1.1)}`,
    options,
  );

/** Drewniana skrzynka sprzedaży ze złotą monetą (zarobek z nocy). */
export const crateIcon = (options) =>
  iconSvg(
    `<rect x="6" y="15" width="28" height="19" rx="2.5" fill="#c98d5e" stroke="${K}" stroke-width="2"/>
     <path d="M6 21.5 H34 M6 27.8 H34" stroke="${K}" stroke-width="1.4"/>
     <rect x="4.5" y="11" width="31" height="6" rx="2" fill="#e0a57d" stroke="${K}" stroke-width="2"/>
     <circle cx="27" cy="9.5" r="6" fill="#f4c542" stroke="${K}" stroke-width="2"/>
     <circle cx="27" cy="9.5" r="3.2" fill="none" stroke="#c99a1e" stroke-width="1.4"/>
     ${shine(24.5, 7, 1.8, 1)}${shine(9.5, 19, 2, 1)}`,
    options,
  );

/** Młotek z iskierką (ulepszenie gotowe). */
export const hammerIcon = (options) =>
  iconSvg(
    `${rod("M9 33 L24 18", "#c98d5e", 3.6)}
     <rect x="16" y="11" width="19" height="8.5" rx="2" transform="rotate(45 25.5 15.25)" fill="#b8c2d6" stroke="${K}" stroke-width="2"/>
     <path d="${starPath(9, 10, 6, 2.4, 4)}" fill="#f4c542" stroke="${K}" stroke-width="1.6"/>
     ${shine(23, 12, 2.2, 1, 45)}`,
    options,
  );

/** Worek kompostu z zielonym listkiem (kompost do odebrania). */
export const compostIcon = (options) =>
  iconSvg(
    `<path d="M13 13.5 L11 6 L16 9 L20 5 L24 9 L29 6 L27 13.5 Z" fill="#a8774f" stroke="${K}" stroke-width="1.8"/>
     <path d="M11.5 13 C9 20 8 28 10 33.5 Q20 36.5 30 33.5 C32 28 31 20 28.5 13 Z" fill="#c98d5e" stroke="${K}" stroke-width="2"/>
     <path d="M12 13.5 Q20 16.5 28 13.5" fill="none" stroke="#f4c542" stroke-width="2.4"/>
     <path d="M20 30 C14.5 29 14 23 17 19.5 C21 21.5 22.5 25.5 20 30 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.4"/>
     ${shine(14, 19, 2, 1, -60)}`,
    options,
  );

/** Iskierka: duża i mała złota gwiazdka (nowe rośliny, iskierka wyprawy). */
export const sparkleIcon = (options) =>
  iconSvg(
    `<path d="M17 4.5 Q19 15 29.5 17 Q19 19 17 29.5 Q15 19 4.5 17 Q15 15 17 4.5 Z" fill="#f4c542" stroke="${K}" stroke-width="2"/>
     <path d="M30.5 22 Q31.4 27 36 28 Q31.4 29 30.5 34 Q29.6 29 25 28 Q29.6 27 30.5 22 Z" fill="#fff3a8" stroke="${K}" stroke-width="1.6"/>
     ${shine(14.5, 13.5, 1.6, 0.8, -45)}`,
    options,
  );

/** Karteczka przypięta pinezką (nowe zamówienia na tablicy). */
export const pinIcon = (options) =>
  iconSvg(
    `<rect x="8" y="9.5" width="24" height="26" rx="2" transform="rotate(-4 20 22.5)" fill="#fff6e3" stroke="${K}" stroke-width="2"/>
     <path d="M13 19 L27 18 M13.4 24 L27.4 23 M13.8 29 L22.8 28.4" stroke="#c9b9a6" stroke-width="1.8"/>
     <circle cx="20" cy="9.5" r="4.4" fill="#e8465a" stroke="${K}" stroke-width="2"/>
     ${shine(18.6, 8, 1.4, 0.8)}`,
    options,
  );

/** Wiatr z dwoma listkami (wiatr przywiał dzikie nasiona). */
export const windIcon = (options) =>
  iconSvg(
    `${rod("M4 13 H21 Q26.5 13 26.5 9 Q26.5 5 22.5 6", "#bfe9ff", 2.2)}
     ${rod("M4 21 H28 Q33.5 21 33.5 25.5 Q33.5 30 29 29", "#bfe9ff", 2.2)}
     <path d="M8 34 C8.5 29 13.5 27 18 29 C16.5 33 12.5 35.5 8 34 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.6"/>
     <path d="M29 4 C33 4.5 36 7.5 35.5 11.5 C31.5 11 29 8 29 4 Z" fill="#a6e07f" stroke="${K}" stroke-width="1.6"/>
     ${shine(11.5, 30.6, 1.6, 0.8, -20)}`,
    options,
  );

/** Kózka Klementyna: biała główka z różkami, uszkami i bródką (prezent na koszt firmy). */
export const goatIcon = (options) =>
  iconSvg(
    `<path d="M14.5 11 C12 5 14 2 17.5 4 L17.5 10 Z M25.5 11 C28 5 26 2 22.5 4 L22.5 10 Z" fill="#e0c9a6" stroke="${K}" stroke-width="1.6"/>
     <ellipse cx="9" cy="15.5" rx="5" ry="2.6" transform="rotate(20 9 15.5)" fill="#fffaf2" stroke="${K}" stroke-width="1.8"/>
     <ellipse cx="31" cy="15.5" rx="5" ry="2.6" transform="rotate(-20 31 15.5)" fill="#fffaf2" stroke="${K}" stroke-width="1.8"/>
     <path d="M18 32.5 L20 38 L22 32.5 Z" fill="#fffaf2" stroke="${K}" stroke-width="1.6"/>
     <path d="M12 12.5 C12 8 28 8 28 12.5 L27 26 C27 31 24 34 20 34 C16 34 13 31 13 26 Z" fill="#fffaf2" stroke="${K}" stroke-width="2"/>
     <ellipse cx="16" cy="18" rx="1.6" ry="1.9" fill="${K}"/><ellipse cx="24" cy="18" rx="1.6" ry="1.9" fill="${K}"/>
     <ellipse cx="20" cy="28.5" rx="3.6" ry="2.4" fill="#ffc6d9" stroke="${K}" stroke-width="1.4"/>
     <ellipse cx="14.5" cy="23" rx="1.8" ry="1.1" fill="#ff9fb2"/><ellipse cx="25.5" cy="23" rx="1.8" ry="1.1" fill="#ff9fb2"/>
     ${shine(15.5, 12.5, 2, 1)}`,
    options,
  );

/** Tarcza z rzutką (zadanie od Wujka Romana). */
export const targetIcon = (options) =>
  iconSvg(
    `<circle cx="18" cy="22" r="13" fill="#fff" stroke="${K}" stroke-width="2"/>
     <circle cx="18" cy="22" r="9" fill="#ff6f91" stroke="${K}" stroke-width="1.6"/>
     <circle cx="18" cy="22" r="5" fill="#fff" stroke="${K}" stroke-width="1.6"/>
     <circle cx="18" cy="22" r="2" fill="#ff6f91"/>
     <path d="M19 21 L32.5 7.5" stroke="${K}" stroke-width="2.4"/>
     <path d="M31.5 8.5 L32 3.5 L36.5 3.5 L36.5 8 Z" fill="#8fd3ff" stroke="${K}" stroke-width="1.4"/>
     ${shine(11, 15, 2, 1, -45)}`,
    options,
  );

/**
 * Ikonki linijek Poranka (`icon` z ui/texts.js `morningLines`; pogoda — `"weather"`, rysunek z płótna). → tekst SVG
 * albo pusty tekst dla nieznanego klucza.
 */
/** Świerczek z grzybkiem w kropki (Las za farmą na karcie „Poranek” — Analiza 13, L2). */
export const forestIcon = (options) =>
  iconSvg(
    `${rod("M15 34 L15 28", "#8a5a3b", 2.6)}
     <path d="M15 3.5 L23 14 L19 14 L25.5 22 L20.5 22 L27 29.5 L3 29.5 L9.5 22 L4.5 22 L11 14 L7 14 Z" fill="#3fae6a" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
     <rect x="27.5" y="26" width="4.4" height="8" rx="1.6" fill="#fff6e3" stroke="${K}" stroke-width="1.6"/>
     <path d="M23.5 27.5 C23.5 21.5 36 21.5 36 27.5 Z" fill="#e8465a" stroke="${K}" stroke-width="1.8"/>
     <circle cx="27.5" cy="24.8" r="1" fill="#fff"/><circle cx="32" cy="24.4" r="0.9" fill="#fff"/>
     ${shine(12.5, 10.5, 1.8, 0.9, -50)}`,
    options,
  );

/** Ćma Piżamowa w paski przy latarence (Album ciem na karcie „Poranek” — Analiza 13, L5). */
export const mothIcon = (options) =>
  iconSvg(
    `<path d="M19 17 C15 8 5 5 3.5 11 C2.5 16 9 20 18 20 Z" fill="#bcd4ff" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
     <path d="M21 17 C25 8 35 5 36.5 11 C37.5 16 31 20 22 20 Z" fill="#bcd4ff" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
     <path d="M18 20 C11 20 7.5 25 9.5 28.5 C12 31.5 17 27 19 22 Z" fill="#a9c4f7" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
     <path d="M22 20 C29 20 32.5 25 30.5 28.5 C28 31.5 23 27 21 22 Z" fill="#a9c4f7" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
     <path d="M8 9.5 L12 17 M13 8 L16 16 M28 8 L24 16 M32 9.5 L28 17" stroke="#fffaf2" stroke-width="1.6"/>
     <path d="M18.5 12 C16.5 8 14 6 11.5 6 M21.5 12 C23.5 8 26 6 28.5 6" fill="none" stroke="${K}" stroke-width="1.5"/>
     <ellipse cx="20" cy="24" rx="3.4" ry="7" fill="#e8eeff" stroke="${K}" stroke-width="1.8"/>
     <circle cx="20" cy="14.5" r="4.2" fill="#e8eeff" stroke="${K}" stroke-width="1.8"/>
     <circle cx="18.4" cy="14.3" r="0.9" fill="${K}"/><circle cx="21.6" cy="14.3" r="0.9" fill="${K}"/>
     <rect x="31" y="27" width="6" height="8" rx="2" fill="#fff1a8" stroke="${K}" stroke-width="1.6"/>
     <path d="M32.5 27 L32.5 25.5 L35.5 25.5 L35.5 27" fill="none" stroke="${K}" stroke-width="1.4"/>
     ${shine(8, 11, 1.8, 0.9, -40)}`,
    options,
  );

/** Zmarznięta roślinka: opadnięte błękitne listki w szronie na kopczyku ziemi i śnieżynka (mróz w nocy — Analiza 14). */
export const frozenIcon = (options) =>
  iconSvg(
    `${rod("M15 32 L15 21 Q15 17 18 15", "#9fc4d8", 2.2)}
     <path d="M15 24 C9.5 25.5 5.5 22.5 5 17.5 C10 17 14 19.5 15 24 Z" fill="#cfe9f7" stroke="${K}" stroke-width="1.8"/>
     <path d="M18 15.5 C19.5 10 24 8.5 27 10 C26.5 14.5 22.5 17 18 15.5 Z" fill="#bfe9ff" stroke="${K}" stroke-width="1.8"/>
     <path d="M3.5 35 Q15 27 26.5 35 Z" fill="#c98d5e" stroke="${K}" stroke-width="2"/>
     <path d="M6 33 Q15 28.5 24 33" fill="none" stroke="#fff" stroke-width="1.6" opacity=".9"/>
     ${rod("M31 12 V26 M25 15.5 L37 22.5 M25 22.5 L37 15.5", "#e8f7ff", 1.6)}
     <circle cx="31" cy="19" r="1.8" fill="#fff" stroke="${K}" stroke-width="1.2"/>
     ${shine(9, 19.5, 1.6, 0.8, 35)}`,
    options,
  );

/** Słomiany kapturek: złoty dzwonek ze słomy z przewiązkami i supełkiem na czubku, z cieniem (Analiza 14 — okrycie). */
export const coverIcon = (options) =>
  iconSvg(
    `<ellipse cx="20" cy="35" rx="16" ry="2.6" fill="${K}" opacity=".18"/>
     <path d="M20 7 C13 7 10 14 9 21 C8.4 25.5 7.5 29 6 33 Q20 36.5 34 33 C32.5 29 31.6 25.5 31 21 C30 14 27 7 20 7 Z" fill="#f2cf72" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
     <path d="M15 11 C13 18 12.5 26 12 32.5 M20 8 V33.5 M25 11 C27 18 27.5 26 28 32.5" fill="none" stroke="#d4a440" stroke-width="1.3"/>
     <path d="M10 20 Q20 23 30 20 M8.2 27.5 Q20 31 31.8 27.5" fill="none" stroke="#b8862f" stroke-width="2.2"/>
     <path d="M17.5 7.5 L16 3 M20 7 L20 2 M22.5 7.5 L24 3" stroke="#b8862f" stroke-width="1.8"/>
     <circle cx="20" cy="7.5" r="2.4" fill="#e2b14f" stroke="${K}" stroke-width="1.6"/>
     ${shine(14.5, 15, 1.8, 1, -60)}`,
    options,
  );

export const MORNING_ICONS = Object.freeze({
  sprout: sproutIcon,
  sleep: sleepIcon,
  tent: tentIcon,
  pigeon: pigeonIcon,
  scarecrow: scarecrowIcon,
  boar: boarIcon,
  crate: crateIcon,
  hammer: hammerIcon,
  compost: compostIcon,
  sparkle: sparkleIcon,
  pin: pinIcon,
  wind: windIcon,
  goat: goatIcon,
  letter: letterIcon,
  target: targetIcon,
  // Pralnia pod Bąbelkiem (etap 4, PR3): nowe kosze, pranie wyschło w nocy, odnowiona pralnia (rysunek niżej — z mapy).
  laundry: (options) => laundryIcon(options),
  // Przychodnia „Anty-Bul” (2026-12-23): nowy pacjent (rysunek niżej — z mapy).
  clinic: (options) => clinicIcon(options),
  // Las za farmą (Analiza 13, L2–L4): runo i chochliki, odzyskana polana, trufla, zabłąkana kózka.
  forest: forestIcon,
  // L5: ćmy przy latarence.
  moth: mothIcon,
  // Mrozy (Analiza 14, M1): co zmarzło w nocy; kapturki spadły wiosną.
  frozen: frozenIcon,
  cover: coverIcon,
});
// Ikonka wiersza poranka z klucza `line.icon` (pora roku — według `line.season`).
export function morningIcon(line, options) {
  if (line?.icon === "season") return seasonIcon(line.season, options);
  return MORNING_ICONS[line?.icon]?.(options) || "";
}

// ---------- Mapa i nagłówek ----------

/** Kłos pszenicy z listkiem (Farma na mapie). */
export const wheatIcon = (options) =>
  iconSvg(
    `${rod("M20 37 Q19 24 20 8", "#c99a1e", 1.6)}
     <path d="M20 31 Q26 26 31 28 Q26 32.5 20 31 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.4"/>
     ${[
       [16, 12.5, -35],
       [24, 12.5, 35],
       [15.6, 18.5, -35],
       [24.4, 18.5, 35],
       [15.6, 24.5, -35],
       [24.4, 24.5, 35],
       [20, 6.5, 0],
     ]
       .map(
         ([x, y, angle]) =>
           `<ellipse cx="${x}" cy="${y}" rx="3" ry="4.6" transform="rotate(${angle} ${x} ${y})" fill="#f4c542" stroke="${K}" stroke-width="1.6"/>`,
       )
       .join("")}
     ${shine(19, 5.5, 1, 0.6, -70)}`,
    options,
  );

/** Domek z kominem, drzwiami i okienkiem (Dom na mapie). */
export const houseIcon = (options) =>
  iconSvg(
    `<rect x="25" y="7.5" width="4.4" height="8" fill="#c98d5e" stroke="${K}" stroke-width="1.6"/>
     <rect x="9" y="18" width="22" height="16" rx="1.5" fill="#fff6e3" stroke="${K}" stroke-width="2"/>
     <path d="M4.5 20 L20 6.5 L35.5 20 Z" fill="#ff8f70" stroke="${K}" stroke-width="2"/>
     <rect x="13" y="24" width="6.5" height="10" rx="1.6" fill="#c98d5e" stroke="${K}" stroke-width="1.6"/>
     <rect x="23" y="23" width="5" height="5" rx="1" fill="#bfe9ff" stroke="${K}" stroke-width="1.4"/>
     ${shine(13.5, 15, 2.2, 1, -40)}`,
    options,
  );

/** Szklarnia: oszklony łuk z ramą i zielonym krzaczkiem (Szklarnia na mapie). */
export const greenhouseIcon = (options) =>
  iconSvg(
    `<path d="M6 34 L6 20 Q6 8 20 8 Q34 8 34 20 L34 34 Z" fill="#d8f3ee" stroke="${K}" stroke-width="2"/>
     <ellipse cx="20" cy="30.5" rx="8" ry="4.4" fill="#7cc96a" stroke="${K}" stroke-width="1.4"/>
     <path d="M20 8 V34 M6 21 H34 M12.5 10.5 V34 M27.5 10.5 V34" stroke="${K}" stroke-width="1.4" opacity=".8"/>
     <path d="M6 34 L6 20 Q6 8 20 8 Q34 8 34 20 L34 34 Z" fill="none" stroke="${K}" stroke-width="2"/>
     <path d="M8.5 17.5 L11 13.5 M15 14 L17.5 10.5" stroke="#fff" stroke-width="2"/>`,
    options,
  );

/** Dwa domki miasteczka z chorągiewką (Sowiogród na mapie). */
export const townIcon = (options) =>
  iconSvg(
    `<path d="M27 6.5 V1.8 L31.5 3.2 L27 4.6" fill="#ff6f91" stroke="${K}" stroke-width="1.4"/>
     <rect x="20" y="13" width="14" height="21" rx="1.2" fill="#ffe3a3" stroke="${K}" stroke-width="2"/>
     <path d="M18 14.5 L27 6.5 L36 14.5 Z" fill="#9b6ddb" stroke="${K}" stroke-width="2"/>
     <rect x="24.8" y="18" width="4.4" height="4.4" rx="1" fill="#bfe9ff" stroke="${K}" stroke-width="1.3"/>
     <rect x="5.5" y="20" width="16" height="14" rx="1.2" fill="#fff6e3" stroke="${K}" stroke-width="2"/>
     <path d="M3.5 21.5 L13.5 12.5 L23.5 21.5 Z" fill="#ff8f70" stroke="${K}" stroke-width="2"/>
     <rect x="10.8" y="26" width="5.4" height="8" rx="1.4" fill="#c98d5e" stroke="${K}" stroke-width="1.5"/>
     ${shine(9.5, 18.5, 1.8, 0.9, -40)}`,
    options,
  );

/** Pralka z okrągłym okienkiem, wodą i bańkami (Pralnia pod Bąbelkiem na mapie — etap 4, PR2). */
export const laundryIcon = (options) =>
  iconSvg(
    `<rect x="7" y="7" width="26" height="28" rx="4" fill="#bfeee0" stroke="${K}" stroke-width="2"/>
     <path d="M7 14 H33" stroke="${K}" stroke-width="1.6"/>
     <circle cx="12" cy="10.6" r="1.5" fill="#ff9fb2" stroke="${K}" stroke-width="1.1"/>
     <rect x="20" y="9.4" width="9" height="2.6" rx="1.2" fill="#fff6e3" stroke="${K}" stroke-width="1.1"/>
     <circle cx="20" cy="24.5" r="7.6" fill="#d9dde6" stroke="${K}" stroke-width="2"/>
     <circle cx="20" cy="24.5" r="5.4" fill="#bfe9f7" stroke="${K}" stroke-width="1.4"/>
     <path d="M14.8 25.5 Q17 23.8 20 25.3 Q23 26.8 25.2 25.3 A5.4 5.4 0 0 1 14.8 25.5 Z" fill="#7fd0f0"/>
     <circle cx="31.5" cy="5.5" r="3.4" fill="#cdeefe" stroke="${K}" stroke-width="1.4"/>
     <circle cx="36" cy="11" r="2.2" fill="#cdeefe" stroke="${K}" stroke-width="1.2"/>
     ${shine(17.6, 21.8, 1.8, 0.9, -40)}${shine(30.4, 4.4, 1.1, 0.6, -40)}`,
    options,
  );

/** Przychodnia „Anty-Bul” (mapa i karta „Poranek”): biała tarcza, dwa plastry na krzyż i serduszko. */
export const clinicIcon = (options) =>
  iconSvg(
    `<circle cx="20" cy="20" r="15.5" fill="#ffe3ea" stroke="${K}" stroke-width="2"/>
     <g transform="rotate(45 20 20)"><rect x="6.5" y="15.6" width="27" height="8.8" rx="4.4" fill="#f7c9a3" stroke="${K}" stroke-width="1.8"/></g>
     <g transform="rotate(-45 20 20)"><rect x="6.5" y="15.6" width="27" height="8.8" rx="4.4" fill="#f7c9a3" stroke="${K}" stroke-width="1.8"/>
     <rect x="15" y="15.6" width="10" height="8.8" fill="#fff1e0" stroke="${K}" stroke-width="1.4"/></g>
     <path d="M20 24.4 C14.6 20.6 16.6 16.4 20 18.6 C23.4 16.4 25.4 20.6 20 24.4 Z" fill="#ff6f91" stroke="${K}" stroke-width="1.3"/>
     ${shine(12.4, 9.6, 2.4, 1.1, -40)}`,
    options,
  );

/** Buteleczka z lekarstwem (serduszko na etykiecie) — lekarstwo dla pacjenta. */
export const medicineIcon = (options) =>
  iconSvg(
    `<rect x="14.5" y="4.5" width="11" height="6.5" rx="2" fill="#c98f55" stroke="${K}" stroke-width="1.8"/>
     <path d="M14 11 H26 V14.5 Q31 17 31 22 V32 Q31 35.5 27.5 35.5 H12.5 Q9 35.5 9 32 V22 Q9 17 14 14.5 Z" fill="#9fe0cc" stroke="${K}" stroke-width="2"/>
     <rect x="12.6" y="20" width="14.8" height="11" rx="2" fill="#fffaf2" stroke="${K}" stroke-width="1.4"/>
     <path d="M20 29.4 C14.8 25.8 16.8 21.8 20 24 C23.2 21.8 25.2 25.8 20 29.4 Z" fill="#ff6f91" stroke="${K}" stroke-width="1.2"/>
     ${shine(12.6, 17.8, 1.6, 0.8, -60)}`,
    options,
  );

/** Pieczątka w Karcie Pacjenta: różowe kółko z serduszkiem (`full: false` — puste miejsce na pieczątkę). */
export const stampIcon = ({ full = true, ...options } = {}) =>
  iconSvg(
    full
      ? `<circle cx="20" cy="20" r="15" fill="#ffe3ea" stroke="#e8547a" stroke-width="2.4"/>
         <circle cx="20" cy="20" r="11.4" fill="none" stroke="#e8547a" stroke-width="1.2" stroke-dasharray="2.4 2"/>
         <path d="M20 27.6 C10.6 21 14.2 13.6 20 17.6 C25.8 13.6 29.4 21 20 27.6 Z" fill="#ff6f91" stroke="#c9345a" stroke-width="1.6"/>
         ${shine(16.4, 18, 1.6, 0.8, -40)}`
      : `<circle cx="20" cy="20" r="15" fill="#fffaf2" stroke="#b9b0c4" stroke-width="2" stroke-dasharray="4 3"/>`,
    options,
  );

/** Złożona mapa z kropkowaną drogą i krzyżykiem (przycisk mapy w nagłówku). */
export const mapIcon = (options) =>
  iconSvg(
    `<path d="M14 7 L26 10 L26 34 L14 31 Z" fill="#ffe9b8"/>
     <path d="M5 10 L14 7 L14 31 L5 34 Z M26 10 L35 7 L35 31 L26 34 Z" fill="#fff6e3"/>
     <ellipse cx="9.5" cy="15.5" rx="2.6" ry="2" fill="#7cc96a"/>
     <path d="M9 28 Q12.5 20 18 22 Q24 24 25.5 17" fill="none" stroke="#e8465a" stroke-width="1.8" stroke-dasharray="2.2 2.4"/>
     <path d="M28.5 13.5 L32 17 M32 13.5 L28.5 17" stroke="#e8465a" stroke-width="2.2"/>
     <path d="M5 10 L14 7 L26 10 L35 7 L35 31 L26 34 L14 31 L5 34 Z M14 7 V31 M26 10 V34" fill="none" stroke="${K}" stroke-width="2"/>
     ${shine(30.5, 25, 1.8, 0.9, -60)}`,
    options,
  );

// ---------- Pralnia pod Bąbelkiem (etap 4, PR4): koszyki sortowania i życzenia klientów ----------

// Krawędź wiklinowego koszyka sortowania na wysokości y (góra 7–33 na y 16, dół 10–30 na y 34).
const binEdge = (y) => [r2(7 + ((y - 16) * 3) / 18), r2(33 - ((y - 16) * 3) / 18)];
// Pasek koloru na koszyku między wysokościami y0 i y1.
const binBand = (y0, y1, color) => {
  const [l0, p0] = binEdge(y0);
  const [l1, p1] = binEdge(y1);
  return `<path d="M${l0} ${y0} L${p0} ${y0} L${p1} ${y1} L${l1} ${y1} Z" fill="${color}"/>`;
};
const BIN_LOOK = Object.freeze({
  biale: Object.freeze({ body: "#ffffff", rim: "#f2eff7", weave: "#d9d3e3" }),
  kolorowe: Object.freeze({ body: "#fff6e3", rim: "#ffd166", weave: "#f0a77c" }),
  delikatne: Object.freeze({ body: "#e9ddff", rim: "#c9b6f2", weave: "#b39ddf" }),
});

/**
 * Koszyk sortowania prania `bin` ("biale" | "kolorowe" | "delikatne"): biały z ręcznikiem, kolorowy w paski
 * (różowy, żółty, błękitny) z wystającą skarpetką, delikatny lawendowy z różową kokardką.
 */
export const sortBinIcon = (bin, options) => {
  const look = BIN_LOOK[bin] || BIN_LOOK.biale;
  const body = "M7 16 H33 L30 34 H10 Z";
  const peek =
    bin === "kolorowe"
      ? `<path d="M23 15 L24 6.5 Q24.2 5 25.8 5 H28.6 Q30 5 30 6.6 L29.6 15 Z" fill="#ff9fb2" stroke="${K}" stroke-width="1.6"/>
         <path d="M24.2 8.4 H29.8" stroke="#fff" stroke-width="1.4"/>`
      : bin === "biale"
        ? `<path d="M11 15 Q10.6 7.6 16.6 7.4 Q20.4 7.6 21.4 15 Z" fill="#fffaf2" stroke="${K}" stroke-width="1.6"/>
           <path d="M12.2 11 Q16 9.6 20.2 11" stroke="#8fd0f0" stroke-width="1.6" fill="none"/>`
        : `<path d="M14 15 Q15 8 20 7.6 Q25 8 26 15 Z" fill="#ffd1e3" stroke="${K}" stroke-width="1.6"/>`;
  const stripes =
    bin === "kolorowe" ? binBand(16, 22, "#ff9fb2") + binBand(22, 28, "#ffe27a") + binBand(28, 34, "#8fd3ff") : "";
  const weave = [22, 28]
    .map((y) => {
      const [left, right] = binEdge(y);
      return `<path d="M${left} ${y} H${right}" stroke="${look.weave}" stroke-width="1.4"/>`;
    })
    .join("");
  const bow =
    bin === "delikatne"
      ? `<ellipse cx="16.6" cy="25" rx="3.6" ry="2.4" transform="rotate(-25 16.6 25)" fill="#ff9fb2" stroke="${K}" stroke-width="1.4"/>
         <ellipse cx="23.4" cy="25" rx="3.6" ry="2.4" transform="rotate(25 23.4 25)" fill="#ff9fb2" stroke="${K}" stroke-width="1.4"/>
         <circle cx="20" cy="25.4" r="1.9" fill="#ff6f91" stroke="${K}" stroke-width="1.3"/>`
      : "";
  return iconSvg(
    `${peek}
     <path d="${body}" fill="${look.body}"/>${stripes}${weave}
     <path d="${body}" fill="none" stroke="${K}" stroke-width="2"/>
     <rect x="5" y="13" width="30" height="5" rx="2.5" fill="${look.rim}" stroke="${K}" stroke-width="2"/>${bow}
     ${shine(11.6, 21.6, 1.6, 0.8, -70)}${shine(9.6, 14.6, 1.4, 0.6, 0)}`,
    options,
  );
};

/** Życzenie klienta przy koszu: `iron` — żelazko z duszą, `scent` — pachnący kwiatek, `mend` — igła z nitką. */
export const wishIcon = (wish, options) =>
  iconSvg(
    wish === "iron"
      ? `${rod("M12.5 16 Q13.5 8.5 19.5 8.5 H25.5 Q28.8 8.5 28 15.5", "#ff9fb2", 2.6)}
         <path d="M5.5 30 H33.5 L31.6 22 Q28 15 18.5 15.4 Q9 16.6 5.5 30 Z" fill="#d9dde6" stroke="${K}" stroke-width="2"/>
         <path d="M5.5 30 H33.5 V32.6 Q33.5 33.6 32.4 33.6 H6.6 Q5.5 33.6 5.5 32.4 Z" fill="#9aa3b5" stroke="${K}" stroke-width="1.8"/>
         <rect x="15" y="20" width="9" height="4.4" rx="2.2" fill="#ff9d4d" stroke="${K}" stroke-width="1.3"/>
         ${shine(26.6, 20.6, 2, 0.9, -30)}`
      : wish === "scent"
        ? `${rod("M20 23 V35", "#5cb85f", 2.2)}
           <path d="M20 31 Q13 30 11.5 25.5 Q17.5 25 20 31 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.5"/>
           ${[0, 72, 144, 216, 288]
             .map((angle) => {
               const radians = ((angle - 90) * Math.PI) / 180;
               return `<circle cx="${r2(20 + Math.cos(radians) * 5.6)}" cy="${r2(16 + Math.sin(radians) * 5.6)}" r="4.4" fill="#c9a7f0" stroke="${K}" stroke-width="1.6"/>`;
             })
             .join("")}
           <circle cx="20" cy="16" r="3.4" fill="#ffe27a" stroke="${K}" stroke-width="1.5"/>
           <path d="M28.5 6.5 q1.8 -1.8 3.6 0 t3.6 0 M30 11 q1.5 -1.5 3 0 t3 0" fill="none" stroke="#ff9fb2" stroke-width="1.6"/>
           ${shine(18.8, 9.4, 1.4, 0.7, -30)}`
        : `<path d="M28.6 9.6 Q37 17 27 22.4 Q15 27.4 11.6 19.6" fill="none" stroke="#ff6f91" stroke-width="2.2"/>
           ${rod("M8.5 33 L29.5 8", "#d9dde6", 2.6)}
           <ellipse cx="28.4" cy="9.4" rx="1" ry="2.2" transform="rotate(40 28.4 9.4)" fill="#fff" stroke="${K}" stroke-width="0.8"/>
           <circle cx="11.6" cy="19.6" r="1.6" fill="#ff6f91" stroke="${K}" stroke-width="1.1"/>
           ${shine(21, 17.6, 1.4, 0.6, -50)}`,
    options,
  );

/** Ikonki miejsc na mapie (`data-place`). */
export const MAP_ICONS = Object.freeze({
  farma: wheatIcon,
  dom: houseIcon,
  szklarnia: greenhouseIcon,
  miasteczko: townIcon,
  pralnia: laundryIcon,
  // Przychodnia „Anty-Bul” (2026-12-23).
  przychodnia: clinicIcon,
  // Las za farmą (L6): ten sam świerczek z grzybkiem co na karcie „Poranek”.
  las: forestIcon,
});

/** Ptaszek „zrobione” (zadania na mapie) — ten sam rysunek co w księdze Przyjaciele. */
export const doneIcon = checkIcon;

// ---------- Serduszka ----------

/**
 * Serduszko zdrowia i Rangi: `full` — czerwone, `half` — lewa połowa czerwona, `empty` — blade (zgubione w kopalni).
 */
export function hpHeartIcon(kind = "full", options) {
  if (kind === "empty")
    return iconSvg(`<path d="${HEART}" fill="#f6eef8" stroke="${K}" stroke-width="1.8" opacity=".85"/>`, options);
  if (kind === "half")
    return iconSvg(
      `<path d="${HEART}" fill="#f6eef8"/><path d="${HEART_LEFT}" fill="#e8465a"/>
       <path d="${HEART}" fill="none" stroke="${K}" stroke-width="2"/>${shine(14.5, 16, 2.4, 1.3, -35)}`,
      options,
    );
  return iconSvg(
    `<path d="${HEART}" fill="#e8465a" stroke="${K}" stroke-width="2"/>${shine(14.5, 16, 2.4, 1.3, -35)}`,
    options,
  );
}

/**
 * Rząd serduszek: `halves` — połówki (3 → 1½ serduszka), `max` — wszystkie połówki (puste serduszka dopełniają rząd).
 * HTML: `<span class="farma-hearts" role="img" aria-label="1,5 serduszka">…</span>` — `data-halves` dla testów.
 */
export function heartsRow(halves, { max = 0, label = "" } = {}) {
  const have = Math.max(0, Math.floor(halves || 0));
  const icons = [];
  for (let index = 0; index < Math.floor(have / 2); index += 1) icons.push(hpHeartIcon("full"));
  if (have % 2) icons.push(hpHeartIcon("half"));
  const empty = Math.max(0, Math.floor(max / 2) - Math.ceil(have / 2));
  for (let index = 0; index < empty; index += 1) icons.push(hpHeartIcon("empty"));
  const count = `${have / 2}`.replace(".", ",");
  return `<span class="farma-hearts" role="img" aria-label="${label || `${count} ${have === 2 ? "serduszko" : "serduszka"}`}" data-halves="${have}">${icons.join("")}</span>`;
}

// ---------- Kopalnia ----------

/** Błękitny klejnot z fasetkami (łupy wyprawy w nagłówku kopalni). */
export const gemIcon = (options) =>
  iconSvg(
    `<path d="M11 8 L29 8 L35 16 L20 34 L5 16 Z" fill="#8fd3ff"/>
     <path d="M11 8 L29 8 L35 16 L5 16 Z" fill="#bfe9ff"/>
     <path d="M5 16 H35 M15 8 L12.5 16 L20 34 L27.5 16 L25 8" fill="none" stroke="${K}" stroke-width="1.4"/>
     <path d="M11 8 L29 8 L35 16 L20 34 L5 16 Z" fill="none" stroke="${K}" stroke-width="2"/>
     ${shine(12.5, 12, 2, 1)}`,
    options,
  );

/** Kłódka (zamknięte miejsce wyprawy). */
export const lockIcon = (options) =>
  iconSvg(
    `${rod("M13 18 V12.5 Q13 5.5 20 5.5 Q27 5.5 27 12.5 V18", "#b8c2d6", 2.6)}
     <rect x="9" y="17" width="22" height="17" rx="3" fill="#f4c542" stroke="${K}" stroke-width="2"/>
     <circle cx="20" cy="24" r="2.3" fill="${K}"/><path d="M20 25 V29.5" stroke="${K}" stroke-width="2.3"/>
     ${shine(13, 20.5, 2, 1)}`,
    options,
  );

const STAR = starPath(27, 13, 8.5, 3.8);
/**
 * Klasy wypraw: tarcza, różdżka, kompas, rakieta, piracka flaga, maska ninja, strzelba na skarpetki (karty klas
 * w Przedsionku).
 */
const CLASS_ART = Object.freeze({
  wojowniczka: `<path d="M20 4 L33 8.5 L33 19 C33 27 27 33 20 36 C13 33 7 27 7 19 L7 8.5 Z" fill="#8fd3ff"/>
     <path d="M20 4.5 V35.5 M7.5 17.5 H32.5" stroke="#f4c542" stroke-width="3.4"/>
     <path d="M20 4 L33 8.5 L33 19 C33 27 27 33 20 36 C13 33 7 27 7 19 L7 8.5 Z" fill="none" stroke="${K}" stroke-width="2"/>
     ${shine(12, 11.5, 2.2, 1.1, -40)}`,
  czarodziejka: `${rod("M7 34 L22 19", "#9b6ddb", 3.4)}
     <path d="${STAR}" fill="#f4c542" stroke="${K}" stroke-width="2"/>
     <path d="${starPath(9.5, 11, 4, 1.6, 4)}" fill="#fff3a8" stroke="${K}" stroke-width="1.3"/>
     ${shine(24.5, 11, 1.6, 0.8)}`,
  poszukiwaczka: `<circle cx="20" cy="6" r="2.8" fill="none" stroke="${K}" stroke-width="1.8"/>
     <circle cx="20" cy="21.5" r="14" fill="#f4c542" stroke="${K}" stroke-width="2"/>
     <circle cx="20" cy="21.5" r="10.5" fill="#fffaf2" stroke="${K}" stroke-width="1.6"/>
     <path d="M20 12.5 L23 21.5 L17 21.5 Z" fill="#e8465a"/><path d="M20 30.5 L23 21.5 L17 21.5 Z" fill="#b8c2d6"/>
     <path d="M20 12.5 L23 21.5 L20 30.5 L17 21.5 Z" fill="none" stroke="${K}" stroke-width="1.6"/>
     <circle cx="20" cy="21.5" r="1.4" fill="${K}"/>
     ${shine(12.5, 14, 2, 1, -45)}`,
  astronautka: `<path d="M16 28 Q20 39.5 24 28 Z" fill="#ff9d4d" stroke="${K}" stroke-width="1.6"/>
     <path d="M13.5 22 L7 30.5 L13.5 29.5 Z M26.5 22 L33 30.5 L26.5 29.5 Z" fill="#e8465a" stroke="${K}" stroke-width="1.8"/>
     <path d="M20 3 C27 8 28.5 18 27 29 L13 29 C11.5 18 13 8 20 3 Z" fill="#fffaf2" stroke="${K}" stroke-width="2"/>
     <path d="M20 3 C23.4 5.4 25.3 8 26.2 10.8 L13.8 10.8 C14.7 8 16.6 5.4 20 3 Z" fill="#e8465a" stroke="${K}" stroke-width="1.6"/>
     <circle cx="20" cy="17.5" r="3.8" fill="#8fd3ff" stroke="${K}" stroke-width="1.6"/>
     ${shine(16, 14, 1.4, 0.8, -60)}`,
  piratka: `${rod("M8 5 V37", "#8a5a3b", 2.2)}
     <path d="M8 6 Q15 3 21.5 6 Q28 9 35 6 L35 22 Q28 25 21.5 22 Q15 19 8 22 Z" fill="#3b2f4a" stroke="${K}" stroke-width="2"/>
     <path d="M16 19.5 L27 14.5 M16 14.5 L27 19.5" stroke="#fffaf2" stroke-width="1.8"/>
     <circle cx="21.5" cy="11.5" r="4.2" fill="#fffaf2"/><rect x="19.4" y="13.5" width="4.2" height="3" rx="1" fill="#fffaf2"/>
     <circle cx="20" cy="11.4" r="1.1" fill="${K}"/><circle cx="23" cy="11.4" r="1.1" fill="${K}"/>
     <circle cx="8" cy="4" r="2.2" fill="#f4c542" stroke="${K}" stroke-width="1.4"/>
     ${shine(12.5, 8.2, 1.8, 0.8, -15)}`,
  ogrodniczka: `<path d="M30 13 L37.5 9 L35.5 15.5 Z M30 15.5 L37 19.5 L33 21 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.6"/>
     <circle cx="19" cy="20" r="14" fill="#4b3d5e" stroke="${K}" stroke-width="2"/>
     <path d="M6 12.5 Q19 8 32 12.5" fill="none" stroke="#7cc96a" stroke-width="3"/>
     <path d="M6.5 16.5 Q19 12.5 31.5 16.5 L31.5 23 Q19 19.5 6.5 23 Z" fill="#ffe3c4" stroke="${K}" stroke-width="1.6"/>
     <ellipse cx="14" cy="19" rx="2" ry="1.7" fill="${K}"/><ellipse cx="24" cy="19" rx="2" ry="1.7" fill="${K}"/>
     <path d="M11 15.8 L16 17 M27 15.8 L22 17" stroke="${K}" stroke-width="1.5"/>
     ${shine(11, 27, 2, 1, -45)}`,
  postapo: `<g transform="translate(1.4 2.6) scale(.92) rotate(40 20 20)"><path d="M16.6 24 H23.4 Q24 31 28 36 Q22 39.6 17 37 Q15.6 31 16.6 24 Z" fill="#a8743f" stroke="${K}" stroke-width="2"/>
     <path d="M15.6 6 L16.4 -3 H23 Q23 1 27.4 1.6 Q30 5 26 7 Z" fill="#ff9fb2" stroke="${K}" stroke-width="1.8"/><path d="M16.4 .6 H22.6" stroke="#fffaf2" stroke-width="2"/>
     <path d="M16.4 26 V15 Q15.8 9.6 11 6 H29 Q24.2 9.6 23.6 15 V26 Z" fill="#f0b45a" stroke="${K}" stroke-width="2"/>
     <path d="M11 6 H29" stroke="${K}" stroke-width="4.6"/><path d="M11.6 6 H28.4" stroke="#ffd98a" stroke-width="2"/>
     <path d="M20 23.4 C15.6 20.4 17.4 17 20 19 C22.6 17 24.4 20.4 20 23.4 Z" fill="#e8465a"/></g>
     ${shine(24.6, 17.4, 1.5, 0.8, -50)}`,
});
export const CLASS_ICON_IDS = Object.freeze(Object.keys(CLASS_ART));
// Ikonka klasy Sówki.
export const classIcon = (id, options) => iconSvg(CLASS_ART[id] || CLASS_ART.poszukiwaczka, options);

/** Miejsca wypraw: kilof (kopalnia), choinka (las), góra z grotą (grota), zamek (lochy), wieżowce (Neonowo). */
const PLACE_ART = Object.freeze({
  kopalnia: `${rod("M12 35 L21.5 9.5", "#c98d5e", 3.4)}
     <path d="M5.5 15.5 Q18 0.5 35 11 L32 14 Q19.5 6.5 9 18 Z" fill="#b8c2d6" stroke="${K}" stroke-width="2"/>
     ${shine(13, 10, 2, 0.9, -35)}`,
  las: `<rect x="17.5" y="29" width="5" height="7" fill="#8a5a3b" stroke="${K}" stroke-width="1.8"/>
     <path d="M20 4 L29 15 L25 15 L32 23 L27.5 23 L34 31 L6 31 L12.5 23 L8 23 L15 15 L11 15 Z" fill="#4f9d69" stroke="${K}" stroke-width="2"/>
     ${shine(16.5, 13, 1.8, 0.9, -50)}`,
  grota: `<path d="M3 34 L15 11 L21 20 L26 13.5 L37 34 Z" fill="#a9b4c8" stroke="${K}" stroke-width="2"/>
     <path d="M15 11 L11.4 18 L13.6 17 L15.6 19 L17.6 16.6 Z M26 13.5 L23.2 17.4 L25 17 L26.8 18.4 L28.4 16.6 Z" fill="#fff" stroke="${K}" stroke-width="1.2"/>
     <path d="M15.5 34 Q15.5 26.5 20.5 26.5 Q25.5 26.5 25.5 34 Z" fill="#3b2f4a"/>
     ${shine(9.5, 26, 2, 1, -60)}`,
  lochy: `<path d="M27.5 9.5 V3 L32.5 4.5 L27.5 6" fill="#e8465a" stroke="${K}" stroke-width="1.4"/>
     <rect x="10" y="17" width="20" height="17" fill="#c3c9d6" stroke="${K}" stroke-width="2"/>
     <path d="M3.5 34 V10 H6 V12.5 H8.5 V10 H11 V12.5 H13.5 V10 H16 V34 Z M24 34 V10 H26.5 V12.5 H29 V10 H31.5 V12.5 H34 V10 H36.5 V34 Z" fill="#d5dde6" stroke="${K}" stroke-width="2"/>
     <path d="M16 34 V27 Q20 21.5 24 27 V34 Z" fill="#8a5a3b" stroke="${K}" stroke-width="1.6"/>
     <rect x="8" y="17" width="3.6" height="4.6" rx="1.6" fill="#3b2f4a"/><rect x="28.4" y="17" width="3.6" height="4.6" rx="1.6" fill="#3b2f4a"/>
     ${shine(6.4, 26, 1.6, 0.8, -70)}`,
  neonowo: `<path d="M3.5 35 V17 H13 V35 Z M27 35 V13 H36.5 V35 Z" fill="#7a6fc4" stroke="${K}" stroke-width="2"/>
     <path d="M11 35 V7 H29 V35 Z" fill="#4c4680" stroke="${K}" stroke-width="2"/><path d="M20 7 V2.5" stroke="${K}" stroke-width="2"/>
     <circle cx="20" cy="2.8" r="1.8" fill="#ff7cc4" stroke="${K}" stroke-width="1"/>
     <path d="M14 11.5 H18 M22 11.5 H26 M14 30 H18 M22 26 H26" stroke="#ffe066" stroke-width="2.4"/>
     <path d="M20 25.4 C14.6 21.8 15 16.6 18 16.8 Q19.6 17 20 18.6 Q20.4 17 22 16.8 C25 16.6 25.4 21.8 20 25.4 Z" fill="#ff7cc4"/>
     <path d="M6.4 21 H10 M6.4 26 H10 M30 18 H33.6 M30 23 H33.6 M30 28 H33.6" stroke="#6ff2e4" stroke-width="2"/>
     ${shine(13.4, 9.2, 1.4, 0.6, 0)}`,
});
export const PLACE_ICON_IDS = Object.freeze(Object.keys(PLACE_ART));
// Ikonka miejsca wyprawy.
export const placeIcon = (id, options) => iconSvg(PLACE_ART[id] || PLACE_ART.kopalnia, options);

const RING = 'stroke-width="4.6"';
/** Umiejętności klas (przycisk w pasku walki): wir, spadająca gwiazda, lupa, planeta, flaga, chmurka z deszczem. */
const ABILITY_ART = Object.freeze({
  huragan: `<path d="M6 9 Q20 15 34 9 Q30.5 17.5 26 22 Q22 27.5 21 35.5 Q17 28.5 14 22 Q9.5 16 6 9 Z" fill="#d5dde6" stroke="${K}" stroke-width="2"/>
     <path d="M10.5 15.5 Q20 19.5 29 15.5 M14.5 21.5 Q20 24 25 21.5 M17.5 27.5 Q20.5 29 23 27.5" fill="none" stroke="${K}" stroke-width="1.6"/>
     <ellipse cx="20" cy="9" rx="14" ry="4" fill="#eef2f7" stroke="${K}" stroke-width="2"/>
     ${shine(12, 8.5, 2.2, 0.9, 0)}`,
  "gwiezdny-deszcz": `${rod("M3 24 L14 18 M6 33 L17 25 M12 37 L21 29", "#c9a7f0", 2)}
     <path d="${starPath(25, 15, 10, 4.4)}" fill="#f4c542" stroke="${K}" stroke-width="2"/>
     ${shine(22, 12.5, 1.6, 0.8)}`,
  nosek: `${rod("M25 25 L34.5 34.5", "#8a5a3b", 3.8)}
     <circle cx="17" cy="17" r="10.5" fill="#d8f3ff" stroke="${K}" stroke-width="2.6"/>
     <circle cx="17" cy="17" r="7.6" fill="none" stroke="#fff" stroke-width="1.4" opacity=".7"/>
     ${shine(13, 13, 2.8, 1.4, -45)}`,
  orbita: `<ellipse cx="20" cy="20" rx="17" ry="5" transform="rotate(-20 20 20)" fill="none" stroke="${K}" ${RING}/>
     <ellipse cx="20" cy="20" rx="17" ry="5" transform="rotate(-20 20 20)" fill="none" stroke="#f4c542" stroke-width="2.2"/>
     <circle cx="20" cy="20" r="10" fill="#c9a7f0" stroke="${K}" stroke-width="2"/>
     <path d="M12.5 17 Q20 14 27.5 16.5" fill="none" stroke="#b48ce0" stroke-width="2"/>
     <path d="M35.97 14.19 A17 5 -20 0 1 4.03 25.81" fill="none" stroke="${K}" ${RING}/>
     <path d="M35.97 14.19 A17 5 -20 0 1 4.03 25.81" fill="none" stroke="#f4c542" stroke-width="2.2"/>
     ${shine(16, 14, 2.2, 1.1)}`,
  abordaz: CLASS_ART.piratka,
  deszczyk: `<path d="M10 22 Q5 22 6 17 Q7 12.5 12 13.5 Q13 6 20.5 7 Q27 8 27 13.6 Q34 13 34 18.5 Q34 22 30 22 Z" fill="#eef2f7" stroke="${K}" stroke-width="2"/>
     ${[12.5, 20, 27.5]
       .map(
         (x, index) =>
           `<path d="M${x} ${26 + (index % 2) * 3} Q${x - 2.4} ${30 + (index % 2) * 3} ${x} ${32 + (index % 2) * 3} Q${x + 2.4} ${30 + (index % 2) * 3} ${x} ${26 + (index % 2) * 3} Z" fill="#8fd3ff" stroke="${K}" stroke-width="1.4"/>`,
       )
       .join("")}
     ${shine(15, 13.5, 2.2, 1.1)}`,
  wirowanie: `<rect x="5" y="4" width="30" height="32" rx="4.6" fill="#fffaf2" stroke="${K}" stroke-width="2"/>
     <path d="M5.6 11.6 H34.4" stroke="${K}" stroke-width="1.6"/><circle cx="29.6" cy="8" r="1.9" fill="#e8465a" stroke="${K}" stroke-width="1.2"/><path d="M9 8 H16" stroke="#b8c2d6" stroke-width="2.2"/>
     <circle cx="20" cy="23.4" r="9.6" fill="#8fd3ff" stroke="${K}" stroke-width="2.2"/>
     <path d="M20 17 A6.4 6.4 0 1 1 13.8 25.4" fill="none" stroke="#fffaf2" stroke-width="2.6"/><path d="M20 21 A2.6 2.6 0 1 1 17.6 24.6" fill="none" stroke="#fffaf2" stroke-width="2"/>
     <circle cx="24.4" cy="19.6" r="2.4" fill="#ff9fb2" stroke="${K}" stroke-width="1.2"/><circle cx="15.8" cy="27.6" r="2.2" fill="#ffe066" stroke="${K}" stroke-width="1.2"/>
     ${shine(9.6, 15.4, 1.2, 0.7, -45)}`,
});
export const ABILITY_ICON_IDS = Object.freeze(Object.keys(ABILITY_ART));
// Ikonka umiejętności klasy.
export const abilityIcon = (id, options) => iconSvg(ABILITY_ART[id] || ABILITY_ART["gwiezdny-deszcz"], options);

/** Wszystkie pojedyncze ikonki tego pliku (testy: kontur, bez emoji; atlas). */
export const FARM_ICONS = Object.freeze({
  ...MORNING_ICONS,
  wheat: wheatIcon,
  house: houseIcon,
  greenhouse: greenhouseIcon,
  town: townIcon,
  map: mapIcon,
  gem: gemIcon,
  lock: lockIcon,
  heart: (options) => hpHeartIcon("full", options),
  heartHalf: (options) => hpHeartIcon("half", options),
  heartEmpty: (options) => hpHeartIcon("empty", options),
});
