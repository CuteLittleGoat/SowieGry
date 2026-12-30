// Event „Noc Żywych Warzyw” — warzywa jako małe rysunki SVG 64 × 64 z konturem jak w całym Sowim Świecie. Każde ma trzy
// stany: `zombie` (przygaszone kolory, ciężkie powieki, ziewa i idzie z wyciągniętymi łapkami), `spi` (szlafmyca i uśmiech)
// oraz `zdrowe` (pełne kolory). Plik wczytują Farma (swiat.js) i okno w namiocie; sceny i postacie są w grafiki.js.

const K = "#3b2f4a";
const linia = (grubosc = 2.8) =>
  `stroke="${K}" stroke-width="${grubosc}" stroke-linejoin="round" stroke-linecap="round"`;
const RUMIENIEC = "#ff9fb2";
const KAPCIE = "#ff9fc0";

// Kolory: `c` ciało, `d` cień, `j` światło, `l` liście — zdrowe i przygaszone (zombie).
const KOLORY = Object.freeze({
  marchewka: {
    zdrowe: { c: "#ff9a3d", d: "#e07a20", j: "#ffc487", l: "#6cc062" },
    chore: { c: "#c9b36a", d: "#a08b4a", j: "#dfd095", l: "#7fa070" },
  },
  ziemniak: {
    zdrowe: { c: "#e3b377", d: "#c08f52", j: "#f6d7a8", l: "#6cc062" },
    chore: { c: "#b5b083", d: "#8f8a60", j: "#d2ceaa", l: "#7fa070" },
  },
  groszek: {
    zdrowe: { c: "#86d15f", d: "#5fae42", j: "#c0f0a0", l: "#4c9a4a" },
    chore: { c: "#a9b68b", d: "#83916a", j: "#ccd6b4", l: "#6f8f66" },
  },
  cebula: {
    zdrowe: { c: "#f2c36b", d: "#d09a3c", j: "#ffe3a8", l: "#6cc062" },
    chore: { c: "#c4b283", d: "#9c8a5c", j: "#e0d3ad", l: "#7fa070" },
  },
  kalafior: {
    zdrowe: { c: "#fff8e6", d: "#e6d6b0", j: "#ffffff", l: "#7bc86c" },
    chore: { c: "#dcdcc2", d: "#b7b795", j: "#f0f0dc", l: "#86a67a" },
  },
  dynia: {
    zdrowe: { c: "#ff8f3a", d: "#e06f1c", j: "#ffbe80", l: "#6cc062" },
    chore: { c: "#c2a765", d: "#987d43", j: "#dbc792", l: "#7fa070" },
  },
});
// Cebula zdejmuje piżamy: trzy warstwy w innych kolorach (od ostatniej).
const PIZAMY = ["#e8e0c0", "#b9c7dc", "#d6b3c4"];

