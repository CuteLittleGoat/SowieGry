// Łącz i Hoduj: rysowane ikonki pomieszczeń szklarni i towarów Kramu ogrodnika (zadanie 6.12, część I3, 2026-12-21 —
// zamiast emoji). Styl Sowiego Świata jak w shared/ui/world-icons.js: SVG 40 × 40, kontur #3b2f4a, zaokrąglone łączenia,
// pastele i biały błysk; ta sama klasa `sowie-world-icon` (rozmiar w shared/ui/ui.css). Nazwa ikonki pomieszczenia to
// jego `id` z `ROOMS`, towaru — pole `icon` z `KRAM` (LaczIHoduj/config.js). Nazwy spoza tego pliku (liść, gwiazdka,
// kłódka, humbak, Kram, Sowia doniczka, kompost) rysuje `worldIcon`.
import { worldDrawing, worldIcon, worldSvg } from "../shared/ui/world-icons.js";

const K = "#3b2f4a";

const C = Object.freeze({
  gold: "#f4c542",
  pink: "#ff6f91",
  pinkL: "#ffc2d1",
  blue: "#4d9de0",
  sky: "#bfe9ff",
  violet: "#9b6ddb",
  violetD: "#5b3f8f",
  lavender: "#c9a7f0",
  green: "#3fae6a",
  greenL: "#8fdcaa",
  wood: "#c98a4f",
  woodD: "#a8743f",
  soil: "#8a5a3b",
  clay: "#e98a5b",
  clayD: "#c96a3f",
  straw: "#f2d48a",
  silver: "#d5dde6",
  cream: "#fffaf2",
});

/** Zaokrąglenie do 0,01 (krótszy tekst SVG). */
const r1 = (value) => Math.round(value * 100) / 100;

/** Atrybuty konturu w kolorze Sowiego Świata. */
const line = (width = 2) => `stroke="${K}" stroke-width="${width}"`;

/** Biały błysk (przechylona elipsa). */
const shine = (x, y, rx = 2.4, ry = 1.2, angle = -25) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${x} ${y})" fill="#fff" opacity=".85"/>`;

