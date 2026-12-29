// Sowi Pupil — Kózka w czterech etapach (Analiza 17, rozdz. 5.2): Maluszek leży na kocyku, Brzdąc stoi na chwiejnych
// nóżkach, Podlotek ma krótkie rogi i rozczochraną grzywkę, a Dorosły — zakręcone rogi, bródkę, kołnierz i dzwoneczek.
// Kozy mają raciczki: ciemne, z przedziałkiem. Części i osie: rysunek.js; ruch: ruch.js; składanie: widok.js.
import { BLUSH, INK, blob, cheeks, createRig, eyes, line, mouths, oval, shape } from "./rysunek.js";

// Umaszczenia: futro, cień futra, łatki i pyszczek, rogi.
export const COLORS = Object.freeze({
  smietanka: Object.freeze({ futro: "#fffaf2", cien: "#eadcc6", lata: "#f3e3c8", rogi: "#c9a47e" }),
  karmel: Object.freeze({ futro: "#f4cf9c", cien: "#dcae74", lata: "#fff1da", rogi: "#a97b52" }),
  kakao: Object.freeze({ futro: "#b98d6c", cien: "#96694c", lata: "#f1dcc4", rogi: "#ecd9b8" }),
});

// Wymiary na etap. Głowa: środek i połowy szerokości oraz wysokości.
const SIZES = [
  { glowa: [120, 122, 58, 48], oko: [27, 12.5, 4], ucho: [30, 58], pysk: [27, 17, 27], nogi: null },
  { glowa: [120, 98, 50, 43], oko: [23, 11.5, 2], ucho: [27, 46], pysk: [24, 15, 24], nogi: [34, 178, 15] },
  { glowa: [120, 80, 43, 39], oko: [20, 10, 0], ucho: [25, 44], pysk: [21, 14.5, 22], nogi: [27, 158, 13] },
  { glowa: [120, 87, 46, 42], oko: [21, 10, -1], ucho: [26, 48], pysk: [24, 16, 24], nogi: [40, 170, 18] },
];

// Noga z raciczką: oś w biodrze, więc noga macha się w miejscu.
function leg(rig, id, x, top, width, fill) {
  const w = width / 2;
  const hoof = 209;
  return rig.part(
    id,
    [x, top],
    shape(`M${x - w} ${top - 8} L${x - w} ${hoof} L${x + w} ${hoof} L${x + w} ${top - 8} Z`, fill),
    shape(
      `M${x - w} ${hoof} L${x + w} ${hoof} L${x + w + 1.5} 219 Q${x + w} 222 ${x + w - 3} 222 L${x - w + 3} 222 Q${x - w} 222 ${x - w - 1.5} 219 Z`,
      INK,
      3,
    ),
    line(`M${x} ${hoof + 4} L${x} 221`, 2, "#8d7f9e"),
  );
}

function ear(rig, side, [hx, hy, hw], [width, length], k, angle) {
  const x = hx + side * (hw - 5);
  const y = hy - 14;
  const s = side;
  const d = `M0 -9 C${s * width * 0.5} -${width * 0.62} ${s * length} -${width * 0.4} ${s * length} 3 C${s * length * 0.8} ${width * 0.5} ${s * width * 0.4} ${width * 0.42} 0 9 Z`;
  const inner = `M${s * 6} -3 C${s * width * 0.6} -${width * 0.3} ${s * length * 0.82} -${width * 0.18} ${s * length * 0.84} 3 C${s * length * 0.6} ${width * 0.24} ${s * width * 0.4} ${width * 0.2} ${s * 6} 4 Z`;
  return rig.part(
    side < 0 ? "uchoL" : "uchoP",
    [x, y],
    `<g transform="translate(${x} ${y}) rotate(${side * angle})">${shape(d, k.futro)}${blob(inner, BLUSH, 'opacity=".75"')}</g>`,
  );
}