// Twarz: środek, rozstaw oczu, wielkość, policzki. `kolor` — powieki.
function twarz(stan, { x, y, dx, r }, kolor) {
  if (stan === "zombie") {
    const oko = (ox, rr, zrenica) =>
      `<circle cx="${ox}" cy="${y}" r="${rr}" fill="#ffffff" ${linia(2.2)}/><circle cx="${ox + zrenica}" cy="${y + rr * 0.34}" r="${rr * 0.34}" fill="${K}"/><path d="M${ox - rr - 0.6} ${y + 0.4} A${rr + 0.6} ${rr + 0.6} 0 0 1 ${ox + rr + 0.6} ${y + 0.4} Z" fill="${kolor}" ${linia(2)}/>`;
    return `${oko(x - dx, r * 1.16, 0.8)}${oko(x + dx, r * 0.96, -0.6)}<ellipse cx="${x}" cy="${y + r * 2.5}" rx="${r * 0.86}" ry="${r}" fill="#6d3b54" ${linia(2.2)}/><path d="M${x - r * 0.5} ${y + r * 3.05} Q${x} ${y + r * 2.5} ${x + r * 0.5} ${y + r * 3.05}" fill="#ff9fb2"/>`;
  }
  const policzki = `<ellipse cx="${x - dx * 1.7}" cy="${y + r * 1.5}" rx="${r * 0.86}" ry="${r * 0.52}" fill="${RUMIENIEC}"/><ellipse cx="${x + dx * 1.7}" cy="${y + r * 1.5}" rx="${r * 0.86}" ry="${r * 0.52}" fill="${RUMIENIEC}"/>`;
  if (stan === "spi")
    return `<path d="M${x - dx - r} ${y} Q${x - dx} ${y + r * 1.1} ${x - dx + r} ${y} M${x + dx - r} ${y} Q${x + dx} ${y + r * 1.1} ${x + dx + r} ${y}" fill="none" ${linia(2.6)}/>${policzki}<path d="M${x - r * 0.6} ${y + r * 1.9} Q${x} ${y + r * 2.6} ${x + r * 0.6} ${y + r * 1.9}" fill="none" ${linia(2.2)}/>`;
  return `${[x - dx, x + dx]
    .map(
      (ox) =>
        `<circle cx="${ox}" cy="${y}" r="${r * 0.84}" fill="${K}"/><circle cx="${(ox + r * 0.28).toFixed(1)}" cy="${(y - r * 0.3).toFixed(1)}" r="${(r * 0.32).toFixed(1)}" fill="#ffffff"/>`,
    )
    .join(
      "",
    )}${policzki}<path d="M${x - r * 0.9} ${y + r * 1.5} Q${x} ${y + r * 3.1} ${x + r * 0.9} ${y + r * 1.5} Z" fill="#a33a55" ${linia(2.2)}/>`;
}

// Łapki lunatyka: obie wyciągnięte w prawo; zdrowe warzywo macha obiema w górę; śpiące ma je złożone.
function lapki(stan, { lewa, prawa, y }, kolor) {
  const reka = (d) =>
    `<path d="${d}" fill="none" stroke="${K}" stroke-width="8.4" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${kolor}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (stan === "zombie")
    return (
      reka(`M${prawa - 8} ${y + 5} L${prawa + 6} ${y + 1} l3 3`) +
      reka(`M${lewa + 10} ${y + 8} L${lewa - 5} ${y + 3} l-3 3`)
    );
  if (stan === "zdrowe")
    return reka(`M${lewa + 5} ${y + 4} L${lewa - 4} ${y - 7}`) + reka(`M${prawa - 5} ${y + 4} L${prawa + 4} ${y - 7}`);
  return "";
}

const kapcie = (x1, x2, y, r = 6) =>
  [x1, x2]
    .map(
      (x) =>
        `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.62}" fill="${KAPCIE}" ${linia(2.4)}/><circle cx="${x}" cy="${y - r * 0.5}" r="${r * 0.3}" fill="#ffffff" stroke="${K}" stroke-width="1.4"/>`,
    )
    .join("");
const szlafmyca = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-15 4 C-13 -14 6 -20 24 -9 C20 -8 17 -6 15 4 Z" fill="#8fb8e8" ${linia(2.6)}/><rect x="-18" y="1" width="36" height="7" rx="3.5" fill="#ffffff" ${linia(2.4)}/><circle cx="24" cy="-8" r="4.4" fill="#ffffff" ${linia(2.2)}/></g>`;
const plaster = (x, y, kat = -20) =>
  `<g transform="translate(${x} ${y}) rotate(${kat})"><rect x="-7" y="-3" width="14" height="6" rx="3" fill="#ffd9b8" ${linia(1.8)}/><path d="M-2 -3 V3 M2 -3 V3" stroke="#d99f78" stroke-width="1.2"/></g>`;

