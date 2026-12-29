// Sowi Pupil — rekwizyty popisów i sztuczek (Analiza 17, rozdz. 3.7 i 5.3): poduszka z piórkami Kózki, bańka, fontanna
// z tęczą, bańka-serce i obręcz Humbaczka. Rysunek powstaje raz, na początku animacji, a co klatkę zmienia się tylko
// położenie, wielkość i widoczność części. Chwile zgadzają się z ruchem w ruch.js. Używają: widok.js, ui/sztuczki.js.
import { INK, blob, line, oval, shape } from "./rysunek.js";

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const ease = (t, from, to) => {
  const x = clamp01((t - from) / (to - from));
  return x * x * (3 - 2 * x);
};
const bump = (t, from, to) => Math.sin(clamp01((t - from) / (to - from)) * Math.PI);
const piece = (id, svg) => `<g data-rekwizyt="${id}">${svg}</g>`;

const BUBBLE =
  `<circle r="17" fill="#dff5fb" fill-opacity=".82" stroke="${INK}" stroke-width="3.6"/>` +
  line("M-9 -3 Q-7 -10 0 -11", 3.4, "#ffffff") +
  oval(7, 7, 2.6, 2, "#ffffff");
const HEART =
  `<path d="M0 -10 C-7 -30 -38 -26 -34 2 C-31 20 -12 28 0 40 C12 28 31 20 34 2 C38 -26 7 -30 0 -10 Z" fill="#ffc4d6" fill-opacity=".88" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/>` +
  line("M-23 0 Q-24 -12 -15 -14", 4.4, "#ffffff") +
  oval(17, 8, 4, 3, "#ffffff");

// Obręcz w skrócie perspektywicznym: tylna połowa za zwierzątkiem, przednia przed nim.
const RIM = 118;
const halfRing = (sweep) => {
  const d = `M${-RIM} 0 A${RIM} 26 0 0 ${sweep} ${RIM} 0`;
  return (
    line(d, 15) +
    line(d, 8, "#f4c542") +
    `<path d="${d}" fill="none" stroke="#ff6b8b" stroke-width="8" stroke-dasharray="22 24"/>`
  );
};

const FEATHER = shape("M0 -13 C9 -8 9 6 0 13 C-9 6 -9 -8 0 -13 Z", "#ffffff", 2.8) + line("M0 -7 L0 15", 2, "#c9c3d3");
// Piórka z poduszki: [w bok, w górę, obrót].
const FEATHERS = [
  [-34, 74, -150],
  [-6, 96, 120],
  [22, 82, 200],
  [44, 58, -90],
];

const WATER = "#8fdcf2";
const RAINBOW = ["#ff9fb2", "#ffd86b", "#9be3b0", "#8fc8f5"];

/*
 * Każdy rekwizyt: `tyl` (za zwierzątkiem), `przod` (przed nim) i `at(t)` → `{ część: [x, y, obrót, skala, widoczność] }`.
 * Budowniczy dostaje rysunek etapu (`draw`), więc rekwizyt trafia w nosek, pyszczek albo czubek głowy.
 */
const pillow = () => ({
  tyl: "",
  przod:
    piece(
      "poduszka",
      shape(
        "M-38 -20 C-46 -28 -34 -34 -26 -27 C-10 -31 10 -31 26 -27 C34 -34 46 -28 38 -20 C42 -8 42 8 38 18 C46 27 34 33 26 26 C10 30 -10 30 -26 26 C-34 33 -46 27 -38 18 C-42 8 -42 -8 -38 -20 Z",
        "#bfa8ee",
        4.6,
      ) +
        blob("M-27 -16 C-10 -21 6 -21 16 -19 C2 -13 -16 -10 -29 -4 Z", "#ffffff", 'opacity=".45"') +
        [-14, 14].map((x) => oval(x, 6, 4.5, 4.5, "#ffffff", 'opacity=".8"')).join("") +
        oval(0, -7, 4.5, 4.5, "#ffffff", 'opacity=".8"'),
    ) + FEATHERS.map((_feather, index) => piece(`pioro${index}`, FEATHER)).join(""),
  at(t) {
    // Kózka uderza dwa razy (0,85 s i 1,95 s) — poduszka odskakuje, a po drugim razie lecą piórka.
    const push = bump(t, 0.8, 1.25) + bump(t, 1.9, 2.45) * 1.4;
    const there = ease(t, 0, 0.25) * (1 - ease(t, 2.9, 3.2));
    const fly = clamp01((t - 1.9) / 1.1);
    return {
      poduszka: [-42 - push * 20, 192 - push * 9, -push * 16, there, there],
      ...Object.fromEntries(
        FEATHERS.map(([dx, up, turn], index) => [
          `pioro${index}`,
          [
            -46 + dx * fly,
            180 - up * Math.sin(fly * Math.PI * 0.72),
            turn * fly,
            0.95,
            t > 1.9 ? ease(t, 1.9, 2) * (1 - ease(t, 2.75, 3.05)) : 0,
          ],
        ]),
      ),
    };
  },
});

