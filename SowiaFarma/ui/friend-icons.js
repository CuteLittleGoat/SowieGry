// Sowia Farma — rysowane ikonki przyjaźni (etap 3, P2; Analiza 9, rozdz. 10.5): tekst SVG 40 × 40 w stylu Sowiego
// Świata (jak shared/dziupla/butik-icons.js): kontur #3b2f4a, zaokrąglone łączenia, pastelowe kolory, biały błysk.
// Bez emoji. Klasa `farma-icon-svg` (style.css — wysokość wiersza tekstu; `is-big` — 28 px). Ikonka nie ma własnego
// opisu — obok zawsze stoi tekst (`aria-hidden`); wyjątek: rząd kwiatków (`flowerRow`) ma opis „3 z 10 kwiatków”.
import { MAX_FLOWERS, PETALS_PER_FLOWER } from "../data/friends.js";

export const K = "#3b2f4a";
export const FRIEND_COLORS = Object.freeze({
  petal: "#ff9fb2",
  petalEmpty: "#f6eef8",
  center: "#f4c542",
  gift: "#9b6ddb",
  ribbon: "#ff6f91",
  balloon: "#e8465a",
  letter: "#fff6e3",
  heart: "#ff6f91",
  smile: "#f4c542",
  cloud: "#d5dde6",
  check: "#3fae6a",
  ask: "#bfe9ff",
});
const C = FRIEND_COLORS;
// Zaokrąglenie do setnych (krótszy kod SVG).
const r2 = (value) => Math.round(value * 100) / 100;

/**
 * Opakowanie ikonki: `<svg class="farma-icon-svg" viewBox="0 0 40 40">`. `big` — klasa `is-big` (28 px). Złamania
 * wierszy z wcięciami w treści są usuwane (bez pustych węzłów tekstu w SVG).
 */
export const iconSvg = (body, { big = false, label = "" } = {}) =>
  `<svg class="farma-icon-svg${big ? " is-big" : ""}" viewBox="0 0 40 40" ${
    label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'
  } focusable="false" stroke-linejoin="round" stroke-linecap="round">${body.replace(/\s*\n\s*/g, "")}</svg>`;

const shine = (x, y, rx = 2.6, ry = 1.3, angle = -25) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${x} ${y})" fill="#fff" opacity=".8"/>`;

/**
 * Kwiatek przyjaźni: 5 płatków wokół żółtego środka; `petals` (0–5) — ile płatków jest już różowych (reszta blada
 * z przerywanym konturem), od górnego zgodnie ze wskazówkami zegara.
 */
export function flowerBody(petals = PETALS_PER_FLOWER) {
  const parts = [];
  for (let index = 0; index < PETALS_PER_FLOWER; index += 1) {
    const angle = -90 + index * 72;
    const rad = (angle * Math.PI) / 180;
    const px = r2(20 + Math.cos(rad) * 9.5);
    const py = r2(20 + Math.sin(rad) * 9.5);
    const full = index < petals;
    parts.push(
      `<ellipse cx="${px}" cy="${py}" rx="7.2" ry="5.6" transform="rotate(${angle} ${px} ${py})" fill="${
        full ? C.petal : C.petalEmpty
      }" stroke="${K}" stroke-width="1.8"${full ? "" : ' stroke-dasharray="2.4 2.2" opacity=".8"'}/>`,
    );
  }
  parts.push(`<circle cx="20" cy="20" r="5.4" fill="${C.center}" stroke="${K}" stroke-width="1.8"/>`);
  if (petals > 0) parts.push(shine(17.6, 17.8, 1.8, 1));
  return parts.join("");
}

/** Pojedynczy kwiatek (np. „+1 płatek”, nowy kwiatek). */
export const flowerIcon = (petals = PETALS_PER_FLOWER, options = {}) => iconSvg(flowerBody(petals), options);

/**
 * Rząd 10 kwiatków przyjaźni dla `petals` płatków (0–50): pełne kwiatki, jeden częściowy (tyle płatków, ile już jest)
 * i puste. HTML: `<span class="farma-flowers" role="img" aria-label="3 z 10 kwiatków">…</span>`.
 */
export function flowerRow(petals) {
  const total = Math.max(0, Math.min(MAX_FLOWERS * PETALS_PER_FLOWER, Math.floor(petals || 0)));
  const full = Math.floor(total / PETALS_PER_FLOWER);
  const icons = [];
  for (let index = 0; index < MAX_FLOWERS; index += 1) {
    const filled = index < full ? PETALS_PER_FLOWER : index === full ? total % PETALS_PER_FLOWER : 0;
    icons.push(iconSvg(flowerBody(filled)));
  }
  return `<span class="farma-flowers" role="img" aria-label="${full} z ${MAX_FLOWERS} kwiatków">${icons.join("")}</span>`;
}

