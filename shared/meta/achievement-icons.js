// Ikonki osiągnięć Sowiej Akademii rysowane jako SVG w stylu Sowiego Świata (kontur #3b2f4a, pastelowe kolory, biały
// błysk) — od etapu P6 Sowiej Farmy (2026-12-08) nowe osiągnięcia mają rysunek zamiast emoji. Tekst SVG trafia do
// wiersza osiągnięcia w zakładce „Sowa” (shared/menu/owl-tab.js) — klasa `menu-achievement-icon` (rozmiar w menu.css).
const K = "#3b2f4a";

/** Kwiatek przyjaźni (5 płatków i środek) w punkcie (x, y): `r` — promień płatka. */
function flower(x, y, r, color) {
  const petals = [0, 1, 2, 3, 4]
    .map((index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 5;
      const px = (x + Math.cos(angle) * r * 1.15).toFixed(2);
      const py = (y + Math.sin(angle) * r * 1.15).toFixed(2);
      return `<circle cx="${px}" cy="${py}" r="${r}"/>`;
    })
    .join("");
  return `<g fill="${color}" stroke="${K}" stroke-width="1.2">${petals}</g>
    <circle cx="${x}" cy="${y}" r="${(r * 0.85).toFixed(2)}" fill="#ffe27a" stroke="${K}" stroke-width="1.1"/>
    <ellipse cx="${(x - r * 0.3).toFixed(2)}" cy="${(y - r * 0.3).toFixed(2)}" rx="${(r * 0.32).toFixed(2)}" ry="${(r * 0.22).toFixed(2)}" fill="#fff" opacity=".9"/>`;
}

/** Złota gwiazdka (5 ramion) w punkcie (x, y): `r` — promień ramion (wcięcia 0,45·r). */
function star(x, y, r) {
  const points = Array.from({ length: 10 }, (_, index) => {
    const angle = -Math.PI / 2 + (index * Math.PI) / 5;
    const radius = index % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(angle) * radius).toFixed(2)},${(y + Math.sin(angle) * radius).toFixed(2)}`;
  }).join(" ");
  return `<polygon points="${points}" fill="#ffd54a" stroke="${K}" stroke-width=".9" stroke-linejoin="round"/>`;
}

/**
 * Zielnik (etap R7 Sowiej Farmy): otwarta księga w okładce `cover`, na lewej stronie zasuszony listek, na prawej
 * kwiatek `bloom` na łodyżce, nad księgą `stars` złotych gwiazdek (1 — 30 gatunków, 2 — 60, 3 — 90); przy trzech
 * gwiazdkach kwiatek ma jeszcze świetlikową poświatę (rośliny niezwykłe).
 */
function herbarium(cover, bloom, stars) {
  const row = Array.from({ length: stars }, (_, index) => star(16 + (index - (stars - 1) / 2) * 7.4, 4.4, 3)).join("");
  const glow =
    stars >= 3
      ? `<circle cx="22.4" cy="15.6" r="5.4" fill="#fff3a8"/><circle cx="26" cy="11.2" r="1" fill="#ffe58a" stroke="${K}" stroke-width=".5"/><circle cx="18.6" cy="11.6" r=".8" fill="#ffe58a" stroke="${K}" stroke-width=".5"/>`
      : "";
  return svg(`
    <path d="M1 11.5 V29 Q9 26.8 16 30.8 Q23 26.8 31 29 V11.5 Z" fill="${cover}" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M16 10.5 Q10 7.6 4.4 9.2 V25 Q10 23.4 16 26.2 Z" fill="#fff8e6" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M16 10.5 Q22 7.6 27.6 9.2 V25 Q22 23.4 16 26.2 Z" fill="#fff8e6" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M6.4 22.6 Q5.6 14.6 12.6 12.4 Q13.8 19.8 6.4 22.6 Z" fill="#7cc96a" stroke="${K}" stroke-width="1"/>
    <path d="M6.8 22 L12.2 13.2 M8.4 19.4 L10.6 19.6 M9.6 17.2 L8.6 15.8" stroke="${K}" stroke-width=".7" stroke-linecap="round" fill="none"/>
    <path d="M7.6 14.6 Q8.6 13.4 10 13" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".9" fill="none"/>
    ${glow}
    <path d="M22.4 18 V24 M22.4 21.6 q2.2 -1.6 3.4 -.4" stroke="#3fae6a" stroke-width="1.4" stroke-linecap="round" fill="none"/>
    ${flower(22.4, 15.6, 1.9, bloom)}
    <path d="M14.2 25.2 h3.6 v3.6 l-1.8 -1.2 -1.8 1.2 Z" fill="#ff8f8f" stroke="${K}" stroke-width=".8" stroke-linejoin="round"/>
    ${row}`);
}

/**
 * Ćma do ikonki Albumu ciem (Las za farmą, L6) w punkcie (x, y) — środek tułowia: dwa skrzydła górne i dwa dolne
 * (pochylone elipsy), tułowik i czułki; `wing` / `under` — kolor skrzydeł górnych i dolnych, `body` — tułowika,
 * `line` — kontur (szara sylwetka nieznanej ćmy ma jasny kontur, ćma z albumu — #3b2f4a).
 */
function moth(x, y, wing, under, body, line) {
  const at = (dx, dy) => [(x + dx).toFixed(2), (y + dy).toFixed(2)];
  const wingAt = (dx, dy, rx, ry, angle, color) => {
    const [cx, cy] = at(dx, dy);
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${cx} ${cy})" fill="${color}" stroke="${line}" stroke-width=".8"/>`;
  };
  const [bx, by] = at(0, 0);
  const [lx, ly] = at(-0.4, -2.4);
  const [rx, ry] = at(0.4, -2.4);
  return `${wingAt(-2.3, -1.8, 2.5, 2, -25, wing)}${wingAt(2.3, -1.8, 2.5, 2, 25, wing)}
    ${wingAt(-1.7, 1.5, 1.7, 1.4, 25, under)}${wingAt(1.7, 1.5, 1.7, 1.4, -25, under)}
    <ellipse cx="${bx}" cy="${by}" rx=".9" ry="2.6" fill="${body}" stroke="${line}" stroke-width=".7"/>
    <path d="M${lx} ${ly} q-.6 -1.6 -1.8 -2 M${rx} ${ry} q.6 -1.6 1.8 -2" fill="none" stroke="${line}" stroke-width=".6" stroke-linecap="round"/>`;
}

/** Biały błysk (przechylona elipsa). */
const gloss = (x, y, rx = 1.8, ry = 0.8, angle = -25) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${x} ${y})" fill="#fff" opacity=".9"/>`;