const HORNS = [
  () => "",
  // Dwa guziczki.
  ([x, y], k) =>
    [-1, 1]
      .map((s) =>
        shape(
          `M${x + s * 14} ${y + 12} Q${x + s * 13} ${y - 10} ${x + s * 22} ${y - 11} Q${x + s * 34} ${y - 11} ${x + s * 33} ${y + 14} Z`,
          k.rogi,
          4.5,
        ),
      )
      .join(""),
  // Krótkie, lekko odgięte.
  ([x, y], k) =>
    [-1, 1]
      .map(
        (s) =>
          shape(
            `M${x + s * 8} ${y + 8} C${x + s * 7} ${y - 12} ${x + s * 14} ${y - 27} ${x + s * 25} ${y - 31} C${x + s * 22} ${y - 16} ${x + s * 25} ${y - 4} ${x + s * 24} ${y + 9} Z`,
            k.rogi,
          ) + line(`M${x + s * 11} ${y - 7} L${x + s * 21} ${y - 9}`, 3),
      )
      .join(""),
  // Duże, zakręcone na zewnątrz.
  ([x, y], k) =>
    [-1, 1]
      .map(
        (s) =>
          shape(
            `M${x + s * 7} ${y + 8} C${x + s * 4} ${y - 24} ${x + s * 22} ${y - 46} ${x + s * 44} ${y - 42} C${x + s * 62} ${y - 38} ${x + s * 66} ${y - 18} ${x + s * 53} ${y - 11} C${x + s * 45} ${y - 7} ${x + s * 38} ${y - 14} ${x + s * 43} ${y - 21} C${x + s * 32} ${y - 26} ${x + s * 23} ${y - 12} ${x + s * 25} ${y + 9} Z`,
            k.rogi,
          ) +
          line(
            `M${x + s * 8} ${y - 9} L${x + s * 23} ${y - 5} M${x + s * 14} ${y - 27} L${x + s * 28} ${y - 17} M${x + s * 30} ${y - 41} L${x + s * 37} ${y - 25} M${x + s * 53} ${y - 38} L${x + s * 48} ${y - 23}`,
            3,
          ),
      )
      .join(""),
];

function headPath([x, y, w, h]) {
  const at = (dx, dy) => `${x + dx * w} ${y + dy * h}`;
  return `M${at(-1, -0.14)} C${at(-1, -0.76)} ${at(-0.52, -1)} ${at(0, -1)} C${at(0.52, -1)} ${at(1, -0.76)} ${at(1, -0.14)} C${at(1, 0.34)} ${at(0.72, 1)} ${at(0, 1)} C${at(-0.72, 1)} ${at(-1, 0.34)} ${at(-1, -0.14)} Z`;
}

// Grzywka: kępka, dwie kępki, rozczochrana, zaczesany lok.
const FRINGES = [
  ([x, y]) =>
    `M${x - 13} ${y + 8} C${x - 16} ${y - 6} ${x - 6} ${y - 13} ${x - 2} ${y - 9} C${x + 2} ${y - 17} ${x + 13} ${y - 11} ${x + 13} ${y + 7} C${x + 6} ${y + 1} ${x + 3} ${y + 12} ${x - 1} ${y + 13} C${x - 4} ${y + 7} ${x - 8} ${y + 3} ${x - 13} ${y + 8} Z`,
  ([x, y]) =>
    `M${x - 14} ${y + 7} C${x - 20} ${y - 8} ${x - 8} ${y - 18} ${x - 3} ${y - 11} C${x - 1} ${y - 23} ${x + 12} ${y - 19} ${x + 10} ${y - 10} C${x + 18} ${y - 10} ${x + 18} ${y + 2} ${x + 14} ${y + 8} C${x + 8} ${y + 3} ${x + 5} ${y + 14} ${x} ${y + 15} C${x - 4} ${y + 8} ${x - 8} ${y + 4} ${x - 14} ${y + 7} Z`,
  ([x, y]) =>
    `M${x - 19} ${y + 9} C${x - 25} ${y - 2} ${x - 19} ${y - 13} ${x - 12} ${y - 10} C${x - 13} ${y - 22} ${x - 1} ${y - 24} ${x + 1} ${y - 13} C${x + 6} ${y - 24} ${x + 18} ${y - 17} ${x + 13} ${y - 8} C${x + 23} ${y - 8} ${x + 23} ${y + 4} ${x + 17} ${y + 9} L${x + 11} ${y + 22} L${x + 5} ${y + 9} L${x - 3} ${y + 26} L${x - 8} ${y + 9} L${x - 15} ${y + 19} Z`,
  ([x, y]) =>
    `M${x - 17} ${y + 10} C${x - 21} ${y - 7} ${x - 8} ${y - 15} ${x} ${y - 10} C${x + 10} ${y - 17} ${x + 21} ${y - 6} ${x + 18} ${y + 7} C${x + 14} ${y + 21} ${x - 2} ${y + 24} ${x - 9} ${y + 17} C${x + 1} ${y + 17} ${x + 5} ${y + 9} ${x + 2} ${y + 5} C${x - 4} ${y + 9} ${x - 11} ${y + 6} ${x - 17} ${y + 10} Z`,
];

