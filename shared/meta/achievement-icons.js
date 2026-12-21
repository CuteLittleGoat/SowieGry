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
});

/** Identyfikatory osiągnięć z rysowaną ikonką — Atlas grafik (Uzyte_Grafiki/sekcje/dziupla.js). */
export const ACHIEVEMENT_ICON_IDS = Object.freeze(Object.keys(ACHIEVEMENT_ICONS));
