// Sowi Pupil — Sówka w czterech etapach (Analiza 17, rozdz. 5.2): Maluszek to kula puchu, Brzdąc ma pierwsze piórka,
// Podlotek jest pół na pół w puchu i w piórach, Dorosły — gładki, z pełnymi uszkami i wzorkiem na brzuszku.
// Części i osie: rysunek.js; ruch: ruch.js; składanie: widok.js.
import { INK, blob, cheeks, createRig, eyes, line, mouths, oval, shape } from "./rysunek.js";

// Umaszczenia: puch, pióra, ciemne pióra, twarz, brzuszek, dziób i stopy.
export const COLORS = Object.freeze({
  orzech: Object.freeze({
    puch: "#d9c7b4",
    pioro: "#b07a52",
    ciemne: "#8a5a3b",
    twarz: "#f0d3ae",
    brzuch: "#f3e3c8",
    dziob: "#f59e3b",
  }),
  popiolek: Object.freeze({
    puch: "#dcd9e4",
    pioro: "#8f8aa3",
    ciemne: "#645e7a",
    twarz: "#e4dfeb",
    brzuch: "#f4f0f8",
    dziob: "#f4b04a",
  }),
  sniezka: Object.freeze({
    puch: "#ffffff",
    pioro: "#eef1f6",
    ciemne: "#aab3c2",
    twarz: "#ffffff",
    brzuch: "#dfe5ee",
    dziob: "#f2a35e",
  }),
});

// Puszysty brzeg: łuki po elipsie, `bumps` kępek o wysokości `puff`.
function fluff(cx, cy, rx, ry, bumps, puff) {
  const at = (i, scale = 1) => {
    const a = (i / bumps) * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(a) * rx * scale, cy + Math.sin(a) * ry * scale].map((v) => v.toFixed(1)).join(" ");
  };
  let d = `M${at(0)}`;
  for (let i = 0; i < bumps; i += 1) d += ` Q${at(i + 0.5, 1 + puff)} ${at(i + 1)}`;
  return `${d} Z`;
}

// Twarz: środek, rozstaw oczu, promień oka, wielkość dzioba, rumieńce.
const FACES = [
  { y: 146, spread: 25, r: 19, beak: 9 },
  { y: 122, spread: 24, r: 18, beak: 10 },
  { y: 98, spread: 22, r: 16.5, beak: 10.5 },
  { y: 96, spread: 25, r: 18, beak: 12 },
];

const BEAKS = (x, y, b, color) => ({
  usmiech: shape(
    `M${x - b} ${y - b * 0.55} Q${x} ${y - b * 1.25} ${x + b} ${y - b * 0.55} Q${x + b * 0.55} ${y + b * 0.7} ${x} ${y + b * 1.15} Q${x - b * 0.55} ${y + b * 0.7} ${x - b} ${y - b * 0.55} Z`,
    color,
    4,
  ),
  otwarta:
    shape(
      `M${x - b * 0.8} ${y} Q${x} ${y + b * 0.5} ${x + b * 0.8} ${y} Q${x + b * 0.5} ${y + b * 1.7} ${x} ${y + b * 1.75} Q${x - b * 0.5} ${y + b * 1.7} ${x - b * 0.8} ${y} Z`,
      "#8c3a55",
      3.6,
    ) +
    shape(
      `M${x - b} ${y - b * 0.55} Q${x} ${y - b * 1.35} ${x + b} ${y - b * 0.55} Q${x + b * 0.4} ${y + b * 0.42} ${x} ${y + b * 0.5} Q${x - b * 0.4} ${y + b * 0.42} ${x - b} ${y - b * 0.55} Z`,
      color,
      4,
    ),
  kreska:
    shape(
      `M${x - b} ${y - b * 0.5} Q${x} ${y - b * 1.15} ${x + b} ${y - b * 0.5} Q${x + b * 0.5} ${y + b * 0.6} ${x} ${y + b} Q${x - b * 0.5} ${y + b * 0.6} ${x - b} ${y - b * 0.5} Z`,
      color,
      4,
    ) +
    line(
      `M${x - b * 1.15} ${y + b * 1.5} Q${x - b * 0.4} ${y + b * 1.05} ${x} ${y + b * 1.45} Q${x + b * 0.5} ${y + b * 1.85} ${x + b * 1.15} ${y + b * 1.35}`,
      3,
    ),
  jezyk:
    shape(
      `M${x - b * 0.42} ${y + b * 0.6} L${x + b * 0.42} ${y + b * 0.6} L${x + b * 0.42} ${y + b * 1.6} Q${x} ${y + b * 2.15} ${x - b * 0.42} ${y + b * 1.6} Z`,
      "#ff9fb2",
      3,
    ) +
    shape(
      `M${x - b} ${y - b * 0.5} Q${x} ${y - b * 1.2} ${x + b} ${y - b * 0.5} Q${x + b * 0.5} ${y + b * 0.7} ${x} ${y + b * 1.05} Q${x - b * 0.5} ${y + b * 0.7} ${x - b} ${y - b * 0.5} Z`,
      color,
      4,
    ),
  ziew:
    `<ellipse cx="${x}" cy="${y + b * 0.8}" rx="${b * 0.95}" ry="${b * 1.35}" fill="#8c3a55" stroke="${INK}" stroke-width="3.6"/>` +
    shape(
      `M${x - b} ${y - b * 0.5} Q${x} ${y - b * 1.5} ${x + b} ${y - b * 0.5} Q${x} ${y + b * 0.35} ${x - b} ${y - b * 0.5} Z`,
      color,
      4,
    ),
});