const noseBubble = (art) => ({
  tyl: "",
  przod: piece("banka", BUBBLE),
  at(t) {
    // Rośnie na nosku, wisi nad nim i pęka w chwili zdziwienia.
    const grow = ease(t, 0.4, 1.3);
    const rise = ease(t, 1.3, 2.3);
    const pop = ease(t, 2.3, 2.42);
    const [x, y] = art.miejsca.nosek;
    return {
      banka: [
        x + Math.sin(t * 5) * 4 * rise,
        y - 4 - grow * 12 - rise * 62,
        0,
        (0.15 + grow * 0.95) * (1 + pop * 0.5),
        ease(t, 0.35, 0.45) * (1 - pop),
      ],
    };
  },
});

const fountain = (art) => {
  const top = art.kotwice.glowa[1];
  return {
    tyl: piece(
      "tecza",
      RAINBOW.map((color, index) => {
        const r = 104 - index * 11;
        return `<path d="M${-r} 0 A${r} ${r} 0 0 1 ${r} 0" fill="none" stroke="${color}" stroke-width="11.5"/>`;
      }).join(""),
    ),
    przod: piece(
      "woda",
      line("M0 2 L0 -48 M0 -44 C-4 -66 -30 -66 -36 -44 M0 -44 C4 -66 30 -66 36 -44", 14, WATER) +
        line("M0 0 L0 -46", 4, "#ffffff") +
        [
          [-42, -28, 5],
          [42, -30, 5],
          [-24, -74, 4],
          [20, -78, 5],
        ]
          .map(([x, y, r]) => oval(x, y, r, r * 1.25, WATER))
          .join(""),
    ),
    at(t) {
      const blow = ease(t, 0.8, 1.05) * (1 - ease(t, 2.4, 2.8));
      const arch = ease(t, 1, 1.5) * (1 - ease(t, 2.6, 3));
      return {
        tecza: [120, top + 22, 0, 0.7 + arch * 0.3, arch * 0.9],
        woda: [120, top - blow * 10, 0, Math.max(0.05, blow * (1 + Math.sin(t * 22) * 0.04)), Math.min(1, blow * 2)],
      };
    },
  };
};

const heartBubble = (art) => ({
  tyl: "",
  przod: piece("serce", HEART),
  at(t) {
    const grow = ease(t, 0.45, 1.5);
    const rise = ease(t, 1.3, 2.3);
    const [x, y] = art.pyszczek;
    return {
      serce: [
        x + grow * 62 + Math.sin(t * 5) * 4 * rise,
        y - grow * 34 - rise * 60,
        Math.sin(t * 4) * 7,
        0.1 + grow * 0.9,
        ease(t, 0.4, 0.55) * (1 - ease(t, 2.2, 2.4)),
      ],
    };
  },
});

const hoop = (art) => {
  // Obręcz wisi tam, gdzie środek Humbaczka jest w najwyższej chwili skoku.
  const y = (art.axes.cialo[1] + art.kotwice.glowa[1]) / 2 - 88 + 22;
  return {
    tyl: piece("obreczTyl", halfRing(1)),
    przod: piece("obreczPrzod", halfRing(0)),
    at(t) {
      const there = ease(t, 0.05, 0.4) * (1 - ease(t, 2, 2.35));
      const place = [120, y + Math.sin(t * 3) * 2, 0, 0.6 + there * 0.4, there];
      return { obreczTyl: place, obreczPrzod: place };
    },
  };
};

const PROPS = Object.freeze({
  "koza popis 2": pillow,
  "humbak popis 0": noseBubble,
  "humbak popis 3": fountain,
  "humbak sztuczka 1": heartBubble,
  "humbak sztuczka 2": hoop,
});
export const PROP_IDS = Object.freeze(Object.keys(PROPS));

/** Rekwizyt animacji albo null. `which` — numer sztuczki, `art` — rysunek etapu z `drawPet`. */
export function propsFor(species, stage, animation, which, art) {
  const build = PROPS[`${species} ${animation} ${animation === "sztuczka" ? which : stage}`];
  return build ? build(art) : null;
}

/** Atrybuty części w chwili `t`: `[id, transform, widoczność]`. */
export const placeProps = (props, t) =>
  Object.entries(props.at(t)).map(([id, [x, y, turn, scale, opacity]]) => [
    id,
    `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(2)}) scale(${scale.toFixed(3)})`,
    opacity.toFixed(3),
  ]);
