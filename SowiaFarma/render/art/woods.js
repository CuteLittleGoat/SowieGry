// Sowia Farma — grafiki Lasu za farmą (Analiza 13, etapy L2–L4). Ten sam styl naklejek Sowiego Świata co farma
// i kopalnia (render/art/kit.js: ciemny kontur #3b2f4a, pastelowe kolory, białe połyski, oczka „cute”):
// - ikony nowego runa leśnego w kwadracie 1 × 1 (plecak, sklepy, runo na ściółce): czosnek niedźwiedzi, smardz,
//   poziomki, jagody, maliny leśne, orzechy laskowe, jeżyny, owoce dzikiej róży, gałązka jemioły;
// - chochliki Pracu Pracu (Mail — koperta z pieczęcią „!”, Telefon — słuchawka na sprężynce, Dymek — dymek z „…”,
//   Kalendarz — kartka z godziną „7:00”, Tabelka — kratkowana kartka) z buzią jak gołębie i dziki, łapkami i nóżkami;
//   w spoczynku kołyszą się, mrugają i czasem coś mówią (dymek); uciekając — podskakują z łapkami w górze;
// - obiekty sceny: wejście do starej kopalni (rama szybu; zamknięta kopalnia — zabite deskami), furtka „Na farmę”,
//   krzak (owoce według pory roku; trzęsie się, gdy siedzi w nim zabłąkana kózka), legowisko dzików pod korzeniami
//   starego dębu, korytko (z żołędziami po karmieniu), stos zaległych maili i mgiełka nad nieodzyskaną polaną.
// Jednostki kafelka; chochliki: (x, y) — ziemia pod stworzeniem, obiekty — lewy górny róg kafelka (x, y).
import {
  INK,
  LINE,
  TAU,
  ell,
  eye,
  fillStroke,
  hash,
  leaf,
  poly,
  roundRect,
  shade,
  shadow,
  shine,
  stalk,
  star,
  stroke,
} from "./kit.js";
import { cloud } from "./plants.js";

// Kolory runa i chochlików.
export const WOODS_ART = Object.freeze({
  leaf: "#6fbf5a",
  leafDark: "#5aa94a",
  strawberry: "#ef4b5f",
  blueberry: "#5b6fd6",
  raspberry: "#f0607e",
  blackberry: "#5a3a6e",
  hazel: "#b8783f",
  rosehip: "#e8503a",
  mistletoe: "#b8c86a",
  morel: "#b98a5a",
  wood: "#a8743f",
  woodDark: "#7a5236",
  paper: "#fffbe8",
  blush: "#ffb3c7",
});

// ---------- Runo leśne (ikony 1 × 1) ----------

// Owoc-kuleczka (jagoda, owoc jemioły): kontur, połysk i ciemniejsza koronka.
function berry(context, x, y, r, fill, crown = true) {
  ell(context, x, y, r, r, fill, LINE * 0.7);
  shine(context, x - r * 0.35, y - r * 0.35, r * 0.3, r * 0.18, -0.6, 0.6);
  if (crown) star(context, x + r * 0.15, y - r * 0.1, r * 0.3, 5, 0.45, shade(fill, -0.35), 0);
}

// Owoc złożony z drobnych pestkowców (malina, jeżyna): kopułka z kuleczkami i połyskiem.
function drupes(context, x, y, r, fill) {
  ell(context, x, y, r, r * 1.08, fill, LINE * 0.7);
  for (const [dx, dy] of [
    [-0.45, -0.3],
    [0.1, -0.5],
    [0.5, -0.1],
    [-0.15, 0.15],
    [0.3, 0.45],
    [-0.5, 0.45],
  ])
    ell(context, x + dx * r, y + dy * r, r * 0.26, r * 0.24, shade(fill, 0.18), 0);
  shine(context, x - r * 0.4, y - r * 0.45, r * 0.22, r * 0.13, -0.6, 0.7);
  star(context, x, y - r * 1.02, r * 0.55, 5, 0.4, WOODS_ART.leaf, LINE * 0.6);
}

// Poziomka: czerwone serduszko owocu z żółtymi pestkami i zieloną koronką.
function strawberry(context, x, y, r) {
  context.beginPath();
  context.moveTo(x, y + r * 1.25);
  context.bezierCurveTo(x - r * 1.25, y + r * 0.5, x - r, y - r * 0.85, x, y - r * 0.7);
  context.bezierCurveTo(x + r, y - r * 0.85, x + r * 1.25, y + r * 0.5, x, y + r * 1.25);
  context.closePath();
  fillStroke(context, WOODS_ART.strawberry, LINE * 0.7);
  for (const [dx, dy] of [
    [-0.4, 0],
    [0.4, 0],
    [0, 0.5],
    [0, -0.2],
  ])
    ell(context, x + dx * r, y + dy * r, r * 0.09, r * 0.12, "#fff3a8", 0);
  shine(context, x - r * 0.45, y - r * 0.2, r * 0.2, r * 0.11, -0.8, 0.7);
  star(context, x, y - r * 0.75, r * 0.55, 5, 0.4, WOODS_ART.leaf, LINE * 0.6);
}

