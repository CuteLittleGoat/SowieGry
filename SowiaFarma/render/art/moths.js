// Sowia Farma — ćmy z Lasu za farmą (Analiza 13, etap L5). Ten sam styl naklejek Sowiego Świata co reszta gry
// (render/art/kit.js: ciemny kontur #3b2f4a, pastele, białe połyski, oczka „cute”), ale inne niż zadziorne ćmy
// z kopalni (render/art/mine.js — skrzydła z elips): leśne ćmy mają zaokrąglone, trójkątne skrzydła przednie,
// okrągłe tylne, puszysty kołnierzyk, czułki z pierzastym listkiem i rumieńce. Każda z 12 ciem albumu ma swój wzór na skrzydłach
// i drobny dodatek:
// - Piżamowa — skrzydła w paski jak piżama, szlafmyca z pomponem, zaspane oczka i „z”;
// - Poduszkowa — pikowane skrzydła z guziczkami i duży puszysty kołnierz;
// - Kocykowa — w kratkę jak kocyk;
// - Herbaciana — bursztynowa, w listki lipy, z filiżanką herbaty (para nad nią);
// - Lawendowa — liliowa, w gałązki lawendy;
// - Kropeczka — żółta w kolorowe kropki (także na brzuszku);
// - Śnieżynka — biała w śnieżynki, z błękitnym brzegiem;
// - Mgiełka — szaroniebieska, półprzezroczysta, z obłoczkami mgły na skrzydłach;
// - Brokatowa — tęczowe skrzydła z brokatem i gwiazdkami;
// - Festynowa — w konfetti, w czapeczce na festyn;
// - Kawowa — kawowa, z jaśniejszą „pianką” i ziarenkami kawy, z szeroko otwartymi oczami;
// - Księżycowa Mała — granatowa w srebrne półksiężyce, mniejsza, z koroną (kuzynka bossa z kopalni).
// Do tego obiekty: gałąź na latarenkę (Ćmia polanka; z zawieszoną, świecącą latarenką) i ozdoba domu „Lampka z ćmami”
// (nagroda za cały album). Jednostki kafelka; ćma: (x, y) — środek ćmy; obiekty — lewy górny róg kafelka albo
// podstawa (lampka).
import {
  INK,
  LINE,
  TAU,
  ell,
  eye,
  fillStroke,
  hash,
  heart,
  poly,
  rgba,
  roundRect,
  shade,
  shadow,
  shine,
  star,
  stroke,
} from "./kit.js";

// Kolory i wzory ciem albumu (klucze jak MOTHS w data/forest.js). `wing` / `wing2` — skrzydła przednie / tylne
// („rainbow” — tęczowy gradient), `body` — tułów i główka, `fur` — kołnierzyk, `pattern` — wzór na skrzydłach,
// `size` — mnożnik wielkości; dodatki: `hat` (nightcap / party), `crown`, `cup`, `fluffy`, `sleepy`, `wide`
// (szeroko otwarte oczy), `faint` (półprzezroczysta), `dark` (ciemne skrzydła — jaśniejsze żyłki).
export const FOREST_MOTH_ART = Object.freeze({
  pizamowa: Object.freeze({
    wing: "#bcd4ff",
    wing2: "#a9c4f7",
    body: "#e8eeff",
    fur: "#ffffff",
    pattern: "stripes",
    stripe: "#fffaf2",
    hat: "nightcap",
    sleepy: true,
  }),
  poduszkowa: Object.freeze({
    wing: "#ffe3ec",
    wing2: "#ffd3e0",
    body: "#fffaf2",
    fur: "#ffffff",
    pattern: "quilt",
    fluffy: true,
  }),
  kocykowa: Object.freeze({
    wing: "#f6a891",
    wing2: "#ef957c",
    body: "#ffe6d6",
    fur: "#fff3e0",
    pattern: "plaid",
  }),
  herbaciana: Object.freeze({
    wing: "#f6c987",
    wing2: "#efb56d",
    body: "#fff1d6",
    fur: "#fffaf2",
    pattern: "linden",
    cup: true,
  }),
  lawendowa: Object.freeze({
    wing: "#cdb8f4",
    wing2: "#bca5ec",
    body: "#f1eaff",
    fur: "#ffffff",
    pattern: "lavender",
  }),
  kropeczka: Object.freeze({
    wing: "#fff0a0",
    wing2: "#ffe27a",
    body: "#fffaf2",
    fur: "#ffffff",
    pattern: "dots",
  }),
  sniezynka: Object.freeze({
    wing: "#f7fbff",
    wing2: "#e2f1ff",
    body: "#ffffff",
    fur: "#ffffff",
    pattern: "snow",
    edge: "#a8d4ff",
  }),
  mgielka: Object.freeze({
    wing: "#dfe4ef",
    wing2: "#cfd6e6",
    body: "#eef0f7",
    fur: "#ffffff",
    pattern: "mist",
    faint: true,
  }),
  brokatowa: Object.freeze({
    wing: "rainbow",
    wing2: "rainbow",
    body: "#fff3fb",
    fur: "#ffffff",
    pattern: "glitter",
  }),
  festynowa: Object.freeze({
    wing: "#ffdc94",
    wing2: "#ffca72",
    body: "#fff6dc",
    fur: "#ffffff",
    pattern: "confetti",
    hat: "party",
  }),
  kawowa: Object.freeze({
    wing: "#c28d62",
    wing2: "#a9764e",
    body: "#f1dcc0",
    fur: "#fff3e0",
    pattern: "beans",
    wide: true,
  }),
  ksiezycowa: Object.freeze({
    wing: "#5560a8",
    wing2: "#444e90",
    body: "#7781c2",
    fur: "#c9d3ff",
    pattern: "moons",
    crown: true,
    dark: true,
    size: 0.84,
  }),
});