function head(rig, stage, k, only) {
  const size = SIZES[stage];
  const [x, y, w, h] = size.glowa;
  const [spread, r, eyeDy] = size.oko;
  const [mw, mh, mdy] = size.pysk;
  const top = [x, y - h];
  const my = y + mdy;
  // Uszy: oklapnięte u Maluszka, potem w bok; Podlotek ma jedno zawsze wyżej.
  const angles = [
    [62, 62],
    [24, 24],
    [-26, 16],
    [6, 6],
  ][stage];
  const nose = `<path d="M${x - 7} ${my - 9} Q${x} ${my - 13} ${x + 7} ${my - 9} Q${x + 5} ${my - 2} ${x} ${my - 1} Q${x - 5} ${my - 2} ${x - 7} ${my - 9} Z" fill="#f08aa0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  const lip = `M${x} ${my - 1} L${x} ${my + 3}`;
  const mouth = mouths(
    rig,
    [x, my + 3],
    {
      usmiech: line(
        `${lip} M${x - 9} ${my + 2} Q${x - 5} ${my + 8} ${x} ${my + 3} Q${x + 5} ${my + 8} ${x + 9} ${my + 2}`,
        3.4,
      ),
      otwarta:
        shape(
          `M${x - 9} ${my + 2} Q${x} ${my + 5} ${x + 9} ${my + 2} Q${x + 8} ${my + 15} ${x} ${my + 15} Q${x - 8} ${my + 15} ${x - 9} ${my + 2} Z`,
          "#8c3a55",
          3.4,
        ) + oval(x, my + 11.5, 4.6, 2.8, BLUSH),
      kreska: line(
        `${lip} M${x - 8} ${my + 6} Q${x - 4} ${my + 3} ${x} ${my + 6} Q${x + 4} ${my + 9} ${x + 8} ${my + 5}`,
        3.4,
      ),
      jezyk:
        line(`${lip} M${x - 9} ${my + 3} Q${x} ${my + 7} ${x + 9} ${my + 3}`, 3.4) +
        shape(
          `M${x - 5} ${my + 5} L${x + 5} ${my + 5} L${x + 5} ${my + 12} Q${x} ${my + 18} ${x - 5} ${my + 12} Z`,
          BLUSH,
          3,
        ),
      ziew:
        `<ellipse cx="${x}" cy="${my + 9}" rx="8" ry="10" fill="#8c3a55" stroke="${INK}" stroke-width="3.4"/>` +
        oval(x, my + 15, 4.6, 3, BLUSH),
    },
    only.buzia,
  );
  const beard =
    stage === 3
      ? rig.part(
          "brodka",
          [x, y + h - 4],
          shape(
            `M${x - 10} ${y + h - 6} C${x - 11} ${y + h + 6} ${x - 4} ${y + h + 10} ${x - 1} ${y + h + 16} C${x + 4} ${y + h + 10} ${x + 11} ${y + h + 6} ${x + 10} ${y + h - 6} Z`,
            k.futro,
          ),
        )
      : "";
  return rig.part(
    "glowa",
    [x, y + h * 0.75],
    [
      ear(rig, -1, size.glowa, size.ucho, k, angles[0]),
      ear(rig, 1, size.glowa, size.ucho, k, angles[1]),
      beard,
      HORNS[stage](top, k),
      shape(headPath(size.glowa), k.futro),
      // Łatka na jednym oku i jasny pyszczek.
      blob(
        `M${x + w * 0.2} ${y - h * 0.9} C${x + w * 0.72} ${y - h * 0.84} ${x + w * 0.93} ${y - h * 0.42} ${x + w * 0.92} ${y - h * 0.02} C${x + w * 0.62} ${y + h * 0.32} ${x + w * 0.14} ${y - h * 0.1} ${x + w * 0.2} ${y - h * 0.9} Z`,
        k.cien,
        'opacity=".55"',
      ),
      oval(x, my, mw, mh, k.lata),
      `<g data-cz-bez="znak"></g>`,
      cheeks(x, y + h * 0.4, w * 0.72, 8.5, 5.5),
      eyes(rig, { x, y: y + eyeDy, spread, r, white: false, only: only.oczy }),
      nose,
      mouth,
      rig.part("grzywka", top, shape(FRINGES[stage]([x, y - h + 3]), k.lata, 4.5)),
    ],
  );
}

const BODIES = [
  // Leży: szeroki kłębek, przednie raciczki wystają spod brody.
  (rig, k) => [
    rig.part("ogon", [176, 176], shape("M172 184 C186 168 200 168 200 178 C200 190 186 196 174 194 Z", k.futro)),
    rig.part(
      "tulow",
      [120, 222],
      [
        shape(
          "M58 196 C54 166 84 150 120 150 C156 150 186 166 182 196 C182 214 160 222 120 222 C80 222 58 214 58 196 Z",
          k.futro,
        ),
        blob("M70 208 C92 218 148 218 170 208 C160 217 142 219.5 120 219.5 C98 219.5 80 217 70 208 Z", k.cien),
        oval(158, 178, 13, 9, k.cien, 'opacity=".7"'),
      ],
    ),
    rig.part(
      "nogaL",
      [94, 200],
      [
        shape("M80 204 C80 194 108 194 108 204 L108 212 L80 212 Z", k.futro),
        shape("M80 210 L108 210 Q109 222 102 222 L86 222 Q79 222 80 210 Z", INK, 3),
        line("M94 213 L94 221", 2, "#8d7f9e"),
      ],
    ),
    rig.part(
      "nogaP",
      [146, 200],
      [
        shape("M132 204 C132 194 160 194 160 204 L160 212 L132 212 Z", k.futro),
        shape("M132 210 L160 210 Q161 222 154 222 L138 222 Q131 222 132 210 Z", INK, 3),
        line("M146 213 L146 221", 2, "#8d7f9e"),
      ],
    ),
  ],
  (rig, k) =>
    standing(
      rig,
      k,
      SIZES[1],
      "M76 160 C76 138 96 130 120 130 C144 130 164 138 164 160 C164 184 146 194 120 194 C94 194 76 184 76 160 Z",
      [162, 150],
    ),
  (rig, k) =>
    standing(
      rig,
      k,
      SIZES[2],
      "M84 142 C84 122 100 114 120 114 C140 114 156 122 156 142 C156 164 142 174 120 174 C98 174 84 164 84 142 Z",
      [154, 134],
    ),
  (rig, k) => [
    ...standing(
      rig,
      k,
      SIZES[3],
      "M64 154 C62 124 88 112 120 112 C152 112 178 124 176 154 C176 180 152 192 120 192 C88 192 64 180 64 154 Z",
      [174, 140],
    ),
    // Puszysty kołnierz i dzwoneczek.
    rig.part(
      "kolnierz",
      [120, 124],
      [
        shape(
          "M80 126 C72 136 78 146 86 144 C86 156 98 160 104 154 C108 166 132 166 136 154 C142 160 154 156 154 144 C162 146 168 136 160 126 C148 114 92 114 80 126 Z",
          k.lata,
        ),
        line("M94 130 Q120 148 146 130", 5, "#e8465a"),
        shape("M109 154 C109 141 131 141 131 154 L134 163 L106 163 Z", "#f4c542", 3.6),
        oval(120, 166, 4, 3.4, INK),
      ],
    ),
  ],
];

// Stojąca Kózka: ogonek, tylne nogi (ciemniejsze), tułów, przednie nogi.
function standing(rig, k, { nogi: [spread, top, width] }, body, [tx, ty]) {
  return [
    rig.part(
      "ogon",
      [tx, ty],
      shape(
        `M${tx - 4} ${ty + 6} C${tx + 8} ${ty - 12} ${tx + 24} ${ty - 14} ${tx + 24} ${ty - 2} C${tx + 22} ${ty + 10} ${tx + 8} ${ty + 14} ${tx - 4} ${ty + 12} Z`,
        k.futro,
      ),
    ),
    leg(rig, "nogaTL", 120 - spread * 0.62, top, width * 0.9, k.cien),
    leg(rig, "nogaTP", 120 + spread * 0.62, top, width * 0.9, k.cien),
    leg(rig, "nogaL", 120 - spread, top, width, k.futro),
    leg(rig, "nogaP", 120 + spread, top, width, k.futro),
    rig.part("tulow", [120, top + 14], [shape(body, k.futro), oval(140, top - 22, 13, 8.5, k.cien, 'opacity=".7"')]),
  ];
}

/** Rysunek etapu: `{ svg, axes, kotwice, miejsca }`. `only` — jedna mina (`{ oczy, buzia }`) dla nieruchomych obrazków. */
export function draw(stage, colors, only = {}) {
  const rig = createRig();
  const k = COLORS[colors] || COLORS.smietanka;
  const [x, y, w, h] = SIZES[stage].glowa;
  const svg = rig.part("cialo", [120, 222], [...BODIES[stage](rig, k), head(rig, stage, k, only)]);
  const neck = stage === 0 ? 168 : y + h + 4;
  return {
    svg,
    axes: rig.axes,
    // Punkty zaczepienia ubranek: środek i szerokość.
    kotwice: {
      glowa: [x, y - h + 4, w * 2],
      oczy: [x, y + SIZES[stage].oko[2], SIZES[stage].oko[0] * 2],
      szyja: [x, neck, w * 1.3],
      plecy: [120, stage === 0 ? 178 : neck + 26, w * 1.8],
    },
    // Miejsca głaskania: środek i promień (kolejność — od najważniejszego).
    miejsca: {
      rogi: [x, y - h * 0.85, w * 0.75],
      brodka: [x, y + h * 0.85, w * 0.62],
      grzbiet: [120, stage === 0 ? 192 : neck + 28, w * 1.3],
    },
    pyszczek: [x, y + SIZES[stage].pysk[2] + 4],
  };
}
