// Sowie Fiolki — rysunki strony gry (SVG w tekście, kontur #3b2f4a, bez emoji): ikony poziomów, przyciski pod planszą
// i zamknięte drzwi pracowni (gra jest nagrodą za event Sowa Alchemik).

const LINE = 'stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const picture = (body) => `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${body}</svg>`;
const shine = (d) =>
  `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" opacity=".75"/>`;
const bubbles = '<g fill="#ffffff" opacity=".8"><circle cx="29" cy="44" r="2.4"/><circle cx="37" cy="39" r="1.8"/></g>';

// Ikony poziomów: kropelka, butelka syropu, okrągła kolba, stożkowa kolba z eliksirem, alembik Wielkiego Dzieła
// i zlewka z łyżką „Własnej mieszanki”.
export const LEVEL_ICONS = Object.freeze({
  kropelka: picture(
    `<path d="M32 7C41 20 51 29 51 41A19 17 0 0 1 13 41C13 29 23 20 32 7Z" fill="#4d9de0" ${LINE}/>${shine("M21 41c0 5 3 8 6 9")}<circle cx="26" cy="38" r="2.4" fill="#3b2f4a"/><circle cx="38" cy="38" r="2.4" fill="#3b2f4a"/><path d="M28 44q4 4 8 0" fill="none" ${LINE}/>`,
  ),
  syropek: picture(
    `<path d="M24 6h16v9H24Z" fill="#c9a47e" ${LINE}/><path d="M22 15h20v7c7 3 9 7 9 13v17q0 6-6 6H19q-6 0-6-6V35c0-6 2-10 9-13Z" fill="#fff6e3" ${LINE}/><path d="M14.6 38h34.8v14q0 4.4-4.4 4.4H19q-4.4 0-4.4-4.4Z" fill="#e8465a"/><rect x="19" y="33" width="26" height="15" rx="4" fill="#ffffff" ${LINE}/><path d="M32 45c-7-4.4-5-8.6-2.4-8.6 1.6 0 2.4 1.2 2.4 2 0-.8.8-2 2.4-2 2.6 0 4.6 4.2-2.4 8.6Z" fill="#ff6f91"/>`,
  ),
  mikstura: picture(
    `<path d="M26 6h12v17a18 18 0 1 1-12 0Z" fill="#eef8ff" ${LINE}/><path d="M15.6 40H48.4A16.4 16.4 0 0 1 15.6 40Z" fill="#8a4fd0"/><path d="M15.4 38q8-5 16.6 0t16.6 0v3H15.4Z" fill="#b58ae8"/>${bubbles}${shine("M20 36c1-4 3-6 6-8")}<rect x="22" y="4" width="20" height="7" rx="3.5" fill="#c9a47e" ${LINE}/>`,
  ),
  eliksir: picture(
    `<path d="M25 6h14v17l14 27q4 8-5 8H16q-9 0-5-8l14-27Z" fill="#eef8ff" ${LINE}/><path d="M19 38h26l6.4 12.4q2.8 5.8-3.4 5.8H16q-6.2 0-3.4-5.8Z" fill="#ffd23f"/><path d="M17.6 41 19 38h26l1.4 3Z" fill="#fff0b3"/><path d="m32 43 1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6Z" fill="#c58a06"/>${shine("M28 14v10l-4 8")}<rect x="21" y="4" width="22" height="7" rx="3.5" fill="#c9a47e" ${LINE}/>`,
  ),
  "wielkie-dzielo": picture(
    `<path d="M39 14q12-3 14 8v12" fill="none" stroke="#3b2f4a" stroke-width="9" stroke-linecap="round"/><path d="M39 14q12-3 14 8v12" fill="none" stroke="#eef8ff" stroke-width="4" stroke-linecap="round"/><path d="M18 8h16v9a15 15 0 1 1-16 0Z" fill="#eef8ff" ${LINE}/><path d="M12.4 30h27.2a13.6 13.6 0 0 1-27.2 0Z" fill="#2fa84f"/><path d="M12.4 30q7-4.5 13.6 0t13.6 0v2.6H12.4Z" fill="#8fdcaa"/><path d="M14 58q-2-10 12-10t12 10Z" fill="#ff8a2b" ${LINE}/><path d="M21 57q0-5 5-6 5 1 5 6Z" fill="#ffd23f"/><path d="M46 38h14v13q0 7-7 7t-7-7Z" fill="#eef8ff" ${LINE}/><path d="M47.6 46h10.8v5q0 5.4-5.4 5.4T47.6 51Z" fill="#ff9fc4"/><rect x="15" y="4" width="22" height="7" rx="3.5" fill="#c9a47e" ${LINE}/>`,
  ),
  wlasna: picture(
    `<path d="M44 6 30 40" fill="none" stroke="#3b2f4a" stroke-width="8" stroke-linecap="round"/><path d="M44 6 30 40" fill="none" stroke="#c9a47e" stroke-width="3" stroke-linecap="round"/><path d="M10 18h44l-4 34q-.7 6-7 6H21q-6.3 0-7-6Z" fill="#eef8ff" fill-opacity=".7" ${LINE}/><path d="M13.6 34h36.8l-.8 7H14.4Z" fill="#ff9fc4"/><path d="M14.4 41h35.2l-.8 7H15.2Z" fill="#8fe8cf"/><path d="M15.2 48h33.6l-.6 4q-.5 4.4-5 4.4H20.8q-4.5 0-5-4.4Z" fill="#8a4fd0"/>${shine("M20 26l1.5 14")}`,
  ),
});