// Kolor sylwetki ćmy, której jeszcze nie ma w albumie.
const SILHOUETTE = "#cfc7dc";

// ---------- Skrzydła ----------

// Skrzydło przednie (prawe; lewe — odbicie): zaokrąglony trójkąt od tułowia do czubka w górze po prawej.
function forewingPath(context, s) {
  context.beginPath();
  context.moveTo(0.04 * s, -0.05 * s);
  context.bezierCurveTo(0.1 * s, -0.3 * s, 0.32 * s, -0.4 * s, 0.44 * s, -0.31 * s);
  context.bezierCurveTo(0.52 * s, -0.24 * s, 0.47 * s, -0.06 * s, 0.35 * s, -0.01 * s);
  context.bezierCurveTo(0.24 * s, 0.03 * s, 0.11 * s, 0.04 * s, 0.04 * s, 0.03 * s);
  context.closePath();
}

// Skrzydło tylne (prawe): okrągłe, pod przednim.
function hindwingPath(context, s) {
  context.beginPath();
  context.moveTo(0.04 * s, 0);
  context.bezierCurveTo(0.2 * s, -0.01 * s, 0.37 * s, 0.06 * s, 0.35 * s, 0.2 * s);
  context.bezierCurveTo(0.33 * s, 0.31 * s, 0.15 * s, 0.31 * s, 0.04 * s, 0.15 * s);
  context.closePath();
}

// Tęczowy gradient skrzydła (Brokatowa).
function rainbow(context, s) {
  const gradient = context.createLinearGradient(0.04 * s, -0.35 * s, 0.4 * s, 0.28 * s);
  gradient.addColorStop(0, "#ffb3d1");
  gradient.addColorStop(0.3, "#fff1a8");
  gradient.addColorStop(0.55, "#b9f0d0");
  gradient.addColorStop(0.8, "#bcdcff");
  gradient.addColorStop(1, "#d9c8ff");
  return gradient;
}

// Śnieżynka o sześciu ramionach (środek, promień `r`).
function snowflake(context, x, y, r, color) {
  for (let index = 0; index < 3; index += 1) {
    const angle = (index * Math.PI) / 3 + 0.3;
    const dx = Math.cos(angle) * r;
    const dy = Math.sin(angle) * r;
    stroke(
      context,
      [
        [x - dx, y - dy],
        [x + dx, y + dy],
      ],
      color,
      r * 0.22,
    );
  }
  ell(context, x, y, r * 0.22, r * 0.22, "#ffffff", 0);
}

// Półksiężyc (Księżycowa Mała).
function crescent(context, x, y, r, fill, lw) {
  context.beginPath();
  context.arc(x, y, r, 0.6, 5.7);
  context.arc(x + r * 0.42, y - r * 0.14, r * 0.82, 5.7, 0.6, true);
  context.closePath();
  fillStroke(context, fill, lw);
}

// Ziarenko kawy: brązowa fasolka z jaśniejszą kreską.
function bean(context, x, y, r, angle) {
  ell(context, x, y, r, r * 0.68, "#6b4630", 0, angle);
  stroke(
    context,
    [
      [x - Math.cos(angle) * r * 0.6, y - Math.sin(angle) * r * 0.6],
      [x + Math.sin(angle) * r * 0.15, y - Math.cos(angle) * r * 0.15],
      [x + Math.cos(angle) * r * 0.6, y + Math.sin(angle) * r * 0.6],
    ],
    "#d6a878",
    r * 0.2,
  );
}

