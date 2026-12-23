// Sowia Farma — rysunki Przychodni „Anty-Bul” (prośba właściciela z 2026-12-23): budynek na ulicy Sowiogrodu, wnętrze
// (rejestracja, sześć stanowisk, poczekalnia, dyplom), sześciu lekarzy i plasterek nad pacjentem. Jednostki świata:
// 1 = kafelek, kontur INK, pastele, biały błysk. Napisy z błędami („Anty-Bul”, „Bulolog”…) są CELOWE.
//
// Lekarze — każdy to inny ptak, od przodu, (x, y) — środek stóp, `pose` — poza z render/art/pose.js:
//   bulolog — puchacz ze stetoskopem, dzupolog — dzięcioł z lusterkiem na czole i wielkim dziobem, piorkolog — paw
//   z rozłożonym ogonem i lusterkiem, szponobul — bocian na długich nogach (na jednej plaster), oczolog — mała sówka
//   w ogromnych okularach, niekciej — nikt nie wie co: puchata kulka pod kocem na pufie, w szlafmycy.
import { DOCTORS } from "../../data/clinic.js";
import { INK, LINE, beak, ell, eye, heart, poly, roundRect, shade, shadow, shine, star, stroke } from "./kit.js";
import { STILL, owlWing, withBreath, withTilt } from "./pose.js";

export const CLINIC_COLORS = Object.freeze({
  wall: "#eaf6ff",
  panel: "#cfe8f7",
  roof: "#ff8fab",
  trim: "#fff6e3",
  door: "#7fd0b8",
  glass: "#bfe9f7",
  plaster: "#f7c9a3",
  pad: "#fff1e0",
  plank: "#c98f55",
  coat: "#ffffff",
});