/** Linia z konturem: gruba ciemna pod spodem i węższa kolorowa na wierzchu. */
const rod = (d, color, width = 2.6) =>
  `<path d="${d}" fill="none" ${line(width + 2.4)}/><path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;

/** Gwiazdka pięcioramienna z konturem (środek, promień zewnętrzny; wewnętrzny 0,45). */
function star(cx, cy, r, fill = C.gold, width = 1.6) {
  const points = [];
  for (let index = 0; index < 10; index += 1) {
    const radius = index % 2 ? r * 0.45 : r;
    const angle = -Math.PI / 2 + (index * Math.PI) / 5;
    points.push(`${r1(cx + radius * Math.cos(angle))} ${r1(cy + radius * Math.sin(angle))}`);
  }
  return `<path d="M${points.join(" L")} Z" fill="${fill}" ${line(width)}/>`;
}

/** Kropla wody (czubek u góry, środek dołu w (x, y)). */
const drop = (x, y, s = 1, fill = C.blue) =>
  `<path d="M${x} ${r1(y - 4.4 * s)} Q${r1(x + 3 * s)} ${r1(y - 0.6 * s)} ${x} ${r1(y + 1.4 * s)} Q${r1(x - 3 * s)} ${r1(y - 0.6 * s)} ${x} ${r1(y - 4.4 * s)} Z" fill="${fill}" ${line(1.4)}/>`;

/** Główka kózki z przodu (jak w Sowim Butiku, shared/dziupla/butik-icons.js — siatka 40 × 40). */
const goatHead = `<g ${line(2)}>
  <path d="M14.5 11 Q10 3.5 15 1.6 Q14.6 6 17.6 9.6 Z" fill="#d9c7a0"/><path d="M25.5 11 Q30 3.5 25 1.6 Q25.4 6 22.4 9.6 Z" fill="#d9c7a0"/>
  <ellipse cx="8.6" cy="16" rx="5.6" ry="2.8" transform="rotate(18 8.6 16)" fill="#f3e3c8"/>
  <ellipse cx="31.4" cy="16" rx="5.6" ry="2.8" transform="rotate(-18 31.4 16)" fill="#f3e3c8"/>
  <path d="M18.4 32 L20 38 L21.6 32 Z" fill="${C.cream}"/>
  <path d="M12 13.5 Q12 8.6 20 8.6 Q28 8.6 28 13.5 L27.2 26 Q26.4 33.4 20 33.4 Q13.6 33.4 12.8 26 Z" fill="${C.cream}"/>
  <ellipse cx="20" cy="28.2" rx="5" ry="3.6" fill="${C.pinkL}" stroke-width="1.5"/></g>
  <ellipse cx="8.4" cy="16" rx="3" ry="1.1" transform="rotate(18 8.4 16)" fill="${C.pinkL}"/>
  <ellipse cx="31.6" cy="16" rx="3" ry="1.1" transform="rotate(-18 31.6 16)" fill="${C.pinkL}"/>
  <circle cx="16.2" cy="18.6" r="1.8" fill="${K}"/><circle cx="23.8" cy="18.6" r="1.8" fill="${K}"/>
  <circle cx="15.7" cy="18" r=".6" fill="#fff"/><circle cx="23.3" cy="18" r=".6" fill="#fff"/>
  <circle cx="18.4" cy="28" r=".8" fill="${K}"/><circle cx="21.6" cy="28" r=".8" fill="${K}"/>${shine(15.5, 12, 2.2, 1)}`;

/** Kózka z Kramu: główka z chustką w kolorze kózki (`color` z `GOATS`) i znaczkiem na węzełku. */
const goatScarf = (color, badge) => `${goatHead}
  <path d="M11.6 28.4 Q20 35 28.4 28.4 L29.8 34 Q20 40.6 10.2 34 Z" fill="${color}" ${line(2)}/>
  <path d="M13.6 32.2 Q20 36.2 26.4 32.2" fill="none" stroke="#fff" stroke-width="1.3" opacity=".7"/>${badge}`;

/** Motylek (środek tułowia w (x, y), skala s). */
const butterfly = (x, y, s = 1, upper = C.pink, lower = C.lavender) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M0 -2 Q-8 -16 -14.4 -12 Q-17.4 -4.6 -8 0 Z M0 -2 Q8 -16 14.4 -12 Q17.4 -4.6 8 0 Z" fill="${upper}" ${line(2)}/>
  <path d="M0 0 Q-10 0 -11 8.4 Q-8.4 14 -1 5 Z M0 0 Q10 0 11 8.4 Q8.4 14 1 5 Z" fill="${lower}" ${line(2)}/>
  <circle cx="-8.6" cy="-7.4" r="1.9" fill="#fff"/><circle cx="8.6" cy="-7.4" r="1.9" fill="#fff"/>
  <path d="M-1 -6.4 Q-3.4 -12 -6 -13.6 M1 -6.4 Q3.4 -12 6 -13.6" fill="none" ${line(1.4)}/>
  <ellipse cx="0" cy="1" rx="2.2" ry="8" fill="${C.violetD}" ${line(1.6)}/></g>`;