// Wzór na skrzydle (`part` — "fore" albo "hind"), rysowany w przycięciu do kształtu skrzydła.
function wingPattern(context, s, art, part) {
  const fore = part === "fore";
  const lw = LINE * 0.5;
  switch (art.pattern) {
    case "stripes":
      for (let index = -4; index < 8; index += 1)
        stroke(
          context,
          [
            [(index * 0.1 - 0.1) * s, -0.45 * s],
            [(index * 0.1 + 0.2) * s, 0.35 * s],
          ],
          art.stripe,
          0.04 * s,
        );
      break;
    case "quilt":
      for (let index = -4; index < 8; index += 1) {
        const color = shade(fore ? art.wing : art.wing2, -0.12);
        stroke(
          context,
          [
            [(index * 0.12 - 0.2) * s, -0.45 * s],
            [(index * 0.12 + 0.25) * s, 0.35 * s],
          ],
          color,
          0.012 * s,
        );
        stroke(
          context,
          [
            [(index * 0.12 + 0.25) * s, -0.45 * s],
            [(index * 0.12 - 0.2) * s, 0.35 * s],
          ],
          color,
          0.012 * s,
        );
      }
      for (const [dx, dy] of fore
        ? [
            [0.2, -0.2],
            [0.32, -0.12],
            [0.14, -0.06],
          ]
        : [[0.2, 0.13]])
        ell(context, dx * s, dy * s, 0.022 * s, 0.022 * s, "#ffb3c7", lw);
      break;
    case "plaid": {
      const band = rgba("#fff3e0", 0.65);
      for (const dx of [0.1, 0.24, 0.38])
        roundRect(context, (dx - 0.025) * s, -0.45 * s, 0.05 * s, 0.8 * s, 0, band, 0);
      for (const dy of [-0.28, -0.14, 0.0, 0.14, 0.26])
        roundRect(context, 0, (dy - 0.022) * s, 0.55 * s, 0.044 * s, 0, band, 0);
      const line = shade(art.wing, -0.3);
      for (const dx of [0.17, 0.31])
        stroke(
          context,
          [
            [dx * s, -0.45 * s],
            [dx * s, 0.35 * s],
          ],
          line,
          0.01 * s,
        );
      for (const dy of [-0.21, -0.07, 0.07, 0.2])
        stroke(
          context,
          [
            [0, dy * s],
            [0.55 * s, dy * s],
          ],
          line,
          0.01 * s,
        );
      break;
    }
    case "linden":
      for (const [dx, dy, r] of fore
        ? [
            [0.3, -0.24, 0.05],
            [0.2, -0.08, 0.045],
          ]
        : [[0.2, 0.14, 0.045]]) {
        heart(context, dx * s, dy * s, r * s, "#a8d86e", lw);
        stroke(
          context,
          [
            [dx * s, (dy - r * 0.4) * s],
            [dx * s, (dy + r * 0.8) * s],
          ],
          "#7cb84e",
          0.008 * s,
        );
      }
      break;
    case "lavender":
      for (const [x0, y0, x1, y1] of fore
        ? [
            [0.12, -0.02, 0.36, -0.3],
            [0.24, 0.0, 0.42, -0.16],
          ]
        : [[0.1, 0.22, 0.3, 0.06]]) {
        stroke(
          context,
          [
            [x0 * s, y0 * s],
            [x1 * s, y1 * s],
          ],
          "#7cb84e",
          0.012 * s,
        );
        for (let index = 2; index <= 5; index += 1) {
          const t = index / 5;
          ell(context, (x0 + (x1 - x0) * t) * s, (y0 + (y1 - y0) * t) * s, 0.022 * s, 0.016 * s, "#8f6bd6", 0);
        }
      }
      break;
    case "dots": {
      const colors = ["#ff9fb2", "#8fd3ff", "#9bd36a", "#c9b6f0", "#ff9d4d", "#ffffff"];
      for (let index = 0; index < (fore ? 14 : 7); index += 1) {
        const dx = 0.06 + hash(index, fore ? 1 : 2, 7) * 0.4;
        const dy = fore ? -0.36 + hash(index, 3, 7) * 0.38 : 0.0 + hash(index, 4, 7) * 0.28;
        ell(context, dx * s, dy * s, 0.022 * s, 0.022 * s, colors[index % colors.length], lw * 0.6);
      }
      break;
    }
    case "snow": {
      context.lineWidth = 0.06 * s;
      context.strokeStyle = art.edge;
      if (fore) forewingPath(context, s);
      else hindwingPath(context, s);
      context.stroke();
      for (const [dx, dy, r] of fore
        ? [
            [0.3, -0.22, 0.06],
            [0.16, -0.07, 0.04],
          ]
        : [[0.2, 0.13, 0.05]])
        snowflake(context, dx * s, dy * s, r * s, "#7fbef5");
      break;
    }
    case "mist":
      for (const [dx, dy, rx] of fore
        ? [
            [0.18, -0.02, 0.1],
            [0.34, -0.04, 0.08],
            [0.3, -0.24, 0.06],
          ]
        : [
            [0.16, 0.22, 0.09],
            [0.3, 0.18, 0.06],
          ])
        ell(context, dx * s, dy * s, rx * s, rx * 0.55 * s, rgba("#ffffff", 0.7), 0);
      break;
    case "glitter":
      for (let index = 0; index < (fore ? 10 : 5); index += 1) {
        const dx = 0.08 + hash(index, fore ? 5 : 6, 3) * 0.36;
        const dy = fore ? -0.34 + hash(index, 7, 3) * 0.34 : 0.02 + hash(index, 8, 3) * 0.24;
        ell(context, dx * s, dy * s, 0.012 * s, 0.012 * s, "#ffffff", 0);
      }
      for (const [dx, dy, r] of fore
        ? [
            [0.32, -0.24, 0.05],
            [0.18, -0.1, 0.035],
          ]
        : [[0.22, 0.14, 0.04]])
        star(context, dx * s, dy * s, r * s, 4, 0.38, "#ffffff", lw);
      break;
    case "confetti": {
      const colors = ["#ff6f91", "#4d9de0", "#3fae6a", "#9775fa", "#ff9d4d"];
      for (let index = 0; index < (fore ? 11 : 6); index += 1) {
        const dx = 0.06 + hash(index, fore ? 9 : 10, 5) * 0.4;
        const dy = fore ? -0.36 + hash(index, 11, 5) * 0.38 : 0.0 + hash(index, 12, 5) * 0.28;
        context.save();
        context.translate(dx * s, dy * s);
        context.rotate(hash(index, 13, 5) * TAU);
        roundRect(context, -0.02 * s, -0.009 * s, 0.04 * s, 0.018 * s, 0.004 * s, colors[index % colors.length], 0);
        context.restore();
      }
      break;
    }
    case "beans":
      if (fore) ell(context, 0.26 * s, -0.16 * s, 0.13 * s, 0.09 * s, "#ecd0aa", 0, -0.6);
      for (const [dx, dy, angle] of fore
        ? [
            [0.24, -0.16, -0.6],
            [0.38, -0.26, 0.4],
            [0.14, -0.04, 0.9],
          ]
        : [
            [0.2, 0.14, 0.3],
            [0.28, 0.22, -0.5],
          ])
        bean(context, dx * s, dy * s, 0.034 * s, angle);
      break;
    case "moons":
      if (fore) crescent(context, 0.28 * s, -0.2 * s, 0.065 * s, "#e9edff", lw);
      else crescent(context, 0.2 * s, 0.14 * s, 0.05 * s, "#e9edff", lw);
      for (const [dx, dy] of fore
        ? [
            [0.14, -0.12],
            [0.4, -0.08],
            [0.18, -0.28],
          ]
        : [[0.3, 0.06]])
        star(context, dx * s, dy * s, 0.02 * s, 4, 0.4, "#fff6c4", 0);
      break;
    default:
  }
  // Żyłki skrzydła — jaśniejsze na ciemnych skrzydłach.
  const vein = art.dark ? rgba("#c9d3ff", 0.6) : rgba("#3b2f4a", 0.16);
  if (fore)
    for (const [x1, y1] of [
      [0.36, -0.3],
      [0.42, -0.14],
    ])
      stroke(
        context,
        [
          [0.06 * s, -0.01 * s],
          [x1 * s, y1 * s],
        ],
        vein,
        0.008 * s,
      );
}