/** Prezent: fioletowe pudełko z różową kokardą. */
export const giftIcon = (options) =>
  iconSvg(
    `<rect x="8" y="17" width="24" height="17" rx="2.5" fill="${C.gift}" stroke="${K}" stroke-width="2"/>
     <rect x="6" y="12" width="28" height="7" rx="2" fill="#b48ce0" stroke="${K}" stroke-width="2"/>
     <rect x="17.5" y="12" width="5" height="22" fill="${C.ribbon}" stroke="${K}" stroke-width="1.6"/>
     <path d="M20 12 C14 4 8 8 12.5 12 Z M20 12 C26 4 32 8 27.5 12 Z" fill="${C.ribbon}" stroke="${K}" stroke-width="1.8"/>
     ${shine(12, 21, 2.2, 1.1)}`,
    options,
  );

/** Balonik urodzinowy: czerwony balonik na sznurku z błyskiem. */
export const balloonIcon = (options) =>
  iconSvg(
    `<path d="M20 27 Q17 31 21 34 Q24 37 20 39" fill="none" stroke="${K}" stroke-width="1.6"/>
     <ellipse cx="20" cy="15" rx="9.5" ry="11.5" fill="${C.balloon}" stroke="${K}" stroke-width="2"/>
     <path d="M18 26.2 L22 26.2 L20 28.6 Z" fill="${C.balloon}" stroke="${K}" stroke-width="1.6"/>
     ${shine(16, 10, 2.6, 1.6, -30)}`,
    options,
  );

/** List: koperta z różowym serduszkiem-pieczęcią. */
export const letterIcon = (options) =>
  iconSvg(
    `<rect x="6" y="11" width="28" height="19" rx="2.5" fill="${C.letter}" stroke="${K}" stroke-width="2"/>
     <path d="M7 12.5 L20 22 L33 12.5" fill="none" stroke="${K}" stroke-width="1.8"/>
     <path d="M20 24.5 C16.5 21.5 17 18.6 20 20.4 C23 18.6 23.5 21.5 20 24.5 Z" fill="${C.heart}" stroke="${K}" stroke-width="1.4"/>`,
    options,
  );

/** Serduszko „ulubione”. */
export const heartIcon = (options) =>
  iconSvg(
    `<path d="M20 33 C6 24 7 11 15 11 C18 11 20 14 20 15.5 C20 14 22 11 25 11 C33 11 34 24 20 33 Z" fill="${C.heart}" stroke="${K}" stroke-width="2"/>
     ${shine(14.5, 16, 2.4, 1.3, -35)}`,
    options,
  );

/** Uśmiech „lubi”: żółta buźka. */
export const smileIcon = (options) =>
  iconSvg(
    `<circle cx="20" cy="20" r="13" fill="${C.smile}" stroke="${K}" stroke-width="2"/>
     <circle cx="15.5" cy="17.5" r="1.8" fill="${K}"/><circle cx="24.5" cy="17.5" r="1.8" fill="${K}"/>
     <path d="M14 23 Q20 29 26 23" fill="none" stroke="${K}" stroke-width="2"/>
     <ellipse cx="12.5" cy="22.5" rx="1.8" ry="1.1" fill="#ff9fb2"/><ellipse cx="27.5" cy="22.5" rx="1.8" ry="1.1" fill="#ff9fb2"/>
     ${shine(14.5, 12.5, 2.4, 1.2)}`,
    options,
  );

/** Szara chmurka „nie lubi” (z kropelką). */
export const cloudIcon = (options) =>
  iconSvg(
    `<path d="M10 27 Q5 27 6 22 Q7 17.5 12 18.5 Q13 11 20.5 12 Q27 13 27 18.6 Q34 18 34 23.5 Q34 27 30 27 Z" fill="${C.cloud}" stroke="${K}" stroke-width="2"/>
     <path d="M16 31 Q14.5 34 16 35 Q17.5 34 16 31 Z" fill="#bfe9ff" stroke="${K}" stroke-width="1.3"/>
     ${shine(15, 19, 2.2, 1.1)}`,
    options,
  );

/** Znaczek „zrobione”: zielone kółko z ptaszkiem. */
export const checkIcon = (options) =>
  iconSvg(
    `<circle cx="20" cy="20" r="13" fill="${C.check}" stroke="${K}" stroke-width="2"/>
     <path d="M13.5 20.5 L18 25 L27 15" fill="none" stroke="#fff" stroke-width="3.4"/>
     <path d="M13.5 20.5 L18 25 L27 15" fill="none" stroke="${K}" stroke-width="1"/>`,
    options,
  );