// Orzech laskowy: brązowa kulka z jaśniejszą podstawą i połyskiem.
function hazelnut(context, x, y, r) {
  ell(context, x, y, r, r * 0.95, WOODS_ART.hazel, LINE * 0.8);
  ell(context, x, y + r * 0.55, r * 0.66, r * 0.32, "#e2b07a", 0);
  stroke(
    context,
    [
      [x - r * 0.1, y - r * 0.85],
      [x, y - r * 0.35],
    ],
    shade(WOODS_ART.hazel, -0.25),
    r * 0.12,
  );
  shine(context, x - r * 0.4, y - r * 0.35, r * 0.24, r * 0.14, -0.6, 0.65);
}

// Owoc dzikiej róży: podłużny czerwony owoc z ciemną koronką na dole.
function rosehip(context, x, y, r) {
  ell(context, x, y, r * 0.78, r, WOODS_ART.rosehip, LINE * 0.7);
  shine(context, x - r * 0.3, y - r * 0.4, r * 0.18, r * 0.12, -0.5, 0.7);
  star(context, x, y + r * 1.02, r * 0.38, 5, 0.4, "#5f3d26", LINE * 0.5);
}

/** Czosnek niedźwiedzi: szerokie liście i baldach białych gwiazdek. */
function wildGarlic(context) {
  shadow(context, 0.5, 0.88, 0.26, 0.05);
  for (const [angle, length, fill] of [
    [-0.6, 0.6, WOODS_ART.leafDark],
    [0.55, 0.58, WOODS_ART.leafDark],
    [-0.15, 0.52, WOODS_ART.leaf],
  ])
    leaf(context, 0.5, 0.88, length, 0.15, angle, fill);
  stalk(
    context,
    [
      [0.53, 0.86],
      [0.6, 0.55],
      [0.62, 0.3],
    ],
    "#8fcf6a",
    0.03,
    LINE * 0.6,
  );
  for (const [dx, dy] of [
    [0, 0],
    [-0.09, 0.05],
    [0.09, 0.04],
    [-0.05, -0.08],
    [0.06, -0.07],
  ])
    star(context, 0.62 + dx, 0.26 + dy, 0.058, 6, 0.45, "#ffffff", LINE * 0.6);
  ell(context, 0.62, 0.26, 0.02, 0.02, "#f4e27a", 0);
}

/** Smardz: stożkowy kapelusz z dołkami jak plaster miodu na jasnej nóżce. */
function morel(context) {
  shadow(context, 0.5, 0.88, 0.2, 0.05);
  roundRect(context, 0.42, 0.56, 0.16, 0.32, 0.06, "#f3e6c8", LINE * 0.8);
  context.beginPath();
  context.moveTo(0.5, 0.12);
  context.bezierCurveTo(0.73, 0.18, 0.75, 0.5, 0.66, 0.62);
  context.lineTo(0.34, 0.62);
  context.bezierCurveTo(0.25, 0.5, 0.27, 0.18, 0.5, 0.12);
  context.closePath();
  fillStroke(context, WOODS_ART.morel, LINE * 0.8);
  for (const [x, y] of [
    [0.45, 0.25],
    [0.56, 0.27],
    [0.39, 0.38],
    [0.5, 0.39],
    [0.61, 0.38],
    [0.43, 0.51],
    [0.57, 0.51],
  ])
    ell(context, x, y, 0.045, 0.035, "#7a5232", 0);
  shine(context, 0.42, 0.2, 0.04, 0.025, -0.6, 0.6);
}

/** Poziomki: trzy małe owoce na łodyżkach i listki. */
function wildStrawberries(context) {
  shadow(context, 0.5, 0.88, 0.28, 0.05);
  leaf(context, 0.5, 0.87, 0.42, 0.16, -1.05, WOODS_ART.leafDark);
  leaf(context, 0.5, 0.87, 0.38, 0.15, 1.05, WOODS_ART.leaf);
  for (const [x, y] of [
    [0.34, 0.44],
    [0.66, 0.38],
    [0.52, 0.62],
  ])
    stroke(
      context,
      [
        [0.5, 0.86],
        [(0.5 + x) / 2, 0.66],
        [x, y],
      ],
      "#7bbf5a",
      0.025,
    );
  strawberry(context, 0.34, 0.5, 0.11);
  strawberry(context, 0.66, 0.44, 0.12);
  strawberry(context, 0.52, 0.67, 0.1);
}

/** Jagody: kiść granatowych kuleczek z koronkami i dwa listki. */
function blueberries(context) {
  shadow(context, 0.5, 0.88, 0.26, 0.05);
  leaf(context, 0.56, 0.44, 0.34, 0.13, 0.85, WOODS_ART.leaf);
  leaf(context, 0.44, 0.44, 0.3, 0.12, -0.85, WOODS_ART.leafDark);
  for (const [x, y, r] of [
    [0.5, 0.45, 0.12],
    [0.37, 0.6, 0.12],
    [0.62, 0.62, 0.13],
    [0.48, 0.74, 0.11],
  ])
    berry(context, x, y, r, WOODS_ART.blueberry);
}