// Skrzydło z wypełnieniem, wzorem (w przycięciu) i konturem na wierzchu.
function wing(context, path, s, fill, art, part, lw, silhouette) {
  path(context, s);
  fillStroke(context, silhouette ? SILHOUETTE : fill === "rainbow" ? rainbow(context, s) : fill, 0);
  if (!silhouette) {
    context.save();
    path(context, s);
    context.clip();
    wingPattern(context, s, art, part);
    context.restore();
  }
  path(context, s);
  fillStroke(context, null, lw);
}

// ---------- Ćma ----------

// Czułek (lewy albo prawy — `side`): cienka łodyżka i pierzasty listek na końcu.
function featherAntenna(context, side, s, color, fill) {
  stroke(
    context,
    [
      [side * 0.03 * s, -0.16 * s],
      [side * 0.06 * s, -0.28 * s],
      [side * 0.14 * s, -0.34 * s],
    ],
    color,
    0.014 * s,
  );
  ell(context, side * 0.16 * s, -0.355 * s, 0.05 * s, 0.024 * s, fill, LINE * 0.5 * Math.min(1, s), side * -0.5);
  stroke(
    context,
    [
      [side * 0.12 * s, -0.335 * s],
      [side * 0.2 * s, -0.375 * s],
    ],
    color,
    0.006 * s,
  );
}

