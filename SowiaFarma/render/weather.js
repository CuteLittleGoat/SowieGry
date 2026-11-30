// Sowia Farma — pogoda na ekranie (Analiza 8, rozdz. 9.1; etap F2 — prosty wygląd, pełne efekty w F7): krople deszczu
// (burza — gęściej i z rzadkim błyskiem w oddali), płatki śniegu, mgiełka, falujące powietrze upału (lekki ciepły kolor),
// tęcza, chmury i pora dnia jako dekoracja (niebo robi się popołudniowe, potem wieczorne w miarę zrobionych czynności —
// rozdz. 5.1, decyzja 3). Cząsteczki pogody w stałych tablicach, liczba zależna od automatu płynności i „Efektów”.
// Rysowanie w jednostkach świata w prostokącie widoku `rect` ({ x, y, w, h }).

const RAIN = { deszcz: 60, burza: 110 };
const SNOW = 50;

export function createWeatherLayer({ random = Math.random, max = 140 } = {}) {
  const px = new Float32Array(max);
  const py = new Float32Array(max);
  const speed = new Float32Array(max);
  let seeded = "";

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
    animated: (weather, reduced) => !reduced && (weather in RAIN || weather === "snieg"),
    update(dt, weather) {
      if (!(weather in RAIN) && weather !== "snieg") return;
      const fall = weather === "snieg" ? 0.08 : 0.9;
      for (let index = 0; index < max; index += 1) {
        py[index] += dt * fall * speed[index];
        if (weather === "snieg") px[index] += Math.sin(py[index] * 12 + index) * dt * 0.01;
        if (py[index] > 1) {
          py[index] -= 1;
          px[index] = random();
        }
      }
    },
    draw(context, rect, weather, { time = 0, density = 1, reduced = false, evening = 0 } = {}) {
      if (!seeded) seed(rect);
      const { x, y, w, h } = rect;
      if (weather in RAIN) {
        context.fillStyle = "rgba(59, 47, 74, 0.12)";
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
        if (weather === "burza" && !reduced && time % 7 < 0.12) {
          context.fillStyle = "rgba(255, 255, 255, 0.35)";
          context.fillRect(x, y, w, h);
        }
      } else if (weather === "snieg") {
        context.fillStyle = "rgba(255, 255, 255, 0.12)";
        context.fillRect(x, y, w, h);
        const count = reduced ? 12 : Math.round(SNOW * density);
        context.fillStyle = "#ffffff";
        for (let index = 0; index < Math.min(count, max); index += 1) {
          context.beginPath();
          context.arc(x + px[index] * w, y + py[index] * h, 0.05 + speed[index] * 0.03, 0, Math.PI * 2);
          context.fill();
        }
      } else if (weather === "mgla") {
        const gradient = context.createLinearGradient(0, y, 0, y + h);
        gradient.addColorStop(0, "rgba(255, 255, 255, 0.55)");
        gradient.addColorStop(0.6, "rgba(255, 255, 255, 0.25)");
        gradient.addColorStop(1, "rgba(255, 255, 255, 0.4)");
        context.fillStyle = gradient;
        context.fillRect(x, y, w, h);
      } else if (weather === "upal") {
        context.fillStyle = "rgba(255, 157, 77, 0.12)";
        context.fillRect(x, y, w, h);
      } else if (weather === "pochmurno") {
        context.fillStyle = "rgba(125, 117, 144, 0.1)";
        context.fillRect(x, y, w, h);
      } else if (weather === "tecza") {
        const colors = ["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#9775fa"];
        context.lineWidth = 0.12;
        colors.forEach((color, at) => {
          context.strokeStyle = color;
          context.globalAlpha = 0.35;
          context.beginPath();
          context.arc(x + w / 2, y + h * 0.55, w * 0.55 - at * 0.12, Math.PI * 1.08, Math.PI * 1.92);
          context.stroke();
        });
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
