// Sowi Pupil — Humbaczek w czterech etapach (Analiza 17, rozdz. 5.2): Maluszek jak piłeczka w miednicy, Brzdąc w wannie
// z nóżkami, Podlotek w drewnianej balii (z pierwszymi pąklami na nosku), Dorosły w basenie w ogrodzie. Naczynie jest
// częścią rysunku: tył i tafla wody są za zwierzątkiem (`tyl`), a przednia ścianka przed nim (`przod`).
// Części i osie: rysunek.js; ruch: ruch.js; składanie: widok.js.
import { INK, blob, cheeks, createRig, eyes, line, mouths, oval, shape } from "./rysunek.js";

// Umaszczenia: grzbiet, ciemniejszy grzbiet, brzuszek, prążki.
export const COLORS = Object.freeze({
  granat: Object.freeze({ grzbiet: "#4a8fc9", ciemny: "#33699b", brzuch: "#f2faff", prazki: "#b9d9ec" }),
  turkus: Object.freeze({ grzbiet: "#4fc0bd", ciemny: "#328f90", brzuch: "#f3fffb", prazki: "#b4e3d8" }),
  lawenda: Object.freeze({ grzbiet: "#9d8fdb", ciemny: "#7363b8", brzuch: "#fbf7ff", prazki: "#d5caf0" }),
});

const WATER = "#8fd8ee";
const WATER_LIGHT = "#dff5fb";

// Twarz: środek, rozstaw i promień oczu, szerokość uśmiechu, wysokość buzi pod oczami.
const FACES = [
  { y: 124, spread: 35, r: 13.5, smile: 26, dy: 17 },
  { y: 112, spread: 36, r: 13, smile: 29, dy: 19 },
  { y: 94, spread: 35, r: 12, smile: 30, dy: 21 },
  { y: 86, spread: 41, r: 12.5, smile: 35, dy: 24 },
];

function mouth(x, y, s) {
  return {
    usmiech: line(
      `M${x - s} ${y - 4} Q${x - s * 0.5} ${y + 9} ${x} ${y + 9} Q${x + s * 0.5} ${y + 9} ${x + s} ${y - 4} M${x - s - 3} ${y - 6} q2 4 5 3 M${x + s + 3} ${y - 6} q-2 4 -5 3`,
      4,
    ),
    otwarta:
      shape(
        `M${x - s * 0.8} ${y - 3} Q${x} ${y + 6} ${x + s * 0.8} ${y - 3} Q${x + s * 0.72} ${y + 23} ${x} ${y + 24} Q${x - s * 0.72} ${y + 23} ${x - s * 0.8} ${y - 3} Z`,
        "#8c3a55",
        4,
      ) +
      blob(
        `M${x - s * 0.38} ${y + 19} Q${x} ${y + 9} ${x + s * 0.38} ${y + 19} Q${x} ${y + 24} ${x - s * 0.38} ${y + 19} Z`,
        "#ff9fb2",
      ),
    kreska: line(
      `M${x - s * 0.7} ${y + 5} Q${x - s * 0.35} ${y - 2} ${x} ${y + 4} Q${x + s * 0.35} ${y + 10} ${x + s * 0.7} ${y + 2}`,
      4,
    ),
    jezyk:
      line(`M${x - s * 0.8} ${y} Q${x} ${y + 11} ${x + s * 0.8} ${y}`, 4) +
      shape(
        `M${x - 7} ${y + 6} L${x + 7} ${y + 6} L${x + 7} ${y + 14} Q${x} ${y + 21} ${x - 7} ${y + 14} Z`,
        "#ff9fb2",
        3.2,
      ),
    ziew:
      `<ellipse cx="${x}" cy="${y + 9}" rx="${s * 0.46}" ry="15" fill="#8c3a55" stroke="${INK}" stroke-width="4"/>` +
      oval(x, y + 18, s * 0.28, 5, "#ff9fb2"),
  };
}

// Prążki na brzuszku.
const grooves = (list, k) => line(list, 3.4, k.prazki);

const face = (rig, stage, only) => {
  const { y, spread, r, smile, dy } = FACES[stage];
  return [
    cheeks(120, y + dy * 0.62, spread + smile * 0.28 + 6, 8.5, 5.5),
    eyes(rig, { x: 120, y, spread, r, only: only.oczy }),
    mouths(rig, [120, y + dy], mouth(120, y + dy, smile), only.buzia),
  ];
};