// Szlafmyca (Piżamowa): miękki stożek opadający w prawo, w paski, z pomponem.
function nightcap(context, s, lw) {
  context.beginPath();
  context.moveTo(-0.11 * s, -0.15 * s);
  context.bezierCurveTo(-0.08 * s, -0.33 * s, 0.14 * s, -0.36 * s, 0.24 * s, -0.24 * s);
  context.bezierCurveTo(0.16 * s, -0.27 * s, 0.1 * s, -0.24 * s, 0.11 * s, -0.15 * s);
  context.closePath();
  fillStroke(context, "#8fb4f0", lw);
  roundRect(context, -0.12 * s, -0.18 * s, 0.24 * s, 0.05 * s, 0.025 * s, "#fffaf2", lw * 0.8);
  ell(context, 0.24 * s, -0.24 * s, 0.035 * s, 0.035 * s, "#fffaf2", lw * 0.8);
}

// Czapeczka na festyn (Festynowa): stożek w paski z gwiazdką na czubku.
function partyHat(context, s, lw) {
  poly(
    context,
    [
      [-0.07 * s, -0.17 * s],
      [0.07 * s, -0.17 * s],
      [0.01 * s, -0.37 * s],
    ],
    "#ff8fab",
    lw,
  );
  for (const t of [0.35, 0.65])
    stroke(
      context,
      [
        [(-0.07 + 0.08 * t) * s, (-0.17 - 0.2 * t) * s],
        [(0.07 - 0.06 * t) * s, (-0.17 - 0.2 * t) * s],
      ],
      "#fff1a8",
      0.02 * s,
    );
  star(context, 0.01 * s, -0.38 * s, 0.035 * s, 5, 0.45, "#f4c542", lw * 0.6);
}

// Korona (Księżycowa Mała): złote ząbki z różowym oczkiem.
function crown(context, s, lw) {
  poly(
    context,
    [
      [-0.07 * s, -0.17 * s],
      [-0.08 * s, -0.25 * s],
      [-0.035 * s, -0.21 * s],
      [0, -0.27 * s],
      [0.035 * s, -0.21 * s],
      [0.08 * s, -0.25 * s],
      [0.07 * s, -0.17 * s],
    ],
    "#f4c542",
    lw * 0.8,
  );
  ell(context, 0, -0.2 * s, 0.013 * s, 0.013 * s, "#ff8fab", 0);
}

// Filiżanka herbaty w łapkach (Herbaciana), z parą.
function teacup(context, s, lw, time, reducedMotion) {
  const y = 0.2 * s;
  context.beginPath();
  context.arc(0.115 * s, y + 0.03 * s, 0.035 * s, -1.3, 1.3);
  context.lineWidth = 0.016 * s;
  context.strokeStyle = INK;
  context.stroke();
  context.beginPath();
  context.moveTo(-0.1 * s, y);
  context.lineTo(0.1 * s, y);
  context.bezierCurveTo(0.1 * s, y + 0.1 * s, -0.1 * s, y + 0.1 * s, -0.1 * s, y);
  context.closePath();
  fillStroke(context, "#fffaf2", lw);
  ell(context, 0, y, 0.1 * s, 0.022 * s, "#d98c4a", lw * 0.6);
  stroke(
    context,
    [
      [-0.07 * s, y + 0.035 * s],
      [0.07 * s, y + 0.035 * s],
    ],
    "#ffb3c7",
    0.012 * s,
  );
  for (const side of [-1, 1]) ell(context, side * 0.085 * s, y - 0.005 * s, 0.025 * s, 0.02 * s, "#fff1d6", lw * 0.6);
  const sway = reducedMotion ? 0 : Math.sin(time * 2.4) * 0.012 * s;
  for (const dx of [-0.03, 0.03])
    stroke(
      context,
      [
        [dx * s, y - 0.03 * s],
        [dx * s + 0.03 * s + sway, y - 0.07 * s],
        [dx * s + sway, y - 0.11 * s],
      ],
      rgba("#ffffff", 0.85),
      0.014 * s,
    );
}

/**
 * Ćma z albumu `kind` (klucze FOREST_MOTH_ART): (x, y) — środek ćmy. `size` — wielkość (1 — skrzydła ok. 0,9 kafelka),
 * `time` — machanie skrzydłami i kołysanie (time 0 i `reducedMotion` — skrzydła rozłożone, bez ruchu), `flip` — patrzy
 * w lewo, `silhouette` — szara sylwetka bez wzorów i dodatków (ćma, której jeszcze nie ma w albumie), `glow` — ciepła
 * poświata od latarenki pod ćmą.
 */
