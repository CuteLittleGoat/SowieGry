// Sowia Farma — pogoda na ekranie (Analiza 8, rozdz. 9.1; pełne efekty — etap F7): słońce — motyle; pochmurno — cienie
// chmur sunące po polu; deszcz — krople i rozbryzgi kółek na ziemi; burza — ciemniej, gęściej, rzadki błysk
// z błyskawicą w oddali; mgła — mgiełka i sunące pasma; wiatr — fruwające listki i smugi; upał — ciepły odcień i drgające
// powietrze; tęcza — łuki z iskierkami; śnieg — płatki i bielsze pole. Pora dnia jako dekoracja (niebo robi się
// popołudniowe, potem wieczorne w miarę zrobionych czynności — rozdz. 5.1, decyzja 3). Cząsteczki w stałych tablicach
// (bez tworzenia obiektów w klatce), liczba zależna od automatu płynności i „Efektów”; przy ograniczonym ruchu — bez
// ruchu (statyczny obraz: odcień, kilka płatków, tęcza). Rysowanie w jednostkach świata w prostokącie widoku `rect`
// ({ x, y, w, h }).
import { INK, LINE, TAU, leaf, poly, star } from "./art/kit.js";

const RAIN = { deszcz: 60, burza: 110 };
const SNOW = 50;
const LEAVES = 14;
const BUTTERFLIES = 3;
const LEAF_COLORS = Object.freeze(["#7cc96a", "#b5d65a", "#f4c542", "#e8a04a"]);
const BUTTERFLY_COLORS = Object.freeze(["#ff9fb2", "#ffd43b", "#b48ce0"]);
const RAINBOW = Object.freeze(["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#9775fa"]);
// Pogody, które się ruszają (wtedy gra rysuje klatki także w spokoju — 12 na sekundę).
export const MOVING_WEATHER = Object.freeze([
  "deszcz",
  "burza",
  "snieg",
  "wiatr",
  "slonce",
  "pochmurno",
  "mgla",
  "upal",
]);

/** Ułamek z przedziału 0–1 (także dla liczb ujemnych). */
const fract = (value) => value - Math.floor(value);

/** Motyl: dwa skrzydła (machają — `flap` 0–1) i tułowie; (x, y) — środek, `r` — rozpiętość w kafelkach. */
export function drawButterfly(context, x, y, r, color, flap) {
  const open = 0.25 + 0.75 * flap;
  context.save();
  context.translate(x, y);
  for (const side of [-1, 1]) {
    context.save();
    context.scale(side * open, 1);
    context.beginPath();
    context.ellipse(r * 0.45, -r * 0.2, r * 0.45, r * 0.34, -0.4, 0, TAU);
    context.ellipse(r * 0.36, r * 0.28, r * 0.3, r * 0.22, 0.4, 0, TAU);
    context.fillStyle = color;
    context.fill();
    context.lineWidth = LINE * 0.5;
    context.strokeStyle = INK;
    context.stroke();
    context.restore();
  }
  context.beginPath();
  context.ellipse(0, 0, r * 0.08, r * 0.38, 0, 0, TAU);
  context.fillStyle = INK;
  context.fill();
  context.restore();
}

/** Błyskawica (zygzak) w oddali — przy błysku burzy. */
function lightning(context, x, y, h) {
  poly(
    context,
    [
      [x, y],
      [x + h * 0.16, y],
      [x + h * 0.06, y + h * 0.42],
      [x + h * 0.22, y + h * 0.42],
      [x - h * 0.06, y + h],
      [x + h * 0.02, y + h * 0.55],
      [x - h * 0.12, y + h * 0.55],
    ],
    "#fff3a8",
    LINE * 0.6,
  );
}