// Postacie: ciało z cieniem i światłem, liście, twarz, łapki, miejsce na szlafmycę i plaster.
const POSTACIE = {
  marchewka: {
    rysuj: ({ c, d, j, l }) =>
      `<path d="M30 17 C18 15 12 6 15 0 C23 0 28 6 31 13 C30 6 34 -2 41 -3 C47 1 43 11 34 17 Z" fill="${l}" ${linia()}/>
      <path d="M32 14 C47 14 55 21 53 32 C51 45 41 56 32 60 C23 56 13 45 11 32 C9 21 17 14 32 14 Z" fill="${c}" ${linia(3)}/><path d="M49 27 C49 38 42 48 34 53" fill="none" stroke="${d}" stroke-width="3.4" stroke-linecap="round"/><path d="M17 27 Q18 20 26 18.4" fill="none" stroke="${j}" stroke-width="3" stroke-linecap="round"/><path d="M14 40 L20 38.6 M48.6 42.6 L43 41" stroke="${d}" stroke-width="2.4" stroke-linecap="round"/>`,
    twarz: { x: 32, y: 30, dx: 8, r: 5 },
    lapki: { lewa: 12, prawa: 52, y: 34 },
    kapcie: [25, 39, 60],
    czapka: [32, 13, 0.92],
    plaster: [45, 21, 24],
  },
  ziemniak: {
    rysuj: ({ c, d, j, l }) =>
      `<path d="M30 11 C26 5 28 0 33 -2 C37 1 36 7 33 11 Z" fill="${l}" ${linia(2.4)}/>
      <path d="M31 9 C48 7 58 21 56 36 C54 52 43 60 30 59 C15 58 7 47 8 33 C9 19 17 10 31 9 Z" fill="${c}" ${linia(3)}/><path d="M52 28 C53 41 45 51 35 53" fill="none" stroke="${d}" stroke-width="3.6" stroke-linecap="round"/><path d="M14 27 Q17 17 27 14.6" fill="none" stroke="${j}" stroke-width="3.2" stroke-linecap="round"/><g fill="${d}"><ellipse cx="17" cy="45" rx="2.4" ry="1.6"/><ellipse cx="45" cy="19" rx="2.4" ry="1.6"/><ellipse cx="25" cy="52" rx="2" ry="1.3"/></g>`,
    twarz: { x: 31, y: 29, dx: 9, r: 5.4 },
    lapki: { lewa: 10, prawa: 55, y: 34 },
    kapcie: [23, 40, 59],
    czapka: [31, 10, 1],
    plaster: [18, 18, -30],
  },
  groszek: {
    rysuj: ({ c, d, j, l }) =>
      `<circle cx="32" cy="34" r="22" fill="${c}" ${linia(3)}/><path d="M50 36 C49 45 43 50 36 51" fill="none" stroke="${d}" stroke-width="3.6" stroke-linecap="round"/><path d="M15 30 Q18 20 27 17.6" fill="none" stroke="${j}" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M32 14 C24 16 17 13 15 8 C22 4 29 6 32 11 C35 6 42 4 49 8 C47 13 40 16 32 14 Z" fill="${l}" ${linia(2.6)}/><path d="M32 12 Q31 6 35 3" fill="none" ${linia(3)}/>`,
    twarz: { x: 32, y: 32, dx: 8.4, r: 5.4 },
    lapki: { lewa: 13, prawa: 51, y: 36 },
    kapcie: [25, 39, 57],
    czapka: [32, 15, 0.94],
    plaster: [46, 24, 30],
  },
  cebula: {
    rysuj: ({ c, d, j, l }, warstwa) => {
      const kolor = warstwa ? PIZAMY[warstwa - 1] : c;
      return `<path d="M29 13 C24 8 25 0 28 -4 C32 -1 33 5 32 12 C33 5 37 -1 42 -2 C43 4 40 10 35 14 Z" fill="${l}" ${linia(2.6)}/>
      <path d="M32 9 C35 17 41 19 47 24 C58 33 57 48 47 56 C41 60 23 60 17 56 C7 48 6 33 17 24 C23 19 29 17 32 9 Z" fill="${kolor}" ${linia(3)}/>
      ${warstwa ? `<path d="M14.6 27 Q32 34 49.4 27 M10.4 38 Q32 46 53.6 38 M12.6 49 Q32 57 51.4 49" fill="none" stroke="#ffffff" stroke-width="3" opacity=".75"/>` : `<path d="M24 23 C16 33 16 46 23 56 M40 23 C48 33 48 46 41 56" fill="none" stroke="${d}" stroke-width="2.4" stroke-linecap="round"/>`}<path d="M13 36 Q14 28 20 25" fill="none" stroke="${j}" stroke-width="3" stroke-linecap="round"/>`;
    },
    twarz: { x: 32, y: 33, dx: 9, r: 5.2 },
    lapki: { lewa: 10, prawa: 54, y: 38 },
    kapcie: [24, 40, 59],
    czapka: [32, 17, 0.9],
    plaster: [46, 28, 34],
  },
  kalafior: {
    rysuj: ({ c, d, j, l }) =>
      `<path d="M14 28 C4 26 2 14 11 11 C12 1 25 -2 31 4 C38 -3 51 1 52 11 C62 14 60 26 50 28 Z" fill="${c}" ${linia(3)}/><path d="M17 14 Q20 9 25 11 M33 9 Q38 5 43 9 M26 19 Q31 15 36 19" fill="none" stroke="${d}" stroke-width="2.6" stroke-linecap="round"/><circle cx="14" cy="17" r="1.6" fill="${j}"/>
      <path d="M8 27 C16 29 21 24 32 26 C43 24 48 29 56 27 C58 42 50 58 32 59 C14 58 6 42 8 27 Z" fill="${l}" ${linia(3)}/><path d="M50 34 C49 44 43 51 36 53" fill="none" stroke="${d}" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M13 33 Q14 40 17 44" fill="none" stroke="${j}" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>`,
    twarz: { x: 32, y: 36, dx: 8.6, r: 5 },
    lapki: { lewa: 10, prawa: 54, y: 39 },
    kapcie: [24, 40, 60],
    czapka: [32, 6, 1],
    plaster: [48, 18, 24],
  },
  dynia: {
    rysuj: ({ c, d, j, l }) =>
      `<path d="M28 14 C26 6 29 1 36 -1 L39 5 C35 6 34 9 35 14 Z" fill="${l}" ${linia(2.6)}/><path d="M36 8 C43 2 51 4 53 9 C48 14 41 13 36 8 Z" fill="${l}" ${linia(2.2)}/>
      <path d="M32 12 C38 8 47 10 51 16 C61 20 63 32 60 42 C57 54 48 60 39 58 C35 60 29 60 25 58 C16 60 7 54 4 42 C1 32 3 20 13 16 C17 10 26 8 32 12 Z" fill="${c}" ${linia(2.8)}/><path d="M20 14 C12 26 12 45 22 57 M44 14 C52 26 52 45 42 57 M32 13 V20 M32 50 V58" fill="none" stroke="${d}" stroke-width="2.4" stroke-linecap="round"/><path d="M8 33 Q8 23 14 20" fill="none" stroke="${j}" stroke-width="3" stroke-linecap="round"/>`,
    twarz: { x: 32, y: 32, dx: 10, r: 5.6 },
    lapki: { lewa: 5, prawa: 59, y: 38 },
    kapcie: [23, 41, 60],
    czapka: [30, 11, 1],
    plaster: [48, 21, 26],
  },
};