export function drawForestMoth(
  context,
  x,
  y,
  kind = "pizamowa",
  { size = 1, time = 0, reducedMotion = false, flip = false, silhouette = false, glow = false } = {},
) {
  const art = FOREST_MOTH_ART[kind] || FOREST_MOTH_ART.pizamowa;
  const s = size * (art.size || 1);
  const flap = reducedMotion ? 1 : 0.72 + 0.28 * Math.abs(Math.cos(time * 8 + x * 3));
  const bob = reducedMotion ? 0 : Math.sin(time * 2.6 + x) * 0.02 * s;
  const lw = LINE * 0.85 * Math.min(1, 0.5 + s * 0.5);
  context.save();
  context.translate(x, y + bob);
  if (flip) context.scale(-1, 1);
  if (art.faint && !silhouette) context.globalAlpha *= 0.78;
  if (silhouette) context.globalAlpha *= 0.8;
  if (glow && !silhouette) {
    const halo = context.createRadialGradient(0, 0, 0, 0, 0, 0.6 * s);
    halo.addColorStop(0, rgba("#fff1a8", 0.45));
    halo.addColorStop(1, rgba("#fff1a8", 0));
    context.fillStyle = halo;
    context.fillRect(-0.6 * s, -0.6 * s, 1.2 * s, 1.2 * s);
  }
  for (const side of [-1, 1]) {
    context.save();
    context.scale(side * flap, 1);
    wing(context, hindwingPath, s, art.wing2, art, "hind", lw, silhouette);
    wing(context, forewingPath, s, art.wing, art, "fore", lw, silhouette);
    context.restore();
  }
  const body = silhouette ? SILHOUETTE : art.body;
  // Czułki (pod czapeczką).
  const antennaColor = art.dark && !silhouette ? "#2a2140" : INK;
  const antennaFill = silhouette ? SILHOUETTE : art.fur === "#ffffff" ? shade(art.body, -0.06) : art.fur;
  featherAntenna(context, -1, s, antennaColor, antennaFill);
  featherAntenna(context, 1, s, antennaColor, antennaFill);
  // Tułów w paski (Kropeczka — w kropki).
  ell(context, 0, 0.08 * s, 0.085 * s, 0.17 * s, body, lw);
  if (!silhouette) {
    if (art.pattern === "dots")
      for (const [dx, dy, color] of [
        [-0.03, 0.06, "#ff9fb2"],
        [0.035, 0.12, "#8fd3ff"],
        [-0.01, 0.18, "#9bd36a"],
      ])
        ell(context, dx * s, dy * s, 0.018 * s, 0.018 * s, color, 0);
    else
      for (const dy of [0.06, 0.13, 0.19])
        stroke(
          context,
          [
            [-0.065 * s, dy * s],
            [0.065 * s, dy * s],
          ],
          shade(body, -0.14),
          0.014 * s,
        );
  }
  // Puszysty kołnierzyk: kuleczki z konturem, a potem te same bez konturu — zostaje tylko zewnętrzny brzeg (chmurka).
  const furCount = art.fluffy ? 7 : 5;
  const puffs = [];
  for (let index = 0; index < furCount; index += 1) {
    const angle = Math.PI * (0.1 + (index / (furCount - 1)) * 0.8);
    const r = art.fluffy ? 0.11 : 0.085;
    puffs.push([Math.cos(angle) * r * s, -0.025 * s + Math.sin(angle) * 0.04 * s, (art.fluffy ? 0.05 : 0.042) * s]);
  }
  const furFill = silhouette ? SILHOUETTE : art.fur;
  for (const [dx, dy, r] of puffs) ell(context, dx, dy, r, r * 0.8, furFill, lw * 0.7);
  for (const [dx, dy, r] of puffs) ell(context, dx, dy, r, r * 0.8, furFill, 0);
  // Główka.
  ell(context, 0, -0.1 * s, 0.11 * s, 0.09 * s, body, lw);
  if (!silhouette) {
    shine(context, -0.04 * s, -0.15 * s, 0.03 * s, 0.015 * s, -0.4, 0.7);
    const r = (art.wide ? 0.04 : 0.03) * s;
    eye(context, -0.045 * s, -0.1 * s, r, Boolean(art.sleepy));
    eye(context, 0.045 * s, -0.1 * s, r, Boolean(art.sleepy));
    ell(context, -0.078 * s, -0.065 * s, 0.022 * s, 0.013 * s, rgba("#ff9fb2", 0.85), 0);
    ell(context, 0.078 * s, -0.065 * s, 0.022 * s, 0.013 * s, rgba("#ff9fb2", 0.85), 0);
    // Uśmiech (Kawowa — małe „o”, bo wstała za wcześnie).
    if (art.wide) ell(context, 0, -0.055 * s, 0.012 * s, 0.014 * s, INK, 0);
    else {
      context.beginPath();
      context.arc(0, -0.07 * s, 0.018 * s, 0.3, Math.PI - 0.3);
      context.lineWidth = 0.01 * s;
      context.strokeStyle = INK;
      context.lineCap = "round";
      context.stroke();
    }
    if (art.hat === "nightcap") nightcap(context, s, lw);
    if (art.hat === "party") partyHat(context, s, lw);
    if (art.crown) crown(context, s, lw);
    if (art.cup) teacup(context, s, lw, time, reducedMotion);
    // Zaspana Piżamowa: „z” nad główką.
    if (art.sleepy) {
      const zx = 0.2 * s;
      const zy = -0.36 * s + (reducedMotion ? 0 : Math.sin(time * 1.5) * 0.015 * s);
      stroke(
        context,
        [
          [zx, zy],
          [zx + 0.045 * s, zy],
          [zx, zy + 0.045 * s],
          [zx + 0.045 * s, zy + 0.045 * s],
        ],
        "#5b6fd6",
        0.012 * s,
      );
    }
  }
  context.restore();
}