// Warstwa pogody: cząsteczki w stałych tablicach (położenie 0–1 w widoku), `update(dt, pogoda)` i `draw(...)`.
export function createWeatherLayer({ random = Math.random, max = 140 } = {}) {
  const px = new Float32Array(max);
  const py = new Float32Array(max);
  const speed = new Float32Array(max);
  let seeded = "";

  // Losowe położenia i prędkości cząsteczek (od nowa przy zmianie rozmiaru widoku).
  function seed(rect) {
    for (let index = 0; index < max; index += 1) {
      px[index] = random();
      py[index] = random();
      speed[index] = 0.6 + random() * 0.6;
    }
    seeded = `${Math.round(rect.w)}x${Math.round(rect.h)}`;
  }

  return {
    /** Czy pogoda się rusza (wtedy klatki rysujemy także w spokoju). */
    animated: (weather, reduced) => !reduced && MOVING_WEATHER.includes(weather),
    update(dt, weather) {
      if (weather in RAIN || weather === "snieg") {
        const fall = weather === "snieg" ? 0.08 : 0.9;
        for (let index = 0; index < max; index += 1) {
          py[index] += dt * fall * speed[index];
          if (weather === "snieg") px[index] += Math.sin(py[index] * 12 + index) * dt * 0.01;
          if (py[index] > 1) {
            py[index] -= 1;
            px[index] = random();
          }
        }
      } else if (weather === "wiatr") {
        // Listki lecą w prawo i lekko falują; po wyjściu z ekranu wracają z lewej.
        for (let index = 0; index < LEAVES; index += 1) {
          px[index] += dt * 0.22 * speed[index];
          py[index] += Math.sin(px[index] * 9 + index) * dt * 0.05;
          if (px[index] > 1.05) {
            px[index] = -0.05;
            py[index] = random();
          }
        }
      }
    },
    draw(context, rect, weather, { time = 0, density = 1, reduced = false, evening = 0 } = {}) {
      if (!seeded) seed(rect);
      const { x, y, w, h } = rect;
      const t = reduced ? 0 : time;
      if (weather in RAIN) {
        context.fillStyle = weather === "burza" ? "rgba(59, 47, 74, 0.22)" : "rgba(59, 47, 74, 0.12)";
        context.fillRect(x, y, w, h);
        const count = reduced ? 0 : Math.round(RAIN[weather] * density);
        context.strokeStyle = "rgba(223, 245, 251, 0.75)";
        context.lineWidth = 0.035;
        context.beginPath();
        for (let index = 0; index < Math.min(count, max); index += 1) {
          const dx = x + px[index] * w;
          const dy = y + py[index] * h;
          context.moveTo(dx, dy);
          context.lineTo(dx - 0.08, dy + 0.35);
        }
        context.stroke();
        // Rozbryzgi: kółka rozchodzące się na ziemi w stałych miejscach (każde w swoim rytmie).
        if (!reduced) {
          context.strokeStyle = "rgba(223, 245, 251, 0.7)";
          context.lineWidth = 0.025;
          const splashes = Math.round(12 * density);
          for (let index = 0; index < splashes; index += 1) {
            const phase = fract(t * 1.4 + speed[index + 70] * 3);
            context.globalAlpha = 1 - phase;
            context.beginPath();
            context.ellipse(
              x + px[index + 70] * w,
              y + py[index + 70] * h,
              0.05 + phase * 0.16,
              0.02 + phase * 0.06,
              0,
              0,
              TAU,
            );
            context.stroke();
          }
          context.globalAlpha = 1;
        }
        if (weather === "burza" && !reduced && t % 7 < 0.12) {
          context.fillStyle = "rgba(255, 255, 255, 0.35)";
          context.fillRect(x, y, w, h);
          lightning(context, x + w * (0.2 + fract(Math.floor(t / 7) * 0.37) * 0.6), y + 0.2, Math.min(2.2, h * 0.3));
        }
      } else if (weather === "snieg") {
        context.fillStyle = "rgba(255, 255, 255, 0.16)";
        context.fillRect(x, y, w, h);
        const count = reduced ? 12 : Math.round(SNOW * density);
        context.fillStyle = "#ffffff";
        for (let index = 0; index < Math.min(count, max); index += 1) {
          context.beginPath();
          context.arc(x + px[index] * w, y + py[index] * h, 0.05 + speed[index] * 0.03, 0, TAU);
          context.fill();
        }
      } else if (weather === "mgla") {
        const gradient = context.createLinearGradient(0, y, 0, y + h);
        gradient.addColorStop(0, "rgba(255, 255, 255, 0.5)");
        gradient.addColorStop(0.6, "rgba(255, 255, 255, 0.2)");
        gradient.addColorStop(1, "rgba(255, 255, 255, 0.35)");
        context.fillStyle = gradient;
        context.fillRect(x, y, w, h);
        // Sunące pasma mgły (szerokie, miękkie elipsy).
        context.fillStyle = "rgba(255, 255, 255, 0.22)";
        for (let band = 0; band < 4; band += 1) {
          const bx = x - 3 + fract(t * 0.012 * (band + 1) + band * 0.31) * (w + 6);
          context.beginPath();
          context.ellipse(bx, y + h * (0.2 + band * 0.22), 3.2, 0.45, 0, 0, TAU);
          context.fill();
        }
      } else if (weather === "upal") {
        context.fillStyle = "rgba(255, 157, 77, 0.12)";
        context.fillRect(x, y, w, h);
        // Drgające powietrze: falujące, wznoszące się smugi.
        if (!reduced) {
          context.strokeStyle = "rgba(255, 255, 255, 0.22)";
          context.lineWidth = 0.04;
          for (let index = 0; index < 7; index += 1) {
            const sx = x + px[index] * w;
            const sy = y + h - fract(t * 0.08 + py[index]) * (h + 1);
            context.beginPath();
            for (let step = 0; step <= 8; step += 1) {
              const wx = sx + Math.sin(step * 0.9 + t * 3 + index) * 0.08;
              const wy = sy - step * 0.12;
              if (step) context.lineTo(wx, wy);
              else context.moveTo(wx, wy);
            }
            context.stroke();
          }
        }
      } else if (weather === "pochmurno") {
        context.fillStyle = "rgba(125, 117, 144, 0.08)";
        context.fillRect(x, y, w, h);
        // Cienie chmur sunące powoli po polu.
        context.fillStyle = "rgba(59, 47, 74, 0.08)";
        for (let index = 0; index < 3; index += 1) {
          const cx = x - 3 + fract(t * 0.01 + index * 0.37) * (w + 6);
          const cy = y + h * (0.25 + index * 0.27);
          context.beginPath();
          context.ellipse(cx, cy, 2.2, 1.1, 0, 0, TAU);
          context.ellipse(cx + 1.4, cy + 0.3, 1.5, 0.9, 0, 0, TAU);
          context.fill();
        }
      } else if (weather === "wiatr") {
        // Smugi wiatru i fruwające listki.
        if (!reduced) {
          context.strokeStyle = "rgba(255, 255, 255, 0.4)";
          context.lineWidth = 0.035;
          for (let index = 0; index < 5; index += 1) {
            const sx = x - 1.5 + fract(t * 0.18 + index * 0.23) * (w + 3);
            const sy = y + h * (0.12 + index * 0.19);
            context.beginPath();
            context.moveTo(sx, sy);
            context.quadraticCurveTo(sx + 0.6, sy - 0.18, sx + 1.2, sy);
            context.stroke();
          }
        }
        const count = reduced ? 0 : Math.round(LEAVES * Math.max(0.5, density));
        for (let index = 0; index < Math.min(count, LEAVES); index += 1) {
          leaf(
            context,
            x + px[index] * w,
            y + py[index] * h,
            0.2,
            0.08,
            1.2 + Math.sin(t * 4 + index) * 0.8,
            LEAF_COLORS[index % LEAF_COLORS.length],
            { vein: false, lw: LINE * 0.6 },
          );
        }
      } else if (weather === "slonce") {
        // Motyle krążą nad polem (każdy po swojej pętli).
        if (!reduced) {
          for (let index = 0; index < BUTTERFLIES; index += 1) {
            const k = t * (0.18 + index * 0.05) + index * 2.1;
            const bx = x + w * (0.5 + 0.38 * Math.sin(k) * Math.cos(k * 0.7 + index));
            const by = y + h * (0.45 + 0.3 * Math.sin(k * 1.3 + index * 0.8));
            drawButterfly(
              context,
              bx,
              by,
              0.16,
              BUTTERFLY_COLORS[index % BUTTERFLY_COLORS.length],
              Math.abs(Math.sin(t * 9 + index)),
            );
          }
        }
      } else if (weather === "tecza") {
        context.lineWidth = 0.12;
        RAINBOW.forEach((color, at) => {
          context.strokeStyle = color;
          context.globalAlpha = 0.35;
          context.beginPath();
          context.arc(x + w / 2, y + h * 0.55, w * 0.55 - at * 0.12, Math.PI * 1.08, Math.PI * 1.92);
          context.stroke();
        });
        context.globalAlpha = 0.8;
        for (let index = 0; index < 5; index += 1) {
          const angle = Math.PI * (1.15 + index * 0.17);
          const radius = w * 0.55 - 0.3;
          star(
            context,
            x + w / 2 + Math.cos(angle) * radius,
            y + h * 0.55 + Math.sin(angle) * radius,
            0.09,
            4,
            0.4,
            "#ffffff",
            0,
          );
        }
        context.globalAlpha = 1;
      }
      // Pora dnia (tylko wygląd, bez limitu): popołudnie → wieczór.
      if (evening > 0) {
        context.fillStyle = `rgba(255, 140, 90, ${0.16 * Math.min(1, evening)})`;
        context.fillRect(x, y, w, h);
        if (evening > 0.6) {
          context.fillStyle = `rgba(60, 50, 120, ${0.18 * (evening - 0.6) * 2.5})`;
          context.fillRect(x, y, w, h);
        }
      }
    },
  };
}
