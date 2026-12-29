// Sowi Pupil — narzędzia rysowania zwierzątek (Analiza 17, rozdz. 5.7): kontur, części z osiami obrotu, wspólne oczy
// i rumieńce. Każde zwierzątko to jeden SVG 240 × 240 z zagnieżdżonych grup; ruch.js porusza grupami, a ten sam rysunek
// bez ruchu trafia do Albumu, Kramiku i Atlasu. Używają: kozka.js, sowka.js, humbak.js, widok.js, rzeczy.js.

export const INK = "#3b2f4a";
export const BLUSH = "#ff9fb2";
export const BOX = 240;
// Linia podłogi w pudełku rysunku.
export const GROUND = 222;

// Kształt z konturem. `extra` — dodatkowe atrybuty.
export const shape = (d, fill, width = 5, extra = "") =>
  `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
// Kształt bez konturu (plamka, światło, cień).
export const blob = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
export const line = (d, width = 4, color = INK) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const oval = (x, y, rx, ry, fill, extra = "") =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
export const inkOval = (x, y, rx, ry, fill, width = 5) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${INK}" stroke-width="${width}"/>`;

/**
 * Szkielet rysunku: `part(id, [x, y], treść)` robi grupę z osią obrotu i zapamiętuje ją w `axes`. Identyfikatory części
 * są wspólne dla animacji (ruch.js).
 */
export function createRig() {
  const axes = {};
  return {
    axes,
    part(id, axis, ...content) {
      axes[id] = axis;
      return `<g data-cz="${id}">${content.flat().join("")}</g>`;
    },
  };
}

const HEART = "M0 -3 C-3 -10 -13 -8 -11 1 C-9 7 -3 10 0 13 C3 10 9 7 11 1 C13 -8 3 -10 0 -3 Z";
const STAR = "M0 -12 L3.6 -4 L12 -3 L5.8 3 L7.4 11 L0 7 L-7.4 11 L-5.8 3 L-12 -3 L-3.6 -4 Z";

// Rodzaje oczu — wspólne dla gatunków. Źrenice są osobną częścią, bo patrzą za palcem.
export const EYES = Object.freeze([
  "otwarte",
  "zamkniete",
  "radosne",
  "smutne",
  "zdziwione",
  "gwiazdki",
  "serduszka",
  "oszolomione",
]);

/**
 * Para oczu. `spread` — odległość oka od środka, `r` — promień, `white` — białko (Sówka i Humbaczek) albo same wielkie
 * źrenice (Kózka). Wszystkie rodzaje są w rysunku od razu, a widać jeden — zmiana miny to zmiana widoczności.
 */
export function eyes(rig, { x, y, spread, r, white = true, only = "" }) {
  const both = (draw) =>
    [-1, 1].map((side) => `<g transform="translate(${x + side * spread} ${y})">${draw(side)}</g>`).join("");
  const s = r / 12;
  const pupil = (size) =>
    `<circle r="${size}" fill="${INK}"/><circle cx="${size * 0.34}" cy="${-size * 0.38}" r="${size * 0.34}" fill="#fff"/><circle cx="${-size * 0.36}" cy="${size * 0.36}" r="${size * 0.17}" fill="#fff"/>`;
  const ball = white ? `<circle r="${r}" fill="#fff" stroke="${INK}" stroke-width="${3.6 * Math.sqrt(s)}"/>` : "";
  const size = white ? r * 0.68 : r;
  const kinds = {
    otwarte: () =>
      both(() => ball) +
      rig.part(
        "zrenice",
        [x, y],
        both(() => pupil(size)),
      ),
    zamkniete: () => both(() => line(`M${-r} ${-r * 0.1} Q0 ${r * 0.85} ${r} ${-r * 0.1}`, 4.2)),
    radosne: () => both(() => line(`M${-r} ${r * 0.35} Q0 ${-r * 0.95} ${r} ${r * 0.35}`, 4.6)),
    smutne: () =>
      both(
        (side) =>
          `${ball}<g transform="translate(0 ${r * 0.12})">${pupil(size * 0.94)}</g>${line(`M${-side * r} ${-r * 1.55} L${side * r * 0.9} ${-r * 1.12}`, 3.6)}`,
      ),
    zdziwione: () =>
      both(() => `<circle r="${r * 1.12}" fill="#fff" stroke="${INK}" stroke-width="3.6"/>${pupil(r * 0.42)}`),
    gwiazdki: () =>
      both(
        () =>
          `<path d="${STAR}" transform="scale(${s * 1.15})" fill="#ffd54a" stroke="${INK}" stroke-width="${3 / s}" stroke-linejoin="round"/>`,
      ),
    serduszka: () =>
      both(
        () =>
          `<path d="${HEART}" transform="scale(${s * 1.05})" fill="#ff6f91" stroke="${INK}" stroke-width="${3 / s}" stroke-linejoin="round"/>`,
      ),
    oszolomione: () =>
      both(() =>
        line(
          `M${r * 0.15} 0 C${r * 0.4} ${-r * 0.5} ${-r * 0.6} ${-r * 0.6} ${-r * 0.55} ${r * 0.1} C${-r * 0.5} ${r * 0.9} ${r * 0.9} ${r * 0.8} ${r * 0.85} ${-r * 0.15}`,
          3.4,
        ),
      ),
  };
  const list = (only ? [only] : EYES).map(
    (id, index) => `<g data-oczy="${id}"${index ? ' style="display:none"' : ""}>${kinds[id]()}</g>`,
  );
  return rig.part("oczy", [x, y], list);
}

/** Pyszczek, dziób albo buzia: warianty `{ id: rysunek }`; widać jeden (pierwszy na liście na początku). */
export const mouths = (rig, axis, variants, only = "") =>
  rig.part(
    "buzia",
    axis,
    Object.entries(variants)
      .filter(([id]) => !only || id === only)
      .map(([id, svg], index) => `<g data-buzia="${id}"${index ? ' style="display:none"' : ""}>${svg}</g>`),
  );

export const cheeks = (x, y, spread, rx = 9, ry = 6) =>
  oval(x - spread, y, rx, ry, BLUSH) + oval(x + spread, y, rx, ry, BLUSH);