function face(rig, stage, k, only) {
  const { y, spread, r, beak } = FACES[stage];
  const x = 120;
  const mask =
    stage === 0
      ? oval(x, y + 3, 50, 34, k.twarz, 'opacity=".9"')
      : blob(
          `M${x} ${y - r * 1.25} C${x - 12} ${y - r * 2.05} ${x - spread * 2.15} ${y - r * 1.7} ${x - spread * 2.1} ${y + 2} C${x - spread * 2} ${y + r * 1.55} ${x - spread * 0.7} ${y + r * 1.9} ${x} ${y + r * 1.5} C${x + spread * 0.7} ${y + r * 1.9} ${x + spread * 2} ${y + r * 1.55} ${x + spread * 2.1} ${y + 2} C${x + spread * 2.15} ${y - r * 1.7} ${x + 12} ${y - r * 2.05} ${x} ${y - r * 1.25} Z`,
          k.twarz,
        );
  return [
    mask,
    cheeks(x, y + r * 1.12, spread * 1.62, 8.5, 5.5),
    eyes(rig, { x, y, spread, r, only: only.oczy }),
    mouths(rig, [x, y + r * 0.7], BEAKS(x, y + r * 0.72, beak, k.dziob), only.buzia),
  ];
}

const foot = (rig, id, x, k, size = 1) =>
  rig.part(
    id,
    [x, 214],
    shape(
      `M${x - 13 * size} 222 C${x - 15 * size} 211 ${x - 5 * size} 209 ${x - 4 * size} 213 C${x - 3 * size} 207 ${x + 3 * size} 207 ${x + 4 * size} 213 C${x + 5 * size} 209 ${x + 15 * size} 211 ${x + 13 * size} 222 Z`,
      k.dziob,
      4,
    ),
  );

const wing = (rig, side, [x, y], d, fill, extra = "") =>
  rig.part(side < 0 ? "skrzydloL" : "skrzydloP", [x, y], shape(d, fill), extra);
// Lustrzane odbicie ścieżki względem środka (x → 240 − x).
const mirror = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_match, x, y) => `${(240 - Number(x)).toFixed(1)} ${y}`);

