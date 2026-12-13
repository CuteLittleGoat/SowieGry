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
});

/** Identyfikatory osiągnięć z rysowaną ikonką — Atlas grafik (Uzyte_Grafiki/sekcje/dziupla.js). */
export const ACHIEVEMENT_ICON_IDS = Object.freeze(Object.keys(ACHIEVEMENT_ICONS));