/** Maliny leśne: dwie różowo-czerwone maliny i liście. */
function raspberries(context) {
  shadow(context, 0.5, 0.88, 0.28, 0.05);
  leaf(context, 0.5, 0.34, 0.38, 0.15, -1.1, WOODS_ART.leafDark);
  leaf(context, 0.5, 0.34, 0.36, 0.15, 1.1, WOODS_ART.leaf);
  drupes(context, 0.37, 0.63, 0.15, WOODS_ART.raspberry);
  drupes(context, 0.63, 0.58, 0.16, shade(WOODS_ART.raspberry, 0.06));
}

/** Orzechy laskowe: dwa orzechy pod postrzępioną zieloną okrywą. */
function hazelnuts(context) {
  shadow(context, 0.5, 0.88, 0.3, 0.05);
  leaf(context, 0.5, 0.34, 0.44, 0.19, -1.15, "#7bbf5a");
  leaf(context, 0.5, 0.34, 0.42, 0.18, 1.15, WOODS_ART.leafDark);
  hazelnut(context, 0.36, 0.62, 0.17);
  hazelnut(context, 0.64, 0.64, 0.16);
}

/** Jeżyny: czarno-fioletowa jeżyna, jedna jeszcze czerwona, liść. */
function blackberries(context) {
  shadow(context, 0.5, 0.88, 0.26, 0.05);
  leaf(context, 0.52, 0.36, 0.4, 0.16, 1.0, WOODS_ART.leaf);
  drupes(context, 0.62, 0.62, 0.12, WOODS_ART.raspberry);
  drupes(context, 0.4, 0.58, 0.17, WOODS_ART.blackberry);
}

/** Owoce dzikiej róży: trzy podłużne owoce na brązowej gałązce z listkiem. */
function rosehips(context) {
  shadow(context, 0.5, 0.88, 0.3, 0.05);
  stalk(
    context,
    [
      [0.16, 0.3],
      [0.5, 0.26],
      [0.84, 0.36],
    ],
    "#8a5a3b",
    0.035,
    LINE * 0.6,
  );
  leaf(context, 0.5, 0.27, 0.24, 0.09, 0.2, WOODS_ART.leafDark);
  for (const [x, top] of [
    [0.28, 0.3],
    [0.5, 0.28],
    [0.72, 0.33],
  ]) {
    stroke(
      context,
      [
        [x, top],
        [x, top + 0.14],
      ],
      "#8a5a3b",
      0.025,
    );
    rosehip(context, x, top + 0.3, 0.15);
  }
}

/** Gałązka jemioły: rozwidlone łodyżki, pary listków, białe owoce i czerwona kokardka. */
function mistletoe(context) {
  shadow(context, 0.5, 0.9, 0.24, 0.05);
  stalk(
    context,
    [
      [0.5, 0.9],
      [0.5, 0.6],
    ],
    "#9fb85a",
    0.035,
    LINE * 0.6,
  );
  for (const side of [-1, 1]) {
    stalk(
      context,
      [
        [0.5, 0.6],
        [0.5 + side * 0.18, 0.4],
      ],
      "#9fb85a",
      0.03,
      LINE * 0.6,
    );
    leaf(context, 0.5 + side * 0.18, 0.4, 0.28, 0.09, side * 0.25, WOODS_ART.mistletoe);
    leaf(context, 0.5 + side * 0.18, 0.4, 0.26, 0.09, side * 1.2, shade(WOODS_ART.mistletoe, -0.1));
  }
  for (const [x, y] of [
    [0.5, 0.56],
    [0.44, 0.6],
    [0.56, 0.61],
  ])
    berry(context, x, y, 0.05, "#ffffff", false);
  // Kokardka.
  for (const side of [-1, 1])
    poly(
      context,
      [
        [0.5, 0.74],
        [0.5 + side * 0.13, 0.67],
        [0.5 + side * 0.13, 0.81],
      ],
      "#ef4b5f",
      LINE * 0.6,
    );
  ell(context, 0.5, 0.74, 0.04, 0.04, "#ef4b5f", LINE * 0.6);
}

const WOODS_LOOT = Object.freeze({
  "las:czosnek": wildGarlic,
  "grzyb:smardz": morel,
  "las:poziomki": wildStrawberries,
  "las:jagody": blueberries,
  "las:maliny": raspberries,
  "las:orzechy": hazelnuts,
  "las:jezyny": blackberries,
  "las:roza": rosehips,
  "las:jemiola": mistletoe,
});

/** Ikona nowego runa Lasu za farmą w kwadracie 1 × 1 (plecak, sklep, ściółka). → false, gdy to nie runo Lasu. */
export function paintWoodsLoot(context, key) {
  const paint = WOODS_LOOT[key];
  if (!paint) return false;
  paint(context);
  return true;
}

// ---------- Chochliki Pracu Pracu ----------

export const IMP_COLORS = Object.freeze({
  mail: Object.freeze({ body: "#f4f0ff", accent: "#ff6b81" }),
  telefon: Object.freeze({ body: "#ffb3c7", accent: "#ff8fab" }),
  dymek: Object.freeze({ body: "#e3efff", accent: "#9bb8e8" }),
  kalendarz: Object.freeze({ body: WOODS_ART.paper, accent: "#ff8f8f" }),
  tabelka: Object.freeze({ body: "#e6f7d8", accent: "#a8d88a" }),
});