const STAGES = [
  // Kula puchu: czubek, zalążki skrzydeł i końcówki stóp.
  (rig, k, only) => [
    foot(rig, "nogaL", 100, k, 0.9),
    foot(rig, "nogaP", 140, k, 0.9),
    rig.part(
      "glowa",
      [120, 214],
      [
        rig.part(
          "czubek",
          [120, 98],
          shape("M108 102 C104 86 112 80 116 90 C116 76 126 76 125 89 C131 80 138 88 132 102 Z", k.puch, 4.5),
        ),
        shape(fluff(120, 156, 63, 57, 15, 0.13), k.puch),
        oval(120, 192, 34, 20, k.brzuch, 'opacity=".85"'),
        face(rig, 0, k, only),
      ],
    ),
    wing(rig, -1, [66, 166], "M68 158 C52 160 46 176 52 190 C64 190 74 180 76 168 Z", k.puch),
    wing(rig, 1, [174, 166], mirror("M68 158 C52 160 46 176 52 190 C64 190 74 180 76 168 Z"), k.puch),
  ],
  // Pierwsze piórka: puchate jajko, dwie sterczące kępki, małe skrzydła.
  (rig, k, only) => [
    foot(rig, "nogaL", 98, k),
    foot(rig, "nogaP", 142, k),
    rig.part(
      "tulow",
      [120, 218],
      [
        shape(fluff(120, 158, 58, 60, 15, 0.11), k.puch),
        oval(120, 186, 35, 28, k.brzuch),
        line("M104 178 l6 6 l6 -6 M124 178 l6 6 l6 -6 M114 194 l6 6 l6 -6", 3.4, k.ciemne),
      ],
    ),
    rig.part(
      "glowa",
      [120, 150],
      [
        rig.part("uchoL", [88, 84], shape("M80 92 C70 70 74 58 84 68 C84 56 96 60 98 80 Z", k.pioro, 4.5)),
        rig.part("uchoP", [152, 84], shape(mirror("M80 92 C70 70 74 58 84 68 C84 56 96 60 98 80 Z"), k.pioro, 4.5)),
        shape(
          "M64 124 C62 90 88 74 120 74 C152 74 178 90 176 124 C176 150 152 162 120 162 C88 162 64 150 64 124 Z",
          k.puch,
        ),
        blob(
          "M72 106 C80 86 100 78 120 78 C140 78 160 86 168 106 C152 92 134 94 120 102 C106 94 88 92 72 106 Z",
          k.pioro,
        ),
        face(rig, 1, k, only),
      ],
    ),
    wing(rig, -1, [68, 158], "M70 150 C50 154 44 176 52 196 C68 194 80 180 80 162 Z", k.pioro),
    wing(rig, 1, [172, 158], mirror("M70 150 C50 154 44 176 52 196 C68 194 80 180 80 162 Z"), k.pioro),
  ],
  // Pół na pół: gładka góra, puchate „spodenki”, długie skrzydła, jedno uszko oklapnięte.
  (rig, k, only) => [
    foot(rig, "nogaL", 100, k),
    foot(rig, "nogaP", 140, k),
    rig.part(
      "tulow",
      [120, 218],
      [
        shape(
          "M72 146 C72 116 92 104 120 104 C148 104 168 116 168 146 C170 180 160 206 120 206 C80 206 70 180 72 146 Z",
          k.pioro,
        ),
        shape(
          "M74 172 C66 180 70 190 76 190 C74 202 86 208 92 202 C96 214 110 214 114 206 C120 214 130 214 134 205 C142 212 154 206 152 198 C164 200 170 188 164 184 C172 178 168 170 162 168 C140 178 100 180 74 172 Z",
          k.puch,
          4.5,
        ),
        blob(
          "M94 142 C94 126 106 122 120 122 C134 122 146 126 146 142 C148 162 138 172 120 172 C102 172 92 162 94 142 Z",
          k.brzuch,
        ),
        line("M104 140 l6 6 l6 -6 M124 140 l6 6 l6 -6 M114 156 l6 6 l6 -6", 3.4, k.ciemne),
      ],
    ),
    rig.part(
      "glowa",
      [120, 132],
      [
        rig.part("uchoL", [86, 64], shape("M76 74 C64 46 66 32 78 42 C88 48 96 56 98 64 Z", k.ciemne, 4.5)),
        rig.part("uchoP", [154, 64], shape("M144 62 C154 52 172 48 180 58 C184 66 172 76 162 76 Z", k.ciemne, 4.5)),
        shape(
          "M68 98 C68 66 92 52 120 52 C148 52 172 66 172 98 C172 126 150 140 120 140 C90 140 68 126 68 98 Z",
          k.pioro,
        ),
        shape("M104 56 C98 40 108 36 114 46 C116 34 126 34 126 46 C134 38 142 46 134 57 Z", k.puch, 4),
        face(rig, 2, k, only),
      ],
    ),
    wing(
      rig,
      -1,
      [74, 132],
      "M78 122 C56 128 46 160 56 194 C62 188 64 192 68 186 C72 190 76 184 78 176 C86 162 86 140 82 126 Z",
      k.ciemne,
    ),
    wing(
      rig,
      1,
      [166, 132],
      mirror("M78 122 C56 128 46 160 56 194 C62 188 64 192 68 186 C72 190 76 184 78 176 C86 162 86 140 82 126 Z"),
      k.ciemne,
    ),
  ],
  // Gładka i dostojna.
  (rig, k, only) => [
    foot(rig, "nogaL", 98, k, 1.12),
    foot(rig, "nogaP", 142, k, 1.12),
    rig.part(
      "tulow",
      [120, 218],
      [
        shape(
          "M62 142 C62 104 88 92 120 92 C152 92 178 104 178 142 C180 186 164 214 120 214 C76 214 60 186 62 142 Z",
          k.pioro,
        ),
        blob(
          "M82 156 C82 134 100 126 120 126 C140 126 158 134 158 156 C160 188 146 208 120 208 C94 208 80 188 82 156 Z",
          k.brzuch,
        ),
        line(
          "M94 158 l7 7 l7 -7 M113 158 l7 7 l7 -7 M132 158 l7 7 l7 -7 M103 175 l7 7 l7 -7 M123 175 l7 7 l7 -7 M113 192 l7 7 l7 -7",
          3.6,
          k.ciemne,
        ),
      ],
    ),
    rig.part(
      "glowa",
      [120, 136],
      [
        rig.part("uchoL", [82, 58], shape("M66 82 C54 44 54 26 62 26 C76 30 94 44 104 58 Z", k.ciemne)),
        rig.part("uchoP", [158, 58], shape(mirror("M66 82 C54 44 54 26 62 26 C76 30 94 44 104 58 Z"), k.ciemne)),
        shape(
          "M60 98 C60 62 88 46 120 46 C152 46 180 62 180 98 C180 130 154 146 120 146 C86 146 60 130 60 98 Z",
          k.pioro,
        ),
        face(rig, 3, k, only),
      ],
    ),
    wing(
      rig,
      -1,
      [66, 130],
      "M70 116 C44 124 32 162 46 204 C54 196 57 202 62 194 C67 199 72 191 74 182 C84 164 84 136 76 118 Z",
      k.ciemne,
    ),
    wing(
      rig,
      1,
      [174, 130],
      mirror("M70 116 C44 124 32 162 46 204 C54 196 57 202 62 194 C67 199 72 191 74 182 C84 164 84 136 76 118 Z"),
      k.ciemne,
    ),
  ],
];

const TOPS = [96, 76, 52, 46];
const NECKS = [204, 160, 138, 144];
const WIDTHS = [118, 108, 100, 116];

/** Rysunek etapu — te same pola co w kozka.js. */
export function draw(stage, colors, only = {}) {
  const rig = createRig();
  const k = COLORS[colors] || COLORS.orzech;
  const { y, spread, r } = FACES[stage];
  return {
    svg: rig.part("cialo", [120, 222], STAGES[stage](rig, k, only)),
    axes: rig.axes,
    kotwice: {
      glowa: [120, TOPS[stage] + 4, WIDTHS[stage]],
      oczy: [120, y, spread * 2],
      szyja: [120, NECKS[stage], WIDTHS[stage] * 0.8],
      plecy: [120, NECKS[stage] + 10, WIDTHS[stage]],
    },
    miejsca: {
      czubek: [120, TOPS[stage] + 8, WIDTHS[stage] * 0.42],
      dziob: [120, y + r * 1.2, 24],
      brzuszek: [120, stage === 0 ? 190 : NECKS[stage] + 28, WIDTHS[stage] * 0.42],
    },
    pyszczek: [120, y + r * 0.95],
  };
}