// ---------- Gałąź na latarenkę ----------

// Powiększenie gałęzi na scenie Lasu względem kafelka.
const BRANCH_SCALE = 1.4;

/**
 * Gałąź na latarenkę (Ćmia polanka; (x, y) — lewy górny róg kafelka): krzywy kij wbity w ziemię z bocznym ramieniem
 * i haczykiem, listki i kępka trawy (sięga ponad kafelek, jak krzak). `hung` — wisi na niej świecąca latarenka
 * (kołysze się, `time`), `evening` — wieczorem wokół latarenki krążą dwie małe ćmy (zapowiedź porannego albumu).
 */
export function lanternBranch(context, x, y, options = {}) {
  // Gałąź jest wyższa niż kafelek (jak drzewa i krzaki): powiększona o BRANCH_SCALE od podstawy kija.
  context.save();
  context.translate(x + 0.4, y + 0.95);
  context.scale(BRANCH_SCALE, BRANCH_SCALE);
  context.translate(-(x + 0.4), -(y + 0.95));
  paintBranch(context, x, y, options);
  context.restore();
}

// Rysunek gałęzi (w skali kafelka, przed powiększeniem).
function paintBranch(context, x, y, { hung = false, time = 0, reducedMotion = false, evening = false }) {
  shadow(context, x + 0.4, y + 0.92, 0.22, 0.06, 0.22);
  const wood = "#a8743f";
  // Kij i ramię z haczykiem.
  context.lineCap = "round";
  const trace = () => {
    context.beginPath();
    context.moveTo(x + 0.38, y + 0.92);
    context.quadraticCurveTo(x + 0.3, y + 0.5, x + 0.4, y + 0.16);
    context.quadraticCurveTo(x + 0.6, y + 0.04, x + 0.78, y + 0.14);
  };
  trace();
  context.lineWidth = 0.09 + LINE * 2;
  context.strokeStyle = INK;
  context.stroke();
  trace();
  context.lineWidth = 0.09;
  context.strokeStyle = wood;
  context.stroke();
  stroke(
    context,
    [
      [x + 0.36, y + 0.8],
      [x + 0.33, y + 0.56],
    ],
    shade(wood, 0.25),
    0.02,
  );
  // Haczyk.
  context.beginPath();
  context.arc(x + 0.78, y + 0.2, 0.04, -Math.PI / 2, Math.PI * 0.8);
  context.lineWidth = 0.022;
  context.strokeStyle = INK;
  context.stroke();
  // Listki na kiju.
  for (const [dx, dy, angle] of [
    [0.34, 0.42, -1.1],
    [0.36, 0.3, 1.2],
    [0.56, 0.08, -0.4],
  ]) {
    context.save();
    context.translate(x + dx, y + dy);
    context.rotate(angle);
    ell(context, 0, -0.06, 0.04, 0.07, "#7cc96a", LINE * 0.6);
    context.restore();
  }
  // Kępka trawy u podstawy.
  for (const dx of [-0.1, -0.04, 0.06, 0.12])
    stroke(
      context,
      [
        [x + 0.38 + dx, y + 0.94],
        [x + 0.38 + dx * 1.6, y + 0.82],
      ],
      "#5aa94a",
      0.025,
    );
  if (!hung) return;
  // Latarenka na haczyku: kołysze się lekko, ciepłe światło.
  const swing = reducedMotion ? 0 : Math.sin(time * 1.8) * 0.12;
  context.save();
  context.translate(x + 0.78, y + 0.2);
  context.rotate(swing);
  const halo = context.createRadialGradient(0, 0.3, 0, 0, 0.3, 0.55);
  halo.addColorStop(0, rgba("#fff1a8", evening ? 0.6 : 0.4));
  halo.addColorStop(1, rgba("#fff1a8", 0));
  context.fillStyle = halo;
  context.fillRect(-0.55, -0.25, 1.1, 1.1);
  stroke(
    context,
    [
      [0, 0.02],
      [0, 0.12],
    ],
    INK,
    0.016,
  );
  roundRect(context, -0.08, 0.1, 0.16, 0.05, 0.02, "#7a5236", LINE * 0.7);
  roundRect(context, -0.1, 0.15, 0.2, 0.24, 0.07, "#fff1a8", LINE * 0.8);
  ell(context, 0, 0.27, 0.04, 0.06, "#ffb347", 0);
  ell(context, 0, 0.28, 0.02, 0.03, "#fffaf2", 0);
  for (const dx of [-0.05, 0.05])
    stroke(
      context,
      [
        [dx, 0.16],
        [dx, 0.38],
      ],
      rgba("#a8743f", 0.8),
      0.012,
    );
  roundRect(context, -0.08, 0.38, 0.16, 0.04, 0.02, "#7a5236", LINE * 0.7);
  shine(context, -0.05, 0.2, 0.02, 0.04, -0.2, 0.8);
  context.restore();
  if (!evening) return;
  for (const [kind, phase] of [
    ["pizamowa", 0],
    ["poduszkowa", Math.PI],
  ]) {
    const angle = (reducedMotion ? 0.8 : time * 1.3) + phase;
    drawForestMoth(context, x + 0.78 + Math.cos(angle) * 0.32, y + 0.42 + Math.sin(angle) * 0.14, kind, {
      size: 0.3,
      time,
      reducedMotion,
      flip: Math.sin(angle) > 0,
    });
  }
}