// Co chochlik czasem mówi w dymku (krótko — pełne kwestie są w komunikatach, data/forest.js `IMPS`).
export const IMP_BUBBLES = Object.freeze({
  mail: "Pilne!!!",
  telefon: "Drrr!",
  dymek: "Masz chwilkę?",
  kalendarz: "7:00!",
  tabelka: "Do jutra!",
});

/**
 * Poza chochlika w chwili `time` — w stałych krokach (kołysanie 5, mrugnięcie, dzwonienie, dymek), żeby rysować go
 * z pamięci jak gołębie. → { bob, blink, ring, talk } (`talk` — dymek 0 / 0,6 / 1).
 */
export function impPose(x, y, { time = 0, reducedMotion = false } = {}) {
  if (reducedMotion) return { bob: 0, blink: false, ring: 0, talk: 0 };
  const bob = Math.round(Math.sin(time * 4 + x * 2.3 + y) * 2) / 2;
  const blink = (((time + x * 1.3 + y * 0.7) % 3.3) + 3.3) % 3.3 < 0.12;
  const ring = Math.round(Math.max(0, Math.sin(time * 18)) * 2) / 2;
  const phase = (((time * 0.2 + x * 0.29 + y * 0.17) % 1) + 1) % 1;
  const talk = phase < 0.16 ? (phase < 0.1 ? 1 : 0.6) : 0;
  return { bob, blink, ring, talk };
}

// Buzia chochlika: oczka, rumieńce i uśmiech (uciekający — „o”).
function impFace(context, x, y, s, { blink = false, flee = 0 } = {}) {
  for (const side of [-1, 1]) {
    eye(context, x + side * 0.09 * s, y, 0.05 * s, blink && !flee);
    ell(context, x + side * 0.16 * s, y + 0.07 * s, 0.04 * s, 0.025 * s, WOODS_ART.blush, 0);
  }
  if (flee) ell(context, x, y + 0.09 * s, 0.025 * s, 0.03 * s, INK, 0);
  else {
    context.beginPath();
    context.arc(x, y + 0.055 * s, 0.035 * s, 0.2, Math.PI - 0.2);
    context.lineWidth = LINE * 0.7;
    context.strokeStyle = INK;
    context.lineCap = "round";
    context.stroke();
  }
}

// Łapki i nóżki chochlika (uciekający — łapki w górze).
function impLimbs(context, x, y, s, { half, arms, color, flee = 0 }) {
  for (const side of [-1, 1]) {
    ell(context, x + side * 0.1 * s, y - 0.03 * s, 0.07 * s, 0.04 * s, shade(color, -0.2), LINE * 0.7);
    const from = [x + side * half, arms];
    const to = flee ? [x + side * (half + 0.12 * s), arms - 0.2 * s] : [x + side * (half + 0.1 * s), arms + 0.1 * s];
    stalk(context, [from, to], color, 0.035 * s, LINE * 0.6);
    ell(context, to[0], to[1], 0.04 * s, 0.04 * s, color, LINE * 0.6);
  }
}

/** Dymek z krótkim tekstem nad chochlikiem (jak „Gru!” gołębia): zaokrąglona ramka z zapasem na tekst. */
function impBubble(context, x, y, text, alpha) {
  context.save();
  context.globalAlpha = alpha;
  context.font = "700 0.16px Fredoka, system-ui, sans-serif";
  const width = Math.max(0.34, context.measureText(text).width + 0.22);
  roundRect(context, x - width / 2, y - 0.13, width, 0.26, 0.13, "#ffffff", LINE * 0.7);
  context.fillStyle = INK;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, x, y + 0.01);
  context.restore();
}

/**
 * Chochlik Pracu Pracu `kind` w pozie `pose` (impPose); (x, y) — ziemia pod nim, `size` — wysokość w kafelkach,
 * `flee` (0–1) — ucieczka po „Hu-hu!” (podskok, łapki w górze, buzia „o”, bez dymka).
 */