const fin = (rig, side, axis, d, fill) =>
  rig.part(side < 0 ? "pletwaL" : "pletwaP", axis, shape(side < 0 ? d : mirror(d), fill));
const mirror = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_match, x, y) => `${(240 - Number(x)).toFixed(1)} ${y}`);

// Ogon wystający za grzbietem: trzonek i dwa płaty.
const tail = (rig, [x, y], s, k) =>
  rig.part(
    "ogon",
    [x, y],
    `<g transform="translate(${x} ${y}) scale(${s})">${shape("M-9 6 C-8 -14 -2 -26 4 -36 C-12 -34 -28 -42 -30 -56 C-14 -62 2 -56 9 -47 C14 -58 30 -66 44 -60 C44 -46 30 -35 15 -35 C14 -22 14 -8 13 8 Z", k.ciemny, 5 / s)}</g>`,
  );

const STAGES = [
  // Piłeczka: małe płetwy, buzia na pół ciała.
  (rig, k, only) => [
    tail(rig, [162, 112], 0.62, k),
    fin(rig, -1, [66, 150], "M68 140 C48 142 36 158 40 170 C54 172 68 166 74 156 Z", k.ciemny),
    fin(rig, 1, [174, 150], "M68 140 C48 142 36 158 40 170 C54 172 68 166 74 156 Z", k.ciemny),
    rig.part(
      "glowa",
      [120, 206],
      [
        shape(
          "M56 142 C56 104 84 78 120 78 C156 78 184 104 184 142 C184 182 158 212 120 212 C82 212 56 182 56 142 Z",
          k.grzbiet,
        ),
        blob(
          "M60 152 C76 134 98 134 120 138 C142 134 164 134 180 152 C176 186 152 209 120 209 C88 209 64 186 60 152 Z",
          k.brzuch,
        ),
        grooves("M92 172 Q96 190 104 200 M120 176 L120 204 M148 172 Q144 190 136 200", k),
        blob("M84 100 C90 90 100 86 108 86 C102 92 94 98 90 106 Z", "#ffffff", 'opacity=".55"'),
        face(rig, 0, only),
      ],
    ),
  ],
  // Widać ogon i prążki.
  (rig, k, only) => [
    tail(rig, [172, 106], 0.85, k),
    fin(rig, -1, [58, 142], "M62 130 C36 130 20 148 22 166 C42 170 62 160 70 148 Z", k.ciemny),
    fin(rig, 1, [182, 142], "M62 130 C36 130 20 148 22 166 C42 170 62 160 70 148 Z", k.ciemny),
    rig.part(
      "glowa",
      [120, 208],
      [
        shape(
          "M50 136 C48 92 80 62 120 62 C160 62 192 92 190 136 C190 184 160 212 120 212 C80 212 50 184 50 136 Z",
          k.grzbiet,
        ),
        blob(
          "M54 146 C74 124 98 124 120 130 C142 124 166 124 186 146 C182 186 156 209 120 209 C84 209 58 186 54 146 Z",
          k.brzuch,
        ),
        grooves(
          "M80 162 Q84 186 96 200 M100 168 Q102 190 108 204 M120 170 L120 206 M140 168 Q138 190 132 204 M160 162 Q156 186 144 200",
          k,
        ),
        blob("M78 90 C86 78 98 72 108 71 C100 78 90 86 85 97 Z", "#ffffff", 'opacity=".5"'),
        face(rig, 1, only),
      ],
    ),
  ],
  // Smukły, z pierwszymi pąklami na nosku.
  (rig, k, only) => [
    tail(rig, [168, 84], 1.02, k),
    fin(rig, -1, [66, 134], "M70 118 C42 118 16 142 14 172 C36 176 62 160 76 142 Z", k.ciemny),
    fin(rig, 1, [174, 134], "M70 118 C42 118 16 142 14 172 C36 176 62 160 76 142 Z", k.ciemny),
    rig.part(
      "glowa",
      [120, 210],
      [
        shape(
          "M58 118 C58 72 84 44 120 44 C156 44 182 72 182 118 C182 176 158 212 120 212 C82 212 58 176 58 118 Z",
          k.grzbiet,
        ),
        blob(
          "M62 130 C80 108 102 108 120 114 C138 108 160 108 178 130 C176 178 154 209 120 209 C86 209 64 178 62 130 Z",
          k.brzuch,
        ),
        grooves(
          "M84 148 Q86 180 98 200 M102 154 Q103 184 109 204 M120 156 L120 206 M138 154 Q137 184 131 204 M156 148 Q154 180 142 200",
          k,
        ),
        [
          [104, 60, 3.6],
          [120, 55, 4.2],
          [136, 60, 3.6],
        ].map(([x, y, r]) => oval(x, y, r, r * 0.8, k.prazki, `stroke="${INK}" stroke-width="2.4"`)),
        blob("M82 74 C88 62 96 56 104 54 C98 62 92 70 89 80 Z", "#ffffff", 'opacity=".45"'),
        face(rig, 2, only),
      ],
    ),
  ],
  // Duży, szerokie płetwy, wyraźne pręgi, pąkle.
  (rig, k, only) => [
    tail(rig, [180, 74], 1.2, k),
    fin(
      rig,
      -1,
      [54, 130],
      "M60 108 C26 106 2 134 2 170 C10 168 14 174 22 170 C28 172 34 166 40 164 C54 160 66 148 70 134 Z",
      k.ciemny,
    ),
    fin(
      rig,
      1,
      [186, 130],
      "M60 108 C26 106 2 134 2 170 C10 168 14 174 22 170 C28 172 34 166 40 164 C54 160 66 148 70 134 Z",
      k.ciemny,
    ),
    rig.part(
      "glowa",
      [120, 212],
      [
        shape(
          "M44 116 C42 64 76 32 120 32 C164 32 198 64 196 116 C196 178 164 214 120 214 C76 214 44 178 44 116 Z",
          k.grzbiet,
        ),
        blob(
          "M48 126 C70 100 98 100 120 107 C142 100 170 100 192 126 C190 180 160 211 120 211 C80 211 50 180 48 126 Z",
          k.brzuch,
        ),
        grooves(
          "M66 144 Q68 178 84 198 M84 150 Q86 184 98 203 M102 154 Q103 186 109 206 M120 156 L120 208 M138 154 Q137 186 131 206 M156 150 Q154 184 142 203 M174 144 Q172 178 156 198",
          k,
        ),
        [
          [90, 54, 4],
          [106, 47, 4.6],
          [122, 45, 4.2],
          [138, 48, 4.6],
          [152, 55, 3.6],
        ].map(([x, y, r]) => oval(x, y, r, r * 0.8, k.prazki, `stroke="${INK}" stroke-width="2.6"`)),
        blob("M66 74 C74 58 86 48 96 45 C88 54 80 66 76 80 Z", "#ffffff", 'opacity=".45"'),
        face(rig, 3, only),
      ],
    ),
  ],
];