/** Rodzaje warzyw (te same nazwy co w obrona.js, bez Sowy Zombie). */
export const RODZAJE = Object.freeze(Object.keys(POSTACIE));

/**
 * Rysunek warzywa bez znacznika `<svg>`: `stan` — zombie, spi, zdrowe; `warstwa` — ile piżam ma jeszcze na sobie cebula
 * (3–1; tylko zombie).
 */
export function warzywo(rodzaj, stan = "zombie", warstwa = 0) {
  const postac = POSTACIE[rodzaj];
  const kolory = KOLORY[rodzaj][stan === "zdrowe" ? "zdrowe" : "chore"];
  const [k1, k2, ky] = postac.kapcie;
  const wierzch = rodzaj === "kalafior" ? kolory.l : kolory.c;
  return `${kapcie(k1, k2, ky, rodzaj === "dynia" ? 7 : 6)}${stan === "zombie" ? "" : lapki(stan, postac.lapki, wierzch)}${postac.rysuj(kolory, stan === "zombie" ? warstwa : 0)}
    ${twarz(stan, postac.twarz, kolory.d)}${stan === "zdrowe" ? "" : plaster(...postac.plaster)}${stan === "zombie" ? lapki(stan, postac.lapki, wierzch) : ""}${stan === "spi" ? szlafmyca(...postac.czapka) : ""}`;
}

/** Warzywo jako samodzielny obrazek SVG (na płótno Farmy). */
export const obrazekWarzywa = (rodzaj, stan) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -12 84 84" width="84" height="84">${warzywo(rodzaj, stan)}</svg>`;