export function paintImp(context, x, y, kind, pose, { size = 0.7, flee = 0 } = {}) {
  const s = size;
  const colors = IMP_COLORS[kind] || IMP_COLORS.mail;
  const lift = flee * 0.3 + pose.bob * 0.02 * s;
  if (!flee) shadow(context, x, y - 0.01, 0.24 * s, 0.05 * s);
  context.save();
  context.translate(0, -lift);
  const top = y - 0.95 * s;
  const mid = y - 0.5 * s;
  if (kind === "telefon") {
    // Sprężynka (kabel) od ziemi do słuchawki.
    context.beginPath();
    for (let at = 0; at <= 12; at += 1) {
      const py = y - 0.06 * s - (at / 12) * 0.36 * s;
      const px = x + (at % 2 ? 0.07 : -0.07) * s;
      if (at) context.lineTo(px, py);
      else context.moveTo(px, py);
    }
    context.lineWidth = 0.05 * s;
    context.strokeStyle = INK;
    context.lineJoin = "round";
    context.stroke();
    context.lineWidth = 0.03 * s;
    context.strokeStyle = colors.accent;
    context.stroke();
    impLimbs(context, x, y, s, { half: 0.24 * s, arms: mid - 0.02 * s, color: colors.body, flee });
    // Słuchawka: uchwyt z dwiema muszlami na końcach.
    for (const side of [-1, 1]) ell(context, x + side * 0.27 * s, mid - 0.06 * s, 0.13 * s, 0.11 * s, colors.body);
    roundRect(context, x - 0.27 * s, mid - 0.32 * s, 0.54 * s, 0.24 * s, 0.11 * s, colors.body);
    shine(context, x - 0.14 * s, mid - 0.27 * s, 0.08 * s, 0.03 * s, -0.2, 0.7);
    impFace(context, x, mid - 0.21 * s, s, { blink: pose.blink, flee });
    // Dzwonienie: drgające kreseczki przy muszlach.
    if (pose.ring && !flee)
      for (const side of [-1, 1])
        for (const r of [0.2, 0.28])
          stroke(
            context,
            [
              [x + side * (0.3 + r) * s, mid - (0.24 + pose.ring * 0.04) * s],
              [x + side * (0.34 + r) * s, mid - 0.12 * s],
              [x + side * (0.3 + r) * s, mid + (0.0 - pose.ring * 0.02) * s],
            ],
            INK,
            0.02 * s,
          );
  } else if (kind === "dymek") {
    impLimbs(context, x, y, s, { half: 0.25 * s, arms: mid, color: colors.accent, flee });
    // Ogonek dymka i chmurka z trzema kropkami „…”.
    poly(
      context,
      [
        [x - 0.12 * s, mid + 0.12 * s],
        [x - 0.26 * s, y - 0.06 * s],
        [x + 0.02 * s, mid + 0.16 * s],
      ],
      colors.body,
      LINE * 0.8,
    );
    ell(context, x, mid - 0.1 * s, 0.3 * s, 0.27 * s, colors.body);
    shine(context, x - 0.15 * s, mid - 0.25 * s, 0.07 * s, 0.035 * s, -0.5, 0.75);
    for (const dx of [-0.12, 0, 0.12]) ell(context, x + dx * s, mid - 0.24 * s, 0.032 * s, 0.032 * s, INK, 0);
    impFace(context, x, mid - 0.06 * s, s, { blink: pose.blink, flee });
  } else {
    // Koperta, kartka kalendarza i tabelka: prostokątny „tułów”.
    const w = kind === "mail" ? 0.6 * s : 0.52 * s;
    const h = kind === "mail" ? 0.42 * s : 0.52 * s;
    const left = x - w / 2;
    const bodyTop = y - 0.1 * s - h;
    impLimbs(context, x, y, s, { half: w / 2 - 0.02 * s, arms: bodyTop + h * 0.55, color: colors.body, flee });
    roundRect(context, left, bodyTop, w, h, 0.06 * s, colors.body);
    if (kind === "mail") {
      // Klapka koperty i czerwona pieczęć z „!”.
      stroke(
        context,
        [
          [left + 0.03 * s, bodyTop + 0.03 * s],
          [x, bodyTop + h * 0.5],
          [left + w - 0.03 * s, bodyTop + 0.03 * s],
        ],
        INK,
        LINE * 0.7,
      );
      ell(context, x, bodyTop + h * 0.48, 0.07 * s, 0.07 * s, colors.accent, LINE * 0.7);
      roundRect(context, x - 0.012 * s, bodyTop + h * 0.36, 0.024 * s, 0.1 * s, 0.01 * s, "#ffffff", 0);
      ell(context, x, bodyTop + h * 0.62, 0.014 * s, 0.014 * s, "#ffffff", 0);
      impFace(context, x, bodyTop + h * 0.78, s * 0.85, { blink: pose.blink, flee });
    } else if (kind === "kalendarz") {
      // Czerwony pasek z godziną „7:00” i dwa kółeczka spinacza.
      roundRect(context, left, bodyTop, w, 0.17 * s, 0.06 * s, colors.accent);
      context.font = `700 ${0.12 * s}px Fredoka, system-ui, sans-serif`;
      context.fillStyle = "#ffffff";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText("7:00", x, bodyTop + 0.09 * s);
      for (const dx of [-0.14, 0.14]) ell(context, x + dx * s, bodyTop, 0.03 * s, 0.045 * s, "#c9c3d3", LINE * 0.6);
      impFace(context, x, bodyTop + h * 0.6, s, { blink: pose.blink, flee });
    } else {
      // Tabelka: zielony wiersz nagłówka i kratki.
      roundRect(context, left, bodyTop, w, 0.12 * s, 0.05 * s, colors.accent);
      for (const t of [1 / 3, 2 / 3])
        stroke(
          context,
          [
            [left + w * t, bodyTop + 0.02 * s],
            [left + w * t, bodyTop + h - 0.02 * s],
          ],
          shade(colors.accent, -0.15),
          0.015 * s,
        );
      for (const t of [0.42, 0.7])
        stroke(
          context,
          [
            [left + 0.02 * s, bodyTop + h * t],
            [left + w - 0.02 * s, bodyTop + h * t],
          ],
          shade(colors.accent, -0.15),
          0.015 * s,
        );
      impFace(context, x, bodyTop + h * 0.58, s, { blink: pose.blink, flee });
    }
    shine(context, left + 0.08 * s, bodyTop + 0.06 * s, 0.06 * s, 0.025 * s, -0.3, 0.8);
  }
  context.restore();
  if (pose.talk && !flee) impBubble(context, x + 0.32, top - 0.05, IMP_BUBBLES[kind] || "…", pose.talk);
}