/** Znak zapytania w błękitnym kółku (nieodkryte). */
export const askIcon = (options) =>
  iconSvg(
    `<circle cx="20" cy="20" r="13" fill="${C.ask}" stroke="${K}" stroke-width="2"/>
     <path d="M15.5 16 Q15.5 11 20 11 Q24.5 11 24.5 15.5 Q24.5 18.5 20.5 20 L20.5 23" fill="none" stroke="${K}" stroke-width="2.6"/>
     <circle cx="20.5" cy="28" r="1.9" fill="${K}"/>`,
    options,
  );

/** Wóz wędrowca (etap P5a): daszek w pomarańczowo-białe paski, drewniana skrzynia i dwa koła. */
export const wagonIcon = (options) =>
  iconSvg(
    `<path d="M8 14 L8 24 M32 14 L32 24" stroke="${K}" stroke-width="2"/>
     <path d="M5 14 Q5 7 20 7 Q35 7 35 14 Z" fill="#ff9d4d" stroke="${K}" stroke-width="2"/>
     <path d="M15 8 L13.5 14 M25 8 L26.5 14" stroke="#fff" stroke-width="2.6"/>
     <path d="M5 14 Q5 7 20 7 Q35 7 35 14 Z" fill="none" stroke="${K}" stroke-width="2"/>
     <rect x="5" y="20" width="30" height="9" rx="2" fill="#c98d5e" stroke="${K}" stroke-width="2"/>
     <circle cx="12" cy="31" r="4.6" fill="#8a5a3b" stroke="${K}" stroke-width="2"/>
     <circle cx="28" cy="31" r="4.6" fill="#8a5a3b" stroke="${K}" stroke-width="2"/>
     <circle cx="12" cy="31" r="1.4" fill="#f4c542"/><circle cx="28" cy="31" r="1.4" fill="#f4c542"/>
     ${shine(10, 23, 2.2, 1)}`,
    options,
  );

/** Nuty (etap P5b-1 — koncert Świerszcza Fryderyka na kramie): dwie fioletowe ósemki połączone belką. */
export const noteIcon = (options) =>
  iconSvg(
    `<path d="M15 27 L15 9 L32 5 L32 23" fill="none" stroke="${K}" stroke-width="5"/>
     <path d="M15 27 L15 9 L32 5 L32 23" fill="none" stroke="#9b6ddb" stroke-width="2.4"/>
     <path d="M15 9 L32 5 L32 10 L15 14 Z" fill="#9b6ddb" stroke="${K}" stroke-width="2"/>
     <ellipse cx="11" cy="28" rx="5.5" ry="4.2" transform="rotate(-20 11 28)" fill="#9b6ddb" stroke="${K}" stroke-width="2"/>
     <ellipse cx="28" cy="24" rx="5.5" ry="4.2" transform="rotate(-20 28 24)" fill="#9b6ddb" stroke="${K}" stroke-width="2"/>
     ${shine(9.5, 26.5, 2, 1)}${shine(26.5, 22.5, 2, 1)}`,
    options,
  );

/** Wszystkie ikonki (testy: kontur, bez emoji). */
/**
 * Obrazek w drewnianej ramce (etap P5b-2 — ozdoba na kramie wędrownego kupca): niebo, zielone wzgórza i słońce,
 * zawieszka na górze.
 */
export const frameIcon = (options) =>
  iconSvg(
    `<path d="M15 9 L20 3.5 L25 9" fill="none" stroke="${K}" stroke-width="2"/>
     <rect x="5" y="8" width="30" height="26" rx="3" fill="#c98d5e" stroke="${K}" stroke-width="2"/>
     <rect x="10" y="13" width="20" height="16" rx="1.5" fill="#bfe9ff" stroke="${K}" stroke-width="2"/>
     <path d="M10 25 Q15 18 20 23 Q25 19 30 23 L30 29 L10 29 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.6"/>
     <circle cx="24.5" cy="17.5" r="2.6" fill="#f4c542" stroke="${K}" stroke-width="1.4"/>
     ${shine(8.5, 11.5, 2, 1)}`,
    options,
  );

export const FRIEND_ICONS = Object.freeze({
  flower: flowerIcon,
  gift: giftIcon,
  balloon: balloonIcon,
  letter: letterIcon,
  heart: heartIcon,
  smile: smileIcon,
  cloud: cloudIcon,
  check: checkIcon,
  ask: askIcon,
  wagon: wagonIcon,
  note: noteIcon,
  frame: frameIcon,
});