// Przyciski pod planszą (kolor tekstu).
const icon = (body) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
export const BUTTON_ICONS = Object.freeze({
  cofnij: icon('<path d="M9 5 4 10l5 5"/><path d="M4.5 10H14a5.5 5.5 0 0 1 0 11h-3"/>'),
  podpowiedz: icon(
    '<path d="M8.5 15.5A6.5 6.5 0 1 1 15.5 15.5V18h-7Z"/><path d="M9.5 21h5"/><path d="M12 14v-3.5M10 9.5l2 1.5 2-1.5"/>',
  ),
  odPoczatku: icon('<path d="M5.5 12a6.5 6.5 0 1 0 2-4.7"/><path d="M4.5 4.5v4.5H9"/>'),
});

// Zamknięte drzwi pracowni ze świecącym oknem i kłódką w kształcie fiolki.
export const DOOR = `<svg viewBox="0 0 200 190" aria-hidden="true" focusable="false">
  <path d="M30 182V78Q30 14 100 14T170 78V182Z" fill="#7a5a86" stroke="#3b2f4a" stroke-width="6" stroke-linejoin="round"/>
  <path d="M46 182V80Q46 30 100 30T154 80V182Z" fill="#b98d5f" stroke="#3b2f4a" stroke-width="5" stroke-linejoin="round"/>
  <path d="M73 40V182M100 30V182M127 40V182" fill="none" stroke="#8a5a3b" stroke-width="4"/>
  <circle cx="100" cy="76" r="25" fill="#ffe9a6" stroke="#3b2f4a" stroke-width="5"/>
  <path d="M100 51V101M75 76H125" fill="none" stroke="#3b2f4a" stroke-width="4"/>
  <path d="M88 122v-8a12 12 0 0 1 24 0v8" fill="none" stroke="#3b2f4a" stroke-width="6" stroke-linecap="round"/>
  <path d="M80 122h40v18a20 18 0 0 1-40 0Z" fill="#ffd23f" stroke="#3b2f4a" stroke-width="5" stroke-linejoin="round"/>
  <path d="M100 132v10" stroke="#3b2f4a" stroke-width="6" stroke-linecap="round"/>
  <path d="M14 182H186" stroke="#3b2f4a" stroke-width="7" stroke-linecap="round"/>
  <g fill="#ffffff" opacity=".85"><circle cx="150" cy="24" r="6"/><circle cx="164" cy="9" r="4"/><circle cx="174" cy="30" r="3"/></g>
</svg>`;