// ---------- Obiekty sceny ----------

/**
 * Wejście do starej kopalni Wujka Romana (obiekt `w` × `h` kafelków od (x, y)): drewniana rama szybu z belką, ciemny
 * otwór, szyny wagonika, tabliczka z kilofem; zamknięta kopalnia — otwór zabity deskami na krzyż.
 */
export function mineEntrance(context, x, y, w = 2, h = 2, { open = true } = {}) {
  const left = x + 0.18;
  const right = x + w - 0.18;
  const top = y + 0.4;
  const bottom = y + h - 0.08;
  shadow(context, x + w / 2, bottom, w * 0.46, 0.1);
  // Kopczyk ziemi i kamieni dookoła.
  context.beginPath();
  context.moveTo(x + 0.02, bottom);
  context.quadraticCurveTo(x + 0.1, y + 0.2, x + w / 2, y + 0.12);
  context.quadraticCurveTo(x + w - 0.1, y + 0.2, x + w - 0.02, bottom);
  context.closePath();
  fillStroke(context, "#a68b6e");
  for (const [dx, dy, r] of [
    [0.22, 0.5, 0.09],
    [1.72, 0.62, 0.1],
    [0.4, 0.28, 0.07],
    [1.6, 0.3, 0.08],
  ])
    ell(context, x + dx, y + dy, r, r * 0.8, "#c9c3d3", LINE * 0.7);
  // Ciemny otwór szybu.
  const gradient = context.createLinearGradient(0, top, 0, bottom);
  gradient.addColorStop(0, "#1d1724");
  gradient.addColorStop(1, "#3b2f4a");
  roundRect(context, left + 0.1, top + 0.1, right - left - 0.2, bottom - top - 0.1, 0.12, gradient);
  // Szyny wagonika wychodzą z szybu.
  for (const dx of [0.35, 0.65])
    stroke(
      context,
      [
        [x + w * dx, bottom - 0.5],
        [x + w * (dx + (dx - 0.5) * 0.4), bottom + 0.02],
      ],
      "#c9c3d3",
      0.035,
    );
  for (const t of [0.15, 0.35])
    stroke(
      context,
      [
        [x + w * 0.32, bottom - t],
        [x + w * 0.68, bottom - t],
      ],
      WOODS_ART.woodDark,
      0.04,
    );
  // Rama: dwa słupy i belka.
  for (const px of [left, right - 0.16]) roundRect(context, px, top, 0.16, bottom - top, 0.04, WOODS_ART.wood);
  roundRect(context, left - 0.08, top - 0.12, right - left + 0.16, 0.18, 0.05, WOODS_ART.wood);
  shine(context, left + 0.1, top - 0.08, 0.14, 0.03, 0, 0.5);
  if (!open)
    for (const [a, b] of [
      [
        [left + 0.12, top + 0.25],
        [right - 0.12, bottom - 0.2],
      ],
      [
        [right - 0.12, top + 0.25],
        [left + 0.12, bottom - 0.2],
      ],
    ])
      stalk(context, [a, b], "#d9a86c", 0.13, LINE * 0.8);
  // Tabliczka z kilofem na belce.
  roundRect(context, x + w / 2 - 0.3, y + 0.04, 0.6, 0.3, 0.06, "#f3dcb4", LINE * 0.8);
  stalk(
    context,
    [
      [x + w / 2 - 0.12, y + 0.29],
      [x + w / 2 + 0.12, y + 0.09],
    ],
    WOODS_ART.woodDark,
    0.03,
    LINE * 0.5,
  );
  context.beginPath();
  context.moveTo(x + w / 2 - 0.02, y + 0.06);
  context.quadraticCurveTo(x + w / 2 + 0.16, y + 0.06, x + w / 2 + 0.24, y + 0.18);
  context.quadraticCurveTo(x + w / 2 + 0.12, y + 0.13, x + w / 2 + 0.03, y + 0.14);
  context.closePath();
  fillStroke(context, "#c9c3d3", LINE * 0.6);
}

/** Furtka „Na farmę” (obiekt `w` kafelków od (x, y)): otwarte skrzydła furtki i tabliczka ze strzałką w dół. */
export function farmGate(context, x, y, w = 2) {
  for (const px of [x + 0.04, x + w - 0.2]) roundRect(context, px, y + 0.05, 0.16, 0.92, 0.05, WOODS_ART.wood, LINE);
  // Skrzydła furtki otwarte na boki (w skrócie perspektywy).
  for (const side of [-1, 1]) {
    const hinge = side < 0 ? x + 0.2 : x + w - 0.2;
    poly(
      context,
      [
        [hinge, y + 0.25],
        [hinge - side * 0.32, y + 0.36],
        [hinge - side * 0.32, y + 0.92],
        [hinge, y + 0.86],
      ],
      "#d9a86c",
      LINE * 0.8,
    );
  }
  // Tabliczka z napisem i strzałką.
  roundRect(context, x + w / 2 - 0.56, y - 0.18, 1.12, 0.34, 0.08, "#f3dcb4", LINE * 0.8);
  // Napis mieści się przed strzałką także wtedy, gdy Fredoka jeszcze się nie wczytała (szersza czcionka zapasowa).
  context.font = "700 0.15px Fredoka, system-ui, sans-serif";
  const room = 0.7;
  const wide = context.measureText("Na farmę").width;
  if (wide > room) context.font = `700 ${((0.15 * room) / wide).toFixed(3)}px Fredoka, system-ui, sans-serif`;
  context.fillStyle = INK;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("Na farmę", x + w / 2 - 0.12, y - 0.005);
  poly(
    context,
    [
      [x + w / 2 + 0.38, y + 0.06],
      [x + w / 2 + 0.46, y - 0.06],
      [x + w / 2 + 0.3, y - 0.06],
    ],
    "#3fae6a",
    LINE * 0.5,
  );
}