// Napis wyśrodkowany czcionką Fredoka.
function label(context, value, x, y, size, color = INK) {
  context.fillStyle = color;
  context.font = `700 ${size}px Fredoka, system-ui, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(value, x, y);
}

/** Plaster z opatrunkiem i kropeczkami: (cx, cy) — środek, `length` — długość, `angle` — obrót. */
export function drawPlaster(context, cx, cy, length, angle = 0) {
  const h = length * 0.36;
  context.save();
  context.translate(cx, cy);
  context.rotate(angle);
  roundRect(context, -length / 2, -h / 2, length, h, h / 2, CLINIC_COLORS.plaster, Math.min(LINE, length * 0.05));
  roundRect(context, -h * 0.55, -h / 2, h * 1.1, h, h * 0.08, CLINIC_COLORS.pad, Math.min(LINE * 0.7, length * 0.035));
  for (const side of [-1, 1])
    for (const dy of [-0.18, 0.18])
      ell(context, side * length * 0.34, dy * h, length * 0.025, length * 0.025, "#d99a6c", 0);
  context.restore();
}

/** Znak przychodni: okrągła tarcza z dwoma plastrami na krzyż i serduszkiem; (cx, cy) — środek, `r` — promień. */
export function drawClinicSign(context, cx, cy, r) {
  ell(context, cx, cy, r, r, "#ffffff");
  ell(context, cx, cy, r * 0.86, r * 0.86, "#ffe3ea", 0);
  drawPlaster(context, cx, cy, r * 1.5, Math.PI / 4);
  drawPlaster(context, cx, cy, r * 1.5, -Math.PI / 4);
  heart(context, cx, cy, r * 0.26, "#ff6f91", LINE * 0.6);
  shine(context, cx - r * 0.5, cy - r * 0.55, r * 0.2, r * 0.09, -0.7, 0.8);
}

// Deska z dwoma gwoździami (zabite okno i drzwi).
function plank(context, cx, cy, length, angle) {
  context.save();
  context.translate(cx, cy);
  context.rotate(angle);
  roundRect(context, -length / 2, -0.07, length, 0.14, 0.04, CLINIC_COLORS.plank, LINE * 0.8);
  for (const side of [-1, 1]) ell(context, side * (length / 2 - 0.1), 0, 0.025, 0.025, "#8a5a3b", 0);
  context.restore();
}

// Okno przychodni: (cx, cy) — środek; otwarta — zasłonki i kwiatek, zamknięta — deski na krzyż.
function clinicWindow(context, cx, cy, open) {
  roundRect(context, cx - 0.52, cy - 0.5, 1.04, 1.0, 0.12, CLINIC_COLORS.trim);
  roundRect(context, cx - 0.41, cy - 0.39, 0.82, 0.78, 0.06, open ? CLINIC_COLORS.glass : "#8fa6b8", LINE * 0.8);
  if (open) {
    for (const side of [-1, 1])
      poly(
        context,
        [
          [cx + side * 0.41, cy - 0.39],
          [cx + side * 0.06, cy - 0.39],
          [cx + side * 0.41, cy + 0.12],
        ],
        "#ffd1de",
        LINE * 0.6,
      );
    roundRect(context, cx - 0.12, cy + 0.17, 0.24, 0.2, 0.04, "#e57a5c", LINE * 0.6);
    ell(context, cx, cy + 0.07, 0.1, 0.1, "#fff1a8", LINE * 0.6);
    ell(context, cx, cy + 0.07, 0.035, 0.035, "#f59e3b", 0);
    shine(context, cx - 0.24, cy + 0.22, 0.05, 0.02, -0.7, 0.8);
  } else {
    plank(context, cx, cy, 1.25, 0.5);
    plank(context, cx, cy, 1.25, -0.5);
  }
  roundRect(context, cx - 0.58, cy + 0.46, 1.16, 0.12, 0.05, "#ffffff", LINE * 0.8);
}

/**
 * Budynek Przychodni „Anty-Bul” na ulicy: (x, bottom) — lewy dolny róg, `w` — szerokość; `open` — otwarta (światło,
 * zasłonki, dzwonek), zamknięta — deski na krzyż i kartka „Wkrótce otwarcie”. → { roof, sign } (dach i znak [cx, cy, r]
 * — śnieg w render/town.js leży za znakiem).
 */
export function drawClinic(context, x, bottom, w = 5, { open = false } = {}) {
  const top = bottom - 3.4;
  const cx = x + w / 2;
  const roof = [
    [x - 0.05, top + 0.12],
    [cx, top - 1.2],
    [x + w + 0.05, top + 0.12],
  ];
  const sign = [cx, top - 0.5, 0.46];
  // Ściany: jasnoniebieskie z białym pasem na dole.
  roundRect(context, x + 0.15, top, w - 0.3, bottom - top, 0.08, CLINIC_COLORS.wall);
  roundRect(context, x + 0.15, bottom - 0.5, w - 0.3, 0.5, 0.06, "#ffffff", LINE * 0.8);
  // Dach z dachówką w falki, biały okap i okrągły znak na szczycie.
  poly(context, roof, CLINIC_COLORS.roof, LINE * 1.1);
  for (const [count, dy] of [
    [9, 0.1],
    [6, 0.42],
    [3, 0.74],
  ])
    for (let at = 0; at < count; at += 1)
      ell(context, cx + (at - (count - 1) / 2) * 0.46, top - dy, 0.18, 0.07, shade(CLINIC_COLORS.roof, 0.18), 0);
  roundRect(context, x - 0.08, top + 0.04, w + 0.16, 0.16, 0.07, "#ffffff", LINE * 0.8);
  drawClinicSign(context, ...sign);
  // Szyld z nazwą: duże „Anty-Bul”, nad nim małe „przychodnia”.
  roundRect(context, cx - 1.45, top + 0.3, 2.9, 0.82, 0.16, open ? CLINIC_COLORS.trim : "#ece6da", LINE);
  label(context, "przychodnia", cx, top + 0.46, 0.17, open ? "#7f768c" : "#a49cae");
  label(context, "Anty-Bul", cx, top + 0.8, 0.46, open ? "#d9486b" : "#8d8499");
  drawPlaster(context, cx + 1.36, top + 0.36, 0.42, 0.5);
  // Okna i drzwi z serduszkiem.
  clinicWindow(context, x + 0.98, bottom - 1.32, open);
  clinicWindow(context, x + w - 0.98, bottom - 1.32, open);
  roundRect(context, cx - 0.48, bottom - 1.86, 0.96, 1.86, 0.2, "#ffffff", LINE);
  roundRect(context, cx - 0.38, bottom - 1.76, 0.76, 1.76, 0.14, open ? CLINIC_COLORS.door : "#5f8f83", LINE * 0.8);
  roundRect(context, cx - 0.24, bottom - 1.6, 0.48, 0.5, 0.08, open ? "#fff3b0" : "#8fa6b8", LINE * 0.7);
  heart(context, cx, bottom - 1.36, 0.13, "#ff8fab", LINE * 0.6);
  if (open) {
    ell(context, cx + 0.26, bottom - 0.84, 0.05, 0.05, "#f4c542", LINE * 0.5);
    roundRect(context, cx - 0.3, bottom - 0.05, 0.6, 0.09, 0.03, "#ff9fb2", LINE * 0.6);
  } else {
    plank(context, cx, bottom - 0.72, 1.05, 0.45);
    plank(context, cx, bottom - 0.72, 1.05, -0.45);
    stroke(
      context,
      [
        [cx - 0.18, bottom - 0.92],
        [cx, bottom - 1.08],
        [cx + 0.18, bottom - 0.92],
      ],
      INK,
      0.025,
    );
    roundRect(context, cx - 0.42, bottom - 0.94, 0.84, 0.38, 0.06, "#fffaf2", LINE * 0.7);
    label(context, "Wkrótce", cx, bottom - 0.83, 0.12);
    label(context, "otwarcie", cx, bottom - 0.68, 0.12);
  }
  // Donice z ziołami po bokach drzwi.
  for (const side of [-1, 1]) {
    const px = cx + side * 0.78;
    for (const at of [-1, 0, 1])
      ell(context, px + at * 0.09, bottom - 0.42 - (at ? 0 : 0.08), 0.1, 0.12, "#7cc96a", LINE * 0.6);
    roundRect(context, px - 0.16, bottom - 0.34, 0.32, 0.34, 0.05, "#e57a5c", LINE * 0.8);
  }
  return { roof, sign };
}

// ---------- Lekarze ----------

// Skala lekarza (jak `s` u mieszkańców, trochę więksi — stoją na szerokich stanowiskach).
const S = 0.6;
// Pudełko obrazka lekarza (stopy w (0, 0)): miejsce na ogon pawia i bociana z długą szyją.
export const DOCTOR_BOX = Object.freeze({ left: 1.15, top: 2.15, width: 2.3, height: 2.3 });

// Biały fartuch na owalnym tułowiu: dwie poły, wycięcie z brzuszkiem `belly`, guziki i kieszonka.
function coat(context, x, y, s, belly) {
  ell(context, x, y - s * 0.6, s * 0.62, s * 0.64, CLINIC_COLORS.coat);
  poly(
    context,
    [
      [x - s * 0.3, y - s * 1.12],
      [x + s * 0.3, y - s * 1.12],
      [x, y - s * 0.62],
    ],
    belly,
    LINE * 0.7,
  );
  stroke(
    context,
    [
      [x, y - s * 0.62],
      [x, y + s * 0.02],
    ],
    INK,
    LINE * 0.6,
  );
  for (const at of [0.44, 0.24]) ell(context, x + s * 0.09, y - s * at, s * 0.035, s * 0.035, "#9fb7c9", LINE * 0.4);
  roundRect(context, x - s * 0.42, y - s * 0.5, s * 0.24, s * 0.2, s * 0.03, "#f4fbff", LINE * 0.6);
}

// Dwie stopy ptaka.
const feet = (context, x, y, s, color = "#f59e3b") => {
  for (const side of [-1, 1]) ell(context, x + side * s * 0.25, y - s * 0.04, s * 0.15, s * 0.075, color, LINE * 0.6);
};

/** Bulolog ogólny: puchacz z uszkami, siwymi brwiami i stetoskopem. */
function bulolog(context, x, y, pose) {
  const s = S * 1.08;
  feet(context, x, y, s);
  withBreath(context, x, y, pose, () => {
    coat(context, x, y, s, "#e9c99a");
    for (const side of [-1, 1]) owlWing(context, x, y, s, side, pose, "#8f6238");
    // Stetoskop na szyi.
    context.beginPath();
    context.moveTo(x - s * 0.34, y - s * 1.08);
    context.quadraticCurveTo(x - s * 0.3, y - s * 0.62, x + s * 0.08, y - s * 0.66);
    context.quadraticCurveTo(x + s * 0.34, y - s * 0.7, x + s * 0.34, y - s * 1.08);
    context.strokeStyle = "#5f5870";
    context.lineWidth = s * 0.055;
    context.stroke();
    ell(context, x - s * 0.02, y - s * 0.62, s * 0.1, s * 0.1, "#c9d3e0", LINE * 0.7);
    withTilt(context, x, y - s, pose, () => {
      const hy = y - s * 1.4;
      for (const side of [-1, 1])
        poly(
          context,
          [
            [x + side * s * 0.22, hy - s * 0.3],
            [x + side * s * 0.46, hy - s * 0.78],
            [x + side * s * 0.52, hy - s * 0.1],
          ],
          "#8f6238",
          LINE * 0.8,
        );
      ell(context, x, hy, s * 0.56, s * 0.48, "#b07a47");
      for (const side of [-1, 1]) {
        ell(context, x + side * s * 0.21, hy, s * 0.23, s * 0.23, "#d9b07e", 0);
        if (!pose.blink) ell(context, x + side * s * 0.21, hy, s * 0.15, s * 0.15, "#f4c542", LINE * 0.5);
        eye(context, x + side * s * 0.21, hy, s * 0.11, pose.blink);
        ell(context, x + side * s * 0.24, hy - s * 0.25, s * 0.17, s * 0.055, "#fffaf2", LINE * 0.5, side * 0.35);
      }
      beak(context, x, hy + s * 0.1, s * 0.08);
    });
  });
}

/** Dzupolog: dzięcioł w czerwonym czubku, z lusterkiem na czole i bardzo długim dziobem. */
function dzupolog(context, x, y, pose) {
  const s = S;
  feet(context, x, y, s, "#8f88a3");
  withBreath(context, x, y, pose, () => {
    coat(context, x, y, s, "#e8465a");
    for (const side of [-1, 1]) owlWing(context, x, y, s, side, pose, "#3f3a52");
    for (const dy of [0.72, 0.52]) ell(context, x - s * 0.57, y - s * dy, s * 0.09, s * 0.04, "#ffffff", 0, 0.25);
    withTilt(context, x, y - s, pose, () => {
      const hy = y - s * 1.4;
      // Czubek i głowa z białymi policzkami.
      for (const at of [-1, 0, 1])
        ell(context, x + at * s * 0.17, hy - s * 0.46, s * 0.13, s * 0.22, "#e8465a", LINE * 0.7, at * 0.4);
      ell(context, x, hy, s * 0.5, s * 0.46, "#3f3a52");
      for (const side of [-1, 1]) {
        ell(context, x + side * s * 0.22, hy + s * 0.04, s * 0.2, s * 0.26, "#ffffff", 0);
        eye(context, x + side * s * 0.2, hy - s * 0.02, s * 0.1, pose.blink);
      }
      // Długi dziób w bok.
      poly(
        context,
        [
          [x - s * 0.1, hy + s * 0.06],
          [x + s * 0.1, hy + s * 0.02],
          [x + s * 1.02, hy + s * 0.3],
          [x, hy + s * 0.28],
        ],
        "#f4b942",
        LINE * 0.8,
      );
      stroke(
        context,
        [
          [x + s * 0.02, hy + s * 0.16],
          [x + s * 0.86, hy + s * 0.27],
        ],
        "#c98a1e",
        s * 0.03,
      );
      // Opaska z lusterkiem.
      stroke(
        context,
        [
          [x - s * 0.46, hy - s * 0.2],
          [x, hy - s * 0.3],
          [x + s * 0.46, hy - s * 0.2],
        ],
        "#5f5870",
        s * 0.07,
      );
      ell(context, x, hy - s * 0.34, s * 0.17, s * 0.17, "#e6eef5", LINE * 0.8);
      ell(context, x, hy - s * 0.34, s * 0.05, s * 0.05, "#5f5870", 0);
      shine(context, x - s * 0.07, hy - s * 0.4, s * 0.05, s * 0.025, -0.6, 0.95);
    });
  });
}

/** Piórkolog: paw z rozłożonym ogonem w oczka i lusterkiem w skrzydle. */
function piorkolog(context, x, y, pose) {
  const s = S;
  // Ogon: wachlarz dziewięciu piór (kołysze się lekko z oddechem).
  for (let at = 0; at < 9; at += 1) {
    const angle = Math.PI * (1.02 + at * 0.12) + pose.breath * 0.012 * (at - 4);
    const tx = x + Math.cos(angle) * s * 1.32;
    const ty = y - s * 0.62 + Math.sin(angle) * s * 1.4;
    stroke(
      context,
      [
        [x, y - s * 0.55],
        [tx, ty],
      ],
      "#3a8f6a",
      s * 0.09,
    );
    ell(context, tx, ty, s * 0.25, s * 0.19, at % 2 ? "#7cc96a" : "#5fb98a", LINE * 0.8, angle);
    ell(context, tx, ty, s * 0.14, s * 0.11, "#f4c542", LINE * 0.4, angle);
    ell(context, tx, ty, s * 0.075, s * 0.065, "#3c6fd1", 0, angle);
  }
  feet(context, x, y, s, "#b99a78");
  withBreath(context, x, y, pose, () => {
    coat(context, x, y, s, "#3c8fd1");
    for (const side of [-1, 1]) owlWing(context, x, y, s, side, pose, "#2f79b8");
    // Lusterko w lewym skrzydle.
    roundRect(context, x - s * 0.66, y - s * 0.56, s * 0.07, s * 0.3, s * 0.03, "#ff8fab", LINE * 0.6);
    ell(context, x - s * 0.625, y - s * 0.72, s * 0.17, s * 0.2, "#ff8fab", LINE * 0.7);
    ell(context, x - s * 0.625, y - s * 0.72, s * 0.11, s * 0.14, "#dff5fb", LINE * 0.4);
    shine(context, x - s * 0.66, y - s * 0.78, s * 0.04, s * 0.02, -0.7, 0.95);
    withTilt(context, x, y - s, pose, () => {
      const hy = y - s * 1.36;
      for (const at of [-1, 0, 1]) {
        stroke(
          context,
          [
            [x + at * s * 0.05, hy - s * 0.3],
            [x + at * s * 0.18, hy - s * 0.62],
          ],
          INK,
          s * 0.03,
        );
        ell(context, x + at * s * 0.18, hy - s * 0.64, s * 0.06, s * 0.06, "#5fd0c8", LINE * 0.5);
      }
      ell(context, x, hy, s * 0.4, s * 0.4, "#3c8fd1");
      for (const side of [-1, 1]) {
        ell(context, x + side * s * 0.17, hy - s * 0.02, s * 0.13, s * 0.16, "#ffffff", 0);
        eye(context, x + side * s * 0.17, hy - s * 0.01, s * 0.09, pose.blink);
        // Rzęsy eleganta.
        stroke(
          context,
          [
            [x + side * s * 0.24, hy - s * 0.12],
            [x + side * s * 0.34, hy - s * 0.18],
          ],
          INK,
          s * 0.03,
        );
      }
      beak(context, x, hy + s * 0.12, s * 0.08, "#f4c542");
    });
  });
}

/** Szponobul: bocian na długich czerwonych nogach (na prawej plaster), w miętowej kamizelce, z długim dziobem. */
function szponobul(context, x, y, pose) {
  const s = S * 0.86;
  const hip = y - s * 0.86;
  for (const side of [-1, 1]) {
    stroke(
      context,
      [
        [x + side * s * 0.2, hip],
        [x + side * s * 0.2, y - s * 0.05],
      ],
      INK,
      s * 0.17,
    );
    stroke(
      context,
      [
        [x + side * s * 0.2, hip],
        [x + side * s * 0.2, y - s * 0.05],
      ],
      "#f06a55",
      s * 0.09,
    );
    ell(context, x + side * s * 0.2, y - s * 0.44, s * 0.09, s * 0.08, "#f06a55", LINE * 0.6);
    ell(context, x + side * s * 0.26, y - s * 0.03, s * 0.2, s * 0.07, "#f06a55", LINE * 0.6);
  }
  drawPlaster(context, x + s * 0.2, y - s * 0.24, s * 0.36, 0.3);
  withBreath(context, x, hip, pose, () => {
    ell(context, x, hip - s * 0.42, s * 0.54, s * 0.52, "#ffffff");
    for (const side of [-1, 1]) {
      owlWing(context, x, hip + s * 0.14, s, side, pose, "#ffffff");
      if (side > 0 && pose.wave) continue;
      ell(context, x + side * s * 0.6, hip - s * 0.18, s * 0.13, s * 0.2, "#3f3a52", LINE * 0.6, side * 0.25);
    }
    roundRect(context, x - s * 0.32, hip - s * 0.78, s * 0.64, s * 0.62, s * 0.12, "#9fe0cc", LINE * 0.8);
    stroke(
      context,
      [
        [x, hip - s * 0.76],
        [x, hip - s * 0.18],
      ],
      INK,
      LINE * 0.6,
    );
    heart(context, x - s * 0.17, hip - s * 0.5, s * 0.07, "#ff8fab", LINE * 0.4);
    withTilt(context, x, hip - s * 0.8, pose, () => {
      roundRect(context, x - s * 0.13, hip - s * 1.3, s * 0.26, s * 0.6, s * 0.1, "#ffffff", LINE * 0.8);
      const hy = hip - s * 1.42;
      ell(context, x, hy, s * 0.36, s * 0.34, "#ffffff");
      poly(
        context,
        [
          [x - s * 0.1, hy + s * 0.06],
          [x + s * 0.12, hy + s * 0.04],
          [x + s * 0.88, hy + s * 0.56],
          [x + s * 0.02, hy + s * 0.26],
        ],
        "#f06a55",
        LINE * 0.8,
      );
      for (const side of [-1, 1]) {
        if (!pose.blink) ell(context, x + side * s * 0.16, hy - s * 0.04, s * 0.12, s * 0.12, "#3f3a52", 0);
        eye(context, x + side * s * 0.16, hy - s * 0.04, s * 0.085, pose.blink);
      }
      // Czepek lekarza.
      roundRect(context, x - s * 0.26, hy - s * 0.5, s * 0.52, s * 0.24, s * 0.08, "#ffffff", LINE * 0.8);
      heart(context, x, hy - s * 0.38, s * 0.07, "#ff6f91", LINE * 0.4);
    });
  });
}

/** Oczolog: mała sówka z koczkiem i w ogromnych okrągłych okularach. */
function oczolog(context, x, y, pose) {
  const s = S * 0.94;
  feet(context, x, y, s);
  withBreath(context, x, y, pose, () => {
    coat(context, x, y, s, "#efe2c8");
    for (const side of [-1, 1]) owlWing(context, x, y, s, side, pose, "#a88a6a");
    withTilt(context, x, y - s, pose, () => {
      const hy = y - s * 1.4;
      ell(context, x, hy - s * 0.54, s * 0.2, s * 0.17, "#8a6a4c", LINE * 0.8);
      stroke(
        context,
        [
          [x - s * 0.24, hy - s * 0.62],
          [x + s * 0.24, hy - s * 0.46],
        ],
        "#ff8fab",
        s * 0.05,
      );
      ell(context, x, hy, s * 0.58, s * 0.48, "#c4a582");
      // Okulary: wielkie szkła, w nich oczy powiększone dwa razy.
      for (const side of [-1, 1]) {
        ell(context, x + side * s * 0.3, hy, s * 0.31, s * 0.31, "#f4fbff", LINE * 1.7);
        if (!pose.blink) ell(context, x + side * s * 0.28, hy + s * 0.01, s * 0.21, s * 0.21, "#8fd0a8", LINE * 0.5);
        eye(context, x + side * s * 0.28, hy + s * 0.01, s * 0.15, pose.blink);
        shine(context, x + side * s * 0.3 - s * 0.13, hy - s * 0.17, s * 0.08, s * 0.035, -0.6, 0.95);
      }
      stroke(
        context,
        [
          [x - s * 0.04, hy - s * 0.03],
          [x + s * 0.04, hy - s * 0.03],
        ],
        INK,
        s * 0.07,
      );
      beak(context, x, hy + s * 0.2, s * 0.08);
    });
  });
}

/** Niekciej: nikt nie wie, co to jest — puchata kulka w szlafmycy, po oczy zawinięta w koc, na pufie. Nie macha. */
function niekciej(context, x, y, pose) {
  const s = S;
  // Pufa i kapcie.
  ell(context, x, y - s * 0.14, s * 0.86, s * 0.26, "#9b86c9");
  ell(context, x, y - s * 0.24, s * 0.78, s * 0.2, "#b7a3e0", LINE * 0.7);
  withBreath(context, x, y - s * 0.2, { ...pose, breath: pose.breath * 2 }, () => {
    // Puchata główka (nierówny brzeg z kępek).
    const hy = y - s * 1.02;
    for (let at = 0; at < 9; at += 1) {
      const angle = Math.PI * (1.0 + at / 8);
      ell(
        context,
        x + Math.cos(angle) * s * 0.44,
        hy + Math.sin(angle) * s * 0.4,
        s * 0.15,
        s * 0.14,
        "#cbbfd8",
        LINE * 0.8,
      );
    }
    ell(context, x, hy + s * 0.02, s * 0.5, s * 0.44, "#cbbfd8", 0);
    // Oczy na pół gwizdka (powieki do połowy; mrugnięcie trwa u niego dłużej, bo nie kce mu się otwierać).
    for (const side of [-1, 1]) {
      const ex = x + side * s * 0.19;
      if (pose.blink || pose.tilt) eye(context, ex, hy + s * 0.04, s * 0.12, true);
      else {
        eye(context, ex, hy + s * 0.04, s * 0.12);
        context.save();
        context.beginPath();
        context.rect(ex - s * 0.16, hy - s * 0.12, s * 0.32, s * 0.16);
        context.clip();
        ell(context, ex, hy + s * 0.04, s * 0.125, s * 0.125, "#b3a5c4", LINE * 0.5);
        context.restore();
        stroke(
          context,
          [
            [ex - s * 0.13, hy + s * 0.04],
            [ex + s * 0.13, hy + s * 0.04],
          ],
          INK,
          s * 0.035,
        );
      }
      // Worki pod oczami.
      context.beginPath();
      context.arc(ex, hy + s * 0.14, s * 0.1, 0.35, Math.PI - 0.35);
      context.strokeStyle = "#a292b8";
      context.lineWidth = s * 0.03;
      context.stroke();
    }
    // Szlafmyca z pomponem opadającym na bok.
    poly(
      context,
      [
        [x - s * 0.44, hy - s * 0.2],
        [x - s * 0.1, hy - s * 0.72],
        [x + s * 0.5, hy - s * 0.62],
        [x + s * 0.66, hy - s * 0.24],
        [x + s * 0.42, hy - s * 0.2],
      ],
      "#8fb8e8",
      LINE * 0.9,
    );
    for (const [dx, dy] of [
      [-0.08, -0.46],
      [0.2, -0.5],
      [0.12, -0.32],
    ])
      star(context, x + dx * s, hy + dy * s, s * 0.06, 5, 0.45, "#fff1a8", LINE * 0.3);
    roundRect(context, x - s * 0.5, hy - s * 0.27, s * 1.0, s * 0.15, s * 0.07, "#ffffff", LINE * 0.7);
    ell(context, x + s * 0.68, hy - s * 0.14, s * 0.12, s * 0.12, "#ffffff", LINE * 0.7);
    // Koc w kratę po samą brodę.
    context.beginPath();
    context.moveTo(x - s * 0.82, y - s * 0.2);
    context.bezierCurveTo(x - s * 0.86, y - s * 0.86, x - s * 0.4, y - s * 0.9, x, y - s * 0.76);
    context.bezierCurveTo(x + s * 0.4, y - s * 0.9, x + s * 0.86, y - s * 0.86, x + s * 0.82, y - s * 0.2);
    context.quadraticCurveTo(x, y + s * 0.06, x - s * 0.82, y - s * 0.2);
    context.closePath();
    context.fillStyle = "#e98aa0";
    context.fill();
    context.save();
    context.clip();
    for (const at of [-0.5, 0, 0.5]) {
      roundRect(context, x + at * s - s * 0.05, y - s, s * 0.1, s * 1.1, 0, "rgba(255, 246, 227, 0.75)", 0);
      roundRect(context, x - s, y - s * (0.42 - at * 0.42), s * 2, s * 0.09, 0, "rgba(155, 109, 219, 0.35)", 0);
    }
    context.restore();
    context.strokeStyle = INK;
    context.lineWidth = LINE;
    context.stroke();
  });
  for (const side of [-1, 1]) {
    ell(context, x + side * s * 0.3, y - s * 0.02, s * 0.2, s * 0.09, "#7fd0b8", LINE * 0.7);
    ell(context, x + side * s * 0.3, y - s * 0.07, s * 0.06, s * 0.05, "#ffffff", LINE * 0.4);
  }
}

const DOCTOR_ART = Object.freeze({ bulolog, dzupolog, piorkolog, szponobul, oczolog, niekciej });

/** Lekarz `id` od przodu; (x, y) — środek stóp, `pose` — poza (render/art/pose.js), `ground` — cień na podłodze. */
export function drawDoctor(context, id, x, y, pose = STILL, ground = true) {
  if (!DOCTOR_ART[id]) return;
  if (ground) shadow(context, x, y, S * (id === "niekciej" ? 0.95 : 0.68), S * 0.13);
  DOCTOR_ART[id](context, x, y, pose);
}

/** Bąbelki „z z z” nad Niekciejem (w klatce; `time` 0 — nieruchome). */
export function drawSnooze(context, x, y, time = 0) {
  for (let at = 0; at < 3; at += 1) {
    const rise = time ? (time * 0.22 + at / 3) % 1 : at / 3 + 0.1;
    context.save();
    context.globalAlpha *= Math.min(1, (1 - rise) * 2);
    label(
      context,
      "z",
      x + 0.42 + rise * 0.3 + Math.sin(rise * 7) * 0.05,
      y - 1.0 - rise * 0.75,
      0.14 + rise * 0.16,
      "#7a6aa8",
    );
    context.restore();
  }
}

/** Wykrzyknik nad lekarzem, do którego Sówka ma teraz sprawę: żółta tarcza (podskakuje w klatce). */
export function drawDoctorCall(context, cx, cy) {
  ell(context, cx, cy, 0.2, 0.2, "#fff1a8", LINE * 0.9);
  roundRect(context, cx - 0.032, cy - 0.12, 0.064, 0.14, 0.03, "#e8465a", 0);
  ell(context, cx, cy + 0.085, 0.036, 0.036, "#e8465a", 0);
}

/** Plasterek nad pacjentem na ulicy (dymek z plastrem; gdy lekarstwo gotowe — z serduszkiem). */
export function plasterMark(context, cx, cy, ready = false) {
  ell(context, cx, cy, 0.29, 0.29, ready ? "#ffe3ea" : "#fffaf2", LINE * 0.8);
  if (ready) {
    roundRect(context, cx - 0.1, cy - 0.09, 0.2, 0.26, 0.05, "#9fe0cc", LINE * 0.7);
    roundRect(context, cx - 0.06, cy - 0.18, 0.12, 0.1, 0.03, "#c98f55", LINE * 0.6);
    heart(context, cx, cy + 0.04, 0.06, "#ff6f91", LINE * 0.4);
  } else drawPlaster(context, cx, cy, 0.4, -0.6);
}

// ---------- Wnętrze ----------

// Tabliczka ze specjalnością nad stanowiskiem.
function nameplate(context, cx, y, title) {
  roundRect(context, cx - 0.92, y, 1.84, 0.36, 0.1, CLINIC_COLORS.trim, LINE * 0.8);
  label(context, title, cx, y + 0.19, 0.21);
}

// Plakat na ścianie: ramka z zawartością `paint(cx, cy)`.
function poster(context, cx, cy, w, h, fill, paint, angle = 0) {
  context.save();
  context.translate(cx, cy);
  context.rotate(angle);
  roundRect(context, -w / 2, -h / 2, w, h, 0.05, fill, LINE * 0.8);
  ell(context, 0, -h / 2 + 0.06, 0.035, 0.035, "#e8465a", LINE * 0.4);
  paint();
  context.restore();
}

/** Stanowisko lekarza `id` na tylnej ścianie: (cx) — środek; tabliczka i plakat (gdzie buli, dzioby, lusterko…). */
export function drawStation(context, id, cx) {
  nameplate(context, cx, 0.24, DOCTORS[id].title);
  const y = 1.36;
  if (id === "bulolog") {
    poster(context, cx, y, 1.1, 1.3, "#fffaf2", () => {
      ell(context, 0, 0.2, 0.26, 0.28, "#e8d6b5", LINE * 0.7);
      ell(context, 0, -0.18, 0.21, 0.18, "#e8d6b5", LINE * 0.7);
      for (const side of [-1, 1]) eye(context, side * 0.08, -0.18, 0.045);
      beak(context, 0, -0.13, 0.03);
      for (const [px, py] of [
        [-0.12, 0.26],
        [0.16, 0.06],
      ])
        drawPlaster(context, px, py, 0.18, 0.5);
      label(context, "gdzie buli?", 0, 0.55, 0.13);
    });
  } else if (id === "dzupolog") {
    poster(context, cx, y, 1.2, 1.3, "#e9f7e3", () => {
      for (const [at, color] of [
        [-0.36, "#f59e3b"],
        [-0.02, "#5f5870"],
        [0.3, "#f06a55"],
      ])
        poly(
          context,
          [
            [-0.4, at - 0.1],
            [-0.4, at + 0.12],
            [-0.05 + at * 0.6 + 0.35, at + 0.03],
          ],
          color,
          LINE * 0.7,
        );
      label(context, "myj dziób!", 0, 0.54, 0.13);
    });
  } else if (id === "piorkolog") {
    ell(context, cx, y - 0.05, 0.5, 0.64, "#f4c542");
    ell(context, cx, y - 0.05, 0.39, 0.53, "#dff5fb", LINE * 0.7);
    shine(context, cx - 0.16, y - 0.26, 0.13, 0.05, -0.8, 0.95);
    shine(context, cx - 0.05, y - 0.06, 0.07, 0.03, -0.8, 0.8);
    heart(context, cx, y - 0.68, 0.11, "#ff8fab", LINE * 0.6);
  } else if (id === "szponobul") {
    poster(context, cx, y, 1.1, 1.3, "#fff1e0", () => {
      for (const [px, py, angle] of [
        [-0.22, -0.3, -0.2],
        [0.18, -0.08, 0.2],
        [-0.2, 0.18, -0.2],
      ]) {
        context.save();
        context.translate(px, py);
        context.rotate(angle);
        for (const toe of [-0.6, 0, 0.6])
          stroke(
            context,
            [
              [0, 0.1],
              [Math.sin(toe) * 0.18, -0.12],
            ],
            "#f06a55",
            0.05,
          );
        context.restore();
      }
      label(context, "raz, dwa, bul", 0, 0.54, 0.13);
    });
  } else if (id === "oczolog") {
    poster(context, cx, y, 1.1, 1.3, "#ffffff", () => {
      label(context, "HU", 0, -0.32, 0.36);
      label(context, "H U H", 0, 0, 0.24);
      label(context, "u h u h u", 0, 0.24, 0.15);
      label(context, "to jest mrówka", 0, 0.42, 0.07);
      for (const at of [0, 1, 2]) ell(context, -0.07 + at * 0.05, 0.54, 0.022, 0.018, INK, 0);
    });
  } else if (id === "niekciej") {
    // Plakat wisi krzywo na jednej pinezce — nikt nie wie, co miało na nim być.
    poster(context, cx, y, 1.0, 1.2, "#f3edff", () => label(context, "?", 0, 0.05, 0.75, "#9b86c9"), 0.16);
  }
}

/** Rejestracja: lada (3 kafelki od `x`, `top` — dolna krawędź ściany), dzwonek, ulotki, tablica „Karta Pacjenta”. */
export function drawReception(context, x, top) {
  // Tablica na ścianie: sześć kółek na pieczątki.
  roundRect(context, x + 0.35, 0.95, 2.3, 1.35, 0.1, "#c98f55");
  roundRect(context, x + 0.45, 1.05, 2.1, 1.15, 0.05, "#fffaf2", LINE * 0.6);
  label(context, "Karta Pacjenta", x + 1.5, 1.25, 0.2);
  for (let at = 0; at < 6; at += 1) {
    const px = x + 0.85 + (at % 3) * 0.65;
    const py = 1.6 + Math.floor(at / 3) * 0.36;
    ell(context, px, py, 0.14, 0.14, at < 4 ? "#ffe3ea" : "#ffffff", LINE * 0.5);
    if (at < 4) heart(context, px, py, 0.07, "#ff6f91", 0);
  }
  shadow(context, x + 1.5, top + 0.98, 1.45, 0.08);
  roundRect(context, x + 0.1, top + 0.36, 2.8, 0.6, 0.08, "#ffffff");
  for (const px of [0.8, 1.5, 2.2])
    roundRect(context, x + px - 0.26, top + 0.5, 0.52, 0.36, 0.05, "#dff1fb", LINE * 0.5);
  heart(context, x + 1.5, top + 0.68, 0.1, "#ff8fab", LINE * 0.5);
  roundRect(context, x + 0.02, top + 0.24, 2.96, 0.16, 0.06, "#ffb3c4", LINE);
  // Dzwonek, ulotki i słoik z lizakami.
  ell(context, x + 0.5, top + 0.2, 0.16, 0.05, "#c9d3e0", LINE * 0.6);
  ell(context, x + 0.5, top + 0.12, 0.12, 0.1, "#f4c542", LINE * 0.7);
  ell(context, x + 0.5, top + 0.02, 0.03, 0.03, "#f4c542", LINE * 0.5);
  roundRect(context, x + 1.2, top - 0.02, 0.34, 0.24, 0.03, "#9fe0cc", LINE * 0.6);
  roundRect(context, x + 1.26, top - 0.1, 0.22, 0.2, 0.02, "#fffaf2", LINE * 0.5);
  roundRect(context, x + 2.2, top - 0.12, 0.36, 0.34, 0.08, "rgba(223, 245, 251, 0.9)", LINE * 0.7);
  for (const [at, color] of [
    [0, "#ff6f91"],
    [1, "#7cc96a"],
    [2, "#f4c542"],
  ]) {
    stroke(
      context,
      [
        [x + 2.28 + at * 0.1, top + 0.12],
        [x + 2.26 + at * 0.12, top - 0.18],
      ],
      "#ffffff",
      0.03,
    );
    ell(context, x + 2.26 + at * 0.12, top - 0.22, 0.07, 0.07, color, LINE * 0.5);
  }
}

/** Ławka poczekalni: (x, y) — lewy górny kafelek, `w` — szerokość; na niej gazetka i zapomniana skarpetka. */
export function drawWaitingBench(context, x, y, w, at = 0) {
  shadow(context, x + w / 2, y + 0.92, w / 2 - 0.1, 0.07);
  for (const px of [x + 0.3, x + w - 0.3])
    roundRect(context, px - 0.06, y + 0.6, 0.12, 0.32, 0.03, "#9fb7c9", LINE * 0.7);
  roundRect(context, x + 0.1, y + 0.12, w - 0.2, 0.26, 0.1, "#9fd9ef");
  roundRect(context, x + 0.06, y + 0.46, w - 0.12, 0.24, 0.1, "#b9e3f7");
  for (let seat = 1; seat < w; seat += 1)
    stroke(
      context,
      [
        [x + seat, y + 0.49],
        [x + seat, y + 0.67],
      ],
      "#7fb8d4",
      0.03,
    );
  if (at % 2) {
    // Zapomniana skarpetka w paski.
    roundRect(context, x + 2.2, y + 0.3, 0.16, 0.26, 0.05, "#ff9fb2", LINE * 0.6);
    roundRect(context, x + 2.2, y + 0.46, 0.3, 0.14, 0.06, "#ff9fb2", LINE * 0.6);
  } else {
    // Gazetka „Sowie Wieści”.
    context.save();
    context.translate(x + 0.75, y + 0.48);
    context.rotate(-0.12);
    roundRect(context, -0.26, -0.12, 0.52, 0.22, 0.02, "#fffaf2", LINE * 0.6);
    for (const line of [-0.05, 0.02]) roundRect(context, -0.2, line, 0.4, 0.025, 0.01, "#b9b0c4", 0);
    context.restore();
  }
}

/** Dyplom na ścianie (po DIPLOMA.cured wyleczonych pacjentach): (cx, cy) — środek; złota ramka i pieczęć. */
export function drawDiploma(context, cx, cy) {
  roundRect(context, cx - 0.42, cy - 0.32, 0.84, 0.64, 0.05, "#f4c542");
  roundRect(context, cx - 0.34, cy - 0.24, 0.68, 0.48, 0.03, "#fffaf2", LINE * 0.5);
  label(context, "DYPLOM", cx, cy - 0.12, 0.13);
  for (const line of [0, 0.07]) roundRect(context, cx - 0.22, cy + line - 0.02, 0.44, 0.025, 0.01, "#b9b0c4", 0);
  star(context, cx + 0.2, cy + 0.17, 0.11, 8, 0.7, "#ff6f91", LINE * 0.5);
  shine(context, cx - 0.33, cy - 0.27, 0.07, 0.02, 0, 0.8);
}