/** Linia z konturem: gruba ciemna pod spodem i węższa kolorowa na wierzchu (trzonki, szyny, wiatr). */
const rod = (d, color, width = 2.2) =>
  `<path d="${d}" fill="none" stroke="${K}" stroke-width="${width + 2}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Różowe serduszko w punkcie (x, y) — środek; `s` — skala (1 = szerokość ok. 5). */
const heart = (x, y, s = 1, color = "#ff8fab") =>
  `<path d="M0 -1 C-1.2 -2.8 -3.4 -1.8 -2.6 .2 L0 2.6 L2.6 .2 C3.4 -1.8 1.2 -2.8 0 -1 Z" transform="translate(${x} ${y}) scale(${s})" fill="${color}" stroke="${K}" stroke-width="${(0.9 / s).toFixed(2)}" stroke-linejoin="round"/>`;

/**
 * Kremowa główka kózki — ten sam rysunek co kózka Sowiego Butiku (shared/dziupla/butik-icons.js, siatka 40 × 40
 * zmniejszona do 32 × 32): rogi, opadające uszka z różowym środkiem, podłużny pyszczek, oczka, różowy nosek
 * z dziurkami i bródka; `transform` przesuwa i zmniejsza całość.
 */
function goatHead(transform = "") {
  return `<g transform="${transform} scale(.8)"><g stroke="${K}" stroke-width="2" stroke-linejoin="round">
    <path d="M14.5 11 Q10 3.5 15 1.6 Q14.6 6 17.6 9.6 Z M25.5 11 Q30 3.5 25 1.6 Q25.4 6 22.4 9.6 Z" fill="#d9c7a0"/>
    <ellipse cx="8.6" cy="16" rx="5.6" ry="2.8" transform="rotate(18 8.6 16)" fill="#f3e3c8"/>
    <ellipse cx="31.4" cy="16" rx="5.6" ry="2.8" transform="rotate(-18 31.4 16)" fill="#f3e3c8"/>
    <path d="M18.4 32 L20 38 L21.6 32 Z" fill="#fffaf2"/>
    <path d="M12 13.5 Q12 8.6 20 8.6 Q28 8.6 28 13.5 L27.2 26 Q26.4 33.4 20 33.4 Q13.6 33.4 12.8 26 Z" fill="#fffaf2"/>
    <ellipse cx="20" cy="28.2" rx="5" ry="3.6" fill="#ffc2d1" stroke-width="1.5"/></g>
    <ellipse cx="8.4" cy="16" rx="3" ry="1.1" transform="rotate(18 8.4 16)" fill="#ffc2d1"/>
    <ellipse cx="31.6" cy="16" rx="3" ry="1.1" transform="rotate(-18 31.6 16)" fill="#ffc2d1"/>
    <circle cx="16.2" cy="18.6" r="1.8" fill="${K}"/><circle cx="23.8" cy="18.6" r="1.8" fill="${K}"/>
    <circle cx="15.7" cy="18" r=".6" fill="#fff"/><circle cx="23.3" cy="18" r=".6" fill="#fff"/>
    <circle cx="18.4" cy="28" r=".8" fill="${K}"/><circle cx="21.6" cy="28" r=".8" fill="${K}"/>
    ${gloss(15.5, 12, 2.2, 1)}</g>`;
}

/**
 * Prążki zewnętrznego zwoju amonitu (Kolekcjonerka): krótkie kreski w poprzek pasa między linią spirali a brzegiem
 * muszli — górna połowa wokół (16,5; 17,6), promień 4,9–7,1, dolna wokół (15; 17,6), promień 6,4–8,6.
 */
function ammoniteRibs() {
  const at = (cx, r, angle) => `${(cx + Math.cos(angle) * r).toFixed(2)} ${(17.6 + Math.sin(angle) * r).toFixed(2)}`;
  const top = [200, 225, 250, 275, 300, 325].map((deg) => (deg * Math.PI) / 180);
  const bottom = [25, 55, 85, 115, 145].map((deg) => (deg * Math.PI) / 180);
  const d = [
    ...top.map((angle) => `M${at(16.5, 4.9, angle)} L${at(16.5, 7.1, angle)}`),
    ...bottom.map((angle) => `M${at(15, 6.4, angle)} L${at(15, 8.6, angle)}`),
  ].join(" ");
  return `<path d="${d}" stroke="#d99a1e" stroke-width=".9" stroke-linecap="round"/>`;
}

// Otacza rysunek znacznikiem SVG (siatka 32×32, bez wymiarów — rozmiar daje klasa menu-achievement-icon w menu.css).
const svg = (body) =>
  `<svg class="menu-achievement-icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false">${body}</svg>`;

export const ACHIEVEMENT_ICONS = Object.freeze({
  // Dusza towarzystwa: trzy kwiatki przyjaźni (lawendowy, błękitny i różowy z przodu) na zielonych łodyżkach
  // zbiegających się u dołu, z listkiem.
  "dusza-towarzystwa": svg(`
    <path d="M8.5 14 Q9.5 23 15 29.5 M23.5 14 Q22.5 23 17 29.5 M16 21 V30" fill="none" stroke="#3fae6a" stroke-width="2" stroke-linecap="round"/>
    <path d="M16 26.5 q4 -3.6 6.6 -1.4 q-3 3.4 -6.6 1.4 Z" fill="#8fdcaa" stroke="${K}" stroke-width="1"/>
    ${flower(8.5, 9.5, 2.9, "#c9a7f0")}
    ${flower(23.5, 9.5, 2.9, "#8fd3ff")}
    ${flower(16, 16.5, 3.3, "#ff9fb2")}`),
  // Przyjaciółka całego miasteczka: domek z czerwonym dachem i serduszkiem na drzwiach, obok różowy kwiatek.
  "przyjaciolka-miasteczka": svg(`
    <path d="M4 15 L14 6 L24 15" fill="#ff8f8f" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>
    <rect x="6.5" y="14" width="15" height="13.5" rx="1.5" fill="#fff3d6" stroke="${K}" stroke-width="1.6"/>
    <path d="M4 15 L14 6 L24 15" fill="none" stroke="${K}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
    <rect x="11" y="19" width="6" height="8.5" rx="3" fill="#c98a4f" stroke="${K}" stroke-width="1.3"/>
    <path d="M14 22.6 c-1.1 -1.4 -3 0 -1.5 1.4 l1.5 1.4 1.5 -1.4 c1.5 -1.4 -.4 -2.8 -1.5 -1.4 Z" fill="#ff9fb2" stroke="${K}" stroke-width=".8"/>
    <rect x="8.2" y="16" width="2.6" height="2.6" rx=".6" fill="#8fd3ff" stroke="${K}" stroke-width="1"/>
    <path d="M9 9.5 L12 7" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".9"/>
    <path d="M26 29 V22" stroke="#3fae6a" stroke-width="1.8" stroke-linecap="round"/>
    ${flower(26, 20, 2.3, "#ff9fb2")}`),
  // Rozłożyste drzewko (P8): szeroka korona Sowiego Drzewka z trzech kul liści i kwiatkami pąków (różowy, złoty,
  // błękitny), pień i terakotowa doniczka.
  "rozlozyste-drzewko": svg(`
    <path d="M14.4 26 L15 17 H17 L17.6 26 Z" fill="#a8724a" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="7.6" cy="13.4" r="5" fill="#5cb85f" stroke="${K}" stroke-width="1.4"/>
    <circle cx="24.4" cy="13.4" r="5" fill="#5cb85f" stroke="${K}" stroke-width="1.4"/>
    <ellipse cx="16" cy="11" rx="9.2" ry="7.4" fill="#7cc96a" stroke="${K}" stroke-width="1.6"/>
    <ellipse cx="11.6" cy="6.8" rx="2.4" ry="1.2" transform="rotate(-25 11.6 6.8)" fill="#fff" opacity=".9"/>
    ${flower(12.4, 11.6, 1.25, "#ff9fb2")}
    ${flower(19.6, 8.6, 1.25, "#f4c542")}
    ${flower(19.2, 14.6, 1.25, "#8fd3ff")}
    <path d="M9 23.6 H23 L21.4 30.4 H10.6 Z" fill="#e08a5a" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>
    <rect x="7.8" y="22" width="16.4" height="3.4" rx="1.2" fill="#f0a77c" stroke="${K}" stroke-width="1.5"/>`),
  // Zielnik (R7 — gatunki roślin w Sowiej Farmie): otwarta księga z listkiem i kwiatkiem; 30 — zielona okładka,
  // różowy kwiatek, 1 gwiazdka; 60 — lawendowa, błękitny kwiatek, 2 gwiazdki; 90 — złota, żółty kwiatek z poświatą,
  // 3 gwiazdki.
  "zielnik-30": herbarium("#5cb85f", "#ff9fb2", 1),
  "zielnik-60": herbarium("#b394e6", "#8fd3ff", 2),
  "zielnik-90": herbarium("#f4c542", "#ffe066", 3),
  // Kucharka (etap 4 Sowiej Farmy, KU5 — 10 różnych dań): miedziany garnek z pokrywką i dwiema rączkami, w środku
  // pomarańczowa zupa, nad nim trzy smużki pary, z boku drewniana chochla.
  kucharka: svg(`
    <path d="M10.4 9.4 q-1.6 -2 0 -4 q1.6 -2 0 -4 M16 9.4 q-1.6 -2 0 -4 q1.6 -2 0 -4 M21.6 9.4 q-1.6 -2 0 -4 q1.6 -2 0 -4" fill="none" stroke="#c9c3d3" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M24.2 4.8 L19.6 15.4" stroke="#a0683f" stroke-width="2" stroke-linecap="round"/>
    <path d="M24.2 4.8 L19.6 15.4" stroke="${K}" stroke-width=".6" stroke-linecap="round" opacity=".6"/>
    <ellipse cx="25" cy="3.6" rx="2" ry="1.4" transform="rotate(-25 25 3.6)" fill="#c98a4f" stroke="${K}" stroke-width="1"/>
    <path d="M3 15.4 H6 M26 15.4 H29" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M5.4 12.6 H26.6 L25 26.4 Q24.6 29.6 21 29.6 H11 Q7.4 29.6 7 26.4 Z" fill="#e08a4f" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>
    <ellipse cx="16" cy="12.8" rx="10.6" ry="2.6" fill="#ffb347" stroke="${K}" stroke-width="1.4"/>
    <circle cx="12.6" cy="12.6" r=".9" fill="#ff8f4f"/><circle cx="18.6" cy="13.2" r=".8" fill="#7cc96a"/>
    <path d="M8.8 17 Q9 23.4 11.4 26.6" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>
    <ellipse cx="10.4" cy="11.9" rx="1.8" ry=".7" fill="#fff" opacity=".9"/>
    <path d="M7.4 21 H24.6" stroke="#b8643a" stroke-width="1" opacity=".7"/>`),
  // Szefowa kuchni (25 różnych dań): biała czapka kucharska z trzema bufkami i opaską, na opasce złota gwiazdka,
  // obok mały listek pietruszki.
  "szefowa-kuchni": svg(`
    <circle cx="9.4" cy="12" r="5.6" fill="#fffaf2" stroke="${K}" stroke-width="1.5"/>
    <circle cx="22.6" cy="12" r="5.6" fill="#fffaf2" stroke="${K}" stroke-width="1.5"/>
    <circle cx="16" cy="9" r="6.6" fill="#fffaf2" stroke="${K}" stroke-width="1.5"/>
    <path d="M7.2 15.6 H24.8 L23.6 23.6 H8.4 Z" fill="#fffaf2" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M12.4 16.4 L12.8 23 M19.6 16.4 L19.2 23" stroke="#e5dff0" stroke-width="1.2" stroke-linecap="round"/>
    <rect x="7.6" y="23" width="16.8" height="5.4" rx="1.6" fill="#b394e6" stroke="${K}" stroke-width="1.5"/>
    ${star(16, 25.7, 2.6)}
    <ellipse cx="13.2" cy="5.6" rx="2.2" ry="1.1" transform="rotate(-25 13.2 5.6)" fill="#fff" opacity=".95"/>
    <path d="M26.4 29.4 q2.6 -2.4 2.4 -5.4 q-2.8 .8 -2.4 5.4 Z" fill="#7cc96a" stroke="${K}" stroke-width="1"/>`),
  // Zagroda w komplecie (etap 4 Sowiej Farmy, Z4 — składnik od każdej z 5 roślinek-zwierzątek): kremowy płotek
  // z czterema sztachetami i dwiema poprzeczkami na zielonej trawie, nad nim różowe serduszko, a przed płotkiem pięć
  // główek w kolorach roślinek (krówka, kurka, Boczkowiec, owieczka, Kaczeńczyk).
  "zagroda-w-komplecie": svg(`
    <path d="M10.6 9.6 C8.4 6.6 4.6 8.4 6.4 11.4 L10.6 15.4 L14.8 11.4 C16.6 8.4 12.8 6.6 10.6 9.6 Z" transform="translate(5.4 -6.6)" fill="#ff8fab" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    <ellipse cx="13.6" cy="4.2" rx="1.2" ry=".7" transform="rotate(-30 13.6 4.2)" fill="#fff" opacity=".9"/>
    <rect x="2" y="25.4" width="28" height="4.6" rx="2.2" fill="#9ad66f" stroke="${K}" stroke-width="1.3"/>
    <rect x="3.4" y="13.8" width="25.2" height="2.6" rx="1" fill="#e8d8c4" stroke="${K}" stroke-width="1.1"/>
    <rect x="3.4" y="19.6" width="25.2" height="2.6" rx="1" fill="#e8d8c4" stroke="${K}" stroke-width="1.1"/>
    <path d="M5 26 V12.4 L7 10.2 L9 12.4 V26 Z M11.6 26 V11.6 L13.6 9.4 L15.6 11.6 V26 Z M18.2 26 V11.6 L20.2 9.4 L22.2 11.6 V26 Z M24.8 26 V12.4 L26.8 10.2 L28.8 12.4 V26 Z" fill="#fff6e3" stroke="${K}" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cx="5.6" cy="26.4" r="2.3" fill="#fffaf2" stroke="${K}" stroke-width="1.1"/>
    <circle cx="5.1" cy="26" r=".7" fill="${K}"/>
    <circle cx="10.8" cy="27" r="2.3" fill="#ff6b6b" stroke="${K}" stroke-width="1.1"/>
    <circle cx="16" cy="26.4" r="2.3" fill="#ffb3c7" stroke="${K}" stroke-width="1.1"/>
    <circle cx="21.2" cy="27" r="2.3" fill="#ece6f7" stroke="${K}" stroke-width="1.1"/>
    <circle cx="26.4" cy="26.4" r="2.3" fill="#ffe066" stroke="${K}" stroke-width="1.1"/>
    <path d="M27.6 26.6 l1.6 .4 -1.6 .5" fill="#ff9d4d" stroke="${K}" stroke-width=".6" stroke-linejoin="round"/>
    <path d="M6.6 23 V15 M13 23 V14" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".9"/>`),
  // Sto jajek (Z4 — 100 jajek kurzych i kaczych): wiklinowy koszyk z pałąkiem, pełen kremowych jajek i jednego
  // bladozielonego kaczego, z błyskiem na jajkach; na koszyku złota gwiazdka.
  "sto-jajek": svg(`
    <path d="M5.6 15.2 Q16 -6 26.4 15.2" fill="none" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M5.6 15.2 Q16 -6 26.4 15.2" fill="none" stroke="#d9a441" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="10.8" cy="10.8" rx="3.4" ry="4.2" transform="rotate(-14 10.8 10.8)" fill="#fff6e3" stroke="${K}" stroke-width="1.2"/>
    <ellipse cx="21.2" cy="10.8" rx="3.4" ry="4.2" transform="rotate(14 21.2 10.8)" fill="#d6f0ea" stroke="${K}" stroke-width="1.2"/>
    <ellipse cx="16" cy="9" rx="3.6" ry="4.5" fill="#fffaf2" stroke="${K}" stroke-width="1.2"/>
    <ellipse cx="14.8" cy="7.2" rx="1" ry="1.6" fill="#fff" opacity=".95"/>
    <ellipse cx="9.8" cy="9.2" rx=".7" ry="1.2" transform="rotate(-14 9.8 9.2)" fill="#fff" opacity=".9"/>
    <path d="M4.2 15 H27.8 L25.4 27.2 Q25 29.4 22.6 29.4 H9.4 Q7 29.4 6.6 27.2 Z" fill="#e0a24a" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M5.4 19.4 H26.6 M6.2 23.6 H25.8 M10.6 15.4 L11.6 29 M16 15.4 V29.2 M21.4 15.4 L20.4 29" stroke="#b9773f" stroke-width="1.1" stroke-linecap="round"/>
    <rect x="3.4" y="13.8" width="25.2" height="3" rx="1.5" fill="#f2c46a" stroke="${K}" stroke-width="1.2"/>
    ${star(16, 22.8, 3.2)}`),
  // Pralnia pod Bąbelkiem (etap 4 Sowiej Farmy, PR7 — 50 wydanych koszy): miętowa pralka z panelem (różowe pokrętło,
  // biały wyświetlacz), w okrągłych drzwiczkach błękitna woda z falką i różową skarpetką, błysk na szybce; nad pralką
  // trzy bąbelki z błyskiem.
  "pralnia-pod-babelkiem": svg(`
    <rect x="5.4" y="7.4" width="19.6" height="22" rx="3" fill="#d8f3e6" stroke="${K}" stroke-width="1.6"/>
    <path d="M5.4 12.4 H25" stroke="${K}" stroke-width="1.2"/>
    <circle cx="9.4" cy="9.9" r="1.3" fill="#ff8fab" stroke="${K}" stroke-width=".9"/>
    <rect x="13.4" y="8.9" width="8.6" height="2" rx="1" fill="#fff" stroke="${K}" stroke-width=".8"/>
    <circle cx="15.2" cy="20.8" r="6.4" fill="#e3e8f2" stroke="${K}" stroke-width="1.5"/>
    <circle cx="15.2" cy="20.8" r="4.6" fill="#8fd3ff" stroke="${K}" stroke-width="1.1"/>
    <path d="M10.8 21.8 q2.2 -1.6 4.4 0 t4.4 0" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".9"/>
    <path d="M15.6 17.6 h2 v2.6 l1.6 .9 q.6 1.4 -.8 1.6 l-2.6 -.9 Z" fill="#ffb3c7" stroke="${K}" stroke-width=".8" stroke-linejoin="round"/>
    <ellipse cx="12.8" cy="18.2" rx="1.4" ry=".8" transform="rotate(-35 12.8 18.2)" fill="#fff" opacity=".9"/>
    <path d="M7.6 30 v1 M22.8 30 v1" stroke="${K}" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="26.4" cy="5.4" r="3" fill="#e8f7ff" stroke="${K}" stroke-width="1.1"/>
    <circle cx="29" cy="11.6" r="1.8" fill="#e8f7ff" stroke="${K}" stroke-width="1"/>
    <circle cx="20.6" cy="3.2" r="1.6" fill="#e8f7ff" stroke="${K}" stroke-width="1"/>
    <ellipse cx="25.4" cy="4.4" rx="1" ry=".6" transform="rotate(-35 25.4 4.4)" fill="#fff"/>
    <path d="M7.6 15.6 V25.6" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".85"/>`),
  // Bąbelkowa mistrzyni (PR7 — 25 koszy na ★★★): wiklinowy kosz ze stosikiem złożonego prania (kremowe, lawendowe,
  // miętowe) z różową kokardką, nad nim trzy złote gwiazdki w łuku, po bokach dwa bąbelki.
  "babelkowa-mistrzyni": svg(`
    ${star(7.6, 7, 3.2)}
    ${star(16, 4.6, 3.8)}
    ${star(24.4, 7, 3.2)}
    <rect x="7.4" y="17.6" width="17.2" height="3.4" rx="1.5" fill="#a8e6cf" stroke="${K}" stroke-width="1.1"/>
    <rect x="8" y="14.4" width="16" height="3.4" rx="1.5" fill="#c9b6f2" stroke="${K}" stroke-width="1.1"/>
    <rect x="8.6" y="11.2" width="14.8" height="3.4" rx="1.5" fill="#fffaf2" stroke="${K}" stroke-width="1.1"/>
    <ellipse cx="14.2" cy="11.2" rx="2" ry="1.2" transform="rotate(-20 14.2 11.2)" fill="#ff6f91" stroke="${K}" stroke-width=".9"/>
    <ellipse cx="17.8" cy="11.2" rx="2" ry="1.2" transform="rotate(20 17.8 11.2)" fill="#ff6f91" stroke="${K}" stroke-width=".9"/>
    <circle cx="16" cy="11.3" r=".9" fill="#ffb3c7" stroke="${K}" stroke-width=".7"/>
    <path d="M4.6 21.6 H27.4 L25.2 28.6 Q24.8 30.2 23 30.2 H9 Q7.2 30.2 6.8 28.6 Z" fill="#e2b679" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M6 25.2 H26 M10.6 22 L11.4 30 M16 22 V30.2 M21.4 22 L20.6 30" stroke="#b8864e" stroke-width="1" stroke-linecap="round"/>
    <rect x="3.6" y="20.2" width="24.8" height="2.8" rx="1.4" fill="#d49a5c" stroke="${K}" stroke-width="1.2"/>
    <ellipse cx="9.6" cy="15.6" rx="1" ry=".5" fill="#fff" opacity=".9"/>
    <circle cx="3.6" cy="14.4" r="1.9" fill="#e8f7ff" stroke="${K}" stroke-width="1"/>
    <circle cx="28.6" cy="15.6" r="1.5" fill="#e8f7ff" stroke="${K}" stroke-width="1"/>`),
  // Leśna zbieraczka (Las za farmą, L6 — 300 zebranych rzeczy z runa): wiklinowy koszyk z rączką pełen runa —
  // czerwony grzybek w białe kropki, trzy jagody z błyskiem i miętowy listek.
  "lesna-zbieraczka": svg(`
    <path d="M7.4 16.6 Q16 1.4 24.6 16.6" fill="none" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M7.4 16.6 Q16 1.4 24.6 16.6" fill="none" stroke="#d49a5c" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M7.6 13.4 q-2.6 -2.6 .2 -4.8 q2.2 2.6 -.2 4.8 Z" fill="#8fdcaa" stroke="${K}" stroke-width=".9"/>
    <rect x="18.6" y="10" width="2.8" height="6" rx="1.2" fill="#fff6e3" stroke="${K}" stroke-width="1"/>
    <path d="M14.8 11.2 Q20 4.6 25.2 11.2 Z" fill="#ff6f6f" stroke="${K}" stroke-width="1.1" stroke-linejoin="round"/>
    <circle cx="18.4" cy="9" r=".8" fill="#fff"/><circle cx="21.6" cy="8.2" r=".7" fill="#fff"/>
    <circle cx="23" cy="10" r=".6" fill="#fff"/>
    <circle cx="10.6" cy="13.4" r="2" fill="#5b5fc7" stroke="${K}" stroke-width=".9"/>
    <circle cx="13.6" cy="12.2" r="1.9" fill="#6f73d8" stroke="${K}" stroke-width=".9"/>
    <circle cx="13.4" cy="14.8" r="1.7" fill="#5b5fc7" stroke="${K}" stroke-width=".9"/>
    <circle cx="10" cy="12.7" r=".5" fill="#fff" opacity=".9"/><circle cx="13" cy="11.5" r=".5" fill="#fff" opacity=".9"/>
    <path d="M4.6 16.4 H27.4 L25.2 27.6 Q24.8 29.6 22.8 29.6 H9.2 Q7.2 29.6 6.8 27.6 Z" fill="#e2b679" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M6 21 H26 M6.8 25.2 H25.2 M11 17 L11.8 29.4 M16 17 V29.6 M21 17 L20.2 29.4" stroke="#b8864e" stroke-width="1" stroke-linecap="round"/>
    <rect x="3.6" y="15.2" width="24.8" height="2.8" rx="1.4" fill="#d49a5c" stroke="${K}" stroke-width="1.2"/>
    <ellipse cx="8.6" cy="19.6" rx="1.6" ry=".7" transform="rotate(-20 8.6 19.6)" fill="#fff" opacity=".7"/>`),
  // Cisza w Lesie (L6 — 100 przegonionych chochlików Pracu Pracu): koperta-chochlik z zamkniętymi oczkami
  // i różowymi policzkami śpi pod miętową choinką, obok lawendowe „Zzz”, w rogu złoty księżyc — w Lesie nikt już nie
  // pyta „masz chwilkę?”.
  "cisza-w-lesie": svg(`
    <path d="M16 2.6 L22.4 12.4 H19 L24.2 20.2 H7.8 L13 12.4 H9.6 Z" fill="#8fdcaa" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/>
    <rect x="14.6" y="20" width="2.8" height="3.2" fill="#b8864e" stroke="${K}" stroke-width="1"/>
    <ellipse cx="13" cy="9.6" rx="1.2" ry=".6" transform="rotate(-30 13 9.6)" fill="#fff" opacity=".8"/>
    <rect x="3.4" y="20.6" width="14.2" height="9.6" rx="1.6" fill="#fffaf2" stroke="${K}" stroke-width="1.4"/>
    <path d="M3.8 21.2 L10.5 26 L17.2 21.2" fill="none" stroke="${K}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M7 27.6 q1 .8 2 0 M11.6 27.6 q1 .8 2 0" fill="none" stroke="${K}" stroke-width=".9" stroke-linecap="round"/>
    <circle cx="6.6" cy="28.8" r=".8" fill="#ffb3c7"/><circle cx="14.4" cy="28.8" r=".8" fill="#ffb3c7"/>
    <path d="M21 22.6 h3.4 l-3.4 3.4 h3.4 M24.8 18.4 h2.6 l-2.6 2.6 h2.6" fill="none" stroke="#9b8fd8" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M27.6 4.4 a4 4 0 1 0 1.6 6.8 a3.2 3.2 0 1 1 -1.6 -6.8 Z" fill="#ffe27a" stroke="${K}" stroke-width="1.1" stroke-linejoin="round"/>`),
  // Album ciem (L6 — wszystkie 12 ciem w albumie): otwarty album w lawendowej okładce, na lewej stronie szara
  // sylwetka ćmy (jak w albumie przed spotkaniem), na prawej błękitna ćma z białym błyskiem, nad albumem złota gwiazdka.
  "album-ciem": svg(`
    <path d="M3 9 Q9.4 7 16 9.6 Q22.6 7 29 9 V27.6 Q22.6 25.6 16 28.2 Q9.4 25.6 3 27.6 Z" fill="#c9b6f2" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M4.6 10.4 Q9.6 8.8 15.2 11 V26.4 Q9.6 24.4 4.6 25.8 Z" fill="#fffaf2" stroke="${K}" stroke-width="1"/>
    <path d="M27.4 10.4 Q22.4 8.8 16.8 11 V26.4 Q22.4 24.4 27.4 25.8 Z" fill="#fffaf2" stroke="${K}" stroke-width="1"/>
    ${moth(9.9, 17.8, "#d9d2e6", "#cfc7dc", "#e4dff0", "#9b93ad")}
    ${moth(22.1, 17.8, "#bcd4ff", "#a9c4f7", "#e8eeff", K)}
    <ellipse cx="19.2" cy="15.4" rx="1" ry=".55" transform="rotate(-25 19.2 15.4)" fill="#fff" opacity=".9"/>
    <path d="M16 11 V28" stroke="${K}" stroke-width="1"/>
    ${star(26.2, 5, 3.2)}`),
  // --- Etap 6.12 (2026-12-21): rysunki zamiast emoji dla 22 dawnych osiągnięć (wcześniej 🗺️ 🍃 🐐 💨 🐋 🏃 🛣️ 🪶
  // 🌿 🏡 🧬 🎮 ⭐ 🥚 🌱 🐦 🏘️ ⛏️ 🌙 🐐 🐚 🎓). ---
  // Pierwsze kroki (każda z siedmiu gier): składana mapa z trzech części (środkowa miętowa), na niej drzewko,
  // różowa przerywana ścieżka od fioletowej kropki startu do złotej gwiazdki.
  "pierwsze-kroki": svg(`
    <path d="M3 8 L11 5 L21 8 L29 5 V24 L21 27 L11 24 L3 27 Z" fill="#fff6e3" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M11 5 L21 8 V27 L11 24 Z" fill="#d8f3e6"/>
    <path d="M11 5 V24 M21 8 V27" stroke="${K}" stroke-width="1.1"/>
    <path d="M3 8 L11 5 L21 8 L29 5 V24 L21 27 L11 24 L3 27 Z" fill="none" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M7 14.4 V17" stroke="#a8724a" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="7" cy="12.4" r="2.4" fill="#7cc96a" stroke="${K}" stroke-width="1"/>
    <path d="M6.4 22 Q9 15.6 14 18 T22.4 13.6 Q24.4 12.4 25 11.6" fill="none" stroke="#ff6f91" stroke-width="1.5" stroke-dasharray="2 1.7" stroke-linecap="round"/>
    <circle cx="6.2" cy="22.4" r="1.4" fill="#9b6ddb" stroke="${K}" stroke-width=".8"/>
    ${star(25.4, 9.6, 3.4)}
    ${gloss(5.6, 9.6, 1.6, 0.7, -20)}`),
  // Zbieraczka liści (1000 liści w grach zręcznościowych): duży zielony liść z żyłkami i mniejszy jasny obok, nad nimi
  // złota gwiazdka.
  zbieraczka: svg(`
    <path d="M17 29.4 C18 22.4 23 19.4 29.4 19.8 C28.6 26.2 24 29.8 17 29.4 Z" fill="#a6e07f" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M17.6 28.8 L26.6 21.6" stroke="#3f8f4a" stroke-width=".9" stroke-linecap="round"/>
    <path d="M4.6 27.4 C3.6 15.4 11.6 6 24.6 5 C25.6 18 17.6 27.4 4.6 27.4 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M5.4 26.6 C10 20 15 14 21.6 8.4 M10.4 21 L9.6 15.6 M14 17 L13.4 11.6 M10.6 20.8 L16 21.2 M14.4 16.8 L19.6 17" fill="none" stroke="#3f8f4a" stroke-width=".9" stroke-linecap="round"/>
    ${gloss(9.4, 12.8, 2.4, 1, -50)}
    ${star(27, 8.6, 3.2)}`),
  // Kozia przyjaciółka (25 złapanych kózek): kremowa główka kózki w podskoku — pod nią dwa łuki ruchu, obok serduszko.
  "kozia-przyjaciolka": svg(`
    ${goatHead("translate(3.4 -0.4) scale(.82)")}
    <path d="M7 29 q3 -2.4 6 0 M19 29 q3 -2.4 6 0" fill="none" stroke="#9b8fd8" stroke-width="1.5" stroke-linecap="round"/>
    ${heart(27, 5, 1)}`),
  // Mistrzyni uników (50 uników „O włos!”): trzy błękitne podmuchy wiatru z zawijasami i złota iskierka.
  "mistrzyni-unikow": svg(`
    ${rod("M3 11.4 H17.6 A3.6 3.6 0 1 0 14.2 6.6", "#bfe9ff")}
    ${rod("M3 17.4 H23.4 A3.6 3.6 0 1 1 20 22.2", "#8fd3ff")}
    ${rod("M6.4 23.8 H14", "#bfe9ff")}
    ${star(26.6, 8.6, 3.4)}
    <path d="M27.6 26 l.9 -2.1 .9 2.1 2.1 .9 -2.1 .9 -.9 2.1 -.9 -2.1 -2.1 -.9 Z" fill="#ff9fb2" stroke="${K}" stroke-width=".7" stroke-linejoin="round"/>`),
  // Przyjaciółka humbaka (10 przygód z humbakiem): niebieski humbak z jasnym brzuchem w prążki, różowy policzek,
  // fontanna z kropelkami nad głową i serduszko.
  "przyjaciolka-humbaka": svg(`
    <path d="M11.6 10 V6.6" stroke="#8fd3ff" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M11.6 6.8 q-2.4 -3.2 -5 -1.6 M11.6 6.8 q2.4 -3.2 5 -1.6" fill="none" stroke="#8fd3ff" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="6.2" cy="6.8" r=".9" fill="#bfe9ff" stroke="${K}" stroke-width=".6"/><circle cx="17" cy="6.8" r=".9" fill="#bfe9ff" stroke="${K}" stroke-width=".6"/>
    <path d="M3.4 18.4 Q4 10 14 10 Q23 10 25 16.4 L29.4 12 Q30.8 14 29 17.4 Q30.8 20.8 29.4 22.8 L25 20 Q21.6 26.8 13 26.8 Q3 26.8 3.4 18.4 Z" fill="#4d9de0" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M5 21 Q9 25.4 15.6 24.8 Q20.6 24 23 20.8 Q14 23 5 21 Z" fill="#c9d9ea" stroke="${K}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M9 22.6 L9.6 24.8 M13 23.2 L13.2 25.4 M17 23 L16.8 25" stroke="${K}" stroke-width=".7" stroke-linecap="round"/>
    <circle cx="9.4" cy="16.6" r="1.2" fill="${K}"/><circle cx="9.8" cy="16.2" r=".4" fill="#fff"/>
    <circle cx="12" cy="19.2" r="1.1" fill="#ff9fb2" opacity=".8"/>
    ${gloss(9.4, 12.8, 2.4, 1, -20)}
    ${heart(25.4, 6, 1.1)}`),
  // Maratonka (3000 m w Sowiej Ucieczce): różowy but do biegania z kremową podeszwą, białymi sznurówkami i złotym
  // paskiem, za nim kreski pędu, nad nim złota gwiazdka.
  maratonka: svg(`
    <path d="M1 15 H4.4 M.6 19 H3.6 M1.6 23 H4" stroke="#9b8fd8" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M8.6 12.6 L10.2 7.4 Q10.8 6 12 6.8 L13.8 13.4 Z" fill="#ffc2d1" stroke="${K}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M5.4 22.8 L6.6 13.4 Q7 11.4 9 11.8 L13 12.8 Q15 16.4 19.4 16.8 L26.6 18.4 Q30.4 19.4 30.6 22.8 Z" fill="#ff6f91" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M13.4 15.6 L16 14.2 M15.6 17.2 L18 15.8 M18 17.8 L20.2 16.6" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M8 20.2 Q16 21.6 24 19.8" fill="none" stroke="#f4c542" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M5 22.6 H29.2 Q31.4 22.6 31.2 25.2 Q31 27.2 28.8 27.2 H6.6 Q5 27.2 5 25.6 Z" fill="#fffaf2" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/>
    ${gloss(9.4, 14.8, 1.6, 0.8, -60)}
    ${star(25.6, 8.4, 3.6)}`),
  // Mistrzyni Torów (kampania Sowich Torów — sowa biegnie w głąb ekranu po trzech torach): lawendowa droga zwężająca
  // się ku górze, dwie białe przerywane linie torów, na końcu meta w czarno-białą kratkę z różową flagą, z boków
  // trawa i liść monstery, nad metą złota gwiazdka.
  "mistrzyni-torow": svg(`
    <path d="M1.6 30.4 L12.6 8.6 H19.4 L30.4 30.4 Z" fill="#9ad66f" opacity=".55"/>
    <path d="M4.6 30.4 L13.4 8.6 H18.6 L27.4 30.4 Z" fill="#d9d2e6" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M10.6 30 L15.1 9.4 M21.4 30 L16.9 9.4" stroke="#fff" stroke-width="1.4" stroke-dasharray="2.6 2.2" stroke-linecap="round"/>
    <path d="M12.7 10.6 H19.3 L18.6 8.6 H13.4 Z" fill="#fff" stroke="${K}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M13.4 8.6 H14.7 V9.6 H13.1 Z M16 8.6 H17.3 V9.6 H16 Z M14.7 9.6 H16 V10.6 H14.7 Z M17.3 9.6 H18.9 V10.6 H17.3 Z" fill="${K}"/>
    <path d="M11 11 V3.4" stroke="${K}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M11 3.6 L6.4 5.4 L11 7.2 Z" fill="#ff6f91" stroke="${K}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M24.4 26.6 C24 21.6 27 18.6 31 18.8 C31 23.4 28.4 26.4 24.4 26.6 Z" fill="#3fae6a" stroke="${K}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M25 26 L29.6 20.4 M27.4 23.4 L25.8 21.6 M28.6 22 L30 23.4" stroke="#fff" stroke-width=".8" stroke-linecap="round"/>
    ${gloss(8.4, 25.4, 1.6, 0.7, -65)}
    ${star(22.4, 4.6, 3.4)}`),
  // Podniebna (1000 m w Sowie w Chmurach): lawendowe piórko unoszące się nad białą chmurką, obok złota gwiazdka.
  podniebna: svg(`
    <path d="M4 26.4 Q2 21.4 7 20.8 Q8 16 13 17 Q16 13.4 20 16.8 Q25 15.8 25.6 20.4 Q30 20.8 28.6 25.4 Q28 27.8 25 27.8 H7 Q4.6 27.8 4 26.4 Z" fill="#fff" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M7 25.6 H24" stroke="#dff5fb" stroke-width="2" stroke-linecap="round"/>
    <path d="M10.4 17.6 C10 10.4 16.4 4.2 25.8 3.2 C25.4 11.4 19.4 17.4 10.4 17.6 Z" fill="#c9a7f0" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M8.4 19.6 L23.6 4.8" stroke="${K}" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M14.4 13 L13.4 10 M17.8 9.8 L17 7 M15 14.8 L18.4 15.2 M18.4 11.6 L21.8 11.8" stroke="#fff" stroke-width=".9" stroke-linecap="round"/>
    ${star(27.6, 13.4, 2.8)}`),
  // Wielka ogrodniczka (Wielkie Przesadzanie w Sowich Ogrodach): terakotowa doniczka z dużą rośliną o trzech liściach,
  // obok wbita w ziemię srebrna łopatka na drewnianym trzonku.
  ogrodniczka: svg(`
    <path d="M15 20 V9" stroke="#3fae6a" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M15 15.4 C9 16 6 11.4 6.4 7 C11.6 6.8 15 10 15 15.4 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M15 11.6 C15.6 6 20 3 25 3.6 C25 8.6 21 11.6 15 11.6 Z" fill="#a6e07f" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M15 18 C18.6 17.8 21 15.6 21.4 13 C18.4 12.8 15.6 14.6 15 18 Z" fill="#8fdcaa" stroke="${K}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M8 21.4 H22 L20.4 29.8 H9.6 Z" fill="#e08a5a" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <rect x="6.8" y="19.4" width="16.4" height="3.2" rx="1.2" fill="#f0a77c" stroke="${K}" stroke-width="1.4"/>
    <path d="M10.6 24 L11.2 28" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".85"/>
    <path d="M24.6 22.4 Q22.6 17 23.6 13 Q26 10.4 28.4 13 Q29.4 17 27.4 22.4 Z" fill="#d5dde6" stroke="${K}" stroke-width="1.2" stroke-linejoin="round"/>
    <rect x="24.8" y="22" width="2.4" height="7.6" rx="1.2" fill="#c98a4f" stroke="${K}" stroke-width="1.1"/>
    ${gloss(25.2, 15.6, 0.7, 1.8, 10)}
    ${gloss(9.6, 9.6, 1.6, 0.7, 40)}`),
  // Architektka szklarni (10 odnowionych pomieszczeń w Łącz i Hoduj): szklarnia z błękitnym szkłem w ramach, w środku
  // zielone krzaczki i drzwiczki, nad dachem złota gwiazdka.
  architektka: svg(`
    <rect x="4" y="14.6" width="24" height="13.8" rx="1.4" fill="#dff5fb" stroke="${K}" stroke-width="1.5"/>
    <g fill="#7cc96a" stroke="${K}" stroke-width=".9"><circle cx="7.4" cy="26" r="2.4"/><circle cx="24.6" cy="26" r="2.4"/><circle cx="10.6" cy="26.6" r="2"/><circle cx="21.4" cy="26.6" r="2"/></g>
    <rect x="13.4" y="20.4" width="5.2" height="8" rx="1" fill="#fff6e3" stroke="${K}" stroke-width="1.1"/>
    <circle cx="17.4" cy="24.6" r=".6" fill="${K}"/>
    <path d="M2.6 15.4 L16 4.8 L29.4 15.4 Z" fill="#bfe9ff" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M16 4.8 V15.4 M9.4 10 V15.4 M22.6 10 V15.4 M10 14.6 V20.4 M22 14.6 V20.4 M4 20.4 H28" stroke="${K}" stroke-width="1"/>
    <rect x="4" y="14.6" width="24" height="13.8" rx="1.4" fill="none" stroke="${K}" stroke-width="1.5"/>
    <path d="M5.6 16.4 L8 18.8 M23.6 16.4 L26 18.8 M11.4 9.2 L13.4 11.2" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/>
    ${star(27, 5.4, 3)}`),
  // Hodowczyni hybryd (5 hybryd w Łącz i Hoduj): podwójna spirala w dwóch kolorach (różowa i miętowa nić) z kremowymi
  // szczebelkami, obok listek i złota iskierka.
  hodowczyni: svg(`
    ${rod("M10.6 5.6 H21.4", "#fff6e3", 1.4)}
    ${rod("M12.8 13.2 H19.2", "#fff6e3", 1.4)}
    ${rod("M12.8 18.8 H19.2", "#fff6e3", 1.4)}
    ${rod("M10.6 26.4 H21.4", "#fff6e3", 1.4)}
    ${rod("M10 3 C10 9 22 10 22 16 C22 22 10 23 10 29", "#ff9fb2", 2)}
    ${rod("M22 3 C22 9 10 10 10 16 C10 22 22 23 22 29", "#8fdcaa", 2)}
    <path d="M24.4 29.4 C24.4 25 27 22.4 30.6 22.4 C30.6 26.4 28.4 29.2 24.4 29.4 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M27 5.6 l1 -2.4 1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 Z" fill="#f4c542" stroke="${K}" stroke-width=".8" stroke-linejoin="round"/>`),
  // Wytrwała sówka (50 biegów i lotów): lawendowy pad do gier z kremowym krzyżykiem i czterema kolorowymi przyciskami,
  // nad nim serduszko.
  wytrwala: svg(`
    <path d="M9 10 H23 Q30 10 30.4 19 Q31 27 26.4 27 Q23.6 27 21.6 22.6 H10.4 Q8.4 27 5.6 27 Q1 27 1.6 19 Q2 10 9 10 Z" fill="#c9a7f0" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M7.4 17.4 H9.4 V15.4 H11.4 V17.4 H13.4 V19.4 H11.4 V21.4 H9.4 V19.4 H7.4 Z" fill="#fffaf2" stroke="${K}" stroke-width="1" stroke-linejoin="round"/>
    <circle cx="22.4" cy="15.8" r="1.4" fill="#ff6f91" stroke="${K}" stroke-width=".9"/>
    <circle cx="25.2" cy="18.6" r="1.4" fill="#f4c542" stroke="${K}" stroke-width=".9"/>
    <circle cx="22.4" cy="21.4" r="1.4" fill="#8fd3ff" stroke="${K}" stroke-width=".9"/>
    <circle cx="19.6" cy="18.6" r="1.4" fill="#8fdcaa" stroke="${K}" stroke-width=".9"/>
    ${gloss(8, 12.6, 2.4, 1, -10)}
    ${heart(16, 5.4, 1.1)}`),
  // Trójkowa sówka (3 gwiazdki na 15 poziomach Sowich Trójek): trzy złote gwiazdki w łuku (środkowa największa, z
  // błyskiem) nad różową wstęgą z kropeczkami.
  "trojkowa-sowka": svg(`
    ${star(7.4, 14.4, 4.6)}
    ${star(24.6, 14.4, 4.6)}
    ${star(16, 9.6, 6.2)}
    ${gloss(14, 7.6, 1.4, 0.7, -30)}
    <path d="M3 21.6 H29 L26.8 25 L29 28.4 H3 L5.2 25 Z" fill="#ff9fb2" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    <g fill="#fff"><circle cx="11" cy="25" r=".9"/><circle cx="16" cy="25" r=".9"/><circle cx="21" cy="25" r=".9"/></g>`),
  // Sowie gniazdo (10 wyklutych piskląt w Sowich Trójkach): wiklinowe gniazdo z kremowym jajkiem w błękitne kropki
  // i pękniętą skorupką, z której wygląda żółte pisklątko.
  "sowie-gniazdo": svg(`
    <ellipse cx="10.6" cy="15.6" rx="3.8" ry="4.8" transform="rotate(-10 10.6 15.6)" fill="#fff6e3" stroke="${K}" stroke-width="1.2"/>
    <g fill="#8fd3ff"><circle cx="9.4" cy="14" r=".8"/><circle cx="12" cy="16.6" r=".7"/><circle cx="9.6" cy="18" r=".6"/></g>
    ${gloss(9.2, 12.4, 0.7, 1.3, -10)}
    <circle cx="20.8" cy="13.4" r="4.8" fill="#ffe27a" stroke="${K}" stroke-width="1.3"/>
    <path d="M20.8 8.8 q-1 -2 .4 -2.8 q.4 1.6 -.4 2.8 Z" fill="#ffe27a" stroke="${K}" stroke-width=".8" stroke-linejoin="round"/>
    <circle cx="19.2" cy="12.8" r=".8" fill="${K}"/><circle cx="22.4" cy="12.8" r=".8" fill="${K}"/>
    <path d="M19.9 14.4 H21.7 L20.8 15.8 Z" fill="#ff9d4d" stroke="${K}" stroke-width=".6" stroke-linejoin="round"/>
    <path d="M15.6 17 L17.4 15 L19 17.4 L20.8 15 L22.6 17.4 L24.4 15 L25.8 17 Q25.8 22 20.8 22 Q15.6 22 15.6 17 Z" fill="#fff6e3" stroke="${K}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M3 18.6 Q16 23 29 18.6 Q28.6 28.6 16 28.6 Q3.4 28.6 3 18.6 Z" fill="#c98a4f" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M5.4 21.8 Q12 25.4 20 23.6 M8.4 26.2 Q16 27.6 26 22.6 M14 21.6 Q20 22.6 27 20.4" fill="none" stroke="#a8743f" stroke-width="1.1" stroke-linecap="round"/>
    ${gloss(7.4, 21.4, 1.6, 0.6, 15)}`),
  // Zielona łapka (25 gatunków w Sowiej Farmie): kiełek o dwóch liściach na kopczyku ziemi, na kopczyku zielony
  // ślad sowiej łapki (trzy palce i poduszeczka).
  "zielona-lapka": svg(`
    <path d="M16 24 V13.6" stroke="#3fae6a" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M16 18 C10 18.6 7 14.6 7.4 10 C12.6 9.8 16 13 16 18 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M16 15 C16.4 9.6 20.6 6.4 25.6 7 C25.6 12 21.6 15.4 16 15 Z" fill="#a6e07f" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    ${gloss(10.4, 12.4, 1.6, 0.7, 40)}
    <path d="M3.4 28.4 Q16 18.4 28.6 28.4 Z" fill="#c98d5e" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/>
    <g fill="#3fae6a"><ellipse cx="22.4" cy="26.6" rx="1.6" ry="1.2"/><circle cx="20.4" cy="24.4" r=".7"/><circle cx="22.4" cy="23.8" r=".7"/><circle cx="24.4" cy="24.4" r=".7"/></g>
    ${star(26, 5.2, 2.6)}`),
  // Sowi strażnik (50 przegonionych gołębi i dzików): fioletowa tarcza z lawendowym środkiem i sowią twarzą (duże
  // oczy, brewki, złoty dziobek), obok szare piórko gołębia w locie.
  "sowi-straznik": svg(`
    <path d="M16 3 L27 7 V15 Q27 25 16 29.6 Q5 25 5 15 V7 Z" fill="#9b6ddb" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M16 5.6 L24.6 8.8 V15 Q24.6 23.4 16 27 Q7.4 23.4 7.4 15 V8.8 Z" fill="#c9a7f0"/>
    <circle cx="12.4" cy="15" r="3.2" fill="#fffaf2" stroke="${K}" stroke-width="1.1"/>
    <circle cx="19.6" cy="15" r="3.2" fill="#fffaf2" stroke="${K}" stroke-width="1.1"/>
    <circle cx="12.8" cy="15.2" r="1.4" fill="${K}"/><circle cx="19.2" cy="15.2" r="1.4" fill="${K}"/>
    <circle cx="13.2" cy="14.6" r=".45" fill="#fff"/><circle cx="19.6" cy="14.6" r=".45" fill="#fff"/>
    <path d="M9.6 10.6 L12.6 11.6 M22.4 10.6 L19.4 11.6" stroke="${K}" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M15 18.6 H17 L16 20.8 Z" fill="#f4c542" stroke="${K}" stroke-width=".8" stroke-linejoin="round"/>
    <path d="M8.6 9.4 Q8.2 14.4 9.6 18.4" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>
    <path d="M26.4 1.6 C28.6 2 30.4 3.6 30.6 6 C28.4 5.8 26.6 4 26.4 1.6 Z" fill="#d5dde6" stroke="${K}" stroke-width=".9" stroke-linejoin="round"/>`),
  // Przyjaciółka Sowiogrodu (5. Ranga w Sowiogrodzie): dwa domki na trawie (z przodu z czerwonym dachem i drzwiami,
  // z tyłu z błękitnym), przed nimi złota gwiazdka Rangi.
  "przyjaciolka-sowiogrodu": svg(`
    <rect x="16.4" y="11.4" width="12.4" height="16.4" fill="#fff6e3" stroke="${K}" stroke-width="1.4"/>
    <path d="M14.6 12.4 L22.6 5.6 L30.6 12.4 Z" fill="#8fd3ff" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/>
    <rect x="23.6" y="14" width="3" height="3" rx=".6" fill="#ffe27a" stroke="${K}" stroke-width=".9"/>
    <rect x="3.6" y="14.6" width="14" height="13.4" fill="#fffaf2" stroke="${K}" stroke-width="1.5"/>
    <path d="M1.8 15.6 L10.6 8 L19.4 15.6 Z" fill="#ff8f8f" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <rect x="8.6" y="20.4" width="4" height="7.6" rx="2" fill="#c98a4f" stroke="${K}" stroke-width="1.2"/>
    <rect x="5.2" y="17" width="2.6" height="2.6" rx=".6" fill="#8fd3ff" stroke="${K}" stroke-width=".9"/>
    <path d="M5.4 12.6 L8.4 10" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".9"/>
    <rect x="1.6" y="27.4" width="28.8" height="2.8" rx="1.4" fill="#9ad66f" stroke="${K}" stroke-width="1.1"/>
    ${star(24, 22.4, 4.4)}`),
  // Górniczka (25. poziom kopalni): kilof ze srebrnym ostrzem na drewnianym trzonku i fioletowy kryształ z błyskiem.
  gorniczka: svg(`
    ${rod("M6.6 28.6 L20.4 9.4", "#c98a4f", 2.4)}
    <path d="M12.6 3 Q24.6 2.4 30 14.4 Q28 13.8 26.4 12.2 Q22.4 6.8 14.8 5.8 Q13 5 12.6 3 Z" fill="#d5dde6" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="20.6" cy="8.6" r="2" fill="#a8743f" stroke="${K}" stroke-width="1"/>
    <path d="M16.6 4.4 Q23.4 5 27.4 10.4" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".9"/>
    <path d="M20.4 22.4 L24 19 H28 L30.8 22.4 L25.8 29.6 Z" fill="#c9a7f0" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M20.4 22.4 H30.8 M24 19 L25.8 22.4 L25.8 29.6 M28 19 L25.8 22.4" fill="none" stroke="${K}" stroke-width=".8" stroke-linejoin="round"/>
    ${gloss(23.4, 21, 1.2, 0.6, -30)}`),
  // Pogromczyni Ciem (5 bossów na wyprawach): duży złoty księżyc-rogalik, przed nim lawendowa ćma, obok złote
  // iskierki.
  "pogromczyni-ciem": svg(`
    <path d="M19.4 2.8 A13 13 0 1 0 30 21.6 A10.4 10.4 0 0 1 19.4 2.8 Z" fill="#ffe27a" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    ${gloss(8.6, 12, 2.2, 1, -60)}
    <g transform="translate(19.6 21.4) scale(1.7)">${moth(0, 0, "#c9a7f0", "#b394e6", "#e4dff0", K)}</g>
    <path d="M26 6 l.9 -2 .9 2 2 .9 -2 .9 -.9 2 -.9 -2 -2 -.9 Z" fill="#fff6e3" stroke="${K}" stroke-width=".7" stroke-linejoin="round"/>
    ${star(28.4, 13.6, 2.2)}`),
  // Pasterka kózek (5 kózek obronionych przed pająkami): drewniana laska pasterska z zakrzywioną rączką, przy niej
  // mniejsza główka kózki i serduszko.
  "pasterka-kozek": svg(`
    ${rod("M6.6 30 V10.4 Q6.6 3.6 12 3.6 Q17 3.6 17 8.6", "#c98a4f", 2.2)}
    ${goatHead("translate(11.4 8.8) scale(.7)")}
    ${heart(27.2, 5, 1.1)}`),
  // Kolekcjonerka (8 skamieniałości do gabloty): złocisty amonit — spiralna muszla z ciemną linią zwojów i jasnym
  // środkiem, z błyskiem, obok złota gwiazdka.
  kolekcjonerka: svg(`
    <path d="M9 17.6 A7.5 7.5 0 0 1 24 17.6 A9 9 0 0 1 6 17.6 Z" fill="#f2d48a" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="15.6" cy="17.6" r="5.2" fill="#fff6e3"/>
    <path d="M15 17.6 a1.5 1.5 0 0 1 3 0 a3 3 0 0 1 -6 0 a4.5 4.5 0 0 1 9 0 a6 6 0 0 1 -12 0" fill="none" stroke="${K}" stroke-width="1.1" stroke-linecap="round"/>
    ${ammoniteRibs()}
    ${gloss(11.4, 12.6, 1.8, 0.8, -35)}
    ${star(26.6, 6, 3.2)}`),
  // Nowy domownik (Sowi Pupil): wiklinowy koszyk, znad którego zagląda Kózka, i serduszko.
  "nowy-domownik": svg(`
    ${goatHead("translate(5.6 2.4) scale(.66)")}
    <path d="M3 18.6 H29 L26.4 28 Q25.8 30 23.6 30 H8.4 Q6.2 30 5.6 28 Z" fill="#e0b173" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M9 21.6 V28 M14 21.6 V28.4 M19 21.6 V28.4 M24 21.6 L23.4 28 M5.4 24.6 H26.8" stroke="#b98d5f" stroke-width="1.3" stroke-linecap="round"/>
    <rect x="1.8" y="16.4" width="28.4" height="4.6" rx="2.3" fill="#f0c98f" stroke="${K}" stroke-width="1.4"/>
    ${heart(27.4, 6.2, 1.2)}`),
  // Ale zmiana! (pierwszy Wielki dzień): miarka wzrostu z podziałką, zielona strzałka w górę i gwiazdka.
  "ale-zmiana": svg(`
    <rect x="4" y="2" width="10" height="28" rx="2.4" fill="#ffd54a" stroke="${K}" stroke-width="1.5"/>
    <path d="M14 7 H9.6 M14 11.6 H11.2 M14 16.2 H9.6 M14 20.8 H11.2 M14 25.4 H9.6" stroke="${K}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M6.4 5 V26" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>
    <path d="M22.6 29 V17.6 H18.4 L25 9.4 L31 17.6 H27.2 V29 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.5" stroke-linejoin="round" transform="translate(-.6 0)"/>
    ${star(24.4, 4.8, 3.4)}`),
  // Smakowanie świata (wszystkie smaki gatunku): różowa miseczka z sianem, marchewką i listkiem, nad nią serduszko.
  "smakowanie-swiata": svg(`
    <path d="M9 17 Q8 8.6 12.6 6.4 Q15 11 12.8 17 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M17 18 L23.4 6.6 Q27 6.6 27 10.6 L21 18.6 Z" fill="#ff9a4d" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M24.6 7 L25.4 3 M26.4 8 L29.6 5.4" stroke="#3fae6a" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M6 18 Q9.6 11.6 16 13 Q22.4 11.6 26 18 Z" fill="#f4d35e" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M2.6 17.4 H29.4 Q28.6 29.4 16 29.4 Q3.4 29.4 2.6 17.4 Z" fill="#ff9fb2" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M6 20.4 Q7 24.4 10.4 26" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>
    ${heart(17, 23.6, 1.2, "#fffaf2")}`),
  // Dzielny pacjent (wyleczona dolegliwość): plaster na ukos z serduszkiem i złota gwiazdka.
  "dzielny-pacjent": svg(`
    <g transform="rotate(-38 15 18)">
      <rect x="1.4" y="12" width="27.2" height="12" rx="6" fill="#ffd2b0" stroke="${K}" stroke-width="1.5"/>
      <rect x="9" y="12" width="12" height="12" fill="#fff6ec" stroke="${K}" stroke-width="1.2"/>
      <path d="M5 15.4 Q6 14.4 7 14.4" stroke="#fff" stroke-width="1.2" stroke-linecap="round" fill="none"/>
      <g fill="#e0a77f"><circle cx="5" cy="18" r=".8"/><circle cx="6.8" cy="20.6" r=".8"/><circle cx="25" cy="18" r=".8"/><circle cx="23.2" cy="15.4" r=".8"/></g>
    </g>
    ${heart(15, 18, 1.4)}
    ${star(25.6, 25.4, 3.6)}${star(6, 6, 2.2)}`),
  // Duma opiekuna (dorosłe zwierzątko): kotylion z różowych płatków z serduszkiem i dwiema wstążkami.
  "duma-opiekuna": svg(`
    <path d="M10.4 18 L7 30 L12 27.4 L15 31 L17 20 Z M21.6 18 L25 30 L20 27.4 L17 31 L15 20 Z" fill="#9b6ddb" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    <g fill="#ff9fb2" stroke="${K}" stroke-width="1.2">${Array.from({ length: 10 }, (_, index) => {
      const angle = (index * Math.PI) / 5;
      return `<circle cx="${(16 + Math.cos(angle) * 8.4).toFixed(2)}" cy="${(12 + Math.sin(angle) * 8.4).toFixed(2)}" r="3"/>`;
    }).join("")}</g>
    <circle cx="16" cy="12" r="7.6" fill="#ffe08a" stroke="${K}" stroke-width="1.4"/>
    ${gloss(12.8, 8.6, 1.9, 0.9, -35)}
    ${heart(16, 12.6, 1.6)}`),
  // Cała gromadka (trzy gatunki): główki Sówki, Humbaczka i Kózki przytulone do siebie.
  "cala-gromadka": svg(`
    <g stroke="${K}" stroke-width="1.3" stroke-linejoin="round">
      <path d="M2.6 15.6 L3.4 8.8 L7.4 11 Q9.6 10.2 11.8 11 L15.8 8.8 L16.6 15.6 Q17.6 26 9.6 26 Q1.6 26 2.6 15.6 Z" fill="#a9764c"/>
      <circle cx="6.8" cy="16" r="2.9" fill="#fff"/><circle cx="12.4" cy="16" r="2.9" fill="#fff"/>
      <path d="M8.4 18.8 H10.8 L9.6 21.2 Z" fill="#f59e3b" stroke-width="1"/>
    </g>
    <circle cx="7.2" cy="16.2" r="1.3" fill="${K}"/><circle cx="12" cy="16.2" r="1.3" fill="${K}"/>
    ${goatHead("translate(14.6 -.4) scale(.54)")}
    <path d="M13 26 Q13 17.6 22 17.6 Q31 17.6 31 26 Q31 30.6 22 30.6 Q13 30.6 13 26 Z" fill="#4d8fd1" stroke="${K}" stroke-width="1.4"/>
    <path d="M15.2 27 Q22 31.6 28.8 27 Q27 30 22 30 Q17 30 15.2 27 Z" fill="#eaf7ff"/>
    <circle cx="17.8" cy="23.4" r="1.2" fill="${K}"/><circle cx="26.2" cy="23.4" r="1.2" fill="${K}"/>
    <path d="M20 25.2 Q22 26.8 24 25.2" fill="none" stroke="${K}" stroke-width="1.1" stroke-linecap="round"/>
    <circle cx="16" cy="25.6" r="1" fill="#ff9fb2"/><circle cx="28" cy="25.6" r="1" fill="#ff9fb2"/>
    ${heart(17.4, 5.4, 1)}`),
  // Pierwsza fiolka (Sowie Fiolki): zakorkowana fiolka z różowym eliksirem i serduszkiem.
  "pierwsza-fiolka": svg(`
    <path d="M10 8 V21.4 A6 6 0 0 0 22 21.4 V8 Z" fill="#eef8ff" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M11 13 H21 V21.4 A5 5 0 0 1 11 21.4 Z" fill="#ff9fc4"/>
    <path d="M11 13 q2.5 -1.6 5 0 t5 0 v1.6 h-10 Z" fill="#ffd0e2"/>
    <path d="M12.8 11 V20" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>
    <rect x="8.4" y="6.4" width="15.2" height="3" rx="1.5" fill="#eef8ff" stroke="${K}" stroke-width="1.3"/>
    <rect x="11.6" y="2" width="8.8" height="5" rx="1.6" fill="#c98a4f" stroke="${K}" stroke-width="1.3"/>
    ${heart(17, 19.4, 1)}`),
  // Pełny stojak (25 plansz): drewniany stojak z trzema fiolkami — malinową, cytrynową i miętową — i gwiazdka.
  "pelny-stojak": svg(`
    ${[
      [5, "#e8465a"],
      [13, "#ffd23f"],
      [21, "#8fe8cf"],
    ]
      .map(
        ([x, color]) =>
          `<path d="M${x} 9 V21 A3 3 0 0 0 ${x + 6} 21 V9 Z" fill="${color}" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/><path d="M${x + 1.7} 11.4 V19.6" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".85"/><rect x="${x + 0.8}" y="5.8" width="4.4" height="3.6" rx="1.1" fill="#c98a4f" stroke="${K}" stroke-width="1.1"/>`,
      )
      .join("")}
    <rect x="2" y="24.4" width="28" height="4.4" rx="2" fill="#b98d5f" stroke="${K}" stroke-width="1.4"/>
    <path d="M2.6 15.4 H29.4" stroke="${K}" stroke-width="3.6" stroke-linecap="round"/><path d="M2.6 15.4 H29.4" stroke="#b98d5f" stroke-width="1.6" stroke-linecap="round"/>
    ${star(27.4, 5.2, 3.4)}`),
  // Wielkie Dzieło (najtrudniejszy poziom): stożkowa kolba ze złotym eliksirem, z której wylatują iskierki.
  "wielkie-dzielo": svg(`
    <path d="M12.6 8 H19.4 V15 L26.4 26 Q28 29.8 24 29.8 H8 Q4 29.8 5.6 26 L12.6 15 Z" fill="#eef8ff" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M10.4 20.4 H21.6 L25.2 26.4 Q26.2 28.8 23.8 28.8 H8.2 Q5.8 28.8 6.8 26.4 Z" fill="#ffd54a"/>
    <path d="M10.4 20.4 q2.8 -1.5 5.6 0 t5.6 0 l1 1.7 H9.4 Z" fill="#fff0b3"/>
    <path d="M14.2 10.4 V15.4 L11.8 19" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>
    <rect x="10.8" y="6.6" width="10.4" height="3" rx="1.5" fill="#eef8ff" stroke="${K}" stroke-width="1.3"/>
    ${star(16, 25, 2.6)}
    ${star(16, 3, 2.4)}${star(24.4, 6.4, 2)}${star(7.6, 6.4, 2)}`),
  // Własna receptura (5 własnych mieszanek): zlewka z trzema warstwami eliksiru i drewnianą łyżką.
  "wlasna-receptura": svg(`
    ${rod("M23.6 2.6 L15.6 20", "#c98a4f", 1.8)}
    <path d="M5 9 H27 L25.4 26.4 Q25 29.6 22 29.6 H10 Q7 29.6 6.6 26.4 Z" fill="#eef8ff" fill-opacity=".72" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M6.6 16 H25.4 L25 20.2 H7 Z" fill="#ff9fc4"/>
    <path d="M7 20.2 H25 L24.6 24.4 H7.4 Z" fill="#8fe8cf"/>
    <path d="M7.4 24.4 H24.6 L24.4 26.4 Q24.1 28.6 22 28.6 H10 Q7.9 28.6 7.6 26.4 Z" fill="#9b6ddb"/>
    <path d="M9 12.4 L9.6 19" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>
    ${star(5.4, 5, 2.6)}`),
  // Prymuska Akademii (10. poziom Akademii): fioletowy biret ze złotym chwostem i guziczkiem, obok złota gwiazdka.
  prymuska: svg(`
    <path d="M8 14.6 V20.6 Q16 25.2 24 20.6 V14.6 L16 18 Z" fill="#9b6ddb" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M16 5.2 L30 11.6 L16 18 L2 11.6 Z" fill="#5b3f8f" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M9.4 10.6 L14.4 8.4" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>
    <path d="M16 11.6 L26.4 13.8 V21.2" fill="none" stroke="#f4c542" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M25 21 H27.8 L28.4 25.2 H24.4 Z" fill="#f4c542" stroke="${K}" stroke-width="1" stroke-linejoin="round"/>
    <circle cx="16" cy="11.6" r="1.3" fill="#f4c542" stroke="${K}" stroke-width=".8"/>
    ${star(6, 25, 3.4)}`),
});

/** Identyfikatory osiągnięć z rysowaną ikonką — Atlas grafik (Uzyte_Grafiki/sekcje/dziupla.js). */
export const ACHIEVEMENT_ICON_IDS = Object.freeze(Object.keys(ACHIEVEMENT_ICONS));