// Owoce na krzaku według pory roku (zimą — śnieg).
const BUSH_FRUIT = Object.freeze({ wiosna: "#ffffff", lato: "#ef4b5f", jesien: "#5a3a6e", zima: null });

/**
 * Krzak na kafelku (x, y): kępa liści z owocami pory roku (wiosną — białe kwiatki, latem maliny, jesienią jeżyny,
 * zimą czapa śniegu); `shake` — przesunięcie w bok (trzęsie się, gdy siedzi w nim zabłąkana kózka), `bell` —
 * dzwoneczek kózki między liśćmi.
 */
export function bush(context, x, y, season = "wiosna", { shake = 0, bell = false } = {}) {
  const cx = x + 0.5 + shake;
  const base = y + 0.92;
  shadow(context, x + 0.5, base, 0.42, 0.08);
  const tone = season === "jesien" ? "#8fae4a" : season === "zima" ? "#6f9a7c" : "#5fae5a";
  // Kępa liści jak korony drzew farmy (`cloud`): obrys tylko na zewnątrz kółek.
  cloud(
    context,
    [
      [0, -0.42, 0.3],
      [-0.26, -0.26, 0.24],
      [0.26, -0.26, 0.24],
      [-0.12, -0.12, 0.22],
      [0.14, -0.12, 0.22],
    ].map(([dx, dy, r]) => [cx + dx, base + dy, r]),
    tone,
  );
  shine(context, cx - 0.14, base - 0.58, 0.09, 0.04, -0.4, 0.45);
  const fruit = BUSH_FRUIT[season];
  if (fruit)
    for (const [dx, dy] of [
      [-0.2, -0.34],
      [0.16, -0.46],
      [0.24, -0.2],
      [-0.06, -0.18],
    ])
      ell(context, cx + dx, base + dy, 0.045, 0.045, fruit, LINE * 0.6);
  if (season === "zima") ell(context, cx, base - 0.66, 0.26, 0.07, "#ffffff", LINE * 0.6);
  if (bell) {
    stroke(
      context,
      [
        [cx + 0.02, base - 0.36],
        [cx + 0.02, base - 0.28],
      ],
      INK,
      0.015,
    );
    context.beginPath();
    context.moveTo(cx - 0.06, base - 0.16);
    context.quadraticCurveTo(cx - 0.05, base - 0.3, cx + 0.02, base - 0.3);
    context.quadraticCurveTo(cx + 0.09, base - 0.3, cx + 0.1, base - 0.16);
    context.closePath();
    fillStroke(context, "#f4c542", LINE * 0.6);
    shine(context, cx - 0.01, base - 0.25, 0.02, 0.012, -0.3, 0.8);
  }
}

/**
 * Legowisko dzików pod korzeniami starego dębu (obiekt `w` × `h` od (x, y)): gruby pień z dziuplą i rozłożystymi
 * korzeniami, pod nimi przytulna nora wysłana liśćmi (dziki śpią przed nią — render/woods.js).
 */
export function boarDen(context, x, y, w = 2, h = 2) {
  const cx = x + w / 2;
  const base = y + h - 0.1;
  shadow(context, cx, base, w * 0.48, 0.12);
  // Korona dębu nad pniem.
  cloud(
    context,
    [
      [0, -1.55, 0.55],
      [-0.55, -1.3, 0.42],
      [0.55, -1.3, 0.42],
    ].map(([dx, dy, r]) => [cx + dx, base + dy, r]),
    "#4f9a5a",
  );
  shine(context, cx - 0.25, base - 1.75, 0.16, 0.06, -0.4, 0.4);
  // Pień z korzeniami.
  poly(
    context,
    [
      [cx - 0.42, base - 1.05],
      [cx + 0.42, base - 1.05],
      [cx + 0.55, base - 0.35],
      [cx + 0.95, base],
      [cx - 0.95, base],
      [cx - 0.55, base - 0.35],
    ],
    "#8a5a3b",
  );
  for (const side of [-1, 1])
    stroke(
      context,
      [
        [cx + side * 0.25, base - 0.95],
        [cx + side * 0.32, base - 0.45],
      ],
      shade("#8a5a3b", -0.25),
      0.03,
    );
  // Nora pod korzeniami z liśćmi.
  context.beginPath();
  context.ellipse(cx, base - 0.05, 0.55, 0.36, 0, Math.PI, TAU);
  context.closePath();
  fillStroke(context, "#3b2f4a", LINE * 0.8);
  for (const [dx, angle, fill] of [
    [-0.4, -0.8, "#e8a04a"],
    [0.35, 0.9, "#d9734a"],
    [0.05, 0.2, "#f2c05a"],
  ])
    leaf(context, cx + dx, base - 0.02, 0.18, 0.07, angle, fill, { vein: false, lw: LINE * 0.6 });
  // Dziupla w pniu.
  ell(context, cx + 0.1, base - 0.78, 0.1, 0.13, "#5f3d26", LINE * 0.7);
}