// Naczynia: tył z taflą wody i przednia ścianka. Fala z przodu lekko przykrywa brzuszek.
const wave = (x1, x2, y, bottom) => {
  const step = (x2 - x1) / 4;
  let d = `M${x1} ${y}`;
  for (let i = 0; i < 4; i += 1) d += ` q${step / 4} -7 ${step / 2} 0 t${step / 2} 0`;
  return `${d} L${x2} ${bottom} L${x1} ${bottom} Z`;
};
// Fala jest osobną grupą — widok.js lekko nią kołysze.
const water = (d) => `<g data-fala>${blob(d, WATER, 'opacity=".9"')}</g>`;
const bubble = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".85" stroke="${INK}" stroke-width="2.4"/>`;

const TUBS = [
  // Różowa miednica z uszami.
  {
    tyl: inkTub(120, 178, 84, 14, "#ffd0da"),
    przod: () =>
      water(wave(40, 200, 180, 192)) +
      shape("M34 182 C36 208 50 226 78 226 L162 226 C190 226 204 208 206 182 C186 198 54 198 34 182 Z", "#ffb3c4") +
      shape("M30 178 C24 184 24 192 34 194 M210 178 C216 184 216 192 206 194", "none", 6) +
      blob("M52 200 C56 212 64 218 74 219 C66 212 62 206 60 201 Z", "#ffffff", 'opacity=".6"') +
      bubble(74, 178, 7) +
      bubble(88, 183, 5) +
      bubble(166, 180, 6),
  },
  // Wanna z nóżkami.
  {
    tyl: inkTub(120, 172, 96, 14, "#eef3fa"),
    przod: () =>
      shape("M52 214 C46 224 50 230 60 228 L70 216 Z M188 214 C194 224 190 230 180 228 L170 216 Z", "#f4c542", 4) +
      water(wave(28, 212, 174, 188)) +
      shape(
        "M20 172 C20 166 28 166 32 174 C60 192 180 192 208 174 C212 166 220 166 220 172 C220 206 196 220 164 220 L76 220 C44 220 20 206 20 172 Z",
        "#ffffff",
      ) +
      blob("M38 192 C44 206 56 212 70 213 C58 207 50 199 48 193 Z", WATER_LIGHT) +
      bubble(60, 172, 8) +
      bubble(76, 179, 5.5) +
      bubble(180, 174, 7) +
      bubble(168, 181, 4.5),
  },
  // Drewniana balia z obręczami.
  {
    tyl: inkTub(120, 170, 98, 14, "#e2b98f"),
    przod: () =>
      water(wave(26, 214, 172, 188)) +
      shape("M20 170 C48 190 192 190 220 170 L208 226 L32 226 Z", "#c98f5e") +
      line("M56 183 L62 224 M88 187 L91 225 M120 188 L120 225 M152 187 L149 225 M184 183 L178 224", 3, "#8a5a3b") +
      shape("M24 190 C56 204 184 204 216 190 L214 199 C184 212 56 212 26 199 Z", "#c9c3d3", 3.6) +
      bubble(52, 171, 7) +
      bubble(190, 172, 8) +
      bubble(176, 179, 5),
  },
  // Basen w ogrodzie: kafelki i dmuchany brzeg.
  {
    tyl: inkTub(120, 172, 112, 14, "#dff5fb"),
    przod: () =>
      water(wave(12, 228, 174, 190)) +
      shape(
        "M4 176 C4 166 14 166 20 172 C54 190 186 190 220 172 C226 166 236 166 236 176 L232 214 C230 226 222 228 212 228 L28 228 C18 228 10 226 8 214 Z",
        "#7fd0ea",
      ) +
      blob("M10 196 C60 214 180 214 230 196 L228 208 C180 224 60 224 12 208 Z", "#ffffff", 'opacity=".75"') +
      [36, 72, 120, 168, 204]
        .map(
          (x, i) =>
            `<path d="M0 -6 L1.8 -2 L6 -1.6 L2.9 1.4 L3.7 5.6 L0 3.4 L-3.7 5.6 L-2.9 1.4 L-6 -1.6 L-1.8 -2 Z" transform="translate(${x} ${[207, 212, 213.5, 212, 207][i]})" fill="#ff9fb2"/>`,
        )
        .join("") +
      bubble(40, 172, 7) +
      bubble(200, 173, 8) +
      bubble(186, 180, 5),
  },
];

function inkTub(x, y, rx, ry, fill) {
  return (
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${INK}" stroke-width="5"/>` +
    oval(x, y + 2, rx - 8, ry - 5, WATER)
  );
}