// ---------- Lampka z ćmami (ozdoba domu) ----------

/**
 * Lampka z ćmami (nagroda za cały Album ciem; (x, y) — podstawa lampki na podłodze domu): drewniana nóżka, kremowy
 * abażur z sylwetkami ciem, ciepłe światło i trzy maleńkie ćmy z albumu przysiadłe na abażurze.
 */
export function mothLamp(context, x, y, { time = 0, reducedMotion = false } = {}) {
  const halo = context.createRadialGradient(x, y - 0.75, 0, x, y - 0.75, 0.8);
  halo.addColorStop(0, rgba("#fff1a8", 0.45));
  halo.addColorStop(1, rgba("#fff1a8", 0));
  context.fillStyle = halo;
  context.fillRect(x - 0.8, y - 1.55, 1.6, 1.6);
  shadow(context, x, y, 0.22, 0.06, 0.22);
  ell(context, x, y - 0.03, 0.16, 0.05, "#7a5236", LINE * 0.8);
  roundRect(context, x - 0.035, y - 0.62, 0.07, 0.6, 0.03, "#a8743f", LINE * 0.8);
  // Abażur — trapez z falbanką.
  poly(
    context,
    [
      [x - 0.16, y - 0.95],
      [x + 0.16, y - 0.95],
      [x + 0.28, y - 0.6],
      [x - 0.28, y - 0.6],
    ],
    "#fff3d6",
    LINE,
  );
  for (let index = 0; index < 7; index += 1)
    ell(context, x - 0.24 + index * 0.08, y - 0.59, 0.04, 0.025, "#ffd6e0", LINE * 0.5);
  // Sylwetki ciem na abażurze.
  for (const [dx, dy] of [
    [-0.12, -0.72],
    [0.1, -0.8],
  ]) {
    for (const side of [-1, 1])
      ell(context, x + dx + side * 0.035, y + dy, 0.035, 0.024, rgba("#c9b6f0", 0.8), 0, side * 0.5);
    ell(context, x + dx, y + dy + 0.005, 0.012, 0.03, rgba("#8f6bd6", 0.8), 0);
  }
  shine(context, x - 0.1, y - 0.88, 0.03, 0.012, -0.3, 0.8);
  // Maleńkie ćmy z albumu na brzegu abażuru.
  const flutter = reducedMotion ? 0 : time;
  drawForestMoth(context, x - 0.1, y - 1.0, "lawendowa", { size: 0.22, time: flutter });
  drawForestMoth(context, x + 0.12, y - 1.02, "kropeczka", { size: 0.2, time: flutter + 0.5 });
  drawForestMoth(context, x + 0.3, y - 0.66, "ksiezycowa", { size: 0.22, time: flutter + 1, flip: true });
}