/** Korytko na kafelku (x, y): drewniane, z żołędziami, gdy dziki są dziś nakarmione. */
export function boarTrough(context, x, y, { fed = false } = {}) {
  shadow(context, x + 0.5, y + 0.86, 0.38, 0.07);
  poly(
    context,
    [
      [x + 0.08, y + 0.48],
      [x + 0.92, y + 0.48],
      [x + 0.82, y + 0.82],
      [x + 0.18, y + 0.82],
    ],
    WOODS_ART.wood,
  );
  ell(context, x + 0.5, y + 0.5, 0.4, 0.08, shade(WOODS_ART.wood, -0.3), LINE * 0.7);
  if (fed)
    for (const [dx, dy] of [
      [-0.18, -0.02],
      [0, -0.05],
      [0.18, -0.01],
    ]) {
      ell(context, x + 0.5 + dx, y + 0.5 + dy, 0.06, 0.05, "#d9a066", LINE * 0.6);
      ell(context, x + 0.5 + dx, y + 0.46 + dy, 0.06, 0.03, "#8a5a34", LINE * 0.6);
    }
  for (const dx of [0.3, 0.7])
    stroke(
      context,
      [
        [x + dx, y + 0.55],
        [x + dx, y + 0.8],
      ],
      shade(WOODS_ART.wood, -0.2),
      0.02,
    );
}

/**
 * Stos zaległych maili na ścieżce (kafelki od (x, y), `w` szerokości): góra kopert z czerwonymi pieczęciami;
 * `hits` (0–2) — po huknięciach stos maleje.
 */
export function mailPile(context, x, y, w = 2, { hits = 0 } = {}) {
  const cx = x + w / 2;
  const base = y + 0.92;
  shadow(context, cx, base, w * 0.44, 0.1);
  const layers = Math.max(1, 4 - hits);
  for (let row = 0; row < layers; row += 1)
    for (let at = 0; at < 4 - Math.min(row, 2); at += 1) {
      const px = cx - 0.75 + row * 0.12 + at * 0.4 + (hash(at, row, 3) - 0.5) * 0.1;
      const py = base - 0.22 - row * 0.2;
      context.save();
      context.translate(px, py);
      context.rotate((hash(at, row, 5) - 0.5) * 0.5);
      roundRect(context, -0.17, -0.11, 0.34, 0.22, 0.03, hash(at, row, 7) < 0.5 ? "#fffbe8" : "#f4f0ff", LINE * 0.7);
      stroke(
        context,
        [
          [-0.15, -0.09],
          [0, 0.01],
          [0.15, -0.09],
        ],
        INK,
        LINE * 0.5,
      );
      if (hash(at, row, 9) < 0.5) ell(context, 0, 0.01, 0.035, 0.035, "#ff6b81", LINE * 0.5);
      context.restore();
    }
  // Karteczka „PILNE!!!” na szczycie.
  const top = base - 0.32 - layers * 0.2;
  roundRect(context, cx - 0.32, top, 0.64, 0.22, 0.04, "#ff8f8f", LINE * 0.7);
  context.font = "700 0.14px Fredoka, system-ui, sans-serif";
  context.fillStyle = "#ffffff";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("PILNE!!!", cx, top + 0.115);
}

/**
 * Mgiełka nad nieodzyskaną polaną (prostokąt od (x0, y0) do (x1, y1)): mleczna zasłona z kłębkami na brzegach
 * i iskierkami — Sówka nie widzi, co tam jest, dopóki nie przegoni chochlików.
 */
export function gladeMist(context, x0, y0, x1, y1) {
  context.fillStyle = "rgba(236, 240, 248, 0.82)";
  context.fillRect(x0, y0, x1 - x0, y1 - y0);
  context.fillStyle = "rgba(255, 255, 255, 0.55)";
  for (let x = x0; x < x1; x += 0.7) {
    for (const y of [y0, y1]) {
      context.beginPath();
      context.arc(x + 0.35, y, 0.32 + hash(Math.round(x * 10), Math.round(y), 31) * 0.12, 0, TAU);
      context.fill();
    }
  }
  for (let at = 0; at < Math.round((x1 - x0) * (y1 - y0) * 0.25); at += 1) {
    const px = x0 + hash(at, Math.round(y0), 33) * (x1 - x0);
    const py = y0 + hash(at, Math.round(y0), 35) * (y1 - y0);
    ell(context, px, py, 0.4, 0.14, "rgba(255, 255, 255, 0.5)", 0);
  }
  for (let at = 0; at < 3; at += 1)
    star(
      context,
      x0 + (x1 - x0) * (0.25 + at * 0.25),
      y0 + (y1 - y0) * (0.35 + hash(at, Math.round(y0), 37) * 0.3),
      0.08,
      4,
      0.4,
      "#ffffff",
      LINE * 0.5,
    );
}