const TOPS = [82, 66, 48, 36];

// Do tej wysokości widać ciało: niżej zasłania je przednia ścianka, a pod naczyniem nic nie może wystawać.
const BOTTOMS = [204, 200, 206, 208];

/** Rysunek etapu — te same pola co w kozka.js, a do tego `tyl` i `przod` naczynia oraz `dno`. */
export function draw(stage, colors, only = {}) {
  const rig = createRig();
  const k = COLORS[colors] || COLORS.granat;
  const { y, spread, dy, smile } = FACES[stage];
  const width = [118, 128, 116, 146][stage];
  return {
    svg: rig.part("cialo", [120, 206], STAGES[stage](rig, k, only)),
    axes: rig.axes,
    tyl: TUBS[stage].tyl,
    przod: TUBS[stage].przod(),
    dno: BOTTOMS[stage],
    kotwice: {
      glowa: [120, TOPS[stage] + 2, width * 0.8],
      oczy: [120, y, spread * 2],
      szyja: [120, y + dy + [40, 36, 32, 32][stage], width * 0.8],
      plecy: [120, y + dy + 16, width],
    },
    miejsca: {
      nosek: [120, y + dy * 0.2, smile],
      grzbiet: [120, TOPS[stage] + 6, width * 0.4],
      brzuszek: [120, y + dy + 34, width * 0.36],
    },
    pyszczek: [120, y + dy + 8],
  };
}