const ICONS = {
  // 1. Doniczarnia: terakotowa doniczka z dużą rośliną (trzy liście z żyłkami).
  potting: `<path d="M20 22 Q8 23 5.4 12.4 Q15 8.6 20 19.6 Z" fill="${C.green}" ${line(2)}/>
  <path d="M20 22 Q32 23 34.6 12.4 Q25 8.6 20 19.6 Z" fill="${C.green}" ${line(2)}/>
  <path d="M20 21 Q12.6 12 20 2.6 Q27.4 12 20 21 Z" fill="${C.greenL}" ${line(2)}/>
  <path d="M20 19 V7.4 M18.4 20.6 Q12.6 17.6 9.4 13.6 M21.6 20.6 Q27.4 17.6 30.6 13.6" fill="none" stroke="#fff" stroke-width="1.3" opacity=".75"/>
  <path d="M9.8 25.6 H30.2 L28 36.4 Q27.6 38 26 38 H14 Q12.4 38 12 36.4 Z" fill="${C.clay}" ${line(2.2)}/>
  <rect x="8" y="21.8" width="24" height="5.2" rx="2.2" fill="${C.clayD}" ${line(2.2)}/>${shine(12.6, 23.8, 2.2, 0.8, -6)}`,
  // 2. Sala Upraw: wisząca fioletowa lampa ze świecącą żarówką nad gałązką ziół.
  grow: `<path d="M20 1.6 V7.4" fill="none" ${line(2)}/>
  ${rod("M12.4 18.4 L10.2 21 M20 19.4 V22.4 M27.6 18.4 L29.8 21", C.gold, 1.8)}
  <circle cx="20" cy="14.6" r="3" fill="#ffe08a" ${line(1.6)}/>
  <path d="M11.4 14.6 Q11.4 7 20 7 Q28.6 7 28.6 14.6 Z" fill="${C.violet}" ${line(2.2)}/>
  <path d="M20 38.4 Q19 31 20 24.6" fill="none" ${line(2.2)}/>
  <ellipse cx="15.8" cy="33.4" rx="4.4" ry="2.2" transform="rotate(28 15.8 33.4)" fill="${C.green}" ${line(1.6)}/>
  <ellipse cx="24.2" cy="31" rx="4.4" ry="2.2" transform="rotate(-28 24.2 31)" fill="${C.greenL}" ${line(1.6)}/>
  <ellipse cx="16.2" cy="28" rx="3.8" ry="1.9" transform="rotate(28 16.2 28)" fill="${C.greenL}" ${line(1.6)}/>
  <ellipse cx="23.6" cy="26" rx="3.6" ry="1.8" transform="rotate(-28 23.6 26)" fill="${C.green}" ${line(1.6)}/>
  <ellipse cx="20" cy="23.6" rx="1.9" ry="3" fill="${C.green}" ${line(1.6)}/>${shine(15.4, 10.4, 2.2, 0.9, -30)}`,
  // 3. Zraszalnia: błękitna konewka z dzióbkiem i spadającymi kroplami.
  water: `<path d="M8.4 19.6 Q2.6 19.6 2.8 25.4 Q3 30.6 8.4 30.6" fill="none" ${line(2.8)}/>
  ${rod("M26.6 30.6 L34.6 17.8", C.sky, 3.2)}
  <ellipse cx="35.4" cy="16.4" rx="3.8" ry="2.2" transform="rotate(32 35.4 16.4)" fill="${C.blue}" ${line(1.8)}/>
  <rect x="7.6" y="15.4" width="21" height="21.2" rx="5" fill="${C.sky}" ${line(2.2)}/>
  <ellipse cx="14.6" cy="15.6" rx="4.6" ry="1.8" fill="${C.blue}" ${line(1.8)}/>
  <path d="M8.4 26 H27.8" fill="none" stroke="${C.blue}" stroke-width="2.2"/>
  ${drop(36.2, 26.6, 0.9)}${drop(32.2, 30.6, 0.8)}${shine(12.4, 20.4, 2.4, 1, -20)}`,
  // 4. Sadzonkarnia: drewniana skrzynka z ziemią i trzema kiełkami.
  seedling: [11, 20, 29]
    .map(
      (x, index) => `<path d="M${x} 24 V16.4" fill="none" ${line(2)}/>
  <path d="M${x} 18.6 Q${x - 5} 18 ${x - 6} 13 Q${x - 1.4} 12.6 ${x} 18.6 Z" fill="${index === 1 ? C.greenL : C.green}" ${line(1.6)}/>
  <path d="M${x} 17 Q${x + 5} 15.6 ${x + 5.6} 10.8 Q${x + 1} 11 ${x} 17 Z" fill="${index === 1 ? C.green : C.greenL}" ${line(1.6)}/>`,
    )
    .join("").concat(`<rect x="6" y="22" width="28" height="4.4" rx="2" fill="${C.soil}" ${line(2)}/>
  <rect x="4" y="24.4" width="32" height="11.6" rx="2.4" fill="${C.wood}" ${line(2.2)}/>
  <path d="M4.6 30.2 H35.4" fill="none" ${line(1.6)}/><path d="M8 27.4 H15 M24 33 H31" fill="none" stroke="${C.woodD}" stroke-width="1.5"/>
  ${shine(8.4, 26.6, 1.8, 0.7, -6)}`),
  // 5. Kompostownia: różowa dżdżownica wychylona z kopczyka ziemi.
  compost: `<path d="M3 37 Q5.6 24.6 20 24.6 Q34.4 24.6 37 37 Z" fill="${C.soil}" ${line(2.2)}/>
  <circle cx="11" cy="31.6" r="1.3" fill="${C.woodD}"/><circle cx="27" cy="33" r="1.5" fill="${C.woodD}"/><circle cx="19.4" cy="34.4" r="1" fill="${C.woodD}"/>
  ${rod("M9.6 27.6 Q12 17 18 20.6 Q24 24.4 26.6 15.6 Q28.4 10.4 32.4 12", C.pink, 5)}
  <path d="M15.4 19.4 L14.2 22.6 M22.8 20.6 L20.6 23 M25.8 13.6 L28.4 15.6" fill="none" stroke="${C.pinkL}" stroke-width="1.4"/>
  <circle cx="32.6" cy="11" r="1.1" fill="${K}"/><circle cx="31.4" cy="13.6" r="1.1" fill="${C.pinkL}"/>${shine(13, 18.8, 1.8, 0.8, -40)}`,
  // 6. Krzyżówkarium: podwójna spirala hybryd (różowa i fioletowa nić ze szczebelkami).
  cross: `${rod("M15.6 12 H24.4 M16.2 15.8 H23.8 M16.2 24.2 H23.8 M15.6 28 H24.4", C.gold, 1.6)}
  ${rod("M27 4 C13 10 13 14 20 20 C27 26 27 30 13 36", C.violet, 2.6)}
  ${rod("M13 4 C27 10 27 14 20 20 C13 26 13 30 27 36", C.pink, 2.6)}
  <circle cx="13" cy="4" r="2" fill="${C.pink}" ${line(1.4)}/><circle cx="27" cy="4" r="2" fill="${C.violet}" ${line(1.4)}/>
  <circle cx="27" cy="36" r="2" fill="${C.pink}" ${line(1.4)}/><circle cx="13" cy="36" r="2" fill="${C.violet}" ${line(1.4)}/>
  ${shine(17.6, 7.6, 2, 0.8, 28)}${shine(17.4, 32.4, 2, 0.8, -28)}`,
  // 7. Kozi Zakątek: główka kózki z różową kokardką przy różku.
  goats: `${goatHead}
  <path d="M29.6 9.4 L24.4 5.2 L24.4 12.4 Z M29.6 9.4 L34.8 5.2 L34.8 12.4 Z" fill="${C.pink}" ${line(1.8)}/>
  <circle cx="29.6" cy="9.4" r="2" fill="${C.pinkL}" ${line(1.6)}/>`,
  // 8. Laboratorium Pyłku: fioletowy mikroskop ze stolikiem i złotą kuleczką pyłku.
  pollen: `${rod("M25.6 33 Q32.6 27.6 28.4 17.4", C.violet, 3.4)}
  <rect x="7.6" y="32.6" width="24.8" height="4.8" rx="2.2" fill="${C.lavender}" ${line(2)}/>
  <path d="M20 33 V27" fill="none" ${line(2.4)}/>
  <rect x="11" y="24.8" width="18" height="3.2" rx="1.4" fill="${C.silver}" ${line(1.8)}/>
  <circle cx="15.4" cy="22.4" r="2.4" fill="${C.gold}" ${line(1.4)}/>
  <g transform="rotate(-28 22 13)"><rect x="18.6" y="2.6" width="7" height="17" rx="2.4" fill="${C.violet}" ${line(2.2)}/>
  <rect x="17.4" y="0.6" width="9.4" height="3.6" rx="1.4" fill="${C.lavender}" ${line(1.8)}/>
  <rect x="20" y="19.2" width="4.2" height="3.4" rx="1" fill="${C.silver}" ${line(1.6)}/></g>${shine(20.6, 8.6, 1.8, 0.8, -60)}`,
  // 9. Kącik Drzemki: złoty księżyc-rogalik ze śpiącym oczkiem, gwiazdka i literka „z”.
  nap: `<path d="M20.1 5.04 A15 15 0 1 0 33.24 24.73 A12 12 0 1 1 20.1 5.04 Z" fill="${C.gold}" ${line(2.2)}/>
  <path d="M8.6 19.6 Q10.8 22 13.4 19.6" fill="none" ${line(1.8)}/><circle cx="12.6" cy="25" r="1.8" fill="${C.pink}" opacity=".6"/>
  ${star(31.6, 7.6, 4.6)}<path d="M28.4 30.4 H33.4 L28.4 35.4 H33.4" fill="none" stroke="${C.violet}" stroke-width="2"/>
  ${shine(11.4, 12.6, 2.4, 1.1, -50)}`,
  // 10. Sowie Centrum: główka Sówki (jak `sowka` w world-icons.js) ze złotą gwiazdką-odznaką.
  command: `<g transform="translate(1.6 0) scale(.92)">${worldDrawing("sowka")}</g>${star(32, 32, 6.4, C.gold, 1.8)}`,
  // 11. Palmiarnia: palma z kokosami na piaszczystej wysepce.
  palm: `<path d="M4 37 Q20 28.6 36 37 Z" fill="${C.straw}" ${line(2.2)}/>
  ${rod("M19.4 33.6 Q17.4 23 21.6 12.4", C.wood, 4)}
  <path d="M17.6 28.4 L21 27.6 M17.8 23.4 L21.2 23 M19 18.4 L22 18.4" fill="none" stroke="${C.woodD}" stroke-width="1.4"/>
  <path d="M21.6 12 Q11 5.6 3.4 13.8 Q12.4 13.6 21.6 14.6 Z M21.6 12 Q14.4 0.8 5.4 3.4 Q14 8.2 21.2 13.6 Z" fill="${C.green}" ${line(1.8)}/>
  <path d="M21.6 12 Q30 0.6 37 4.6 Q28.4 8.6 22.6 13.4 Z M21.6 12 Q33.2 6.8 37.4 15.6 Q29.4 14.4 22.4 14.6 Z" fill="${C.greenL}" ${line(1.8)}/>
  <circle cx="20.4" cy="14.8" r="2.3" fill="${C.woodD}" ${line(1.4)}/><circle cx="24" cy="15.2" r="2.3" fill="${C.woodD}" ${line(1.4)}/>
  ${shine(12.4, 8.4, 2, 0.8, -12)}`,
  // 12. Pasieka: pszczółka z boku — złoty tułów w paski, skrzydełka, żądełko i czułki.
  bees: `<ellipse cx="19.6" cy="13" rx="4.4" ry="6.6" transform="rotate(-18 19.6 13)" fill="#eaf7ff" ${line(1.8)}/>
  <ellipse cx="26.6" cy="13.4" rx="4.2" ry="6.2" transform="rotate(20 26.6 13.4)" fill="#eaf7ff" ${line(1.8)}/>
  <path d="M33.6 24 L38 24.6 L33.4 26.8 Z" fill="${K}"/>
  <ellipse cx="22.6" cy="25" rx="12" ry="8.6" fill="${C.gold}" ${line(2.2)}/>
  <path d="M20.6 16.8 Q18.4 25 20.6 33.2 M27.2 17.6 Q25.2 25 27.2 32.4" fill="none" ${line(3.2)}/>
  <circle cx="10.6" cy="23.4" r="6.4" fill="${C.gold}" ${line(2.2)}/>
  <path d="M8.4 17.6 Q6.6 12.4 3.8 11.6 M12.2 17.2 Q13.2 11.8 16 10.6" fill="none" ${line(1.6)}/>
  <circle cx="3.8" cy="11.6" r="1.4" fill="${K}"/><circle cx="16" cy="10.6" r="1.4" fill="${K}"/>
  <circle cx="8.6" cy="22.4" r="1.6" fill="${K}"/><circle cx="8.2" cy="21.8" r=".5" fill="#fff"/><circle cx="9.4" cy="26.4" r="1.5" fill="${C.pink}" opacity=".7"/>
  ${shine(19, 19.6, 2.2, 0.9, -15)}`,
  // 13. Herbaciarnia: biała filiżanka z miętową herbatą, listkiem mięty, spodeczkiem i parą.
  tea: `${rod("M15.4 10.6 Q12.4 7.6 15.4 4.2 M22.4 10.6 Q19.4 7.6 22.4 4.2", C.lavender, 1.8)}
  <ellipse cx="20" cy="34.4" rx="16" ry="3.6" fill="#fff" ${line(2)}/>
  <path d="M30.6 17.6 Q37.6 17 36.6 23 Q35.6 27.4 29.4 26.4" fill="none" ${line(2.6)}/>
  <path d="M6.6 14.4 H33.4 Q33.4 30.6 20 31.6 Q6.6 30.6 6.6 14.4 Z" fill="#fff" ${line(2.2)}/>
  <ellipse cx="20" cy="14.4" rx="13.4" ry="3.2" fill="${C.greenL}" ${line(1.8)}/>
  <path d="M12.6 24.4 Q13.6 19.4 19.4 19.6 Q18.4 24.6 12.6 24.4 Z" fill="${C.green}" ${line(1.4)}/>
  <path d="M13.4 23.6 L18 20.4" fill="none" stroke="${C.greenL}" stroke-width="1"/>${shine(10.6, 19, 1.8, 1.2, -60)}`,
  // 14. Obserwatorium: fioletowy teleskop na trójnogu i złota gwiazdka.
  stars: `<path d="M19.4 21 L12.4 37 M20.6 21 L27.6 37 M20 21 V37" fill="none" ${line(2.4)}/>
  <g transform="rotate(-28 18 15)"><rect x="5.6" y="11" width="23" height="8" rx="3" fill="${C.violet}" ${line(2.2)}/>
  <rect x="26.6" y="9.4" width="5" height="11.2" rx="1.6" fill="${C.lavender}" ${line(2)}/>
  <rect x="2.6" y="12.8" width="4" height="4.4" rx="1" fill="${C.silver}" ${line(1.6)}/></g>
  <circle cx="19.6" cy="20.6" r="2.6" fill="${C.silver}" ${line(1.6)}/>${star(34, 6.4, 5)}${shine(12.6, 16.6, 2.4, 0.9, -28)}`,
  // 15. Motylarnia: różowo-lawendowy motyl z białymi kropkami i czułkami.
  butterflies: butterfly(20, 21.4, 1.08),
  // 16. Ogród na dachu: błękitny domek z oknami, a na dachu skrzynki z krzaczkami i kwiatkami.
  roof: `<rect x="7" y="22.6" width="26" height="15" rx="1.4" fill="${C.sky}" ${line(2.2)}/>
  <rect x="10.6" y="26.6" width="6.4" height="5.4" rx="1.2" fill="#fff" ${line(1.6)}/><rect x="23" y="26.6" width="6.4" height="5.4" rx="1.2" fill="#fff" ${line(1.6)}/>
  <rect x="5" y="19.4" width="30" height="4.4" rx="1.6" fill="${C.pink}" ${line(2)}/>
  <circle cx="11" cy="14.4" r="3.4" fill="${C.green}" ${line(1.6)}/><circle cx="15.4" cy="13.4" r="3.6" fill="${C.greenL}" ${line(1.6)}/>
  <circle cx="11.6" cy="11.6" r="1.6" fill="${C.pink}" ${line(1.1)}/><circle cx="16.6" cy="10.4" r="1.6" fill="${C.gold}" ${line(1.1)}/>
  <path d="M27 17 V10.4" fill="none" ${line(1.8)}/><circle cx="27" cy="8.4" r="3.2" fill="${C.gold}" ${line(1.6)}/><circle cx="27" cy="8.4" r="1.2" fill="${C.woodD}"/>
  <path d="M27 14.6 Q23.6 13.4 23.2 11.4 Q26 11.6 27 14.6 M27 13.6 Q30.4 12.4 30.8 10.4 Q28 10.6 27 13.6" fill="${C.green}" ${line(1.2)}/>
  <rect x="7.6" y="15.8" width="11" height="4" rx="1" fill="${C.wood}" ${line(1.6)}/><rect x="21.6" y="15.8" width="11" height="4" rx="1" fill="${C.wood}" ${line(1.6)}/>
  ${shine(10.4, 24.6, 2, 0.8, -6)}`,
  // Kram: Kózka Taran — główka kózki z czerwoną chustką (kolor Tarana) i białym błyskiem na węzełku.
  "kozka-taran": goatScarf("#d9303e", `<circle cx="20" cy="36.4" r="1.6" fill="#fff" ${line(1.2)}/>`),
  // Kram: Kózka Dżoker — główka kózki z fioletową chustką (kolor Dżokera) i złotą gwiazdką.
  "kozka-dzoker": goatScarf("#9b6ddb", star(20, 36, 3.4, C.gold, 1.2)),
  // Kram: Girlanda lampek — sznurek z czterema kolorowymi żaróweczkami.
  lampki: `<path d="M2.6 8.6 Q20 22.4 37.4 8.6" fill="none" ${line(2)}/>
  ${[
    [8.1, 12.3, C.pink],
    [15.9, 15.1, C.gold],
    [24.1, 15.1, C.sky],
    [31.9, 12.3, C.greenL],
  ]
    .map(
      ([x, y, fill]) =>
        `<rect x="${r1(x - 1.8)}" y="${r1(y - 0.6)}" width="3.6" height="3.4" rx="0.8" fill="${C.silver}" ${line(1.3)}/>
  <ellipse cx="${x}" cy="${r1(y + 7)}" rx="3.6" ry="4.8" fill="${fill}" ${line(1.8)}/>
  <ellipse cx="${r1(x - 1.2)}" cy="${r1(y + 5.4)}" rx="1" ry="1.6" fill="#fff" opacity=".85"/>`,
    )
    .join("")}`,
  // Kram: Motyle w szklarni — dwa motylki (duży różowy i mały błękitny).
  motyle: `${butterfly(14.6, 25, 0.78)}${butterfly(29, 12.6, 0.56, C.sky, C.pinkL)}`,
};

/** Rysowana ikonka Łącz i Hoduj `name` (pomieszczenie albo towar Kramu; inne nazwy — `worldIcon`); `inline` —
 * w wierszu tekstu. Nieznana nazwa — pusty tekst. */
export function laczIcon(name, { inline = false } = {}) {
  const body = ICONS[name];
  return body ? worldSvg(body, { inline }) : worldIcon(name, { inline });
}

/** Nazwy ikonek z tego pliku (testy, Atlas grafik). */
export const LACZ_ICON_IDS = Object.freeze(Object.keys(ICONS));
