// Sowie Ogrody — rysunki roślin w ogrodzie (uwaga O10, 2026-11-15: „rośliny od monstery do drzewka złotych liści
// miały swoje własne tekstury tak jak pozostałe i aby się nie powtarzały”). Każdy gatunek ma własny kształt
// (`plant.shape` w config.js) i żaden kształt się nie powtarza. Do uwagi O10 jedenaście pierwszych roślin rysował
// render.js jednakowo (liście-elipsy w kolorze gatunku), a kształty roślin rozdziałów 7–14 były w decor.js — część
// z nich wspólna (palma i daktylowiec, bambus i lawenda, sakura, klon i ostrokrzew, grzybienie i wiktoria).
//
// `createPlantShapes(context)[shape](roślina, x, top, skala, etap, czas)` rysuje koronę rośliny nad doniczką (doniczkę
// rysuje render.js): `x` — środek doniczki, `top` — jej górna krawędź (piksele CSS), `skala` — `plantScale` z shelf.js,
// `etap` 1–5 (kamienie milowe: roślina większa i bujniejsza, przybywa kwiatów i owoców), `czas` w s (kołysanie,
// migotanie, mruganie). Kolory z rośliny: `color` — główny, `accent` — drugi (kwiat, owoce, pień, żyłki).

const TAU = Math.PI * 2;

// Kolor `#rrggbb` → [r, g, b] (zapamiętane — kolory roślin powtarzają się w każdej klatce).
const CHANNELS = new Map();
// Kanały koloru z pamięci (liczone raz na kolor).
function channels(hex) {
  let value = CHANNELS.get(hex);
  if (!value) {
    const number = Number.parseInt(hex.slice(1, 7), 16);
    value = [(number >> 16) & 255, (number >> 8) & 255, number & 255];
    CHANNELS.set(hex, value);
  }
  return value;
}

// Kontur liścia monstery (jednostka: długość liścia; nasada przy ogonku w (0, 0), czubek w (0, −1)): serce z dwoma
// płatami poniżej nasady i wcięciami od brzegu w stronę nerwu — prostopadle do nerwu, lekko w dół, jak w prawdziwym
// liściu. `slits` — wysokości wcięć (0 — nasada, 1 — czubek), po obu stronach. Liczony raz, przy wczytaniu modułu.
function monsteraOutline(slits) {
  // Połowa szerokości liścia na wysokości `v` (elipsa przesunięta ku czubkowi).
  const half = (v) => 0.5 * Math.sqrt(Math.max(0, 1 - ((v - 0.42) / 0.58) ** 2));
  const gap = 0.03;
  const right = [];
  for (let index = 0; index <= 24; index += 1) {
    const v = 1 - (index / 24) * 1.13;
    if (!slits.some((slit) => Math.abs(v - slit) < gap * 1.5)) right.push([v, half(v), -v]);
  }
  for (const slit of slits) {
    right.push([slit + gap, half(slit + gap), -(slit + gap)]);
    right.push([slit, half(slit) * 0.3, -(slit - 0.08)]);
    right.push([slit - gap, half(slit - gap), -(slit - gap)]);
  }
  // Wierzchołek wcięcia (środkowy punkt) ma `v` równe wysokości wcięcia — przy sortowaniu stoi między brzegami.
  right.sort((a, b) => b[0] - a[0]);
  const side = right.map(([, x, y]) => [x, y]);
  return [...side, [0, -0.03], ...side.map(([x, y]) => [-x, y]).reverse()];
}

const MONSTERA_YOUNG = Object.freeze(monsteraOutline([0.36, 0.62]));
const MONSTERA_OLD = Object.freeze(monsteraOutline([0.24, 0.45, 0.66]));

// Kolory tęczy (Tęczowy tulipan) i czerni jagód.
const RAINBOW = Object.freeze(["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#9775fa"]);

// Rysunki koron wszystkich gatunków (opis na początku pliku) na wspólnych pomocnikach: odcienie, liście, kwiaty,
// poświaty.
export function createPlantShapes(context) {
  const shades = new Map();

  // Odcień koloru: `amount` > 0 — jaśniejszy (w stronę bieli), < 0 — ciemniejszy (w stronę czerni); zapamiętany.
  function shade(hex, amount) {
    const key = `${hex}|${amount}`;
    let value = shades.get(key);
    if (!value) {
      const target = amount > 0 ? 255 : 0;
      const [r, g, b] = channels(hex).map((part) => Math.round(part + (target - part) * Math.abs(amount)));
      value = `rgb(${r}, ${g}, ${b})`;
      shades.set(key, value);
    }
    return value;
  }
  // Kolor z przezroczystością (0–1) jako rgba().
  const rgba = (hex, alpha) => `rgba(${channels(hex).join(", ")}, ${Math.max(0, Math.min(1, alpha))})`;

  // Kołysanie (rad) i mrugnięcie (co ok. 4,2 s, przez 0,15 s; `offset` — przesunięcie w czasie).
  const sway = (time, x, index = 0) => Math.sin(time * 1.6 + index + x) * 0.05;
  const blinking = (time, offset = 0) => (((time + offset) % 4.2) + 4.2) % 4.2 < 0.15;

  // Punkt w układzie obróconym o `angle` (0 — w górę, dodatni — w prawo) i przeskalowanym o `size`.
  const turn = (x, y, angle, size) => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return (lx, ly) => [x + (lx * cos - ly * sin) * size, y + (lx * sin + ly * cos) * size];
  };

  // ---------- Ścieżki (wiele kształtów w jednym wypełnieniu) ----------

  // Nowa ścieżka z kolorem wypełnienia.
  function begin(color) {
    context.fillStyle = color;
    context.beginPath();
  }
  // Elipsa dodana do bieżącej ścieżki (promienie co najmniej 0,5 px); circlePath, ellipse i circle to skróty.
  function ellipsePath(x, y, rx, ry, angle = 0) {
    const safeX = Math.max(0.5, rx);
    context.moveTo(x + Math.cos(angle) * safeX, y + Math.sin(angle) * safeX);
    context.ellipse(x, y, safeX, Math.max(0.5, ry), angle, 0, TAU);
  }
  const circlePath = (x, y, radius) => ellipsePath(x, y, radius, radius);
  function ellipse(x, y, rx, ry, angle = 0) {
    context.beginPath();
    ellipsePath(x, y, rx, ry, angle);
    context.fill();
  }
  const circle = (x, y, radius) => ellipse(x, y, radius, radius);
  // Liść od nasady (x, y) w kierunku `angle`: długość `length`, szerokość `width`.
  function leafPath(x, y, length, width, angle) {
    const dx = Math.sin(angle);
    const dy = -Math.cos(angle);
    const mx = x + dx * length * 0.45;
    const my = y + dy * length * 0.45;
    const nx = Math.cos(angle) * width;
    const ny = Math.sin(angle) * width;
    context.moveTo(x, y);
    context.quadraticCurveTo(mx + nx, my + ny, x + dx * length, y + dy * length);
    context.quadraticCurveTo(mx - nx, my - ny, x, y);
  }
  // Wielokąt dodany do bieżącej ścieżki.
  function polygonPath(points) {
    context.moveTo(points[0][0], points[0][1]);
    for (let index = 1; index < points.length; index += 1) context.lineTo(points[index][0], points[index][1]);
    context.closePath();
  }
  // Kontur (tablica punktów w jednostkach) w miejscu (x, y), obrócony i przeskalowany.
  function outlinePath(points, x, y, size, angle) {
    const at = turn(x, y, angle, size);
    polygonPath(points.map(([lx, ly]) => at(lx, ly)));
  }
  // Gwiazdka o `points` ramionach (promień zewnętrzny `radius`, wewnętrzny `radius` × `inner`).
  function starPath(x, y, radius, points = 5, inner = 0.45, rotation = -Math.PI / 2) {
    const corners = [];
    for (let index = 0; index < points * 2; index += 1) {
      const angle = rotation + (index * Math.PI) / points;
      const r = index % 2 ? radius * inner : radius;
      corners.push([x + Math.cos(angle) * r, y + Math.sin(angle) * r]);
    }
    polygonPath(corners);
  }

  // ---------- Linie ----------

  // Styl linii: kolor, grubość (co najmniej 0,6 px), zaokrąglone końce.
  function stroke(color, width) {
    context.strokeStyle = color;
    context.lineWidth = Math.max(0.6, width);
    context.lineCap = "round";
    context.lineJoin = "round";
  }
  // Prosta linia (łodyga, gałązka).
  function line(x0, y0, x1, y1, color, width) {
    stroke(color, width);
    context.beginPath();
    context.moveTo(x0, y0);
    context.lineTo(x1, y1);
    context.stroke();
  }
  // Linia wygięta (krzywa kwadratowa) — łodygi i pędy.
  function curve(x0, y0, cx, cy, x1, y1, color, width) {
    stroke(color, width);
    context.beginPath();
    context.moveTo(x0, y0);
    context.quadraticCurveTo(cx, cy, x1, y1);
    context.stroke();
  }
  // Punkt i kierunek (kąt: 0 — w górę) na krzywej kwadratowej (p0, p1, p2) dla t 0–1.
  function onCurve(p0, p1, p2, t) {
    const u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
    const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
    const dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
    return { x, y, angle: Math.atan2(dx, -dy) };
  }

  // Poświata: gradient radialny (kolor → przezroczystość) o promieniu 1 wokół (0, 0), tworzony raz na kolor;
  // rysowany po przesunięciu i przeskalowaniu (gradient podąża za przekształceniem), siła przez `globalAlpha`.
  const halos = new Map();
  function halo(x, y, radius, color, alpha) {
    let gradient = halos.get(color);
    if (!gradient) {
      gradient = context.createRadialGradient(0, 0, 0, 0, 0, 1);
      gradient.addColorStop(0, rgba(color, 1));
      gradient.addColorStop(1, rgba(color, 0));
      halos.set(color, gradient);
    }
    context.save();
    context.translate(x, y);
    context.scale(Math.max(1, radius), Math.max(1, radius));
    context.globalAlpha = Math.max(0, Math.min(1, alpha));
    context.fillStyle = gradient;
    circle(0, 0, 1);
    context.restore();
  }
  // Iskierka (czteroramienna gwiazdka) migocząca w czasie.
  function sparkle(x, y, radius, color, time, offset = 0) {
    const twinkle = 0.5 + 0.5 * Math.sin(time * 3 + offset);
    context.globalAlpha = 0.3 + 0.7 * twinkle;
    context.fillStyle = color;
    context.beginPath();
    starPath(x, y, radius * (0.6 + 0.4 * twinkle), 4, 0.28, 0);
    context.fill();
    context.globalAlpha = 1;
  }
  // Oko (biała gałka, źrenica patrzy w bok `look` −1…1); w mrugnięciu — kreska.
  function eye(x, y, radius, look, closed, iris = null) {
    if (closed) {
      line(x - radius, y, x + radius, y, "#3b2f4a", Math.max(0.8, radius * 0.4));
      return;
    }
    context.fillStyle = "#ffffff";
    circle(x, y, radius);
    if (iris) {
      context.fillStyle = iris;
      circle(x + look * radius * 0.25, y, radius * 0.7);
    }
    context.fillStyle = "#2b2233";
    circle(x + look * radius * 0.3, y, radius * 0.45);
    context.fillStyle = "#ffffff";
    circle(x + look * radius * 0.3 - radius * 0.15, y - radius * 0.18, radius * 0.15);
  }
  // Rozmieszczenie „po złotym kącie” — i-ty punkt z n w elipsie (rx, ry): równomiernie, bez losowania.
  function spiralPoint(index, count, rx, ry) {
    const radius = Math.sqrt((index + 0.5) / count);
    const angle = index * 2.39996;
    return [Math.cos(angle) * radius * rx, Math.sin(angle) * radius * ry];
  }

  // Liście monstery na ogonkach: wachlarz `count` liści (wspólny dla Monstery i Mutanta monstery).
  function monsteraLeaves(x, top, s, stage, time, count, size) {
    const leaves = [];
    for (let index = 0; index < count; index += 1) {
      const spread = count > 1 ? index / (count - 1) - 0.5 : 0;
      const angle = spread * 2.3 + sway(time, x, index);
      const reach = (9 + stage * 3.2) * s * (0.75 + 0.25 * ((index * 7) % 3) * 0.5);
      leaves.push({
        bx: x + Math.sin(angle) * reach,
        by: top - Math.cos(angle) * reach,
        tilt: angle * 1.25,
        size: size * (0.85 + 0.15 * ((index * 5) % 3)),
      });
    }
    // Tylne liście (wyżej) najpierw, przednie (niżej, z boków) na wierzchu.
    return leaves.sort((a, b) => a.by - b.by);
  }

  // Liść strzałkowaty alokazji (nasada — wcięcie między płatami, w (x, y); czubek w kierunku `angle`).
  function arrowLeafPath(x, y, size, angle) {
    const at = turn(x, y, angle, size);
    const go = (control, end) => context.quadraticCurveTo(...at(...control), ...at(...end));
    context.moveTo(...at(0, -1));
    go([0.34, -0.72], [0.42, -0.36]);
    go([0.5, 0.06], [0.3, 0.3]);
    go([0.14, 0.24], [0, 0.04]);
    go([-0.14, 0.24], [-0.3, 0.3]);
    go([-0.5, 0.06], [-0.42, -0.36]);
    go([-0.34, -0.72], [0, -1]);
    context.closePath();
  }

  // Dzwonek (kwiat) zwisający z punktu (x, y): szerokość `width`, długość `length`, falbanka na brzegu; `angle` —
  // odchylenie od pionu w dół (0 — zwisa prosto, dodatni — w prawo).
  function bellPath(x, y, width, length, angle = 0) {
    const at = turn(x, y, angle + Math.PI, 1);
    const go = (control, end) => context.quadraticCurveTo(...at(...control), ...at(...end));
    context.moveTo(...at(-width * 0.28, 0));
    go([-width * 0.34, -length * 0.7], [-width * 0.5, -length]);
    go([-width * 0.25, -length * 0.88], [0, -length]);
    go([width * 0.25, -length * 0.88], [width * 0.5, -length]);
    go([width * 0.34, -length * 0.7], [width * 0.28, 0]);
    context.closePath();
  }
  // Pióro / płatek na łuku: od nasady (x, y) w kierunku `angle`, wygięty o `bend` (rad).
  function featherPath(x, y, length, width, angle, bend) {
    const at = turn(x, y, angle, length);
    context.moveTo(x, y);
    context.quadraticCurveTo(...at(width + bend * 0.5, -0.5), ...at(bend, -1));
    context.quadraticCurveTo(...at(-width + bend * 0.5, -0.5), x, y);
  }
  // Jagoda: zielony kielich-gwiazdka, czarna (albo w kolorze `color`) kulka i biały połysk.
  function berry(x, y, radius, color, calyx = "#4f8a3c") {
    context.fillStyle = calyx;
    context.beginPath();
    starPath(x, y - radius * 0.7, radius * 1.1, 5, 0.4);
    context.fill();
    context.fillStyle = color;
    circle(x, y, radius);
    context.fillStyle = "rgba(255, 255, 255, 0.85)";
    circle(x - radius * 0.35, y - radius * 0.35, radius * 0.28);
  }

  // ---------- Pomocnicze roślin rozdziałów 23–32 (uwaga K8) ----------

  // Bąbelki lecące w górę od (x, y) na wysokość `range`, rozrzucone na boki o `spread`.
  function bubbles(x, y, range, count, time, s, spread) {
    for (let index = 0; index < count; index += 1) {
      const rise = (time * 9 * s + index * range * 0.37) % range;
      const bx = x + Math.sin(index * 2.4 + 0.6) * spread + Math.sin(time * 1.6 + index) * 1.5 * s;
      const radius = (1 + (index % 3) * 0.45) * s;
      context.globalAlpha = Math.sin((rise / range) * Math.PI) * 0.9;
      context.fillStyle = "rgba(190, 235, 255, 0.75)";
      circle(bx, y - rise, radius);
      context.fillStyle = "#ffffff";
      circle(bx - radius * 0.3, y - rise - radius * 0.3, radius * 0.3);
    }
    context.globalAlpha = 1;
  }
  // Buzia na środku (x, y), pół szerokości `r`: oczy-kropki (mrugają), rumieńce i uśmiech.
  function cuteFace(x, y, r, time, offset) {
    if (blinking(time, offset)) {
      stroke("#3b2f4a", r * 0.13);
      context.beginPath();
      for (const side of [-1, 1]) {
        context.moveTo(x + side * r * 0.55 - r * 0.16, y);
        context.lineTo(x + side * r * 0.55 + r * 0.16, y);
      }
      context.stroke();
    } else {
      begin("#3b2f4a");
      for (const side of [-1, 1]) ellipsePath(x + side * r * 0.55, y, r * 0.16, r * 0.22);
      context.fill();
      begin("#ffffff");
      for (const side of [-1, 1]) circlePath(x + side * r * 0.55 - r * 0.05, y - r * 0.08, r * 0.07);
      context.fill();
    }
    begin("rgba(255, 110, 140, 0.5)");
    for (const side of [-1, 1]) ellipsePath(x + side * r * 0.86, y + r * 0.34, r * 0.2, r * 0.12);
    context.fill();
    stroke("#3b2f4a", r * 0.12);
    context.beginPath();
    context.arc(x, y + r * 0.18, r * 0.2, 0.25, Math.PI - 0.25);
    context.stroke();
  }
  // Serduszko o środku (x, y) i pół szerokości `r`.
  function heart(x, y, r, color) {
    begin(color);
    context.moveTo(x, y + r);
    context.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.8, y - r * 1.3, x, y - r * 0.4);
    context.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.1, x, y + r);
    context.fill();
  }
  // Nutka: główka o promieniu `r` w (x, y), ogonek w górę i chorągiewka; `double` — dwie główki połączone belką.
  function note(x, y, r, color, double) {
    const tall = r * 3.6;
    stroke(color, r * 0.36);
    context.beginPath();
    context.moveTo(x + r * 0.85, y);
    context.lineTo(x + r * 0.85, y - tall);
    if (double) {
      context.lineTo(x + r * 3.6, y - tall - r * 0.6);
      context.lineTo(x + r * 3.6, y - r * 0.6);
      context.moveTo(x + r * 0.85, y - tall + r * 0.6);
      context.lineTo(x + r * 3.6, y - tall);
    } else {
      context.quadraticCurveTo(x + r * 2.4, y - tall + r * 0.8, x + r * 1.9, y - tall + r * 2.1);
    }
    context.stroke();
    begin(color);
    ellipsePath(x, y, r * 1.05, r * 0.78, -0.35);
    if (double) ellipsePath(x + r * 2.75, y - r * 0.6, r * 1.05, r * 0.78, -0.35);
    context.fill();
    context.fillStyle = "rgba(255, 255, 255, 0.6)";
    circle(x - r * 0.35, y - r * 0.25, r * 0.22);
  }
  // Sześciokąt (nakrętka) o środku (x, y) i promieniu `r`, dodany do bieżącej ścieżki.
  function hexPath(x, y, r, angle = 0) {
    const corners = [];
    for (let index = 0; index < 6; index += 1) {
      const turned = angle + (index * TAU) / 6;
      corners.push([x + Math.cos(turned) * r, y + Math.sin(turned) * r]);
    }
    polygonPath(corners);
  }
  // Mała, puszysta sówka (środek (x, y), pół szerokości `r`): uszka, brzuszek w jasne piórka, oczy z tarczami, dziobek
  // i nóżki.
  function owlet(x, y, r, color, look, closed) {
    begin("#f0a030");
    for (const side of [-1, 1]) ellipsePath(x + side * r * 0.36, y + r * 1.08, r * 0.24, r * 0.14);
    context.fill();
    begin(shade(color, -0.2));
    leafPath(x - r * 0.5, y - r * 0.55, r * 0.95, r * 0.42, -0.42);
    leafPath(x + r * 0.5, y - r * 0.55, r * 0.95, r * 0.42, 0.42);
    ellipsePath(x - r * 0.82, y + r * 0.28, r * 0.32, r * 0.62, 0.2);
    ellipsePath(x + r * 0.82, y + r * 0.28, r * 0.32, r * 0.62, -0.2);
    context.fill();
    context.fillStyle = color;
    ellipse(x, y + r * 0.05, r * 0.95, r * 1.08);
    context.fillStyle = shade(color, 0.55);
    ellipse(x, y + r * 0.6, r * 0.58, r * 0.48);
    begin(shade(color, 0.7));
    for (const side of [-1, 1]) circlePath(x + side * r * 0.4, y - r * 0.2, r * 0.44);
    context.fill();
    for (const side of [-1, 1]) eye(x + side * r * 0.4, y - r * 0.2, r * 0.31, look, closed, "#ffd24a");
    begin("#f0a030");
    polygonPath([
      [x - r * 0.15, y + r * 0.04],
      [x + r * 0.15, y + r * 0.04],
      [x, y + r * 0.36],
    ]);
    context.fill();
  }

  return {
    // ---------- Rozdziały 1–6 (uwaga O10: każda z 11 roślin z własnym kształtem) ----------

    // Monstera: liście-serca z wcięciami po bokach na długich ogonkach; od 3. etapu dorosłe liście (4 wcięcia na
    // stronę), od 4. — korzenie powietrzne.
    monstera(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const leaves = monsteraLeaves(x, top, s, stage, time, Math.min(6, 2 + stage), (10 + stage * 2.2) * s);
      stroke(accent, 1.4 * s);
      context.beginPath();
      for (const leaf of leaves) {
        context.moveTo(x, top);
        context.quadraticCurveTo(x + (leaf.bx - x) * 0.2, leaf.by + (top - leaf.by) * 0.25, leaf.bx, leaf.by);
      }
      context.stroke();
      const outline = stage >= 3 ? MONSTERA_OLD : MONSTERA_YOUNG;
      for (const leaf of leaves) {
        begin(color);
        outlinePath(outline, leaf.bx, leaf.by, leaf.size, leaf.tilt);
        context.fill();
        const at = turn(leaf.bx, leaf.by, leaf.tilt, leaf.size);
        stroke(accent, 0.9 * s);
        context.beginPath();
        context.moveTo(...at(0, -0.02));
        context.lineTo(...at(0, -0.94));
        context.stroke();
      }
      if (stage >= 4) {
        for (const side of stage >= 5 ? [-1, 1] : [1]) {
          curve(
            x + side * 2 * s,
            top - (9 + stage * 2) * s,
            x + side * 9 * s,
            top - 4 * s,
            x + side * 7 * s,
            top + 2 * s,
            "#7a5a3a",
            1.1 * s,
          );
        }
      }
    },

    // Pilea („monetkowa”): okrągłe liście-monetki na cienkich ogonkach z jasną kropką pośrodku; od 3. etapu przy
    // doniczce małe sadzonki.
    coins(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const count = 3 + stage * 2;
      const stemTop = top - (3 + stage * 1.8) * s;
      const leaves = [];
      for (let index = 0; index < count; index += 1) {
        const spread = index / (count - 1) - 0.5;
        const angle = spread * 2.7 + sway(time, x, index) * 1.5;
        const reach = (6 + stage * 3) * s * (0.7 + 0.3 * (((index * 5) % 4) / 3));
        leaves.push({
          x: x + Math.sin(angle) * reach,
          y: stemTop - Math.cos(angle) * reach * 0.9,
          r: (3 + stage * 0.45) * s * (0.85 + 0.15 * ((index * 3) % 2)),
        });
      }
      line(x, top, x, stemTop, accent, 1.6 * s);
      stroke(accent, 0.8 * s);
      context.beginPath();
      for (const leaf of leaves) {
        context.moveTo(x, stemTop);
        context.quadraticCurveTo((x + leaf.x) / 2, Math.min(stemTop, leaf.y) - 2 * s, leaf.x, leaf.y);
      }
      context.stroke();
      if (stage >= 3) {
        for (const side of [-1, 1]) {
          const px = x + side * 10 * s;
          for (let index = 0; index < 3; index += 1) {
            const angle = (index - 1) * 0.8;
            leaves.push({ x: px + Math.sin(angle) * 3 * s, y: top - 1 * s - Math.cos(angle) * 3 * s, r: 1.8 * s });
          }
        }
      }
      begin(shade(color, -0.22));
      for (const leaf of leaves) circlePath(leaf.x, leaf.y, leaf.r);
      context.fill();
      begin(color);
      for (const leaf of leaves) circlePath(leaf.x - leaf.r * 0.08, leaf.y - leaf.r * 0.1, leaf.r * 0.84);
      context.fill();
      begin(shade(color, 0.5));
      for (const leaf of leaves) circlePath(leaf.x, leaf.y, Math.max(0.5, leaf.r * 0.16));
      context.fill();
    },

    // Paproć: łukowate, opadające liście z drobnymi listkami po obu stronach; przy 5. etapie zwinięty pastorał.
    fern(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const fronds = 4 + stage;
      const length = (15 + stage * 4.2) * s;
      const pinnae = 8 + stage;
      // Od bocznych (opadających) do środkowych — środkowe liście na wierzchu.
      const order = [...Array(fronds).keys()].sort(
        (a, b) => Math.abs(b - (fronds - 1) / 2) - Math.abs(a - (fronds - 1) / 2),
      );
      for (const index of order) {
        const spread = index / (fronds - 1) - 0.5;
        const side = Math.abs(spread) * 2;
        const lean = sway(time, x, index) * length;
        const len = length * (0.8 + 0.2 * (1 - side));
        const p0 = [x, top];
        const p1 = [x + spread * len * 0.7 + lean * 0.3, top - len * (1 - 0.3 * side)];
        const p2 = [x + spread * len * 2.1 + lean, top - len * (0.95 - 1.05 * side)];
        curve(...p0, ...p1, ...p2, accent, 1 * s);
        begin(index % 2 ? color : shade(color, 0.14));
        for (let pinna = 1; pinna <= pinnae; pinna += 1) {
          const t = pinna / (pinnae + 1);
          const point = onCurve(p0, p1, p2, 0.1 + t * 0.9);
          const size = (1 - t * 0.6) * (3 + stage * 0.4) * s;
          leafPath(point.x, point.y, size, size * 0.6, point.angle - 1.25);
          leafPath(point.x, point.y, size, size * 0.6, point.angle + 1.25);
        }
        context.fill();
      }
      if (stage >= 5) {
        const cx = x + 1.5 * s;
        const cy = top - 9 * s;
        stroke(accent, 1.2 * s);
        context.beginPath();
        context.moveTo(x, top);
        context.quadraticCurveTo(x - 1 * s, top - 6 * s, cx, cy - 1 * s);
        context.arc(cx, cy, 2.2 * s, -Math.PI / 2, Math.PI * 1.2);
        context.stroke();
      }
    },

    // Alokazja („słoniowe ucho”): duże strzałkowate, ciemne liście z jasnymi żyłkami na długich ogonkach.
    arrow(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const count = 1 + Math.min(4, stage);
      const size = (10 + stage * 2.4) * s;
      const leaves = [];
      for (let index = 0; index < count; index += 1) {
        const spread = count > 1 ? index / (count - 1) - 0.5 : 0.1;
        const angle = spread * 1.5 + sway(time, x, index);
        const reach = (11 + stage * 2.8) * s * (1 - 0.18 * Math.abs(spread) * 2) * (0.9 + 0.1 * (index % 2));
        leaves.push({ bx: x + Math.sin(angle) * reach, by: top - Math.cos(angle) * reach, tilt: angle * 1.35 });
      }
      leaves.sort((a, b) => a.by - b.by);
      stroke(shade(color, -0.25), 1.4 * s);
      context.beginPath();
      for (const leaf of leaves) {
        context.moveTo(x, top);
        context.quadraticCurveTo(x + (leaf.bx - x) * 0.25, (top + leaf.by) / 2, leaf.bx, leaf.by);
      }
      context.stroke();
      for (const leaf of leaves) {
        begin(color);
        arrowLeafPath(leaf.bx, leaf.by, size, leaf.tilt);
        context.fill();
        // Jasne żyłki: nerw główny, po dwie boczne na stronę i żyłki płatów.
        const at = turn(leaf.bx, leaf.by, leaf.tilt, size);
        stroke(accent, 0.55 * s);
        context.beginPath();
        context.moveTo(...at(0, 0.02));
        context.lineTo(...at(0, -0.9));
        for (const [from, to] of [
          [-0.28, [0.36, -0.46]],
          [-0.55, [0.26, -0.72]],
          [0, [0.26, 0.24]],
        ]) {
          for (const side of [-1, 1]) {
            context.moveTo(...at(0, from));
            context.lineTo(...at(to[0] * side, to[1]));
          }
        }
        context.stroke();
      }
    },

    // Kaktus: kolumna z żebrami i kolcami, od 2. etapu ramiona (do trzech), od 4. różowe kwiaty na czubkach.
    cactus(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const width = (6 + stage * 0.9) * s;
      const height = (12 + stage * 5) * s;
      const tops = [[x, top - height]];
      const arms = [
        [1, 0.42, 0.85, 0.38],
        [-1, 0.58, 0.75, 0.3],
        [1, 0.74, 0.6, 0.2],
      ].slice(0, Math.max(0, Math.min(3, stage - 1)));
      for (const [side, at, out, up] of arms) {
        const y = top - height * at;
        const ex = x + side * (width * 0.5 + out * width);
        stroke(shade(color, -0.08), width * 0.66);
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(ex, y);
        context.lineTo(ex, y - up * height);
        context.stroke();
        tops.push([ex, y - up * height]);
      }
      line(x, top - width * 0.3, x, top - height, color, width);
      line(
        x - width * 0.22,
        top - width * 0.4,
        x - width * 0.22,
        top - height + width * 0.1,
        shade(color, -0.15),
        width * 0.3,
      );
      stroke(shade(color, -0.28), Math.max(0.6, 0.5 * s));
      context.beginPath();
      for (const offset of [-0.18, 0.12]) {
        context.moveTo(x + width * offset, top - width * 0.5);
        context.lineTo(x + width * offset, top - height + width * 0.2);
      }
      context.stroke();
      begin(shade(color, 0.65));
      for (let y = top - width * 0.6; y > top - height; y -= 3.4 * s) {
        for (const offset of [-0.36, -0.03, 0.3]) circlePath(x + width * offset, y, Math.max(0.5, 0.35 * s));
      }
      context.fill();
      if (stage >= 4) {
        for (const [fx, fy] of tops.slice(0, stage >= 5 ? 3 : 1)) {
          begin(accent);
          for (let petal = 0; petal < 6; petal += 1) {
            const angle = -Math.PI / 2 + (petal - 2.5) * 0.45;
            ellipsePath(
              fx + Math.cos(angle) * 1.6 * s,
              fy - 1 * s + Math.sin(angle) * 1.6 * s,
              1.5 * s,
              0.8 * s,
              angle,
            );
          }
          context.fill();
          context.fillStyle = "#ffe27a";
          circle(fx, fy - 1 * s, 0.8 * s);
        }
      }
    },

    // Słonecznik: wysoka łodyga z liśćmi-sercami i koszyczek — żółte płatki wokół brązowego środka z pestkami;
    // od 3. etapu dwa kwiaty, przy 5. trzy.
    sunflower(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const green = "#5a9a3a";
      const heads = [
        { dx: 0, height: (18 + stage * 6) * s, radius: (4.4 + stage * 0.9) * s },
        { dx: -10 * s, height: (13 + stage * 4) * s, radius: (3.2 + stage * 0.6) * s },
        { dx: 10 * s, height: (10 + stage * 3.5) * s, radius: (3 + stage * 0.5) * s },
      ].slice(0, stage >= 5 ? 3 : stage >= 3 ? 2 : 1);
      for (const [index, head] of [...heads.entries()].reverse()) {
        const lean = sway(time, x, index) * 8 * s;
        const hx = x + head.dx + lean;
        const hy = top - head.height;
        curve(x + head.dx * 0.2, top, x + head.dx * 0.7, top - head.height * 0.5, hx, hy, green, 1.7 * s);
        begin(green);
        for (const [share, side] of [
          [0.3, -1],
          [0.55, 1],
        ]) {
          const ly = top - head.height * share;
          const lx = x + head.dx * (0.2 + share * 0.6) + lean * share;
          leafPath(lx, ly, (5 + stage * 0.9) * s, (4.4 + stage * 0.5) * s, side * 1.15);
        }
        context.fill();
        const r = head.radius;
        const petals = 12 + Math.min(10, stage * 2);
        for (const [layer, petalColor] of [
          [0.5, shade(color, -0.12)],
          [0, color],
        ]) {
          begin(petalColor);
          for (let petal = 0; petal < petals; petal += 1) {
            const angle = ((petal + layer) / petals) * TAU;
            ellipsePath(hx + Math.cos(angle) * r * 1.15, hy + Math.sin(angle) * r * 1.15, r * 0.62, r * 0.24, angle);
          }
          context.fill();
        }
        context.fillStyle = accent;
        circle(hx, hy, r * 0.82);
        begin(shade(accent, 0.28));
        for (let seed = 0; seed < 10; seed += 1) {
          const [sx, sy] = spiralPoint(seed, 10, r * 0.62, r * 0.62);
          circlePath(hx + sx, hy + sy, Math.max(0.5, r * 0.09));
        }
        context.fill();
      }
    },

    // Storczyk: szerokie liście przy ziemi, łukowaty pęd przy patyczku i kwiaty jak ćmy (dwa okrągłe płatki,
    // trzy działki, ciemna warżka); im wyższy etap, tym więcej kwiatów.
    orchid(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const leaves = 2 + Math.floor(stage / 2);
      begin(accent);
      for (let index = 0; index < leaves; index += 1) {
        const side = index % 2 ? 1 : -1;
        const angle = side * (1.2 - 0.22 * Math.floor(index / 2));
        leafPath(x, top - 0.5 * s, (9 + stage * 1.8) * s, (7 + stage * 0.6) * s, angle);
      }
      context.fill();
      context.fillStyle = shade(accent, 0.3);
      for (const side of [-1, 1]) {
        ellipse(x + side * (4.5 + stage * 0.7) * s, top - 2.6 * s, 2.4 * s, 0.6 * s, side * 0.3);
      }
      const height = (18 + stage * 4.5) * s;
      line(x - 2 * s, top, x - 2 * s, top - height * 0.9, "#c8a46a", 0.9 * s);
      const lean = sway(time, x) * 10 * s;
      const p0 = [x - 1.5 * s, top - 1 * s];
      const p1 = [x - 1 * s, top - height * 1.25];
      const p2 = [x + (12 + stage * 3.4) * s + lean, top - height * 0.55];
      curve(...p0, ...p1, ...p2, "#6b7a3a", 1 * s);
      const flowers = Math.min(5, stage + 1);
      const r = (2.3 + stage * 0.25) * s;
      // Kwiaty na końcowej części łuku, od najwyższego; ostatni najmniejszy.
      for (let index = 0; index < flowers; index += 1) {
        const point = onCurve(p0, p1, p2, 0.42 + (index / Math.max(1, flowers - 1)) * 0.5 * (flowers > 1 ? 1 : 0));
        const size = r * (1 - index * 0.06);
        const fx = point.x;
        const fy = point.y + size * 1.1;
        begin(shade(color, 0.3));
        ellipsePath(fx, fy - size * 0.95, size * 0.42, size * 0.75);
        ellipsePath(fx - size * 0.68, fy + size * 0.72, size * 0.36, size * 0.7, 0.75);
        ellipsePath(fx + size * 0.68, fy + size * 0.72, size * 0.36, size * 0.7, -0.75);
        context.fill();
        begin(color);
        circlePath(fx - size * 0.72, fy, size * 0.72);
        circlePath(fx + size * 0.72, fy, size * 0.72);
        context.fill();
        context.fillStyle = shade(color, -0.35);
        ellipse(fx, fy + size * 0.42, size * 0.34, size * 0.44);
        context.fillStyle = "#ffe27a";
        circle(fx, fy + size * 0.02, size * 0.2);
      }
      if (stage < 5) {
        context.fillStyle = shade(color, 0.4);
        const end = onCurve(p0, p1, p2, 1);
        ellipse(end.x + 1.2 * s, end.y + 1.2 * s, 1.1 * s, 1.4 * s);
      }
    },

    // Lotos: wysoko nad wodą liście-miseczki na łodygach i kwiat ze spiczastymi płatkami; od 3. etapu pąk, przy 5.
    // owocostan (zielona „konewka” z nasionami).
    lotus(item, x, top, s, stage, time) {
      const { color, accent } = item;
      context.fillStyle = "rgba(92, 200, 232, 0.85)";
      ellipse(x, top - 0.6 * s, 12 * s, 2.6 * s);
      const pads = 1 + Math.min(2, Math.floor(stage / 2));
      for (let index = 0; index < pads; index += 1) {
        const side = index % 2 ? 1 : -1;
        const px = x + side * (6 + index * 2.5) * s + sway(time, x, index) * 10 * s;
        const py = top - (7 + stage * 2.4 - index * 1.5) * s;
        curve(x + side * 2 * s, top - 0.5 * s, x + side * 4 * s, (top + py) / 2, px, py, shade(accent, -0.2), 0.9 * s);
        const r = (4.4 + stage * 0.9) * s;
        context.fillStyle = shade(accent, -0.18);
        ellipse(px, py, r, r * 0.34);
        context.fillStyle = accent;
        ellipse(px, py - r * 0.1, r * 0.9, r * 0.24);
        context.fillStyle = shade(accent, 0.3);
        circle(px, py - r * 0.1, Math.max(0.6, r * 0.08));
      }
      const height = (15 + stage * 4) * s;
      const fx = x + sway(time, x, 3) * 8 * s;
      const fy = top - height;
      curve(x, top - 0.5 * s, x - 1 * s, top - height / 2, fx, fy, shade(accent, -0.2), 1 * s);
      const petal = (5 + stage * 0.9) * s;
      begin(shade(color, -0.1));
      for (const angle of [-1.05, -0.55, 0.55, 1.05]) leafPath(fx, fy, petal, petal * 0.62, angle);
      context.fill();
      begin(color);
      for (const angle of [-0.3, 0, 0.3]) leafPath(fx, fy, petal * 1.08, petal * 0.6, angle);
      context.fill();
      begin(shade(color, 0.45));
      for (const angle of [-0.3, 0, 0.3]) leafPath(fx, fy - petal * 0.35, petal * 0.7, petal * 0.25, angle);
      context.fill();
      if (stage >= 3) {
        const bx = x - (5 + stage) * s;
        const by = top - height * 0.72;
        curve(x - 1 * s, top - 0.5 * s, bx, top - height * 0.4, bx, by, shade(accent, -0.2), 0.9 * s);
        begin(shade(color, -0.05));
        leafPath(bx, by + 1 * s, petal * 0.95, petal * 0.55, 0);
        context.fill();
      }
      if (stage >= 5) {
        const sx = x + 8 * s;
        const sy = top - height * 0.62;
        curve(x + 1 * s, top - 0.5 * s, sx, top - height * 0.35, sx, sy, shade(accent, -0.2), 0.9 * s);
        context.fillStyle = "#b8c95a";
        context.beginPath();
        polygonPath([
          [sx - 2.8 * s, sy - 3.2 * s],
          [sx + 2.8 * s, sy - 3.2 * s],
          [sx + 1.4 * s, sy],
          [sx - 1.4 * s, sy],
        ]);
        context.fill();
        begin("#6b7a3a");
        for (const dx of [-1.6, 0, 1.6]) circlePath(sx + dx * s, sy - 2.6 * s, 0.5 * s);
        context.fill();
      }
    },

    // Bonsai: poskręcany pień w kształcie litery S, poziome gałęzie i płaskie „chmurki” igieł; mech przy pniu.
    bonsai(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const height = (11 + stage * 3.6) * s;
      const width = (2.4 + stage * 0.7) * s;
      const bend = sway(time, x) * 4 * s;
      const mid = [x + 4 * s, top - height * 0.5];
      const crown = [x - 2 * s + bend, top - height];
      curve(x, top, x - 7 * s, top - height * 0.25, ...mid, accent, width);
      curve(...mid, x + 8 * s, top - height * 0.8, ...crown, accent, width * 0.75);
      curve(
        x - 1 * s,
        top - 1 * s,
        x - 6 * s,
        top - height * 0.27,
        mid[0] - 1 * s,
        mid[1],
        shade(accent, 0.25),
        width * 0.25,
      );
      const pads = [[crown[0], crown[1] - 2 * s, 1]];
      const branches = [
        [mid[0], mid[1], 1, 0.9],
        [x + 2 * s, top - height * 0.78, -1, 0.85],
        [x - 3 * s, top - height * 0.32, -1, 0.7],
      ].slice(0, 1 + Math.floor(stage / 2));
      for (const [bx, by, side, size] of branches) {
        const ex = bx + side * (7 + stage * 1.4) * s;
        const ey = by - 3 * s;
        curve(bx, by, bx + side * 4 * s, by + 1 * s, ex, ey, accent, width * 0.42);
        pads.push([ex, ey - 1 * s, size]);
      }
      context.fillStyle = shade(color, 0.32);
      ellipse(x - 1 * s, top - 0.4 * s, 5 * s, 1.4 * s);
      for (const [layer, padColor, lift] of [
        [1.05, shade(color, -0.28), -1.2],
        [1, color, 0],
        [0.55, shade(color, 0.22), 1],
      ]) {
        begin(padColor);
        for (const [px, py, size] of pads) {
          const rx = (5.5 + stage * 1.2) * s * size * layer;
          const ry = rx * 0.42;
          ellipsePath(px, py - lift * s, rx, ry);
          ellipsePath(px - rx * 0.55, py + ry * 0.2 - lift * s, rx * 0.55, ry * 0.8);
          ellipsePath(px + rx * 0.55, py + ry * 0.25 - lift * s, rx * 0.5, ry * 0.75);
        }
        context.fill();
      }
    },

    // Mutant monstery: monstera z liśćmi w dwóch kolorach (pół zielone, pół kremowe), wijące się wąsy ze świecącymi
    // kulkami, od 4. etapu oko na liściu (mruga i rozgląda się), przy 5. — dwa oczy.
    mutant(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const cream = "#f4f0c8";
      const tendrils = 1 + Math.floor(stage / 2);
      for (let index = 0; index < tendrils; index += 1) {
        const side = index % 2 ? 1 : -1;
        const height = (14 + stage * 4 - index * 3) * s;
        stroke("#8a5cc2", 1.3 * s);
        context.beginPath();
        context.moveTo(x, top);
        let tipX = x;
        let tipY = top;
        for (let step = 1; step <= 10; step += 1) {
          const t = step / 10;
          tipX = x + side * (3 + index * 3) * s * t + Math.sin(time * 2.2 + t * 7 + index) * 2.6 * s * t;
          tipY = top - height * t;
          context.lineTo(tipX, tipY);
        }
        context.stroke();
        const pulse = 0.5 + 0.5 * Math.sin(time * 3 + index * 2);
        halo(tipX, tipY, (4 + pulse * 2) * s, accent, 0.55);
        context.fillStyle = accent;
        circle(tipX, tipY, (1.5 + stage * 0.15) * s);
      }
      const leaves = monsteraLeaves(x, top, s, stage, time, 2 + stage, (9.5 + stage * 2.2) * s);
      stroke(shade(color, -0.3), 1.3 * s);
      context.beginPath();
      for (const leaf of leaves) {
        context.moveTo(x, top);
        context.quadraticCurveTo(x + (leaf.bx - x) * 0.2, leaf.by + (top - leaf.by) * 0.25, leaf.bx, leaf.by);
      }
      context.stroke();
      for (const [index, leaf] of leaves.entries()) {
        begin(color);
        outlinePath(MONSTERA_OLD, leaf.bx, leaf.by, leaf.size, leaf.tilt);
        context.fill();
        // Połowa liścia kremowa (przycięcie do konturu): co drugi liść z drugiej strony nerwu.
        const at = turn(leaf.bx, leaf.by, leaf.tilt, leaf.size);
        const side = index % 2 ? 1 : -1;
        context.save();
        context.beginPath();
        outlinePath(MONSTERA_OLD, leaf.bx, leaf.by, leaf.size, leaf.tilt);
        context.clip();
        context.fillStyle = cream;
        context.beginPath();
        polygonPath([at(0, 0.2), at(0, -1.2), at(side * 0.8, -1.2), at(side * 0.8, 0.2)]);
        context.fill();
        context.restore();
        stroke(shade(color, -0.25), 0.8 * s);
        context.beginPath();
        context.moveTo(...at(0, -0.02));
        context.lineTo(...at(0, -0.94));
        context.stroke();
      }
      if (stage >= 4) {
        const leaf = leaves[0];
        const at = turn(leaf.bx, leaf.by, leaf.tilt, leaf.size);
        const look = Math.sin(time * 0.7);
        const eyes = stage >= 5 ? [-0.17, 0.17] : [0];
        for (const [index, offset] of eyes.entries()) {
          const [ex, ey] = at(offset, -0.62);
          eye(ex, ey, (1.9 + stage * 0.2) * s, look, blinking(time, index * 0.08 + x * 0.01), "#9be15d");
        }
      }
    },

    // Drzewko złotych liści: pień z rozwidleniem, okrągła korona z drobnych złotych liści w trzech odcieniach,
    // migoczące iskierki i spadające złote listki.
    goldTree(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const height = (11 + stage * 3.4) * s;
      const crownY = top - height - (5 + stage) * s;
      const rx = (8 + stage * 2) * s;
      const ry = (6.5 + stage * 1.3) * s;
      context.fillStyle = accent;
      context.beginPath();
      polygonPath([
        [x - 3.4 * s, top],
        [x - 1.2 * s, top - 2.5 * s],
        [x - 1 * s, top - height],
        [x + 1 * s, top - height],
        [x + 1.2 * s, top - 2.5 * s],
        [x + 3.4 * s, top],
      ]);
      context.fill();
      for (const side of [-1, 1]) {
        curve(
          x,
          top - height * 0.7,
          x + side * 3 * s,
          top - height,
          x + side * rx * 0.45,
          crownY + ry * 0.2,
          accent,
          1.4 * s,
        );
      }
      // Pełna korona: ciemniejsze tło z kilku elips, na nim drobne listki w trzech odcieniach.
      begin(shade(color, -0.18));
      ellipsePath(x, crownY + 1 * s, rx * 0.95, ry * 0.9);
      ellipsePath(x - rx * 0.45, crownY + ry * 0.25, rx * 0.55, ry * 0.6);
      ellipsePath(x + rx * 0.45, crownY + ry * 0.2, rx * 0.55, ry * 0.6);
      context.fill();
      const count = 22 + stage * 8;
      const tones = [shade(color, -0.12), color, shade(color, 0.35)];
      for (const [tone, toneColor] of tones.entries()) {
        begin(toneColor);
        for (let index = tone; index < count; index += 3) {
          const [lx, ly] = spiralPoint(index, count, rx, ry);
          const angle = index * 1.7 + sway(time, x, index) * 3;
          leafPath(x + lx, crownY + ly + 2 * s, (3.6 + stage * 0.45) * s, 2.6 * s, angle);
        }
        context.fill();
      }
      for (let index = 0; index < 2 + stage; index += 1) {
        const [px, py] = spiralPoint(index * 3 + 1, (2 + stage) * 3, rx * 0.9, ry * 0.9);
        sparkle(x + px, crownY + py, (1.6 + stage * 0.2) * s, "#fff6c2", time, index * 1.7);
      }
      // Spadające listki: od dołu korony do doniczki, w kółko.
      const falling = 1 + Math.floor(stage / 2);
      const start = crownY + ry * 0.6;
      const range = Math.max(1, top - start);
      begin(shade(color, 0.15));
      for (let index = 0; index < falling; index += 1) {
        const fall = (time * 9 * s + index * range * 0.45) % range;
        const fx = x + (index - (falling - 1) / 2) * rx * 0.7 + Math.sin(time * 1.4 + index * 2) * 3 * s;
        leafPath(fx, start + fall, 2.6 * s, 1.8 * s, time * 2 + index);
      }
      context.fill();
    },

    // ---------- Rozdziały 7–14 (uwaga O2; od uwagi O10 bez wspólnych kształtów) ----------

    // Palma: pochylony pień z łuskami, łukowate liście-pióra; od 3. etapu kokosy pod koroną.
    palm(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const height = (18 + stage * 5) * s;
      const lean = 3 * s + sway(time, x) * 6 * s;
      context.fillStyle = accent;
      const rings = 4 + stage;
      for (let ring = 0; ring < rings; ring += 1) {
        const t = ring / rings;
        ellipse(x + lean * t * t, top - 2 * s - t * height, 3.2 * s * (1 - t * 0.2), 2 * s);
      }
      const cx = x + lean;
      const cy = top - height;
      if (stage >= 3) {
        begin("#6b4423");
        for (let nut = 0; nut < stage - 2; nut += 1)
          circlePath(cx + (nut - (stage - 3) / 2) * 3 * s, cy + 2.2 * s, 1.9 * s);
        context.fill();
      }
      context.fillStyle = color;
      const fronds = 4 + stage;
      for (let index = 0; index < fronds; index += 1) {
        const angle = -Math.PI / 2 + (index - (fronds - 1) / 2) * 0.55 + sway(time, x, index);
        context.save();
        context.translate(cx, cy);
        context.rotate(angle + Math.PI / 2);
        ellipse(0, -(9 + stage * 2) * s, 3.2 * s, (9 + stage * 2) * s);
        context.restore();
      }
    },

    // Strelicja („rajski ptak”): sztywne liście i pomarańczowo-niebieski kwiat jak głowa ptaka.
    bird(item, x, top, s, stage, time) {
      const { color, accent } = item;
      context.fillStyle = color;
      const leaves = 2 + stage;
      for (let index = 0; index < leaves; index += 1) {
        const angle = (index - (leaves - 1) / 2) * 0.35 + sway(time, x, index);
        context.save();
        context.translate(x, top);
        context.rotate(angle);
        ellipse(0, -(10 + stage * 3) * s, 3 * s, (10 + stage * 3) * s);
        context.restore();
      }
      const flowers = stage >= 3 ? 2 : 1;
      for (let index = 0; index < flowers; index += 1) {
        const fx = x + (index ? 7 : -3) * s;
        const fy = top - (22 + stage * 4 - index * 5) * s;
        context.fillStyle = "#4d6fd6";
        ellipse(fx, fy, 6 * s, 1.6 * s, -0.2);
        context.fillStyle = accent;
        for (const [dx, dy, angle] of [
          [-2, -4, -0.9],
          [1, -5, -0.4],
          [4, -4, 0.1],
        ]) {
          ellipse(fx + dx * s, fy + dy * s, 1.4 * s, 4 * s, angle);
        }
      }
    },

    // Bambus: zielone łodygi z ciemniejszymi kolankami i pióropusze wąskich liści przy górnych kolankach.
    bamboo(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const canes = 2 + stage;
      const width = (2 + stage * 0.2) * s;
      for (let index = 0; index < canes; index += 1) {
        const offset = (index - (canes - 1) / 2) * 3.6 * s;
        const height = (16 + stage * 5 + ((index * 7) % 3) * 3) * s;
        const lean = sway(time, x, index) * height * 0.6;
        const bx = x + offset;
        const tx = bx + lean;
        const ty = top - height;
        line(bx, top, tx, ty, color, width);
        line(bx - width * 0.25, top, tx - width * 0.25, ty, shade(color, 0.3), width * 0.25);
        const knots = 3 + Math.floor(stage / 2);
        stroke(accent, width * 0.45);
        context.beginPath();
        for (let knot = 1; knot <= knots; knot += 1) {
          const t = knot / (knots + 1);
          const kx = bx + lean * t;
          const ky = top - height * t;
          context.moveTo(kx - width * 0.62, ky);
          context.lineTo(kx + width * 0.62, ky);
        }
        context.stroke();
        begin(shade(accent, -0.08));
        for (let spray = 0; spray < 2; spray += 1) {
          const t = 1 - spray * 0.3;
          const kx = bx + lean * t;
          const ky = top - height * t;
          const side = (index + spray) % 2 ? 1 : -1;
          for (const angle of [1.1, 1.5, 1.95]) {
            leafPath(kx, ky, (5.5 + stage) * s, 1.7 * s, side * angle + sway(time, x, index + spray) * 2);
          }
        }
        context.fill();
      }
    },

    // Dzbanecznik: liście i zwisające dzbanki z daszkiem.
    pitcher(item, x, top, s, stage, time) {
      const { color, accent } = item;
      context.fillStyle = color;
      for (let index = 0; index < 2 + stage; index += 1) {
        const angle = (index - (1 + stage) / 2) * 0.6 + sway(time, x, index);
        context.save();
        context.translate(x, top);
        context.rotate(angle);
        ellipse(0, -(8 + stage * 2) * s, 2.6 * s, (8 + stage * 2) * s);
        context.restore();
      }
      const cups = Math.min(4, 1 + Math.floor(stage / 2) + 1);
      for (let index = 0; index < cups; index += 1) {
        const cx = x + (index - (cups - 1) / 2) * 7 * s;
        const cy = top - (8 + (index % 2) * 6 + stage * 2) * s;
        context.fillStyle = accent;
        ellipse(cx, cy, 2.6 * s, 4.2 * s);
        context.fillStyle = "#7cc35a";
        ellipse(cx, cy - 4.5 * s, 2.8 * s, 1.1 * s);
      }
    },

    // Wiśnia sakura: ciemny, rozłożysty pień z gałęziami, obłoki różowych kwiatów i spadające płatki.
    blossom(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const bark = shade(accent, -0.25);
      const height = (9 + stage * 2.6) * s;
      const fork = [x + sway(time, x) * 4 * s, top - height];
      curve(x, top, x - 2 * s, top - height * 0.5, ...fork, bark, (2.2 + stage * 0.3) * s);
      const spread = (9 + stage * 2.4) * s;
      const tips = [];
      const branches = 2 + Math.min(3, Math.floor((stage + 1) / 2));
      for (let index = 0; index < branches; index += 1) {
        const share = branches > 1 ? index / (branches - 1) - 0.5 : 0;
        const tx = fork[0] + share * spread * 2;
        const ty = fork[1] - (5 + stage * 1.6) * s * (1 - Math.abs(share) * 0.7);
        curve(...fork, fork[0] + share * spread, fork[1] - 2 * s, tx, ty, bark, (1.2 + stage * 0.12) * s);
        tips.push([tx, ty], [(fork[0] + tx) / 2 + share * 2 * s, (fork[1] + ty) / 2 - 2 * s]);
      }
      const clusters = tips.length;
      const radius = (3.2 + stage * 0.55) * s;
      for (const [layer, petalColor] of [
        [1, shade(color, -0.15)],
        [0.78, color],
        [0.45, shade(color, 0.45)],
      ]) {
        begin(petalColor);
        for (let index = 0; index < clusters; index += 1) {
          const [cx, cy] = tips[index];
          for (let bloom = 0; bloom < 4; bloom += 1) {
            const [bx, by] = spiralPoint(bloom, 4, radius * 0.9, radius * 0.6);
            circlePath(cx + bx, cy + by - (1 - layer) * 1.5 * s, radius * 0.62 * layer);
          }
        }
        context.fill();
      }
      begin(color);
      const falling = 1 + Math.floor(stage / 2);
      const start = fork[1] - 2 * s;
      const range = Math.max(1, top - start);
      for (let index = 0; index < falling; index += 1) {
        const fall = (time * 8 * s + index * range * 0.5) % range;
        const px = x + (index - (falling - 1) / 2) * spread * 0.8 + Math.sin(time * 1.3 + index) * 4 * s;
        ellipsePath(px, start + fall, 1.2 * s, 0.7 * s, time * 2 + index);
      }
      context.fill();
    },

    // Klon japoński: smukłe, rozwidlone pnie i warstwy czerwonych liści-gwiazdek (pięć klap).
    maple(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const height = (10 + stage * 3) * s;
      const tiers = 1 + Math.min(3, Math.ceil(stage / 2));
      const trunkTop = [x + sway(time, x) * 5 * s, top - height];
      curve(x, top, x + 3 * s, top - height * 0.5, ...trunkTop, accent, (1.8 + stage * 0.25) * s);
      curve(
        x,
        top - height * 0.35,
        x - 4 * s,
        top - height * 0.6,
        x - (5 + stage) * s,
        top - height * 0.85,
        accent,
        (1 + stage * 0.15) * s,
      );
      const leaf = (2.3 + stage * 0.3) * s;
      for (let tier = 0; tier < tiers; tier += 1) {
        const ty = top - height * (0.55 + tier * 0.32) - tier * 3 * s;
        const width = (9 + stage * 2.4) * s * (1 - tier * 0.18);
        const tx = x + (tier % 2 ? -3 : 3) * s + sway(time, x, tier) * 6 * s;
        const count = 7 + stage * 2;
        for (const [tone, toneColor] of [shade(color, -0.22), color, shade(color, 0.22)].entries()) {
          begin(toneColor);
          for (let index = tone; index < count; index += 3) {
            const [lx, ly] = spiralPoint(index, count, width, width * 0.32);
            starPath(tx + lx, ty + ly, leaf, 5, 0.45, -Math.PI / 2 + index * 0.4);
          }
          context.fill();
        }
      }
    },

    // Agawa: kolczasta rozeta; przy 5. etapie wysoki kwiatostan.
    rosette(item, x, top, s, stage, time) {
      const { color, accent } = item;
      context.fillStyle = color;
      const spikes = 5 + stage;
      for (let index = 0; index < spikes; index += 1) {
        const angle = -Math.PI / 2 + (index - (spikes - 1) / 2) * 0.32;
        context.save();
        context.translate(x, top);
        context.rotate(angle + Math.PI / 2);
        context.beginPath();
        context.moveTo(-2.2 * s, 0);
        context.lineTo(0, -(10 + stage * 2.5) * s);
        context.lineTo(2.2 * s, 0);
        context.closePath();
        context.fill();
        context.restore();
      }
      if (stage >= 5) {
        line(x, top, x, top - 34 * s, "#7a8a4a", 2 * s);
        context.fillStyle = accent;
        ellipse(x, top - 36 * s, 4 * s, 3 * s);
      }
    },

    // Daktylowiec: prosty, gruby pień w romby, sztywne liście-pióra z listkami; od 2. etapu kiście daktyli.
    date(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const height = (16 + stage * 5) * s;
      const width = (3.6 + stage * 0.4) * s;
      const cy = top - height;
      context.fillStyle = "#9a7b55";
      context.beginPath();
      polygonPath([
        [x - width * 0.6, top],
        [x - width * 0.45, cy],
        [x + width * 0.45, cy],
        [x + width * 0.6, top],
      ]);
      context.fill();
      stroke("#7a5f3f", 0.6 * s);
      context.beginPath();
      for (let y = top - 2 * s; y > cy + 2 * s; y -= 3.2 * s) {
        context.moveTo(x - width * 0.5, y);
        context.lineTo(x + width * 0.5, y - 2.4 * s);
        context.moveTo(x + width * 0.5, y);
        context.lineTo(x - width * 0.5, y - 2.4 * s);
      }
      context.stroke();
      if (stage >= 2) {
        const bunches = Math.min(3, stage - 1);
        for (let bunch = 0; bunch < bunches; bunch += 1) {
          const bx = x + (bunch - (bunches - 1) / 2) * 4.5 * s;
          line(x, cy + 1 * s, bx, cy + 4 * s, "#c9a24a", 0.6 * s);
          begin(accent);
          for (let date = 0; date < 6; date += 1) {
            circlePath(
              bx + ((date % 3) - 1) * 1.3 * s,
              cy + 4.5 * s + Math.floor(date / 3) * 1.6 * s + (date % 3 === 1 ? 0.6 * s : 0),
              0.9 * s,
            );
          }
          context.fill();
        }
      }
      const fronds = 6 + stage;
      const length = (11 + stage * 2.6) * s;
      for (let index = 0; index < fronds; index += 1) {
        const share = index / (fronds - 1) - 0.5;
        const angle = share * 2.9 + sway(time, x, index);
        const ex = x + Math.sin(angle) * length;
        const ey = cy - Math.cos(angle) * length + Math.abs(share) * length * 0.25;
        line(x, cy, ex, ey, shade(color, -0.2), 0.9 * s);
        stroke(color, 0.8 * s);
        context.beginPath();
        for (let leaflet = 1; leaflet <= 7; leaflet += 1) {
          const t = leaflet / 8;
          const px = x + (ex - x) * t;
          const py = cy + (ey - cy) * t;
          const size = (1 - t * 0.5) * 2.8 * s;
          for (const sideAngle of [angle - 0.9, angle + 0.9]) {
            context.moveTo(px, py);
            context.lineTo(px + Math.sin(sideAngle) * size, py - Math.cos(sideAngle) * size);
          }
        }
        context.stroke();
      }
    },

    // Ciemiernik (róża Bożego Narodzenia): liście i kielichy kwiatów z jasnymi płatkami.
    flower(item, x, top, s, stage, time) {
      const { color, accent } = item;
      context.fillStyle = color;
      for (let index = 0; index < 2 + stage; index += 1) {
        const angle = (index - (1 + stage) / 2) * 0.5 + sway(time, x, index);
        context.save();
        context.translate(x, top);
        context.rotate(angle);
        ellipse(0, -(6 + stage * 2) * s, 2.8 * s, (6 + stage * 2) * s);
        context.restore();
      }
      const blooms = Math.min(4, 1 + Math.floor(stage / 2));
      for (let index = 0; index < blooms; index += 1) {
        const fx = x + (index - (blooms - 1) / 2) * 7 * s;
        const fy = top - (14 + stage * 3 - (index % 2) * 3) * s;
        context.fillStyle = accent;
        for (let petal = 0; petal < 5; petal += 1) {
          const angle = (petal / 5) * Math.PI * 2;
          ellipse(fx + Math.cos(angle) * 2.4 * s, fy + Math.sin(angle) * 2.4 * s, 2.2 * s, 1.6 * s, angle);
        }
        context.fillStyle = "#f4c542";
        ellipse(fx, fy, 1.2 * s, 1.2 * s);
      }
    },

    // Ostrokrzew: stożkowaty krzew z kolczastych, lśniących liści i kiście czerwonych jagód; przy 5. etapie czapka
    // śniegu.
    holly(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const height = (14 + stage * 4.2) * s;
      const base = (8 + stage * 1.8) * s;
      const rows = 3 + Math.floor(stage / 2);
      const leaves = [];
      for (let row = 0; row < rows; row += 1) {
        const t = row / rows;
        const ly = top - 2 * s - height * t;
        const half = base * (1 - t * 0.85);
        const count = Math.max(2, Math.round(2 + (1 - t) * (2 + stage * 0.6)));
        for (let index = 0; index < count; index += 1) {
          const share = count > 1 ? index / (count - 1) - 0.5 : 0;
          leaves.push([x + share * half * 2, ly, share * 1.6 + sway(time, x, row + index) * 2]);
        }
      }
      leaves.push([x, top - height - 1 * s, 0]);
      const size = (4.2 + stage * 0.45) * s;
      // Liść ostrokrzewu: zygzak kolców po obu bokach.
      const hollyLeaf = (lx, ly, angle) => {
        const at = turn(lx, ly, angle, size);
        polygonPath([
          at(0, 0.1),
          at(0.42, -0.08),
          at(0.24, -0.3),
          at(0.48, -0.5),
          at(0.22, -0.68),
          at(0.36, -0.9),
          at(0, -1.1),
          at(-0.36, -0.9),
          at(-0.22, -0.68),
          at(-0.48, -0.5),
          at(-0.24, -0.3),
          at(-0.42, -0.08),
        ]);
      };
      begin(color);
      for (const [lx, ly, angle] of leaves) hollyLeaf(lx, ly, angle);
      context.fill();
      begin(shade(color, 0.28));
      for (const [index, [lx, ly, angle]] of leaves.entries()) {
        if (index % 3 === 0)
          ellipsePath(lx + Math.sin(angle) * size * 0.45, ly - size * 0.45, size * 0.12, size * 0.28, angle);
      }
      context.fill();
      const clusters = 1 + stage;
      begin(accent);
      for (let index = 0; index < clusters; index += 1) {
        const [cx, cy] = leaves[(index * 5 + 2) % leaves.length];
        for (const [dx, dy] of [
          [-0.9, 0],
          [0.9, 0],
          [0, -1.1],
        ]) {
          circlePath(cx + dx * s, cy - size * 0.35 + dy * s, 1.2 * s);
        }
      }
      context.fill();
      if (stage >= 5) {
        begin("#ffffff");
        ellipsePath(x, top - height - 1.5 * s, 3.6 * s, 1.6 * s);
        ellipsePath(x - base * 0.35, top - height * 0.62, 3 * s, 1.1 * s);
        ellipsePath(x + base * 0.4, top - height * 0.4, 3.2 * s, 1.1 * s);
        context.fill();
      }
    },

    // Grzybienie (lilia wodna): okrągłe liście z wcięciem pływające w misce wody i kwiat-gwiazda; od 3. etapu pąk.
    pad(item, x, top, s, stage, time) {
      const { color, accent } = item;
      context.fillStyle = "rgba(92, 200, 232, 0.8)";
      ellipse(x, top - 1 * s, (13 + stage) * s, 3.2 * s);
      const pads = 2 + Math.min(2, Math.floor(stage / 2));
      const radius = (5.2 + stage * 0.8) * s;
      const shadow = shade(color, -0.25);
      for (const [lift, padColor] of [
        [0, shadow],
        [0.5 * s, color],
      ]) {
        begin(padColor);
        for (let index = 0; index < pads; index += 1) {
          const px = x + (index - (pads - 1) / 2) * (7 + stage * 1.2) * s + Math.sin(time * 0.6 + index) * 0.6 * s;
          const py = top - (1.8 + (index % 2) * 1.2) * s - lift;
          const notch = Math.PI / 2 + (index % 2 ? 0.5 : -0.5);
          context.moveTo(px, py);
          context.ellipse(px, py, radius, radius * 0.36, 0, notch + 0.3, notch - 0.3 + TAU);
          context.closePath();
        }
        context.fill();
      }
      const fx = x + 1.5 * s;
      const fy = top - (3.5 + stage * 0.4) * s;
      const petal = (4 + stage * 0.7) * s;
      begin(accent);
      for (let index = 0; index < 8; index += 1) leafPath(fx, fy, petal, petal * 0.45, (index - 3.5) * 0.4);
      context.fill();
      begin(shade(accent, 0.5));
      for (let index = 0; index < 5; index += 1) leafPath(fx, fy, petal * 0.72, petal * 0.38, (index - 2) * 0.34);
      context.fill();
      context.fillStyle = "#f4c542";
      circle(fx, fy - petal * 0.15, petal * 0.18);
      if (stage >= 3) {
        const bx = x - (7 + stage) * s;
        line(bx, top - 1.5 * s, bx, top - (6 + stage) * s, shade(color, -0.2), 0.8 * s);
        context.fillStyle = accent;
        context.beginPath();
        leafPath(bx, top - (5.5 + stage) * s, petal * 0.85, petal * 0.5, 0);
        context.fill();
      }
    },

    // Wiktoria królewska: olbrzymie liście z podwiniętym rantem i żeberkami na misce wody, duży biały kwiat
    // (przy 5. etapie z różowym środkiem — kwiat wiktorii różowieje drugiej nocy).
    victoria(item, x, top, s, stage, time) {
      const { color, accent } = item;
      context.fillStyle = "rgba(92, 200, 232, 0.8)";
      ellipse(x, top - 1 * s, 16 * s, 3.4 * s);
      const pads = stage >= 3 ? 2 : 1;
      for (let index = 0; index < pads; index += 1) {
        const rx = (8.5 + stage * 1.5) * s * (index ? 0.75 : 1);
        const px = x + (index ? 1 : -1) * (pads > 1 ? rx * 0.6 : 0) + Math.sin(time * 0.5 + index) * 0.5 * s;
        const py = top - (2 + index) * s;
        context.fillStyle = shade(color, -0.3);
        ellipse(px, py, rx, rx * 0.32);
        context.fillStyle = shade(color, 0.12);
        ellipse(px, py - rx * 0.06, rx * 0.93, rx * 0.26);
        context.fillStyle = color;
        ellipse(px, py - rx * 0.02, rx * 0.86, rx * 0.22);
        stroke(shade(color, -0.18), 0.5 * s);
        context.beginPath();
        for (let rib = 0; rib < 10; rib += 1) {
          const angle = (rib / 10) * TAU;
          context.moveTo(px, py - rx * 0.02);
          context.lineTo(px + Math.cos(angle) * rx * 0.84, py - rx * 0.02 + Math.sin(angle) * rx * 0.21);
        }
        context.stroke();
      }
      const fx = x + (pads > 1 ? -2 : 4) * s;
      const fy = top - (6 + stage) * s;
      line(fx, top - 2 * s, fx, fy, shade(color, -0.25), 1 * s);
      const petal = (4 + stage * 0.6) * s;
      begin(shade(accent, -0.1));
      for (let index = 0; index < 7; index += 1) leafPath(fx, fy, petal, petal * 0.5, (index - 3) * 0.42);
      context.fill();
      begin(stage >= 5 ? "#ffb7cf" : accent);
      for (let index = 0; index < 5; index += 1) leafPath(fx, fy, petal * 0.78, petal * 0.42, (index - 2) * 0.36);
      context.fill();
    },

    // Lawenda: kępka wąskich, szarozielonych listków i wiele cienkich łodyżek z fioletowymi kłosami; przy 5. etapie
    // krąży pszczoła.
    lavender(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const gray = shade(accent, 0.3);
      stroke(gray, 1 * s);
      context.beginPath();
      const blades = 8 + stage * 2;
      for (let index = 0; index < blades; index += 1) {
        const angle = (index / (blades - 1) - 0.5) * 2.4;
        const length = (5 + ((index * 3) % 4) + stage) * s;
        context.moveTo(x, top);
        context.quadraticCurveTo(
          x + Math.sin(angle) * length * 0.5,
          top - length * 0.9,
          x + Math.sin(angle) * length,
          top - Math.cos(angle * 0.8) * length * 0.8,
        );
      }
      context.stroke();
      const stems = 4 + stage * 2;
      const spikes = [];
      stroke(accent, 0.7 * s);
      context.beginPath();
      for (let index = 0; index < stems; index += 1) {
        const share = index / (stems - 1) - 0.5;
        const height = (13 + stage * 4 + ((index * 5) % 4) * 1.5) * s;
        const tx = x + share * (8 + stage * 2.4) * s + sway(time, x, index) * height * 0.5;
        const ty = top - height;
        context.moveTo(x + share * 2 * s, top);
        context.quadraticCurveTo(x + share * 4 * s, top - height * 0.5, tx, ty);
        spikes.push([tx, ty]);
      }
      context.stroke();
      for (const [layer, budColor] of [
        [1, shade(color, -0.15)],
        [0.62, shade(color, 0.2)],
      ]) {
        begin(budColor);
        for (const [tx, ty] of spikes) {
          for (let bud = 0; bud < 6; bud += 1) {
            const size = (1.5 - bud * 0.15) * s * layer;
            circlePath(tx + (bud % 2 ? 0.5 : -0.5) * s, ty + 6 * s - bud * 1.4 * s - (1 - layer) * 0.4 * s, size);
          }
        }
        context.fill();
      }
      if (stage >= 5) {
        const bx = x + Math.cos(time * 1.3) * 12 * s;
        const by = top - (24 + Math.sin(time * 2.6) * 5) * s;
        context.fillStyle = "rgba(255, 255, 255, 0.85)";
        ellipse(bx - 0.6 * s, by - 1.4 * s, 1.1 * s, 0.7 * s, -0.4);
        ellipse(bx + 0.6 * s, by - 1.4 * s, 1.1 * s, 0.7 * s, 0.4);
        context.fillStyle = "#f4c542";
        ellipse(bx, by, 1.8 * s, 1.2 * s);
        line(bx - 0.4 * s, by - 1 * s, bx - 0.4 * s, by + 1 * s, "#3b2f4a", 0.5 * s);
        line(bx + 0.6 * s, by - 1 * s, bx + 0.6 * s, by + 1 * s, "#3b2f4a", 0.5 * s);
      }
    },

    // Figowiec: krótki pień, duże klapowane liście (po trzy płaty) i fioletowe figi od 2. etapu.
    fig(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const height = (8 + stage * 2) * s;
      line(x, top, x, top - height, "#8b5a2b", 2.6 * s);
      context.fillStyle = color;
      const leaves = 2 + stage;
      for (let index = 0; index < leaves; index += 1) {
        const angle = (index - (leaves - 1) / 2) * 0.5 + sway(time, x, index);
        context.save();
        context.translate(x, top - height);
        context.rotate(angle);
        const length = (7 + stage * 1.5) * s;
        ellipse(0, -length, 3 * s, length * 0.55);
        ellipse(-2.6 * s, -length * 0.8, 2.2 * s, length * 0.4, -0.6);
        ellipse(2.6 * s, -length * 0.8, 2.2 * s, length * 0.4, 0.6);
        context.restore();
      }
      if (stage >= 2) {
        context.fillStyle = accent;
        for (let index = 0; index < stage; index += 1) {
          const angle = index * 2.1 + 0.4;
          ellipse(x + Math.cos(angle) * 6 * s, top - height - 4 * s + Math.sin(angle) * 3 * s, 1.8 * s, 2.2 * s);
        }
      }
    },

    // Księżycowa monstera: liście z jasnymi plamkami i świecącą poświatą.
    glow(item, x, top, s, stage, time) {
      const { color, accent } = item;
      halo(x, top - 12 * s, (16 + stage * 3) * s, accent, 0.5);
      context.fillStyle = color;
      const leaves = 2 + stage;
      for (let index = 0; index < leaves; index += 1) {
        const angle = (index - (leaves - 1) / 2) * 0.45 + sway(time, x, index);
        context.save();
        context.translate(x, top);
        context.rotate(angle);
        ellipse(0, -(9 + stage * 2.5) * s, 4 * s, (9 + stage * 2.5) * s);
        context.fillStyle = accent;
        ellipse(1.2 * s, -(8 + stage * 2) * s, 0.8 * s, 1.8 * s);
        context.fillStyle = color;
        context.restore();
      }
    },

    // Gwiezdny kwiat: gwiazdy na łodyżkach, migoczą.
    star(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const stems = 1 + Math.min(3, Math.floor(stage / 2));
      for (let index = 0; index < stems; index += 1) {
        const sx = x + (index - (stems - 1) / 2) * 7 * s;
        const height = (14 + stage * 3 + (index % 2) * 4) * s;
        line(sx, top, sx, top - height, "#5aa86a", 1.8 * s);
        const radius = (4 + stage * 0.5) * s * (0.9 + 0.1 * Math.sin(time * 3 + index));
        context.fillStyle = index % 2 ? accent : color;
        context.beginPath();
        starPath(sx, top - height, radius, 5, 0.45);
        context.fill();
      }
    },

    // ---------- Rozdziały 15–22 — krainy fantazji (uwaga O9) ----------

    // Belladonna (pokrzyk wilcza jagoda): krzaczek z ciemnymi, owalnymi liśćmi, od 2. etapu fioletowe dzwonki,
    // od 3. lśniące czarne jagody na zielonych kielichach.
    belladonna(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const green = "#3d6b3a";
      const height = (12 + stage * 4) * s;
      const branches = 2 + Math.min(3, stage);
      const ends = [];
      stroke(shade(green, -0.25), 1.1 * s);
      context.beginPath();
      for (let index = 0; index < branches; index += 1) {
        const share = index / (branches - 1) - 0.5;
        const ex = x + share * (10 + stage * 3) * s + sway(time, x, index) * 6 * s;
        const ey = top - height * (0.7 + 0.3 * (1 - Math.abs(share) * 2));
        context.moveTo(x, top);
        context.quadraticCurveTo(x + share * 4 * s, top - height * 0.55, ex, ey);
        ends.push([ex, ey, share]);
      }
      context.stroke();
      begin(green);
      for (const [ex, ey, share] of ends) {
        for (const [t, side] of [
          [0.42, -1],
          [0.7, 1],
          [1, 0],
        ]) {
          const lx = x + (ex - x) * t;
          const ly = top + (ey - top) * t;
          leafPath(lx, ly, (5 + stage * 0.8) * s, (3.6 + stage * 0.3) * s, share * 1.4 + side * 0.9);
        }
      }
      context.fill();
      if (stage >= 2) {
        const bells = ends.slice(0, Math.min(ends.length, stage));
        for (const [index, [ex, ey]] of bells.entries()) {
          const bx = ex + (index % 2 ? 2.5 : -2.5) * s;
          const by = ey + 2 * s;
          const swing = Math.sin(time * 2 + index) * 0.12;
          context.fillStyle = color;
          context.beginPath();
          bellPath(bx, by, (3.4 + stage * 0.3) * s, (3.8 + stage * 0.35) * s, swing);
          context.fill();
          context.fillStyle = shade(color, -0.35);
          context.beginPath();
          bellPath(bx, by, (1.6 + stage * 0.15) * s, (1.6 + stage * 0.15) * s, swing);
          context.fill();
        }
      }
      if (stage >= 3) {
        const berries = stage - 1;
        for (let index = 0; index < berries; index += 1) {
          const [ex, ey] = ends[(index * 2 + 1) % ends.length];
          berry(ex + (index % 2 ? -3 : 3) * s, ey + 6 * s + (index % 3) * s, (1.6 + stage * 0.15) * s, accent);
        }
      }
    },

    // Mandragora: rozeta szerokich, pofalowanych liści, a pod nimi korzeń z buzią, który wygląda z doniczki (kołysze
    // się i mruga); od 3. etapu fioletowe kwiatki, od 4. machające rączki-korzonki, przy 5. pomarańczowe jagody.
    mandrake(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const radius = (3.4 + stage * 0.45) * s;
      const bob = Math.sin(time * 2 + x * 0.1) * 0.7 * s;
      const hx = x;
      const hy = top - radius * 0.45 + bob;
      const crown = hy - radius * 0.75;
      const leaves = 4 + stage;
      begin(color);
      for (let index = 0; index < leaves; index += 1) {
        const angle = (index / (leaves - 1) - 0.5) * 2.7 + sway(time, x, index);
        leafPath(hx, crown, (7 + stage * 1.9) * s, (5 + stage * 0.6) * s, angle);
      }
      context.fill();
      stroke(shade(color, -0.25), 0.6 * s);
      context.beginPath();
      for (let index = 0; index < leaves; index += 1) {
        const angle = (index / (leaves - 1) - 0.5) * 2.7 + sway(time, x, index);
        const length = (7 + stage * 1.9) * s * 0.8;
        context.moveTo(hx, crown);
        context.lineTo(hx + Math.sin(angle) * length, crown - Math.cos(angle) * length);
      }
      context.stroke();
      if (stage >= 3) {
        for (let index = 0; index < stage - 1; index += 1) {
          const angle = (index / Math.max(1, stage - 2) - 0.5) * 1.4;
          const fx = hx + Math.sin(angle) * 5 * s;
          const fy = crown - Math.cos(angle) * 5 * s;
          context.fillStyle = "#8a5cc2";
          context.beginPath();
          starPath(fx, fy, 1.8 * s, 5, 0.55);
          context.fill();
          context.fillStyle = "#ffe27a";
          circle(fx, fy, 0.5 * s);
        }
      }
      if (stage >= 5) {
        begin("#f0a030");
        for (const side of [-1, 1]) circlePath(hx + side * 7 * s, crown - 1 * s, 1.4 * s);
        context.fill();
      }
      if (stage >= 4) {
        for (const side of [-1, 1]) {
          const wave = Math.sin(time * 3 + side) * 1.6 * s;
          curve(
            hx + side * radius * 0.8,
            hy + radius * 0.2,
            hx + side * radius * 1.6,
            hy,
            hx + side * radius * 1.9,
            hy - radius * 0.6 + wave,
            shade(accent, -0.2),
            1.2 * s,
          );
        }
      }
      context.fillStyle = shade(accent, -0.15);
      ellipse(hx, hy + radius * 0.15, radius * 1.05, radius * 0.95);
      context.fillStyle = accent;
      ellipse(hx, hy, radius, radius * 0.9);
      const closed = blinking(time, x * 0.013);
      const look = Math.sin(time * 0.8 + x) * 0.3 * radius;
      if (closed) {
        stroke("#3b2f4a", 0.6 * s);
        context.beginPath();
        for (const side of [-1, 1]) {
          context.moveTo(hx + side * radius * 0.42 - radius * 0.14 + look, hy - radius * 0.1);
          context.lineTo(hx + side * radius * 0.42 + radius * 0.14 + look, hy - radius * 0.1);
        }
        context.stroke();
      } else {
        begin("#3b2f4a");
        for (const side of [-1, 1])
          ellipsePath(hx + side * radius * 0.42 + look, hy - radius * 0.1, radius * 0.13, radius * 0.18);
        context.fill();
      }
      context.fillStyle = "rgba(255, 140, 160, 0.55)";
      for (const side of [-1, 1]) ellipse(hx + side * radius * 0.62, hy + radius * 0.22, radius * 0.18, radius * 0.11);
      context.fillStyle = "#6b3a3a";
      ellipse(hx + look * 0.5, hy + radius * 0.35, radius * 0.14, radius * 0.18);
    },

    // Tojad (mordownik): u dołu dłoniaste, głęboko wcinane liście, a na wysokich kłosach niebiesko-fioletowe kwiaty
    // w kształcie hełmów (im wyżej, tym mniejsze); kłosów przybywa z etapem.
    aconite(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const leaves = 3 + Math.floor(stage / 2);
      begin(accent);
      for (let index = 0; index < leaves; index += 1) {
        const share = index / (leaves - 1) - 0.5;
        const lx = x + share * (8 + stage * 2) * s;
        const ly = top - (3 + (1 - Math.abs(share) * 2) * 3) * s;
        for (let lobe = 0; lobe < 5; lobe += 1) {
          leafPath(lx, ly, (4.5 + stage * 0.5) * s, 1.6 * s, share * 1.4 + (lobe - 2) * 0.42);
        }
      }
      context.fill();
      const spikes = 1 + Math.floor(stage / 2);
      for (let spike = 0; spike < spikes; spike += 1) {
        const share = spikes > 1 ? spike / (spikes - 1) - 0.5 : 0;
        const height = (16 + stage * 5) * s * (1 - Math.abs(share) * 0.35);
        const bx = x + share * 7 * s;
        const tx = bx + sway(time, x, spike) * height * 0.5;
        line(bx, top - 2 * s, tx, top - height, shade(accent, -0.2), 1 * s);
        // Kwiaty-hełmy w dwóch odcieniach (co trzeci ciemniejszy) i jaśniejsze dolne płatki — po jednym wypełnieniu.
        const flowers = [];
        for (let index = 0; index < 4 + stage; index += 1) {
          const t = 0.35 + (index / (4 + stage)) * 0.6;
          flowers.push({
            fx: bx + (tx - bx) * t + (index % 2 ? 1.6 : -1.6) * s,
            fy: top - height * t,
            r: (2.2 + stage * 0.15) * s * (1 - t * 0.45),
            face: index % 2 ? 1 : -1,
            dark: index % 3 === 0,
          });
        }
        for (const [dark, hoodColor] of [
          [false, color],
          [true, shade(color, -0.15)],
        ]) {
          begin(hoodColor);
          for (const { fx, fy, r, face } of flowers.filter((flower) => flower.dark === dark)) {
            context.moveTo(fx - face * r, fy + r * 0.3);
            context.quadraticCurveTo(fx - face * r * 1.1, fy - r * 1.7, fx + face * r * 0.45, fy - r * 1.25);
            context.lineTo(fx + face * r * 0.95, fy - r * 0.15);
            context.quadraticCurveTo(fx + face * r * 0.2, fy + r * 0.55, fx - face * r, fy + r * 0.3);
            context.closePath();
          }
          context.fill();
        }
        begin(shade(color, 0.3));
        for (const { fx, fy, r, face } of flowers) ellipsePath(fx + face * r * 0.2, fy + r * 0.55, r * 0.45, r * 0.3);
        context.fill();
        begin(shade(color, 0.15));
        for (let bud = 0; bud < 3; bud += 1) circlePath(tx, top - height - bud * 1.6 * s, (1 - bud * 0.25) * s);
        context.fill();
      }
    },

    // Upiorna dynia: pnącze z wielkimi liśćmi i wąsami, dynie z wyciętymi buziami, w których migocze światło;
    // dyń przybywa z etapem.
    pumpkin(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const leafCount = 2 + stage;
      begin(accent);
      for (let index = 0; index < leafCount; index += 1) {
        const share = index / (leafCount - 1) - 0.5;
        const lx = x + share * (14 + stage * 3) * s;
        const ly = top - (6 + stage * 1.6) * s - (1 - Math.abs(share) * 2) * 4 * s + Math.sin(time + index) * 0.5 * s;
        const r = (3.4 + stage * 0.4) * s;
        circlePath(lx, ly, r);
        circlePath(lx - r * 0.8, ly + r * 0.3, r * 0.75);
        circlePath(lx + r * 0.8, ly + r * 0.3, r * 0.75);
      }
      context.fill();
      stroke(shade(accent, 0.25), 0.7 * s);
      context.beginPath();
      for (const side of [-1, 1]) {
        const cx = x + side * (10 + stage * 2) * s;
        const cy = top - (12 + stage * 2) * s;
        context.moveTo(x + side * 4 * s, top - 4 * s);
        context.quadraticCurveTo(cx, top - 4 * s, cx, cy);
        context.arc(
          cx - side * 1.2 * s,
          cy,
          1.2 * s,
          side > 0 ? 0 : Math.PI,
          side > 0 ? Math.PI * 1.6 : -Math.PI * 0.6,
          side < 0,
        );
      }
      context.stroke();
      const pumpkins = [
        { dx: 0, dy: 0, r: (4.6 + stage * 0.9) * s },
        { dx: -(8 + stage * 1.6) * s, dy: -1 * s, r: (3.2 + stage * 0.5) * s },
        { dx: (8 + stage * 1.6) * s, dy: -0.5 * s, r: (3 + stage * 0.45) * s },
      ].slice(0, Math.min(3, 1 + Math.floor(stage / 2)));
      for (const [index, pumpkin] of [...pumpkins.entries()].reverse()) {
        const px = x + pumpkin.dx;
        const r = pumpkin.r;
        const py = top - r * 0.75 + pumpkin.dy;
        const flicker = 0.75 + 0.25 * Math.sin(time * 9 + index * 2.3) * Math.sin(time * 5.3 + index);
        halo(px, py, r * 2, "#ffd34a", 0.35 * flicker);
        context.fillStyle = shade(color, -0.2);
        ellipse(px - r * 0.45, py, r * 0.6, r * 0.82);
        ellipse(px + r * 0.45, py, r * 0.6, r * 0.82);
        context.fillStyle = color;
        ellipse(px, py, r * 0.62, r * 0.86);
        line(px, py - r * 0.8, px + r * 0.15, py - r * 1.15, "#5a6b2a", r * 0.2);
        context.globalAlpha = 0.65 + 0.35 * flicker;
        context.fillStyle = "#ffd34a";
        context.beginPath();
        for (const side of [-1, 1]) {
          polygonPath([
            [px + side * r * 0.42, py - r * 0.32],
            [px + side * r * 0.12, py - r * 0.05],
            [px + side * r * 0.62, py - r * 0.02],
          ]);
        }
        polygonPath([
          [px - r * 0.48, py + r * 0.22],
          [px - r * 0.28, py + r * 0.36],
          [px - r * 0.12, py + r * 0.24],
          [px, py + r * 0.4],
          [px + r * 0.12, py + r * 0.24],
          [px + r * 0.28, py + r * 0.36],
          [px + r * 0.48, py + r * 0.22],
          [px + r * 0.3, py + r * 0.6],
          [px - r * 0.3, py + r * 0.6],
        ]);
        context.fill();
        context.globalAlpha = 1;
      }
    },

    // Kwiat paproci (z nocy świętojańskiej): sztywne liście paproci, a pośrodku na łodyżce świecący kwiat —
    // ogniste płatki, złota poświata, promienie i krążące iskierki.
    fernFlower(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const fronds = 3 + stage;
      for (let index = 0; index < fronds; index += 1) {
        const share = index / (fronds - 1) - 0.5;
        const length = (10 + stage * 2.6) * s * (1 - Math.abs(share) * 0.3);
        const p0 = [x, top];
        const p1 = [x + share * length * 0.9, top - length * 0.9];
        const p2 = [
          x + share * length * 1.7 + sway(time, x, index) * length,
          top - length * (1 - Math.abs(share) * 0.9),
        ];
        curve(...p0, ...p1, ...p2, shade(accent, -0.15), 0.9 * s);
        begin(index % 2 ? accent : shade(accent, 0.15));
        for (let pinna = 1; pinna <= 8; pinna += 1) {
          const point = onCurve(p0, p1, p2, 0.15 + (pinna / 9) * 0.85);
          const size = (1 - pinna / 12) * (2.6 + stage * 0.3) * s;
          leafPath(point.x, point.y, size, size * 0.5, point.angle - 1.2);
          leafPath(point.x, point.y, size, size * 0.5, point.angle + 1.2);
        }
        context.fill();
      }
      const height = (13 + stage * 4) * s;
      const fx = x + sway(time, x, 9) * 6 * s;
      const fy = top - height;
      line(x, top, fx, fy, shade(accent, -0.3), 1 * s);
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.4);
      halo(fx, fy, (8 + stage * 2) * s * (0.85 + 0.15 * pulse), "#ffd23f", 0.55);
      stroke("#fff3b0", 0.6 * s);
      context.globalAlpha = 0.35 + 0.35 * pulse;
      context.beginPath();
      for (let ray = 0; ray < 8; ray += 1) {
        const angle = (ray / 8) * TAU + time * 0.4;
        context.moveTo(fx + Math.cos(angle) * 3 * s, fy + Math.sin(angle) * 3 * s);
        context.lineTo(fx + Math.cos(angle) * (7 + stage * 1.6) * s, fy + Math.sin(angle) * (7 + stage * 1.6) * s);
      }
      context.stroke();
      context.globalAlpha = 1;
      const petal = (3.6 + stage * 0.5) * s;
      begin(color);
      for (let index = 0; index < 6; index += 1) leafPath(fx, fy, petal, petal * 0.7, (index / 6) * TAU);
      context.fill();
      begin("#ffd23f");
      for (let index = 0; index < 6; index += 1) leafPath(fx, fy, petal * 0.6, petal * 0.45, (index / 6) * TAU + 0.5);
      context.fill();
      context.fillStyle = "#fffaf2";
      circle(fx, fy, petal * 0.22);
      for (let index = 0; index < 2 + stage; index += 1) {
        const angle = time * 1.2 + (index / (2 + stage)) * TAU;
        const distance = (8 + stage * 1.5) * s;
        sparkle(
          fx + Math.cos(angle) * distance,
          fy + Math.sin(angle) * distance * 0.6,
          1.4 * s,
          "#fff3b0",
          time,
          index,
        );
      }
    },

    // Muchomor: kępka grzybów z czerwonymi kapeluszami w białe kropki i białymi trzonami z kołnierzykiem; z etapem
    // przybywa grzybów, a przy 5. największy ma drzwiczki i okienko (domek krasnoludka).
    toadstool(item, x, top, s, stage, time) {
      const { color, accent } = item;
      stroke("#5a9a3a", 0.8 * s);
      context.beginPath();
      for (let blade = 0; blade < 7; blade += 1) {
        const bx = x + (blade - 3) * 2.6 * s;
        context.moveTo(bx, top);
        context.lineTo(bx + (blade % 2 ? 1 : -1) * 1.2 * s, top - (2.5 + (blade % 3)) * s);
      }
      context.stroke();
      const mushrooms = [
        { dx: 0, height: (8 + stage * 3) * s, r: (5.5 + stage * 1.2) * s },
        { dx: -(7 + stage) * s, height: (5 + stage * 1.5) * s, r: (3.6 + stage * 0.6) * s },
        { dx: (7 + stage) * s, height: (4 + stage * 1.2) * s, r: (3.2 + stage * 0.5) * s },
        { dx: -(12 + stage * 1.6) * s, height: (3 + stage) * s, r: (2.4 + stage * 0.3) * s },
        { dx: (12 + stage * 1.6) * s, height: (2.6 + stage) * s, r: (2.2 + stage * 0.3) * s },
      ].slice(0, Math.min(5, 1 + stage));
      for (const [index, mushroom] of [...mushrooms.entries()].reverse()) {
        const mx = x + mushroom.dx;
        const { height, r } = mushroom;
        const capY = top - height;
        const tilt = index ? (mushroom.dx > 0 ? 0.12 : -0.12) : 0;
        context.fillStyle = accent;
        context.beginPath();
        polygonPath([
          [mx - r * 0.3, top],
          [mx - r * 0.22, capY],
          [mx + r * 0.22, capY],
          [mx + r * 0.3, top],
        ]);
        context.fill();
        context.fillStyle = shade(accent, -0.1);
        ellipse(mx, capY + height * 0.4, r * 0.38, r * 0.12);
        context.fillStyle = shade(accent, -0.08);
        ellipse(mx, capY + r * 0.05, r * 0.95, r * 0.22, tilt);
        context.fillStyle = color;
        context.beginPath();
        context.moveTo(mx - Math.cos(tilt) * r, capY - Math.sin(tilt) * r);
        context.ellipse(mx, capY, r, r * 0.78, tilt, Math.PI, TAU);
        context.closePath();
        context.fill();
        begin(shade(color, 0.25));
        ellipsePath(mx - r * 0.35, capY - r * 0.55, r * 0.22, r * 0.1, -0.5);
        context.fill();
        begin("#fffaf2");
        for (const [sx, sy, size] of [
          [-0.5, -0.25, 0.14],
          [0.1, -0.55, 0.16],
          [0.55, -0.3, 0.12],
          [-0.15, -0.2, 0.1],
          [0.3, -0.62, 0.08],
        ]) {
          circlePath(mx + sx * r, capY + sy * r, size * r);
        }
        context.fill();
        if (index === 0 && stage >= 5) {
          context.fillStyle = "#8b5a2b";
          context.beginPath();
          context.roundRect(mx - r * 0.13, top - r * 0.5, r * 0.26, r * 0.5, [r * 0.13, r * 0.13, 0, 0]);
          context.fill();
          context.fillStyle = "#f4c542";
          circle(mx + r * 0.06, top - r * 0.25, Math.max(0.5, r * 0.03));
          circle(mx, capY + height * 0.25, r * 0.08);
        }
      }
    },

    // Smocze drzewo: gruby pień, który rozwidla się po dwa (z etapem — więcej pięter), a na końcach gałęzi kępki
    // sztywnych, kolczastych liści — razem korona-parasol; od 3. etapu kapie czerwona „smocza krew”.
    dragonTree(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const levels = 1 + Math.min(2, Math.floor(stage / 2));
      const trunk = (8 + stage * 2) * s;
      const tips = [];
      const branch = (px, py, angle, length, width, depth) => {
        const ex = px + Math.sin(angle) * length;
        const ey = py - Math.cos(angle) * length;
        line(px, py, ex, ey, accent, width);
        if (depth > 0) {
          for (const side of [-1, 1]) branch(ex, ey, angle + side * 0.5, length * 0.78, width * 0.72, depth - 1);
        } else tips.push([ex, ey, angle]);
      };
      line(x, top, x, top - trunk, accent, (3 + stage * 0.5) * s);
      line(x - (0.8 + stage * 0.12) * s, top, x - (0.8 + stage * 0.12) * s, top - trunk, shade(accent, 0.25), 0.8 * s);
      for (const side of [-1, 1])
        branch(x, top - trunk, side * 0.55, (5 + stage * 1.2) * s, (2.2 + stage * 0.3) * s, levels - 1);
      for (const [layer, leafColor] of [
        [1, shade(color, -0.2)],
        [0.75, color],
      ]) {
        begin(leafColor);
        for (const [index, [tx, ty]] of tips.entries()) {
          const spikes = 7 + Math.floor(stage / 2);
          for (let spike = 0; spike < spikes; spike += 1) {
            const angle = (spike / (spikes - 1) - 0.5) * 2.9 + sway(time, x, index) * 2;
            leafPath(tx, ty, (4.5 + stage * 0.7) * s * layer, 1.2 * s, angle);
          }
        }
        context.fill();
      }
      if (stage >= 3) {
        context.fillStyle = "#c0262c";
        for (let drop = 0; drop < stage - 2; drop += 1) {
          const fall = ((time * 0.35 + drop * 0.37) % 1) * trunk * 0.5;
          const dx = x + (drop % 2 ? 1 : -1) * (1.2 + stage * 0.25) * s;
          const dy = top - trunk * 0.85 + fall;
          context.beginPath();
          context.moveTo(dx, dy - 1.4 * s);
          context.quadraticCurveTo(dx + 0.9 * s, dy, dx, dy + 0.8 * s);
          context.quadraticCurveTo(dx - 0.9 * s, dy, dx, dy - 1.4 * s);
          context.fill();
        }
      }
    },

    // Ognisty kwiat: płatki jak płomienie (migoczą), w środku żółty płomyczek i jasne serce, złota poświata
    // i iskry lecące w górę; kwiatów przybywa z etapem.
    flame(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const green = "#5a7a3a";
      begin(green);
      for (let index = 0; index < 3 + Math.floor(stage / 2); index += 1) {
        const angle = (index % 2 ? 1 : -1) * (0.6 + Math.floor(index / 2) * 0.3);
        leafPath(x, top, (7 + stage * 1.4) * s, 2.6 * s, angle);
      }
      context.fill();
      const flowers = [
        { dx: 0, height: (14 + stage * 4.5) * s, size: 1 },
        { dx: -(6 + stage) * s, height: (10 + stage * 3) * s, size: 0.72 },
        { dx: (6 + stage) * s, height: (8 + stage * 2.6) * s, size: 0.62 },
      ].slice(0, 1 + Math.floor((stage - 1) / 2));
      for (const [index, flower] of [...flowers.entries()].reverse()) {
        const fx = x + flower.dx + sway(time, x, index) * 6 * s;
        const fy = top - flower.height;
        curve(x + flower.dx * 0.2, top, x + flower.dx * 0.8, top - flower.height * 0.5, fx, fy, green, 1 * s);
        const size = (5 + stage * 0.9) * s * flower.size;
        halo(fx, fy - size * 0.4, size * 2.2, accent, 0.45 + 0.1 * Math.sin(time * 4 + index));
        begin(color);
        for (let petal = 0; petal < 5; petal += 1) {
          const flicker = 0.82 + 0.18 * Math.sin(time * 9 + petal * 1.7 + index);
          leafPath(fx, fy, size * flicker * (petal === 2 ? 1.25 : 1), size * 0.5, (petal - 2) * 0.42);
        }
        context.fill();
        begin(accent);
        for (let petal = 0; petal < 3; petal += 1) {
          const flicker = 0.85 + 0.15 * Math.sin(time * 11 + petal * 2.1 + index);
          leafPath(fx, fy, size * 0.68 * flicker, size * 0.36, (petal - 1) * 0.36);
        }
        context.fill();
        context.fillStyle = "#fffbe0";
        ellipse(fx, fy - size * 0.2, size * 0.16, size * 0.24);
        for (let ember = 0; ember < 2 + stage; ember += 1) {
          const rise = (time * 10 * s + ember * 9 * s) % (size * 3.2);
          context.globalAlpha = 1 - rise / (size * 3.2);
          context.fillStyle = ember % 2 ? accent : color;
          circle(fx + Math.sin(time * 3 + ember * 2) * size * 0.5, fy - size - rise, 0.6 * s);
        }
        context.globalAlpha = 1;
      }
    },

    // Kryształowa róża: srebrna łodyga z kryształowymi kolcami, liście jak oszlifowane kryształki i kwiat z płatków-
    // ścianek (dwie warstwy, jasne odblaski); iskierki wokół, przy 5. etapie dwa kwiaty.
    crystalRose(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const stem = "#b9b3d9";
      const blooms = [
        { dx: 0, height: (14 + stage * 4.5) * s, size: (6 + stage * 1.2) * s },
        { dx: (8 + stage) * s, height: (9 + stage * 3) * s, size: (4.4 + stage * 0.8) * s },
      ].slice(0, stage >= 5 ? 2 : 1);
      for (const [index, bloom] of [...blooms.entries()].reverse()) {
        const fx = x + bloom.dx + sway(time, x, index) * 5 * s;
        const fy = top - bloom.height;
        curve(x + bloom.dx * 0.2, top, x + bloom.dx * 0.6, top - bloom.height * 0.5, fx, fy, stem, 1.1 * s);
        begin(shade(stem, 0.3));
        for (let thorn = 1; thorn <= 3; thorn += 1) {
          const tx = x + bloom.dx * 0.2 + (fx - x - bloom.dx * 0.2) * (thorn / 4);
          const ty = top - bloom.height * (thorn / 4);
          const side = thorn % 2 ? 1 : -1;
          polygonPath([
            [tx, ty - 0.8 * s],
            [tx + side * 1.8 * s, ty - 1.6 * s],
            [tx, ty + 0.4 * s],
          ]);
        }
        context.fill();
        if (index === 0) {
          const leaves = 1 + Math.min(3, stage);
          for (let leaf = 0; leaf < leaves; leaf += 1) {
            const side = leaf % 2 ? 1 : -1;
            const lx = x + (fx - x) * (0.25 + leaf * 0.15);
            const ly = top - bloom.height * (0.25 + leaf * 0.15);
            const at = turn(lx, ly, side * 1.1, (4.5 + stage * 0.7) * s);
            context.fillStyle = "#8fd9c8";
            context.beginPath();
            polygonPath([at(0, 0), at(0.42, -0.5), at(0, -1.2), at(-0.42, -0.5)]);
            context.fill();
            context.fillStyle = "rgba(255, 255, 255, 0.55)";
            context.beginPath();
            polygonPath([at(0, 0), at(0.42, -0.5), at(0, -1.2)]);
            context.fill();
          }
        }
        // Trzy pierścienie płatków-ścianek; w każdym jedno wypełnienie płatków i jedno jasnych połówek (odblask).
        const size = bloom.size;
        for (const [ring, petalColor, petals, twist] of [
          [1, color, 6, 0],
          [0.68, accent, 5, 0.6],
          [0.4, shade(color, 0.45), 4, 0.2],
        ]) {
          const facets = [];
          for (let petal = 0; petal < petals; petal += 1) {
            const at = turn(fx, fy, (petal / petals) * TAU + twist + time * 0.05, size * ring);
            facets.push([at(0, 0), at(0.5, -0.55), at(0, -1), at(-0.5, -0.55)]);
          }
          begin(petalColor);
          for (const facet of facets) polygonPath(facet);
          context.fill();
          begin("rgba(255, 255, 255, 0.4)");
          for (const facet of facets) polygonPath(facet.slice(0, 3));
          context.fill();
        }
        context.fillStyle = "#ffffff";
        context.beginPath();
        starPath(fx, fy, size * 0.22, 6, 0.6);
        context.fill();
      }
      for (let index = 0; index < 2 + stage; index += 1) {
        const [px, py] = spiralPoint(index, 2 + stage, (10 + stage * 2) * s, (9 + stage * 1.6) * s);
        sparkle(x + px, top - blooms[0].height + py, 1.5 * s, "#ffffff", time, index * 1.3);
      }
    },

    // Świecący dzwonek: łukowate łodyżki, na nich zwisające dzwonki, które świecą i kołyszą się jak wahadła;
    // u dołu drobne okrągłe listki.
    bellflower(item, x, top, s, stage, time) {
      const { color, accent } = item;
      begin(accent);
      for (let index = 0; index < 4 + stage; index += 1) {
        const share = index / (3 + stage) - 0.5;
        circlePath(x + share * (12 + stage * 2) * s, top - (1.5 + (index % 2) * 1.5) * s, (1.8 + stage * 0.15) * s);
      }
      context.fill();
      const stems = 1 + Math.floor((stage + 1) / 2);
      for (let stem = 0; stem < stems; stem += 1) {
        const side = stem % 2 ? 1 : -1;
        const height = (14 + stage * 4 - stem * 2) * s;
        const reach = (6 + stage * 1.6 + stem * 2) * s * side;
        const p0 = [x + side * stem * 1.5 * s, top];
        const p1 = [x + reach * 0.2, top - height * 1.3];
        const p2 = [x + reach + sway(time, x, stem) * 8 * s, top - height * 0.75];
        curve(...p0, ...p1, ...p2, shade(accent, -0.1), 0.9 * s);
        // Dzwonki łodyżki: jedna wspólna poświata (pulsuje), potem dzwonki, jasne wnętrza i serduszka — po jednym
        // wypełnieniu.
        const count = 2 + Math.floor(stage / 2);
        const bells = [];
        for (let bell = 0; bell < count; bell += 1) {
          const point = onCurve(p0, p1, p2, 0.4 + (bell / Math.max(1, count - 1)) * 0.6);
          const swing = Math.sin(time * 2 + bell * 1.3 + stem) * 0.18;
          const width = (3.4 + stage * 0.35) * s * (1 - bell * 0.08);
          bells.push({ x: point.x, y: point.y, swing, width });
        }
        const middle = bells[Math.floor(count / 2)];
        const pulse = 0.5 + 0.5 * Math.sin(time * 2.5 + stem * 2);
        halo(middle.x, middle.y + middle.width, middle.width * (2.2 + count * 0.5), color, 0.3 + 0.25 * pulse);
        begin(shade(color, -0.1));
        for (const bell of bells) bellPath(bell.x, bell.y, bell.width, bell.width * 1.15, bell.swing);
        context.fill();
        begin(shade(color, 0.55));
        for (const bell of bells) bellPath(bell.x, bell.y, bell.width * 0.55, bell.width * 0.7, bell.swing);
        context.fill();
        begin("#ffffff");
        for (const bell of bells) {
          circlePath(
            bell.x - Math.sin(bell.swing) * bell.width * 1.25,
            bell.y + Math.cos(bell.swing) * bell.width * 1.25,
            0.6 * s,
          );
        }
        context.fill();
      }
    },

    // Naparstnica („rękawiczki wróżek”): rozeta miękkich liści i wysokie kłosy rurkowatych dzwonków z ciemnymi
    // plamkami w środku; u góry kłosa zielone pąki.
    foxglove(item, x, top, s, stage, time) {
      const { color, accent } = item;
      begin(accent);
      for (let index = 0; index < 4 + stage; index += 1) {
        const share = index / (3 + stage) - 0.5;
        leafPath(x, top, (6 + stage * 1.2) * s, (4.2 + stage * 0.3) * s, share * 2.8);
      }
      context.fill();
      const spikes = 1 + Math.floor(stage / 2);
      for (let spike = 0; spike < spikes; spike += 1) {
        const share = spikes > 1 ? spike / (spikes - 1) - 0.5 : 0;
        const height = (18 + stage * 5) * s * (1 - Math.abs(share) * 0.3);
        const bx = x + share * 8 * s;
        const tx = bx + sway(time, x, spike) * height * 0.4;
        line(bx, top - 1 * s, tx, top - height, shade(accent, -0.15), 1 * s);
        // Dzwonki, ich jasne gardziele i ciemne plamki — każde w jednym wypełnieniu.
        const bells = [];
        for (let index = 0; index < 4 + stage; index += 1) {
          const t = 0.3 + (index / (4 + stage)) * 0.6;
          const side = index % 2 ? 1 : -1;
          const px = bx + (tx - bx) * t + side * 0.6 * s;
          const py = top - height * t;
          const size = (3.8 + stage * 0.45) * s * (1 - t * 0.45);
          const angle = side * 0.55;
          // Gardziel: na osi dzwonka, 1,3 rozmiaru od nasady (dzwonek zwisa — oś obrócona o π).
          bells.push({
            px,
            py,
            size,
            angle,
            mx: px - Math.sin(angle) * size * 1.3,
            my: py + Math.cos(angle) * size * 1.3,
          });
        }
        begin(color);
        for (const bell of bells) bellPath(bell.px, bell.py, bell.size * 0.9, bell.size * 1.5, bell.angle);
        context.fill();
        begin(shade(color, 0.5));
        for (const bell of bells) ellipsePath(bell.mx, bell.my, bell.size * 0.3, bell.size * 0.16, bell.angle);
        context.fill();
        begin(shade(color, -0.45));
        for (const { mx, my, size } of bells) {
          circlePath(mx - size * 0.1, my - size * 0.02, Math.max(0.4, size * 0.06));
          circlePath(mx + size * 0.12, my + size * 0.04, Math.max(0.4, size * 0.05));
        }
        context.fill();
        begin(shade(accent, 0.2));
        for (let bud = 0; bud < 3; bud += 1) {
          circlePath(tx + (bud % 2 ? 0.6 : -0.6) * s, top - height - bud * 1.5 * s + 2 * s, (1.1 - bud * 0.25) * s);
        }
        context.fill();
      }
    },

    // Tęczowy tulipan: szerokie liście i tulipany, w których każdy płatek ma inny kolor tęczy; przy 5. etapie
    // migoczą iskierki.
    rainbowTulip(item, x, top, s, stage, time) {
      const { accent } = item;
      begin(accent);
      for (let index = 0; index < 2 + Math.floor(stage / 2); index += 1) {
        const side = index % 2 ? 1 : -1;
        leafPath(
          x + side * 1 * s,
          top,
          (9 + stage * 2) * s,
          (4 + stage * 0.4) * s,
          side * (0.32 + Math.floor(index / 2) * 0.25),
        );
      }
      context.fill();
      const tulips = [
        { dx: 0, height: (14 + stage * 4) * s },
        { dx: -(6 + stage) * s, height: (11 + stage * 3) * s },
        { dx: (6 + stage) * s, height: (10 + stage * 2.8) * s },
      ].slice(0, 1 + Math.floor(stage / 2));
      for (const [index, tulip] of [...tulips.entries()].reverse()) {
        const fx = x + tulip.dx + sway(time, x, index) * 6 * s;
        const fy = top - tulip.height;
        curve(
          x + tulip.dx * 0.2,
          top,
          x + tulip.dx * 0.7,
          top - tulip.height * 0.5,
          fx,
          fy,
          shade(accent, -0.1),
          1.1 * s,
        );
        const size = (5.4 + stage * 0.8) * s;
        const colors = [0, 1, 2].map((petal) => RAINBOW[(index * 2 + petal) % RAINBOW.length]);
        for (const [petal, angle, scaleX] of [
          [0, 0, 0.62],
          [1, -0.32, 0.55],
          [2, 0.32, 0.55],
        ]) {
          context.fillStyle = colors[petal];
          context.beginPath();
          leafPath(fx, fy + size * 0.15, size * 1.15, size * scaleX * 1.6, angle);
          context.fill();
        }
        context.fillStyle = "rgba(255, 255, 255, 0.35)";
        context.beginPath();
        leafPath(fx - size * 0.15, fy, size * 0.8, size * 0.3, -0.1);
        context.fill();
      }
      if (stage >= 5) {
        for (let index = 0; index < 4; index += 1) {
          const [px, py] = spiralPoint(index, 4, 12 * s, 6 * s);
          sparkle(x + px, top - tulips[0].height + py, 1.4 * s, "#ffffff", time, index * 1.6);
        }
      }
    },

    // Chmurnik: cienkie, falujące łodyżki zakończone puszystymi chmurkami (unoszą się i opadają); od 3. etapu
    // z chmurki pada deszczyk do doniczki, przy 5. nad nią mała tęcza.
    cloud(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const clouds = [
        { dx: 0, height: (15 + stage * 4) * s, size: (4 + stage * 0.8) * s },
        { dx: -(7 + stage * 1.4) * s, height: (10 + stage * 3) * s, size: (3 + stage * 0.55) * s },
        { dx: (7 + stage * 1.4) * s, height: (8 + stage * 2.5) * s, size: (2.8 + stage * 0.5) * s },
      ].slice(0, 1 + Math.floor(stage / 2));
      const positions = clouds.map((puff, index) => {
        const bob = Math.sin(time * 1.2 + index * 1.7) * 1.5 * s;
        return [x + puff.dx + Math.sin(time * 0.7 + index) * 1.5 * s, top - puff.height + bob];
      });
      stroke(accent, 0.8 * s);
      context.beginPath();
      for (const [index, [cx, cy]] of positions.entries()) {
        const baseX = x + clouds[index].dx * 0.25;
        context.moveTo(baseX, top);
        context.bezierCurveTo(baseX - 3 * s, top - (top - cy) * 0.35, cx + 3 * s, top - (top - cy) * 0.65, cx, cy);
      }
      context.stroke();
      if (stage >= 5) {
        const [cx, cy] = positions[0];
        const size = clouds[0].size;
        for (const [index, arcColor] of ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7"].entries()) {
          stroke(arcColor, 0.8 * s);
          context.beginPath();
          context.arc(cx + size * 1.6, cy + size * 0.2, size * (1.5 - index * 0.2), Math.PI, TAU);
          context.stroke();
        }
      }
      if (stage >= 3) {
        const [cx, cy] = positions[0];
        const size = clouds[0].size;
        stroke("#6fc3ff", 0.7 * s);
        context.beginPath();
        for (let drop = 0; drop < 4; drop += 1) {
          const fall = (time * 18 * s + drop * 7 * s) % Math.max(1, top - cy - size * 0.5);
          const dx = cx + (drop - 1.5) * size * 0.45;
          context.moveTo(dx, cy + size * 0.5 + fall);
          context.lineTo(dx - 0.4 * s, cy + size * 0.5 + fall + 1.6 * s);
        }
        context.stroke();
      }
      for (const [layer, puffColor, lift] of [
        [1, color, 0],
        [0.8, "#ffffff", 0.35],
      ]) {
        begin(puffColor);
        for (const [index, [cx, cy]] of positions.entries()) {
          const size = clouds[index].size * layer;
          const up = lift * clouds[index].size;
          circlePath(cx, cy - size * 0.35 - up, size * 0.75);
          circlePath(cx - size * 0.75, cy - up * 0.6, size * 0.55);
          circlePath(cx + size * 0.75, cy - up * 0.6, size * 0.6);
          ellipsePath(cx, cy + size * 0.12 - up * 0.4, size * 1.25, size * 0.42);
        }
        context.fill();
      }
    },

    // Sowi storczyk: storczyk, którego kwiaty wyglądają jak sowie głowy — uszka z płatków, okrągłe oczy (mrugają
    // i rozglądają się), dziobek i jasny „brzuszek”; z etapem przybywa sówek na pędzie.
    owlOrchid(item, x, top, s, stage, time) {
      const { color, accent } = item;
      begin(accent);
      for (let index = 0; index < 2 + Math.floor(stage / 2); index += 1) {
        const side = index % 2 ? 1 : -1;
        leafPath(
          x,
          top - 0.5 * s,
          (8 + stage * 1.6) * s,
          (6.4 + stage * 0.5) * s,
          side * (1.2 - 0.2 * Math.floor(index / 2)),
        );
      }
      context.fill();
      const height = (17 + stage * 4.5) * s;
      const lean = sway(time, x) * 8 * s;
      const p0 = [x, top - 1 * s];
      const p1 = [x + 1 * s, top - height * 1.2];
      const p2 = [x - (10 + stage * 3) * s + lean, top - height * 0.6];
      curve(...p0, ...p1, ...p2, "#6b7a3a", 1 * s);
      const owls = 1 + Math.floor(stage / 2);
      const look = Math.sin(time * 0.9 + x);
      for (let index = 0; index < owls; index += 1) {
        const point = onCurve(p0, p1, p2, owls > 1 ? 0.5 + (index / (owls - 1)) * 0.5 : 0.75);
        const r = (3.6 + stage * 0.35) * s * (1 - index * 0.08);
        const fx = point.x;
        const fy = point.y + r * 1.2;
        context.fillStyle = shade(color, -0.12);
        context.beginPath();
        leafPath(fx - r * 0.55, fy - r * 0.55, r * 1.1, r * 0.55, -0.5);
        leafPath(fx + r * 0.55, fy - r * 0.55, r * 1.1, r * 0.55, 0.5);
        context.fill();
        context.fillStyle = shade(color, 0.3);
        ellipse(fx, fy + r * 0.85, r * 0.6, r * 0.7);
        context.fillStyle = color;
        ellipse(fx, fy, r * 1.05, r * 0.9);
        context.fillStyle = shade(color, 0.55);
        circle(fx - r * 0.45, fy, r * 0.5);
        circle(fx + r * 0.45, fy, r * 0.5);
        const closed = blinking(time, index * 0.9 + x * 0.01);
        eye(fx - r * 0.45, fy, r * 0.36, look, closed, "#ffd24a");
        eye(fx + r * 0.45, fy, r * 0.36, look, closed, "#ffd24a");
        context.fillStyle = "#f0a030";
        context.beginPath();
        polygonPath([
          [fx - r * 0.14, fy + r * 0.3],
          [fx + r * 0.14, fy + r * 0.3],
          [fx, fy + r * 0.62],
        ]);
        context.fill();
      }
    },

    // Feniksowy kwiat: wysoka łodyga, a na niej kwiat jak rozpostarte skrzydła feniksa — pióra w trzech kolorach
    // ognia (machają), grzebień z płomyczków, od 4. etapu ogon z długich piór; poświata i iskry.
    phoenix(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const leafColor = "#7a3a2a";
      begin(leafColor);
      for (let index = 0; index < 2 + Math.floor(stage / 2); index += 1) {
        const side = index % 2 ? 1 : -1;
        leafPath(x, top, (7 + stage * 1.6) * s, 2.2 * s, side * (0.45 + Math.floor(index / 2) * 0.35));
      }
      context.fill();
      const height = (17 + stage * 5) * s;
      const fx = x + sway(time, x) * 6 * s;
      const fy = top - height;
      curve(x, top, x - 2 * s, top - height * 0.5, fx, fy, shade(accent, -0.35), 1.3 * s);
      const pulse = 0.5 + 0.5 * Math.sin(time * 3);
      halo(fx, fy - 2 * s, (10 + stage * 2.4) * s, accent, 0.4 + 0.15 * pulse);
      if (stage >= 4) {
        begin(color);
        for (let feather = 0; feather < stage - 2; feather += 1) {
          const angle = Math.PI + (feather - (stage - 3) / 2) * 0.35 + Math.sin(time * 1.5 + feather) * 0.08;
          featherPath(fx, fy + 1 * s, (8 + stage * 1.6) * s, 0.22, angle, feather % 2 ? 0.25 : -0.25);
        }
        context.fill();
      }
      const flap = Math.sin(time * 2) * 0.12;
      const feathers = 3 + Math.floor(stage / 2);
      for (const [layer, featherColor] of [
        [1, color],
        [0.75, "#ff8a2e"],
        [0.5, accent],
      ]) {
        begin(featherColor);
        for (const side of [-1, 1]) {
          for (let feather = 0; feather < feathers; feather += 1) {
            const angle = side * (0.45 + (feather / Math.max(1, feathers - 1)) * 1.05 + flap);
            featherPath(fx, fy, (7 + stage * 1.7) * s * layer, 0.2, angle, side * 0.3);
          }
        }
        context.fill();
      }
      begin(accent);
      for (let index = 0; index < 3; index += 1) {
        const flicker = 0.85 + 0.15 * Math.sin(time * 8 + index * 2);
        leafPath(fx, fy - 1 * s, (3.4 + stage * 0.4) * s * flicker, 1.4 * s, (index - 1) * 0.35);
      }
      context.fill();
      context.fillStyle = "#fffbe0";
      circle(fx, fy, (1.2 + stage * 0.15) * s);
      for (let ember = 0; ember < 2 + stage; ember += 1) {
        const range = (16 + stage * 2) * s;
        const rise = (time * 12 * s + ember * 7 * s) % range;
        context.globalAlpha = 1 - rise / range;
        context.fillStyle = ember % 2 ? accent : color;
        circle(fx + Math.sin(time * 2 + ember * 1.9) * 7 * s, fy - 4 * s - rise, 0.7 * s);
      }
      context.globalAlpha = 1;
    },

    // Drzewo życia: korzenie oplatające doniczkę, pień z dwóch splecionych pasm, okrągła, jasna korona z listkami,
    // od 3. etapu złote owoce, a z korony unoszą się świecące duszki-kulki.
    lifeTree(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const height = (11 + stage * 3.4) * s;
      const crownY = top - height - (6 + stage) * s;
      const rx = (9 + stage * 2.1) * s;
      const ry = (7.5 + stage * 1.5) * s;
      stroke(shade(accent, -0.15), 1.1 * s);
      context.beginPath();
      for (let root = 0; root < 2 + stage; root += 1) {
        const side = root % 2 ? 1 : -1;
        const reach = (5 + Math.floor(root / 2) * 3 + stage) * s;
        context.moveTo(x, top - 1 * s);
        context.quadraticCurveTo(x + side * reach * 0.6, top - 1.8 * s, x + side * reach, top + (2 + (root % 3)) * s);
      }
      context.stroke();
      halo(x, crownY, rx * 1.7, color, 0.3);
      for (const [index, strand] of [shade(accent, -0.2), accent].entries()) {
        const side = index ? 1 : -1;
        stroke(strand, (2 + stage * 0.35) * s);
        context.beginPath();
        context.moveTo(x - side * 1.5 * s, top);
        context.bezierCurveTo(
          x + side * 4 * s,
          top - height * 0.35,
          x - side * 4 * s,
          top - height * 0.7,
          x + side * 1 * s,
          crownY + ry * 0.4,
        );
        context.stroke();
      }
      begin(shade(color, -0.35));
      ellipsePath(x, crownY + 1 * s, rx, ry);
      ellipsePath(x - rx * 0.55, crownY + ry * 0.3, rx * 0.5, ry * 0.55);
      ellipsePath(x + rx * 0.55, crownY + ry * 0.3, rx * 0.5, ry * 0.55);
      context.fill();
      const count = 18 + stage * 6;
      for (const [tone, toneColor] of [shade(color, -0.15), color, shade(color, 0.4)].entries()) {
        begin(toneColor);
        for (let index = tone; index < count; index += 3) {
          const [lx, ly] = spiralPoint(index, count, rx * 0.95, ry * 0.9);
          ellipsePath(
            x + lx,
            crownY + ly,
            (2.2 + stage * 0.25) * s,
            (1.4 + stage * 0.15) * s,
            index * 0.9 + sway(time, x, index) * 3,
          );
        }
        context.fill();
      }
      if (stage >= 3) {
        for (let fruit = 0; fruit < stage; fruit += 1) {
          const [px, py] = spiralPoint(fruit * 4 + 2, stage * 4, rx * 0.8, ry * 0.75);
          berry(x + px, crownY + py + 1 * s, (1.3 + stage * 0.12) * s, accent, shade(color, -0.3));
        }
      }
      for (let orb = 0; orb < 2 + stage; orb += 1) {
        const range = (14 + stage * 3) * s;
        const rise = (time * 6 * s + orb * range * 0.37) % range;
        const alpha = Math.sin((rise / range) * Math.PI);
        const ox = x + Math.sin(time * 1.1 + orb * 2.3) * rx * 0.9;
        const oy = crownY - ry * 0.4 - rise;
        halo(ox, oy, 2.6 * s, "#f6ffe0", 0.7 * alpha);
        context.globalAlpha = alpha;
        context.fillStyle = "#ffffff";
        circle(ox, oy, 0.7 * s);
        context.globalAlpha = 1;
      }
    },

    // ---------- Rozdziały 23–32 — dalekie krainy (uwaga K8) ----------

    // Koralowiec: rozgałęziony krzak zaokrąglonych gałązek z jasnymi czubkami-polipami; w górę lecą bąbelki, od
    // 3. etapu na gałęzi siedzi rozgwiazda, od 5. zza korala wypływa rybka.
    coral(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const depth = 2 + (stage >= 2 ? 1 : 0) + (stage >= 4 ? 1 : 0);
      const levels = Array.from({ length: depth }, () => []);
      const tips = [];
      // Gałąź z miejsca (bx, by) pod kątem `angle`; na końcu dwie krótsze.
      const grow = (bx, by, angle, length, level) => {
        const bend = angle + sway(time, x, level * 2) * (level + 1) * 0.6;
        const ex = bx + Math.sin(bend) * length;
        const ey = by - Math.cos(bend) * length;
        levels[level].push([bx, by, ex, ey]);
        if (level + 1 >= depth) {
          tips.push([ex, ey]);
          return;
        }
        const spread = 0.42 + level * 0.05;
        grow(ex, ey, angle - spread, length * 0.76, level + 1);
        grow(ex, ey, angle + spread * 0.85, length * 0.7, level + 1);
      };
      const stems = stage >= 3 ? [-0.55, 0.05, 0.6] : [-0.4, 0.35];
      const length = (8.4 + stage * 1.5) * s;
      if (stage >= 5) {
        const swim = Math.sin(time * 0.8);
        const fx = x + swim * 24 * s;
        const fy = top - 21 * s + Math.sin(time * 2) * 1.5 * s;
        const dir = Math.cos(time * 0.8) >= 0 ? 1 : -1;
        begin("#ff9f43");
        ellipsePath(fx, fy, 4.4 * s, 2.7 * s);
        polygonPath([
          [fx - dir * 3.6 * s, fy],
          [fx - dir * 7 * s, fy - 2.6 * s],
          [fx - dir * 7 * s, fy + 2.6 * s],
        ]);
        context.fill();
        context.fillStyle = "#ffffff";
        ellipse(fx - dir * 0.4 * s, fy, 0.9 * s, 2.5 * s);
        eye(fx + dir * 2.3 * s, fy - 0.6 * s, 1.1 * s, dir, blinking(time, x * 0.01));
      }
      for (const [index, lean] of stems.entries()) {
        grow(x + lean * 6 * s, top + 1 * s, lean, length * (index === 1 ? 1.1 : 0.9), 0);
      }
      for (const [tone, extra] of [
        [shade(color, -0.22), 1.2],
        [color, 0],
      ]) {
        for (const [level, parts] of levels.entries()) {
          stroke(tone, (4.4 - level * 0.8 + stage * 0.16 + extra) * s);
          context.beginPath();
          for (const [ax, ay, ex, ey] of parts) {
            context.moveTo(ax, ay);
            context.lineTo(ex, ey);
          }
          context.stroke();
        }
      }
      begin(accent);
      for (const [ex, ey] of tips) circlePath(ex, ey, (1.7 + stage * 0.1) * s);
      context.fill();
      begin(shade(accent, 0.45));
      for (const [ex, ey] of tips) circlePath(ex - 0.4 * s, ey - 0.5 * s, 0.7 * s);
      context.fill();
      if (stage >= 3) {
        const [, , ex, ey] = levels[0][0];
        begin("#ffd43b");
        starPath(ex, ey + 2 * s, 3.4 * s, 5, 0.5, -Math.PI / 2 + 0.2);
        context.fill();
        begin("#3b2f4a");
        circlePath(ex - 0.8 * s, ey + 1.7 * s, 0.5 * s);
        circlePath(ex + 0.8 * s, ey + 1.7 * s, 0.5 * s);
        context.fill();
      }
      bubbles(x, top - 8 * s, (24 + stage * 5) * s, 2 + stage, time, s, 11 * s);
    },

    // Ukwiał: pękata nóżka i wieniec falujących macek z jasnymi końcówkami; od 2. etapu wygląda z niego rybka błazenek
    // (mruga i kołysze się), dookoła bąbelki.
    anemone(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const height = (6 + stage * 2.1) * s;
      const crown = top - height;
      const half = (4.4 + stage * 0.8) * s;
      // Macki wachlarzem: co druga ciemniejsza, na końcach jasne kulki.
      const tentacles = (count, length, reach, tones, phase) => {
        const ends = [];
        for (const [part, tone] of tones.entries()) {
          stroke(tone, (1.7 + stage * 0.1) * s);
          context.beginPath();
          for (let index = part; index < count; index += tones.length) {
            const share = (index / (count - 1)) * 2 - 1;
            const wave = Math.sin(time * 1.7 + index * 1.1 + phase);
            const angle = share * reach + wave * 0.12;
            const long = length * (0.86 + 0.14 * ((index * 5) % 3));
            const bx = x + share * half * 0.95;
            const ex = bx + Math.sin(angle) * long;
            const ey = crown - Math.cos(angle) * long;
            context.moveTo(bx, crown + 1.5 * s);
            context.quadraticCurveTo(bx + share * long * 0.1 - wave * 2.4 * s, crown - long * 0.6, ex, ey);
            ends.push([ex, ey]);
          }
          context.stroke();
        }
        begin(shade(color, 0.65));
        for (const [ex, ey] of ends) circlePath(ex, ey, (1.5 + stage * 0.08) * s);
        context.fill();
      };
      tentacles(7 + stage * 2, (13 + stage * 3.4) * s, 1.35, [shade(color, -0.28), shade(color, -0.12)], 0);
      if (stage >= 2) {
        const fish = [
          [-1, 0],
          [1, 1.9],
        ].slice(0, stage >= 5 ? 2 : 1);
        for (const [side, offset] of fish) {
          const fx = x + side * (stage >= 5 ? 8.5 : 1) * s + Math.sin(time * 1.1 + offset) * 2.5 * s;
          const fy = crown - (8 + stage * 2 + (side > 0 ? 5 : 0)) * s + Math.sin(time * 2.2 + offset) * 1.2 * s;
          const size = (3.7 + stage * 0.32) * s;
          begin(accent);
          ellipsePath(fx, fy, size * 1.25, size * 0.82);
          polygonPath([
            [fx + side * size, fy],
            [fx + side * size * 1.95, fy - size * 0.7],
            [fx + side * size * 1.95, fy + size * 0.7],
          ]);
          context.fill();
          begin("#ffffff");
          ellipsePath(fx - side * size * 0.25, fy, size * 0.2, size * 0.78);
          ellipsePath(fx + side * size * 0.6, fy, size * 0.16, size * 0.6);
          context.fill();
          eye(fx - side * size * 0.72, fy - size * 0.16, size * 0.27, -side, blinking(time, offset));
        }
      }
      begin(shade(color, -0.34));
      context.moveTo(x - half * 0.95, top + 1 * s);
      context.quadraticCurveTo(x - half * 0.75, top - height * 0.6, x - half * 1.12, crown);
      context.quadraticCurveTo(x, crown - 2.4 * s, x + half * 1.12, crown);
      context.quadraticCurveTo(x + half * 0.75, top - height * 0.6, x + half * 0.95, top + 1 * s);
      context.closePath();
      context.fill();
      stroke(shade(color, -0.14), 0.8 * s);
      context.beginPath();
      for (const share of [-0.55, 0, 0.55]) {
        context.moveTo(x + share * half * 1.3, top);
        context.quadraticCurveTo(x + share * half * 1.05, top - height * 0.5, x + share * half * 1.6, crown + 1 * s);
      }
      context.stroke();
      tentacles(5 + stage, (6 + stage * 1.5) * s, 1.15, [color, shade(color, 0.18)], 2);
      bubbles(x, crown - 6 * s, (20 + stage * 4) * s, 1 + stage, time, s, 13 * s);
    },

    // Lizakowiec: miętowe listki i patyczki w paski, a na nich okrągłe lizaki z kręcącą się spiralą, każdy w innym
    // kolorze; od 3. etapu kokardki, przy 5. iskierki cukru.
    lollipop(item, x, top, s, stage, time) {
      const { color, accent } = item;
      begin(shade(accent, -0.15));
      for (let index = 0; index < 3 + stage; index += 1) {
        const share = index / (2 + stage) - 0.5;
        leafPath(x, top + 1 * s, (6.5 + stage) * s, (4.4 + stage * 0.2) * s, share * 2.9);
      }
      context.fill();
      const colors = [color, "#8f7fe8", "#ffb03b", "#4dabf7", "#69cf8a"];
      const places = [
        [0, 21 + stage * 5.2, 1],
        [-0.42, 16 + stage * 3.6, 0.82],
        [0.42, 17 + stage * 3.2, 0.86],
        [-0.86, 11 + stage * 2.2, 0.68],
        [0.86, 12 + stage * 2, 0.7],
      ].slice(0, stage);
      for (const [index, [share, tall, size]] of [...places.entries()].reverse()) {
        const height = tall * s;
        const r = (5.6 + stage * 0.95) * s * size;
        const lx = x + share * (13 + stage * 1.8) * s + sway(time, x, index) * 9 * s;
        const ly = top - height;
        line(x + share * 5 * s, top, lx, ly, "#ffffff", 2.1 * s);
        stroke(color, 1 * s);
        context.beginPath();
        for (let stripe = 1; stripe < 7; stripe += 1) {
          const t = stripe / 7;
          const px = x + share * 5 * s + (lx - x - share * 5 * s) * t;
          const py = top - height * t;
          context.moveTo(px - 1 * s, py + 0.8 * s);
          context.lineTo(px + 1 * s, py - 0.8 * s);
        }
        context.stroke();
        const candy = colors[index % colors.length];
        context.fillStyle = shade(candy, -0.16);
        circle(lx, ly, r);
        context.fillStyle = shade(candy, 0.12);
        circle(lx, ly, r * 0.9);
        // Spirala: jeden zwój od środka do brzegu, powoli się kręci.
        stroke("#ffffff", r * 0.2);
        context.beginPath();
        for (let point = 0; point <= 26; point += 1) {
          const angle = point * 0.5 + time * 0.7 * (index % 2 ? -1 : 1);
          const radius = (point / 26) * r * 0.74;
          const px = lx + Math.cos(angle) * radius;
          const py = ly + Math.sin(angle) * radius;
          if (point) context.lineTo(px, py);
          else context.moveTo(px, py);
        }
        context.stroke();
        context.fillStyle = "rgba(255, 255, 255, 0.55)";
        ellipse(lx - r * 0.42, ly - r * 0.5, r * 0.26, r * 0.14, -0.7);
        if (stage >= 3) {
          const by = ly + r * 1.12;
          begin(shade(accent, 0.1));
          for (const side of [-1, 1]) {
            polygonPath([
              [lx, by],
              [lx + side * r * 0.62, by - r * 0.3],
              [lx + side * r * 0.62, by + r * 0.34],
            ]);
          }
          context.fill();
          context.fillStyle = shade(accent, -0.25);
          circle(lx, by, r * 0.15);
        }
      }
      if (stage >= 5) {
        for (let index = 0; index < 5; index += 1) {
          const [px, py] = spiralPoint(index, 5, 24 * s, 20 * s);
          sparkle(x + px, top - 34 * s + py, 1.6 * s, "#ffffff", time, index * 1.4);
        }
      }
    },

    // Drzewko waty cukrowej: pień z zakręconego cukrowego patyka, puszysta różowo-błękitna korona; od 2. etapu ma
    // buzię (mruga i się uśmiecha), od 3. wiszą na niej cukierki, a w dół lecą cukrowe płatki.
    cottonCandy(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const height = (10 + stage * 3.4) * s;
      const r = (7.5 + stage * 1.9) * s;
      const cx = x + sway(time, x) * 6 * s;
      const cy = top - height - r * 0.62;
      const width = (3.4 + stage * 0.45) * s;
      line(x, top, cx, cy, "#fff3e4", width);
      stroke(shade(color, -0.12), width * 0.42);
      context.beginPath();
      for (let stripe = 0; stripe < 3 + stage; stripe += 1) {
        const py = top - (height * (stripe + 0.4)) / (3 + stage);
        context.moveTo(x - width * 0.36, py + 1.2 * s);
        context.lineTo(x + width * 0.36, py - 1.2 * s);
      }
      context.stroke();
      const puff = 1 + 0.02 * Math.sin(time * 1.8);
      // Warstwy waty: cień, różowe kłęby, błękitne kłęby z boku, jasne czubki.
      const puffs = [
        [-0.85, 0.28, 0.5],
        [0.85, 0.28, 0.5],
        [-0.5, -0.34, 0.6],
        [0.5, -0.38, 0.58],
        [0, 0.05, 0.86],
        [0, -0.74, 0.5],
        [-0.3, 0.46, 0.5],
        [0.36, 0.48, 0.46],
      ];
      begin(shade(color, -0.14));
      for (const [px, py, size] of puffs) circlePath(cx + px * r, cy + py * r + 1.4 * s, r * size * puff);
      context.fill();
      begin(color);
      for (const [px, py, size] of puffs) circlePath(cx + px * r, cy + py * r, r * size * 0.96 * puff);
      context.fill();
      begin(accent);
      circlePath(cx + r * 0.72, cy + r * 0.12, r * 0.4);
      circlePath(cx + r * 0.42, cy - r * 0.5, r * 0.36);
      circlePath(cx - r * 0.9, cy + r * 0.32, r * 0.28);
      context.fill();
      begin(shade(color, 0.5));
      circlePath(cx - r * 0.5, cy - r * 0.44, r * 0.34);
      circlePath(cx - r * 0.05, cy - r * 0.88, r * 0.26);
      context.fill();
      if (stage >= 2) cuteFace(cx - r * 0.04, cy + r * 0.12, r * 0.52, time, x * 0.011);
      if (stage >= 3) {
        for (let candy = 0; candy < stage - 1; candy += 1) {
          const side = candy % 2 ? 1 : -1;
          const px = cx + side * r * (0.42 + Math.floor(candy / 2) * 0.42);
          const py = cy + r * (0.98 - Math.floor(candy / 2) * 0.22);
          const swing = Math.sin(time * 2 + candy) * 1 * s;
          line(px, py - 2 * s, px + swing, py + 2.4 * s, "#ffffff", 0.7 * s);
          begin(RAINBOW[(candy * 2) % RAINBOW.length]);
          const my = py + 4 * s;
          for (const wing of [-1, 1]) {
            polygonPath([
              [px + swing + wing * 1.4 * s, my],
              [px + swing + wing * 3.7 * s, my - 1.6 * s],
              [px + swing + wing * 3.7 * s, my + 1.6 * s],
            ]);
          }
          circlePath(px + swing, my, 2 * s);
          context.fill();
        }
      }
      for (let flake = 0; flake < 1 + stage; flake += 1) {
        const range = height + r * 0.6;
        const fall = (time * 7 * s + flake * range * 0.41) % range;
        context.globalAlpha = 0.9 * (1 - fall / range);
        context.fillStyle = flake % 2 ? accent : color;
        circle(cx + Math.sin(time + flake * 2.1) * r * 0.9, cy + r * 0.6 + fall, 0.9 * s);
      }
      context.globalAlpha = 1;
    },

    // Szarotka: niska rozeta puszystych, srebrnych listków i krótkie łodyżki z białymi, włochatymi gwiazdami — w środku
    // kilka żółtych kuleczek; z etapem przybywa kwiatów, przy 5. siada na nich mały motyl.
    edelweiss(item, x, top, s, stage, time) {
      const { color, accent } = item;
      begin(shade(accent, -0.12));
      for (let index = 0; index < 5 + stage; index += 1) {
        const share = index / (4 + stage) - 0.5;
        leafPath(x, top + 1 * s, (8 + stage * 1.5) * s, (3.4 + stage * 0.2) * s, share * 3);
      }
      context.fill();
      begin(shade(accent, 0.28));
      for (let index = 0; index < 4 + stage; index += 1) {
        const share = index / (3 + stage) - 0.5;
        leafPath(x, top + 1 * s, (6 + stage * 1.1) * s, (2.2 + stage * 0.15) * s, share * 2.3);
      }
      context.fill();
      const places = [
        [0, 15 + stage * 4.4, 1],
        [-0.62, 11 + stage * 3, 0.86],
        [0.66, 12 + stage * 2.7, 0.88],
        [-1.05, 7.5 + stage * 1.5, 0.72],
        [1.08, 8 + stage * 1.5, 0.74],
        [0.12, 8 + stage * 1.7, 0.7],
      ].slice(0, 1 + stage);
      const flowers = places.map(([share, tall, size], index) => ({
        fx: x + share * (8 + stage * 1.9) * s + sway(time, x, index) * 6 * s,
        fy: top - tall * s,
        r: (6 + stage * 0.75) * s * size,
        share,
      }));
      stroke(accent, 1.2 * s);
      context.beginPath();
      for (const { fx, fy, share } of flowers) {
        context.moveTo(x + share * 2 * s, top);
        context.quadraticCurveTo(x + share * 3 * s, (top + fy) / 2, fx, fy);
      }
      context.stroke();
      for (const [index, { fx, fy, r }] of flowers.entries()) {
        const spin = index * 0.5;
        // Płatki-gwiazdki: tępe i szerokie, cień pod spodem, krótsze jasne na wierzchu.
        const star = (tone, length, width, shift, lift) => {
          begin(tone);
          for (let petal = 0; petal < 8; petal += 1) {
            const angle = spin + shift + (petal * TAU) / 8;
            const reach = length * (petal % 2 ? 0.86 : 1);
            ellipsePath(
              fx + Math.cos(angle) * reach * 0.56,
              fy + lift + Math.sin(angle) * reach * 0.56,
              reach * 0.48,
              width,
              angle,
            );
          }
          context.fill();
        };
        star(shade(color, -0.2), r * 1.1, r * 0.2, 0, 0.6 * s);
        star(shade(color, 0.35), r * 1.06, r * 0.17, 0, 0);
        star("#ffffff", r * 0.76, r * 0.13, TAU / 16, 0);
        begin("#e9c22f");
        circlePath(fx, fy, r * 0.17);
        for (let dot = 0; dot < 5; dot += 1) {
          const angle = spin + (dot * TAU) / 5;
          circlePath(fx + Math.cos(angle) * r * 0.27, fy + Math.sin(angle) * r * 0.27, r * 0.14);
        }
        context.fill();
        begin("#fff3b0");
        circlePath(fx - r * 0.05, fy - r * 0.06, r * 0.07);
        context.fill();
      }
      if (stage >= 5) {
        const { fx, fy, r } = flowers[0];
        const flap = 0.35 + 0.65 * Math.abs(Math.sin(time * 5));
        const mx = fx + r * 0.7;
        const my = fy - r * 0.95 + Math.sin(time * 2) * 0.8 * s;
        begin("#8fb8ff");
        for (const side of [-1, 1]) {
          ellipsePath(mx + side * 2 * s * flap, my - 1 * s, 2.2 * s * flap, 2.5 * s, side * 0.5);
          ellipsePath(mx + side * 1.6 * s * flap, my + 1.6 * s, 1.6 * s * flap, 1.7 * s, -side * 0.4);
        }
        context.fill();
        line(mx, my - 2 * s, mx, my + 2.4 * s, "#3b2f4a", 0.9 * s);
      }
    },

    // Kozibród: wąskie, trawiaste liście, żółte kwiaty o cienkich płatkach i ogromne, okrągłe dmuchawce; z dmuchawców
    // odlatują parasolki nasion.
    goatsbeard(item, x, top, s, stage, time) {
      const { color, accent } = item;
      begin(accent);
      for (let index = 0; index < 5 + stage * 2; index += 1) {
        const share = index / (4 + stage * 2) - 0.5;
        featherPath(
          x + share * 5 * s,
          top + 1 * s,
          (13 + stage * 3 - Math.abs(share) * 8) * s,
          0.07,
          share * 1.5 + sway(time, x, index),
          share * 1.1,
        );
      }
      context.fill();
      const heads = [
        { share: 0.1, tall: 22 + stage * 6.2, puff: stage >= 2 },
        { share: -0.75, tall: 17 + stage * 4.4, puff: false },
        { share: 0.95, tall: 15 + stage * 3.6, puff: stage >= 4 },
        { share: -1.35, tall: 12 + stage * 2.4, puff: true },
        { share: 1.6, tall: 11 + stage * 1.7, puff: false },
      ].slice(0, stage);
      const placed = heads.map((head, index) => ({
        ...head,
        hx: x + head.share * (7 + stage * 1.5) * s + sway(time, x, index) * 8 * s,
        hy: top - head.tall * s,
      }));
      stroke(shade(accent, -0.12), 1.1 * s);
      context.beginPath();
      for (const { share, hx, hy } of placed) {
        context.moveTo(x + share * 2 * s, top);
        context.quadraticCurveTo(x + share * 2.5 * s, (top + hy) / 2, hx, hy);
      }
      context.stroke();
      for (const [index, { hx, hy, puff }] of [...placed.entries()].reverse()) {
        const r = (6.2 + stage * 0.9) * s * (index ? 0.82 : 1);
        if (puff) {
          context.fillStyle = "rgba(255, 255, 255, 0.4)";
          circle(hx, hy, r);
          stroke("rgba(140, 130, 110, 0.65)", 0.5 * s);
          context.beginPath();
          for (let ray = 0; ray < 18; ray += 1) {
            const angle = (ray * TAU) / 18 + time * 0.05;
            context.moveTo(hx, hy);
            context.lineTo(hx + Math.cos(angle) * r * 0.86, hy + Math.sin(angle) * r * 0.86);
          }
          context.stroke();
          begin("#ffffff");
          for (let ray = 0; ray < 18; ray += 1) {
            const angle = (ray * TAU) / 18 + time * 0.05;
            circlePath(hx + Math.cos(angle) * r * 0.9, hy + Math.sin(angle) * r * 0.9, r * 0.13);
            circlePath(hx + Math.cos(angle + 0.17) * r * 0.55, hy + Math.sin(angle + 0.17) * r * 0.55, r * 0.09);
          }
          context.fill();
          context.fillStyle = "#a98a5a";
          circle(hx, hy, r * 0.16);
          // Parasolki nasion na wietrze.
          for (let seed = 0; seed < 1 + Math.floor(stage / 2); seed += 1) {
            const range = 30 * s;
            const drift = (time * 6 * s + seed * range * 0.45 + index * 7 * s) % range;
            const px = hx + r * 0.6 + drift * 0.7;
            const py = hy - r * 0.4 - drift * 0.45 + Math.sin(time * 1.5 + seed) * 2 * s;
            context.globalAlpha = Math.max(0, 1 - drift / range);
            line(px, py, px - 0.6 * s, py + 3 * s, "#a98a5a", 0.6 * s);
            stroke("#ffffff", 0.7 * s);
            context.beginPath();
            for (const side of [-1, -0.4, 0.4, 1]) {
              context.moveTo(px, py);
              context.lineTo(px + side * 2 * s, py - 1.7 * s);
            }
            context.stroke();
          }
          context.globalAlpha = 1;
        } else {
          begin(accent);
          for (let sepal = 0; sepal < 8; sepal += 1) leafPath(hx, hy, r * 1.12, r * 0.2, (sepal * TAU) / 8 + 0.2);
          context.fill();
          begin(shade(color, -0.12));
          for (let petal = 0; petal < 13; petal += 1) leafPath(hx, hy, r * 0.94, r * 0.2, (petal * TAU) / 13);
          context.fill();
          begin(shade(color, 0.25));
          for (let petal = 0; petal < 9; petal += 1) leafPath(hx, hy, r * 0.62, r * 0.18, (petal * TAU) / 9 + 0.2);
          context.fill();
          context.fillStyle = shade(color, -0.35);
          circle(hx, hy, r * 0.14);
        }
      }
    },

    // Krzew herbaciany: gęsty, okrągły krzaczek z lśniących listków, na czubkach jasne „dwa listki i pączek”, od
    // 2. etapu białe kwiaty z żółtym środkiem, od 3. wiszą karteczki z serduszkiem (jak przy torebkach herbaty).
    teaBush(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const rx = (9.5 + stage * 2.6) * s;
      const ry = (7 + stage * 2.1) * s;
      const cy = top - ry * 0.92 - 3 * s;
      stroke("#8a6040", (1.6 + stage * 0.2) * s);
      context.beginPath();
      for (const share of [-0.55, 0, 0.55]) {
        context.moveTo(x + share * 3 * s, top + 1 * s);
        context.lineTo(x + share * rx, cy + ry * 0.2);
      }
      context.stroke();
      context.fillStyle = shade(color, -0.34);
      ellipse(x, cy, rx, ry);
      const count = 22 + stage * 8;
      for (const [tone, toneColor] of [shade(color, -0.14), color, shade(color, 0.22)].entries()) {
        begin(toneColor);
        for (let index = tone; index < count; index += 3) {
          const [px, py] = spiralPoint(index, count, rx * 0.98, ry * 0.98);
          const length = (4.4 + stage * 0.35) * s;
          const angle = Math.atan2(px, -py - ry * 0.35) + sway(time, x, index) * 1.6;
          leafPath(x + px * 0.86, cy + py * 0.86, length, length * 0.42, angle);
        }
        context.fill();
      }
      begin("#c9ea8a");
      for (let shoot = 0; shoot < 2 + stage; shoot += 1) {
        const share = (shoot + 0.5) / (2 + stage) - 0.5;
        const px = x + share * rx * 1.7;
        const py = cy - ry * Math.sqrt(Math.max(0, 1 - (share * 1.7) ** 2)) + 1.4 * s;
        const lean = share * 1.2 + sway(time, x, shoot);
        for (const side of [-0.55, 0, 0.55]) leafPath(px, py, (side ? 4.2 : 5) * s, (side ? 1.6 : 1) * s, lean + side);
      }
      context.fill();
      if (stage >= 2) {
        const spots = [
          [-0.42, -0.3],
          [0.44, -0.46],
          [0.2, 0.18],
          [-0.62, 0.34],
          [0.7, 0.2],
        ].slice(0, stage);
        for (const [flower, [fx, fy]] of spots.entries()) {
          const px = fx * rx;
          const py = fy * ry;
          const r = (2.7 + stage * 0.22) * s;
          begin(accent);
          for (let petal = 0; petal < 5; petal += 1) {
            const angle = (petal * TAU) / 5 + flower;
            circlePath(x + px + Math.cos(angle) * r * 0.62, cy + py + Math.sin(angle) * r * 0.62, r * 0.56);
          }
          context.fill();
          context.fillStyle = "#f2b93a";
          circle(x + px, cy + py, r * 0.4);
        }
      }
      if (stage >= 3) {
        for (let tag = 0; tag < stage - 2; tag += 1) {
          const side = [1, -1, 0.2][tag];
          const px = x + side * rx * 0.78;
          const py = cy + ry * (tag === 2 ? 0.62 : 0.34);
          const swing = Math.sin(time * 1.8 + tag * 2) * 0.16;
          const at = turn(px, py, swing, s);
          line(px, py, ...at(0, 7), "#f7f0e0", 0.8 * s);
          begin("#fffaf0");
          polygonPath([at(-2.6, 7), at(2.6, 7), at(2.6, 13), at(-2.6, 13)]);
          context.fill();
          heart(...at(0, 10), 1.7 * s, "#ff6f8f");
        }
      }
    },

    // Filiżankowiec: łukowate łodygi, a na nich zamiast kwiatów filiżanki ze spodeczkiem-płatkami; herbata paruje,
    // filiżanki mają buzie i mrugają; od 4. etapu ciasteczko w kształcie serca.
    teacup(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const green = "#5f9f62";
      begin(green);
      for (let index = 0; index < 3 + stage; index += 1) {
        const share = index / (2 + stage) - 0.5;
        leafPath(x, top + 1 * s, (8 + stage * 1.6) * s, (4 + stage * 0.3) * s, share * 2.6);
      }
      context.fill();
      const colors = [color, "#ffb3cf", "#b7e3a8"];
      const cups = [
        [0, 21 + stage * 6.4, 1],
        [-1, 14 + stage * 3.4, 0.82],
        [1, 12 + stage * 3, 0.8],
      ].slice(0, 1 + Math.floor(stage / 2));
      for (const [index, [side, tall, size]] of [...cups.entries()].reverse()) {
        const r = (6 + stage * 0.85) * s * size;
        const cx = x + side * (9 + stage * 2.3) * s + sway(time, x, index) * 6 * s;
        const cy = top - tall * s;
        curve(
          x + side * 1.5 * s,
          top,
          x + side * 3 * s,
          top - tall * 0.6 * s,
          cx,
          cy + r * 0.9,
          shade(green, -0.2),
          1.5 * s,
        );
        // Spodeczek z płatków.
        begin(shade(colors[index], 0.55));
        for (let petal = 0; petal < 9; petal += 1) {
          const angle = (petal * TAU) / 9;
          ellipsePath(cx + Math.cos(angle) * r * 1.02, cy + r * 0.82 + Math.sin(angle) * r * 0.2, r * 0.42, r * 0.2);
        }
        ellipsePath(cx, cy + r * 0.82, r * 1.1, r * 0.28);
        context.fill();
        stroke(shade(colors[index], -0.12), r * 0.2);
        context.beginPath();
        context.arc(cx + r * 0.98, cy + r * 0.02, r * 0.36, -Math.PI / 2 - 0.2, Math.PI / 2 + 0.2);
        context.stroke();
        begin(colors[index]);
        context.moveTo(cx - r, cy - r * 0.62);
        context.quadraticCurveTo(cx - r * 0.96, cy + r * 0.78, cx - r * 0.4, cy + r * 0.82);
        context.lineTo(cx + r * 0.4, cy + r * 0.82);
        context.quadraticCurveTo(cx + r * 0.96, cy + r * 0.78, cx + r, cy - r * 0.62);
        context.closePath();
        context.fill();
        context.fillStyle = "rgba(255, 255, 255, 0.35)";
        ellipse(cx - r * 0.68, cy - r * 0.05, r * 0.11, r * 0.36, 0.12);
        context.fillStyle = shade(colors[index], 0.5);
        ellipse(cx, cy - r * 0.62, r, r * 0.27);
        context.fillStyle = accent;
        ellipse(cx, cy - r * 0.59, r * 0.84, r * 0.19);
        cuteFace(cx - r * 0.02, cy + r * 0.08, r * 0.5, time, index * 1.3 + x * 0.01);
        // Para znad herbaty.
        stroke("rgba(255, 255, 255, 0.75)", 1.1 * s);
        context.beginPath();
        for (const puff of [-0.35, 0.3]) {
          const wave = Math.sin(time * 2.4 + puff * 6 + index) * 1.8 * s;
          context.moveTo(cx + puff * r, cy - r * 0.95);
          context.bezierCurveTo(
            cx + puff * r + wave,
            cy - r * 1.25,
            cx + puff * r - wave,
            cy - r * 1.5,
            cx + puff * r + wave * 0.4,
            cy - r * (1.75 + stage * 0.05),
          );
        }
        context.stroke();
      }
      if (stage >= 4) {
        const bob = Math.sin(time * 1.6) * 0.8 * s;
        heart(x - 5 * s, top - 6 * s + bob, 3.8 * s, "#d99a55");
        begin("#8a5a35");
        for (const [dx, dy] of [
          [-1.4, -1],
          [1.2, -0.8],
          [0, 1],
        ])
          circlePath(x + (dx - 5) * s, top + (dy - 6) * s + bob, 0.6 * s);
        context.fill();
      }
    },

    // Passiflora: pnącze oplata łukową podpórkę, na nim trójklapowe liście, wąsy-sprężynki i wielkie kwiaty jak tarcza
    // zegara: jasne płatki, wieniec granatowych nitek i pręciki w środku.
    passionflower(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const height = (18 + stage * 6) * s;
      const half = (6 + stage * 1.9) * s;
      const wood = "#a8764a";
      stroke(wood, 1.4 * s);
      context.beginPath();
      context.moveTo(x - half, top);
      context.lineTo(x - half, top - height * 0.62);
      context.quadraticCurveTo(x - half, top - height, x, top - height);
      context.quadraticCurveTo(x + half, top - height, x + half, top - height * 0.62);
      context.lineTo(x + half, top);
      for (const share of [0.3, 0.58]) {
        context.moveTo(x - half, top - height * share);
        context.lineTo(x + half, top - height * share);
      }
      context.stroke();
      stroke(shade(accent, -0.15), 1.2 * s);
      context.beginPath();
      const steps = 14 + stage * 4;
      const points = [];
      for (let index = 0; index <= steps; index += 1) {
        const t = index / steps;
        const px = x + Math.sin(t * Math.PI * (2.4 + stage * 0.2)) * half * (1.05 - t * 0.35);
        const py = top - height * 1.02 * t;
        points.push([px, py]);
        if (index) context.lineTo(px, py);
        else context.moveTo(px, py);
      }
      context.stroke();
      const leaves = 4 + stage * 2;
      begin(accent);
      for (let index = 0; index < leaves; index += 1) {
        const [px, py] = points[Math.floor(((index + 0.5) / leaves) * steps)];
        const side = index % 2 ? 1 : -1;
        const lean = side * 1.2 + sway(time, x, index);
        const size = (5.4 + stage * 0.5) * s;
        for (const spread of [-0.6, 0, 0.6]) leafPath(px, py, size * (spread ? 0.78 : 1), size * 0.3, lean + spread);
      }
      context.fill();
      stroke(shade(accent, 0.25), 0.7 * s);
      context.beginPath();
      for (let index = 0; index < 1 + Math.floor(stage / 2); index += 1) {
        const side = index % 2 ? 1 : -1;
        const [px, py] = points[Math.floor(((index + 1) / (3 + stage)) * steps)];
        for (let point = 0; point <= 12; point += 1) {
          const radius = (1 - point / 14) * 2.6 * s;
          const tx = px + side * (5 * s + Math.cos(point * 0.9) * radius);
          const ty = py + Math.sin(point * 0.9) * radius;
          if (point) context.lineTo(tx, ty);
          else context.moveTo(px, py);
        }
      }
      context.stroke();
      const flowers = [
        [0, 0.98, 1],
        [-0.9, 0.56, 0.8],
        [0.95, 0.72, 0.84],
        [0.55, 0.26, 0.72],
      ].slice(0, 1 + Math.floor((stage + 1) / 2));
      for (const [index, [share, level, size]] of [...flowers.entries()].reverse()) {
        const r = (6.6 + stage * 0.95) * s * size;
        const fx = x + share * half + sway(time, x, index) * 3 * s;
        const fy = top - height * level;
        begin(shade(color, 0.62));
        for (let petal = 0; petal < 10; petal += 2) leafPath(fx, fy, r * 1.02, r * 0.5, (petal * TAU) / 10);
        context.fill();
        begin("#ffffff");
        for (let petal = 1; petal < 10; petal += 2) leafPath(fx, fy, r * 0.98, r * 0.46, (petal * TAU) / 10);
        context.fill();
        // Wieniec nitek: jasny pierścień, granatowe końce.
        for (const [inner, outer, threadColor] of [
          [0.2, 0.5, "#ffffff"],
          [0.48, 0.74, shade(color, -0.25)],
        ]) {
          stroke(threadColor, r * 0.07);
          context.beginPath();
          for (let thread = 0; thread < 28; thread += 1) {
            const angle = (thread * TAU) / 28 + Math.sin(time + index) * 0.04;
            context.moveTo(fx + Math.cos(angle) * r * inner, fy + Math.sin(angle) * r * inner);
            context.lineTo(fx + Math.cos(angle) * r * outer, fy + Math.sin(angle) * r * outer);
          }
          context.stroke();
        }
        context.fillStyle = shade(color, -0.5);
        circle(fx, fy, r * 0.24);
        begin("#e8d04a");
        for (let stamen = 0; stamen < 5; stamen += 1) {
          const angle = (stamen * TAU) / 5 - Math.PI / 2;
          ellipsePath(
            fx + Math.cos(angle) * r * 0.24,
            fy + Math.sin(angle) * r * 0.24,
            r * 0.12,
            r * 0.07,
            angle + 1.57,
          );
        }
        context.fill();
        context.fillStyle = "#c9ea8a";
        circle(fx, fy, r * 0.1);
      }
    },

    // Zegarowiec: mosiężna łodyga z liśćmi-trybikami (kręcą się), a na niej kwiaty-zegary: płatki, biała tarcza,
    // kreski godzin i wskazówki, które naprawdę chodzą; od 4. etapu wahadło.
    clock(item, x, top, s, stage, time) {
      const { color, accent } = item;
      // Trybik: koło z zębami i dziurką.
      const gear = (gx, gy, r, spin, tone) => {
        begin(tone);
        const teeth = 8;
        const corners = [];
        for (let index = 0; index < teeth * 4; index += 1) {
          const angle = spin + (index * TAU) / (teeth * 4);
          const radius = index % 4 < 2 ? r : r * 0.76;
          corners.push([gx + Math.cos(angle) * radius, gy + Math.sin(angle) * radius]);
        }
        polygonPath(corners);
        context.fill();
        context.fillStyle = shade(accent, 0.1);
        circle(gx, gy, r * 0.32);
      };
      const heads = [
        [0, 22 + stage * 6.4, 1],
        [-1, 15 + stage * 3.6, 0.76],
        [1, 13 + stage * 3.2, 0.72],
      ].slice(0, 1 + Math.floor(stage / 2));
      stroke(accent, 1.7 * s);
      context.beginPath();
      const placed = heads.map(([side, tall, size], index) => {
        const cx = x + side * (9.5 + stage * 2.1) * s + sway(time, x, index) * 4 * s;
        const cy = top - tall * s;
        context.moveTo(x + side * 1.5 * s, top);
        context.quadraticCurveTo(x + side * 3 * s, top - tall * 0.55 * s, cx, cy);
        return { cx, cy, r: (6.2 + stage * 1) * s * size };
      });
      context.stroke();
      for (let index = 0; index < 2 + stage; index += 1) {
        const side = index % 2 ? 1 : -1;
        const row = Math.floor(index / 2);
        const r = (3.2 + stage * 0.3 - row * 0.4) * s;
        gear(
          x + side * (3.4 + row * 1.6 + stage * 0.35) * s,
          top - (2.4 + row * 5.2) * s,
          r,
          time * 0.8 * side + index,
          index % 3 ? shade(color, -0.12) : shade(accent, 0.25),
        );
      }
      if (stage >= 4) {
        const { cx, cy, r } = placed[0];
        const at = turn(cx, cy + r * 0.8, Math.PI + Math.sin(time * 2.6) * 0.4, s);
        line(cx, cy + r * 0.8, ...at(0, -11), shade(accent, 0.2), 1 * s);
        context.fillStyle = color;
        circle(...at(0, -12), 2.6 * s);
        context.fillStyle = shade(color, 0.55);
        circle(...at(0.7, -12.6), 0.8 * s);
      }
      for (const [index, { cx, cy, r }] of [...placed.entries()].reverse()) {
        begin(index % 2 ? "#ff9fb2" : color);
        for (let petal = 0; petal < 12; petal += 1) {
          const angle = (petal * TAU) / 12;
          ellipsePath(cx + Math.cos(angle) * r * 0.94, cy + Math.sin(angle) * r * 0.94, r * 0.34, r * 0.25, angle);
        }
        context.fill();
        context.fillStyle = shade(accent, -0.1);
        circle(cx, cy, r * 0.9);
        context.fillStyle = "#fffaf0";
        circle(cx, cy, r * 0.78);
        stroke("#6b5a78", r * 0.07);
        context.beginPath();
        for (let hour = 0; hour < 12; hour += 1) {
          const angle = (hour * TAU) / 12;
          const from = hour % 3 ? 0.66 : 0.56;
          context.moveTo(cx + Math.cos(angle) * r * from, cy + Math.sin(angle) * r * from);
          context.lineTo(cx + Math.cos(angle) * r * 0.7, cy + Math.sin(angle) * r * 0.7);
        }
        context.stroke();
        const minute = turn(cx, cy, time * 0.9 + index * 2, r);
        const hour = turn(cx, cy, time * 0.075 + index * 1.3 + 0.8, r);
        line(cx, cy, ...hour(0, -0.36), "#3b2f4a", r * 0.13);
        line(cx, cy, ...minute(0, -0.58), "#3b2f4a", r * 0.08);
        context.fillStyle = "#ff6f8f";
        circle(cx, cy, r * 0.1);
      }
    },

    // Olbrzymi skrzyp: wysokie, członowane pędy z ciemnymi pierścieniami i okółkami cienkich gałązek, na czubkach
    // szyszeczki; od 3. etapu przy ziemi leży jajko, z którego (od 4.) wygląda mały dinozaur i mruga.
    horsetail(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const stems = [
        [0, 30 + stage * 8, 1],
        [-1, 22 + stage * 5.4, 0.8],
        [1, 19 + stage * 5, 0.78],
        [-1.9, 14 + stage * 3.2, 0.62],
        [1.9, 13 + stage * 2.8, 0.6],
      ].slice(0, stage >= 4 ? 5 : 1 + Math.floor((stage + 1) / 2));
      const parts = stems.map(([side, tall, size], stem) => {
        const nodes = 4 + stage - Math.floor(Math.abs(side));
        const lean = sway(time, x, stem) * 0.8 + side * 0.07;
        const at = turn(x + side * 4.4 * s, top + 1 * s, lean, s);
        return { nodes, at, tall, size, lean };
      });
      // Okółki gałązek (za pędami), potem pędy, pierścienie i szyszeczki — po jednym rysunku na kolor.
      stroke(shade(color, 0.12), 0.9 * s);
      context.beginPath();
      for (const { nodes, at, tall, size } of parts) {
        for (let node = 1; node < nodes; node += 1) {
          const level = (node / nodes) * tall;
          const reach = (10 + stage * 1.5) * size * (1.1 - node / nodes);
          for (const share of [-1, -0.72, -0.4, 0.4, 0.72, 1]) {
            context.moveTo(...at(0, -level));
            context.quadraticCurveTo(
              ...at(share * reach * 0.6, -level - 0.5),
              ...at(share * reach, -level - reach * 0.55),
            );
          }
        }
      }
      context.stroke();
      for (const [tone, extra] of [
        [shade(color, -0.25), 1],
        [color, 0],
      ]) {
        for (const { at, tall, size } of parts)
          line(...at(0, 0), ...at(0, -tall), tone, (2.5 * size + stage * 0.16 + extra) * s);
      }
      stroke("#4a3a2e", 1 * s);
      context.beginPath();
      for (const { nodes, at, tall, size } of parts) {
        for (let node = 1; node < nodes; node += 1) {
          const level = (node / nodes) * tall;
          context.moveTo(...at(-1.5 * size - 0.3, -level));
          context.lineTo(...at(1.5 * size + 0.3, -level));
        }
      }
      context.stroke();
      begin(accent);
      for (const { at, tall, size, lean } of parts)
        ellipsePath(...at(0, -tall - 2.6 * size), 2.2 * size * s, 4 * size * s, lean);
      context.fill();
      begin(shade(accent, -0.3));
      for (const { at, tall, size } of parts) {
        for (const [dx, dy] of [
          [-0.8, 1.6],
          [0.8, 2.6],
          [-0.6, 3.8],
          [0.7, 4.8],
        ])
          circlePath(...at(dx * size, -tall - dy * size + 0.6), 0.45 * s);
      }
      context.fill();
      if (stage >= 3) {
        // Jajko i dinozaur w skali `e` — z daleka ma być widać pyszczek.
        const e = 1.35 * s;
        const ex = x + 6.2 * e;
        const ey = top - 3.6 * e;
        if (stage >= 4) {
          const peek = 1.4 + Math.sin(time * 1.3) * 0.8;
          const hy = ey - (4 + peek) * e;
          begin("#8fd6a0");
          ellipsePath(ex, hy, 4 * e, 3.6 * e);
          context.fill();
          begin("#ffb03b");
          for (const [dx, dy] of [
            [-1.8, -3.2],
            [0, -3.9],
            [1.8, -3.2],
          ])
            circlePath(ex + dx * e, hy + dy * e, 0.9 * e);
          context.fill();
          cuteFace(ex, hy + 0.2 * e, 2.7 * e, time, x * 0.02);
        }
        begin("#fff3dc");
        if (stage >= 4) {
          polygonPath([
            [ex - 4.4 * e, ey - 1.4 * e],
            [ex - 2.8 * e, ey - 3.2 * e],
            [ex - 1.4 * e, ey - 1.4 * e],
            [ex, ey - 3.2 * e],
            [ex + 1.4 * e, ey - 1.4 * e],
            [ex + 2.8 * e, ey - 3.2 * e],
            [ex + 4.4 * e, ey - 1.4 * e],
            [ex + 3.4 * e, ey + 3.4 * e],
            [ex, ey + 4.6 * e],
            [ex - 3.4 * e, ey + 3.4 * e],
          ]);
        } else ellipsePath(ex, ey - 0.6 * e, 4 * e, 5 * e);
        context.fill();
        begin("#ff9fb2");
        circlePath(ex - 1.8 * e, ey + 0.8 * e, 0.9 * e);
        circlePath(ex + 1.6 * e, ey + 1.8 * e, 1.1 * e);
        context.fill();
      }
    },

    // Muchołówka: rozeta skrzydlatych liści i pułapki na ogonkach — zielone paszcze z różowym wnętrzem i rzęsami-ząbkami,
    // które powoli kłapią, mają oczka i rumieńce; od 3. etapu lata nad nimi ważka (nigdy jej nie łapią).
    flytrap(item, x, top, s, stage, time) {
      const { color, accent } = item;
      begin(shade(color, -0.2));
      for (let index = 0; index < 4 + stage; index += 1) {
        const share = index / (3 + stage) - 0.5;
        leafPath(x, top + 1 * s, (8 + stage * 1.4) * s, (3.8 + stage * 0.2) * s, share * 3);
      }
      context.fill();
      const traps = [
        [0, 20 + stage * 5.8, 1],
        [-1, 15 + stage * 3.4, 0.84],
        [1, 13 + stage * 3.2, 0.82],
        [-1.75, 8 + stage * 1.7, 0.66],
        [1.75, 7.5 + stage * 1.6, 0.66],
      ].slice(0, stage);
      for (const [index, [side, tall, size]] of [...traps.entries()].reverse()) {
        const r = (6.2 + stage * 0.8) * s * size;
        const cx = x + side * (8 + stage * 1.5) * s + sway(time, x, index) * 6 * s;
        const cy = top - tall * s;
        curve(
          x + side * 1.2 * s,
          top,
          x + side * 2 * s,
          top - tall * 0.65 * s,
          cx,
          cy + r * 0.7,
          shade(color, -0.12),
          1.9 * s,
        );
        // Paszcza na zawiasie z jednej strony: górna i dolna klapa otwierają się i zamykają (kłap co kilka sekund),
        // rośliny z lewej patrzą w lewo, z prawej — w prawo.
        const snap = Math.max(0, Math.sin(time * 0.9 + index * 1.7)) ** 6;
        const open = 0.3 * (1 - snap) + 0.03;
        const face = side < 0 ? -1 : 1;
        // Punkt klapy (jednostka: promień; `flip` −1 — górna, 1 — dolna) po obrocie wokół zawiasu.
        const jaw = (flip) => {
          const hinge = turn(cx - face * r, cy, face * flip * open, r);
          return (lx, ly) => hinge(face * (lx + 1), ly * flip);
        };
        const upper = jaw(-1);
        for (const flip of [1, -1]) {
          const at = jaw(flip);
          const go = (control, end) => context.quadraticCurveTo(...at(...control), ...at(...end));
          begin(flip > 0 ? color : shade(color, 0.12));
          context.moveTo(...at(-1.04, -0.12));
          go([-1.08, 0.96], [0, 0.98]);
          go([1.04, 0.96], [1.04, 0.02]);
          go([0, -0.12], [-1.04, -0.12]);
          context.closePath();
          context.fill();
          begin(accent);
          context.moveTo(...at(-0.9, 0));
          go([-0.3, 0.44], [0.3, 0.42]);
          go([0.86, 0.4], [0.98, 0.05]);
          go([0, -0.08], [-0.9, 0]);
          context.closePath();
          context.fill();
          // Rzęsy-ząbki wzdłuż brzegu.
          begin("#fffbe8");
          for (let tooth = 0; tooth < 5; tooth += 1) {
            const tx = -0.34 + tooth * 0.29;
            polygonPath([at(tx - 0.11, 0), at(tx + 0.11, 0), at(tx, -0.24 - tooth * 0.02)]);
          }
          context.fill();
        }
        const look = Math.sin(time * 0.8 + index);
        const closed = blinking(time, index * 0.8 + x * 0.01);
        for (const place of [-0.28, 0.34]) eye(...upper(place, 0.72), r * 0.24, look, closed);
        context.fillStyle = "rgba(255, 120, 140, 0.55)";
        ellipse(...upper(-0.62, 0.42), r * 0.16, r * 0.1);
      }
      if (stage >= 3) {
        const fx = x + Math.cos(time * 0.9) * (14 + stage * 2) * s;
        const fy = top - (26 + stage * 6.4) * s + Math.sin(time * 1.8) * 4 * s;
        const flap = Math.sin(time * 22) * 0.35;
        begin("rgba(190, 235, 255, 0.85)");
        for (const side of [-1, 1]) {
          ellipsePath(fx + side * 2.6 * s, fy - 0.8 * s, 2.8 * s, 0.9 * s, side * (-0.35 + flap));
          ellipsePath(fx + side * 2.3 * s, fy + 0.7 * s, 2.3 * s, 0.8 * s, side * (0.3 - flap));
        }
        context.fill();
        line(fx, fy - 1.4 * s, fx, fy + 4 * s, "#3f8fb8", 1.2 * s);
        context.fillStyle = "#2b6b8f";
        circle(fx, fy - 1.8 * s, 1.1 * s);
      }
    },

    // Anielska trąba: drewniany pień, duże liście i wielkie zwisające trąby o wywiniętych brzegach (kołyszą się, od
    // jasnej nasady do ciepłego brzegu); od 3. etapu wypadają z nich nutki.
    angelTrumpet(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const height = (16 + stage * 5.4) * s;
      const wood = "#8a6a4a";
      const lean = sway(time, x) * 4 * s;
      const crown = [x + lean, top - height];
      line(x, top, crown[0], crown[1], wood, (2 + stage * 0.35) * s);
      const arms = [-1, 1, -0.45, 0.5, 0].slice(0, stage).map((side, index) => {
        const reach = (7.5 + stage * 2.3) * s;
        return [crown[0] + side * reach, crown[1] - (4 + (index % 3) * 2) * s + Math.abs(side) * 3 * s, side];
      });
      stroke(wood, (1.3 + stage * 0.12) * s);
      context.beginPath();
      for (const [ax, ay] of arms) {
        context.moveTo(crown[0], crown[1] + 3 * s);
        context.quadraticCurveTo(crown[0] + (ax - crown[0]) * 0.4, ay - 2 * s, ax, ay);
      }
      context.stroke();
      const leafCount = 7 + stage * 2;
      for (const [row, tone] of [shade(accent, -0.18), accent].entries()) {
        begin(tone);
        for (let index = row; index < leafCount; index += 2) {
          const share = index / (leafCount - 1) - 0.5;
          leafPath(
            crown[0] + share * (12 + stage * 3) * s,
            crown[1] + (Math.abs(share) * 5 - 2) * s,
            (9 + stage * 1.5) * s,
            (4 + stage * 0.35) * s,
            share * 3.1 + sway(time, x, index),
          );
        }
        context.fill();
      }
      const trumpets = arms.map(([ax, ay, side], index) => {
        const swing = Math.sin(time * 1.5 + index * 1.2) * 0.1 - side * 0.1;
        const length = (13 + stage * 1.9) * s * (index % 2 ? 0.92 : 1);
        return { ax, ay, swing, length, width: length * 0.74 };
      });
      begin("#9fc27a");
      for (const { ax, ay, swing, length } of trumpets) bellPath(ax, ay - 1 * s, length * 0.2, length * 0.42, swing);
      context.fill();
      begin(color);
      for (const { ax, ay, swing, length, width } of trumpets) bellPath(ax, ay + length * 0.12, width, length, swing);
      context.fill();
      begin(shade(color, 0.5));
      for (const { ax, ay, swing, length, width } of trumpets)
        bellPath(ax, ay + length * 0.12, width * 0.4, length * 0.86, swing);
      context.fill();
      // Wywinięty brzeg z pięcioma czubkami i ciemniejsza gardziel.
      for (const { ax, ay, swing, length, width } of trumpets) {
        const at = turn(ax, ay + length * 0.12, swing + Math.PI, 1);
        begin(shade(color, 0.2));
        for (const share of [-1, -0.5, 0, 0.5, 1]) {
          ellipsePath(
            ...at(share * width * 0.44, -length * (1.02 - Math.abs(share) * 0.05)),
            width * 0.15,
            width * 0.12,
            swing,
          );
        }
        context.fill();
        context.fillStyle = shade(color, -0.32);
        ellipse(...at(0, -length * 0.99), width * 0.34, width * 0.075, swing);
      }
      if (stage >= 3) {
        for (let index = 0; index < stage - 1; index += 1) {
          const { ax, ay, length } = trumpets[index % trumpets.length];
          const range = 20 * s;
          const fall = (time * 9 * s + index * range * 0.37) % range;
          context.globalAlpha = Math.sin((fall / range) * Math.PI);
          note(
            ax + Math.sin(time * 2 + index) * 3 * s,
            ay + length * 1.3 + fall,
            1.6 * s,
            RAINBOW[(index * 2 + 4) % 6],
            index % 2,
          );
          context.globalAlpha = 1;
        }
      }
    },

    // Nutkowiec: pęd zakręcony jak klucz wiolinowy, z niego odchodzą gałązki, a na nich nutki — podskakują do rytmu,
    // każda w innym kolorze; na dole liście, przy 5. etapie wokół tańczą iskierki.
    musicNotes(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const green = "#4f9a6a";
      begin(green);
      for (let index = 0; index < 4 + stage; index += 1) {
        const share = index / (3 + stage) - 0.5;
        leafPath(x, top + 1 * s, (7.5 + stage * 1.3) * s, (3.6 + stage * 0.2) * s, share * 2.8);
      }
      context.fill();
      const height = (26 + stage * 7.2) * s;
      const beat = Math.abs(Math.sin(time * 3)) * 1.2 * s;
      const at = turn(x, top, sway(time, x) * 0.9, height);
      const go = (a, b, c) => context.bezierCurveTo(...at(...a), ...at(...b), ...at(...c));
      const notes = [
        [-0.34, -0.42, 0],
        [0.36, -0.52, 1],
        [-0.36, -0.72, 1],
        [0.34, -0.82, 0],
        [-0.22, -1, 0],
        [0.42, -0.26, 1],
        [-0.46, -0.2, 0],
      ].slice(0, 2 + stage);
      stroke(green, 1 * s);
      context.beginPath();
      for (const [nx, ny] of notes) {
        context.moveTo(...at(0, ny * 0.72));
        context.quadraticCurveTo(...at(nx * 0.5, ny * 0.74), ...at(nx, ny));
      }
      context.stroke();
      for (const [tone, width] of [
        [shade(color, -0.25), 3.4 + stage * 0.3],
        [color, 2 + stage * 0.24],
      ]) {
        stroke(tone, width * s);
        context.beginPath();
        context.moveTo(...at(0, 0.01));
        context.lineTo(...at(0.02, -0.72));
        go([0.02, -0.88], [0.12, -0.98], [0.11, -0.84]);
        go([0.09, -0.68], [-0.17, -0.62], [-0.16, -0.42]);
        go([-0.15, -0.25], [0.16, -0.25], [0.15, -0.42]);
        go([0.14, -0.55], [-0.08, -0.54], [-0.07, -0.42]);
        context.stroke();
      }
      const colors = [accent, "#ffb03b", "#4dabf7", "#69cf8a", "#c98ad8", "#ff7f7a", "#7fd8c4"];
      for (const [index, [nx, ny, double]] of notes.entries()) {
        const [px, py] = at(nx, ny);
        const jump = Math.abs(Math.sin(time * 3 + index * 0.9)) * 2 * s;
        note(px, py - jump, (2.6 + stage * 0.24) * s, colors[index % colors.length], double);
      }
      context.fillStyle = shade(color, 0.4);
      circle(...at(0.02, -0.03), (1.6 + stage * 0.15) * s + beat * 0.2);
      if (stage >= 5) {
        for (let index = 0; index < 5; index += 1) {
          const angle = time * 0.6 + (index * TAU) / 5;
          sparkle(
            x + Math.cos(angle) * 25 * s,
            top - height * 0.62 + Math.sin(angle) * 22 * s,
            1.5 * s,
            "#ffffff",
            time,
            index,
          );
        }
      }
    },

    // Mak polarny: poduszka śniegu, nisko pierzaste listki i cienkie, włochate łodyżki z miseczkami żółtych płatków,
    // które obracają się za słońcem; między nimi pochylone pąki, z góry prószą śnieżynki.
    arcticPoppy(item, x, top, s, stage, time) {
      const { color, accent } = item;
      begin(accent);
      for (let index = 0; index < 5 + stage; index += 1) {
        const share = index / (4 + stage) - 0.5;
        const angle = share * 2.7 + sway(time, x, index);
        const length = (7.5 + stage * 1.2) * s;
        const at = turn(x, top, angle, length);
        leafPath(x, top, length, length * 0.14, angle);
        for (const level of [0.45, 0.7]) {
          for (const side of [-1, 1]) leafPath(...at(0, -level), length * 0.34, length * 0.1, angle + side * 0.8);
        }
      }
      context.fill();
      begin("#ffffff");
      for (const share of [-0.9, -0.45, 0, 0.45, 0.9]) {
        ellipsePath(x + share * (9 + stage) * s, top + (0.6 + Math.abs(share)) * s, (4.4 + stage * 0.3) * s, 2.5 * s);
      }
      context.fill();
      const places = [
        [0, 22 + stage * 6, 1],
        [-0.8, 17 + stage * 4, 0.86],
        [0.85, 15 + stage * 3.8, 0.84],
        [-1.5, 11 + stage * 2.4, 0.72],
        [1.55, 10 + stage * 2.2, 0.7],
      ].slice(0, stage);
      const sun = Math.sin(time * 0.35) * 0.3;
      const flowers = places.map(([share, tall, size], index) => ({
        share,
        fx: x + share * (7.5 + stage * 1.6) * s + sway(time, x, index) * 9 * s,
        fy: top - tall * s,
        r: (5.8 + stage * 0.85) * s * size,
      }));
      stroke(shade(accent, -0.2), 1 * s);
      context.beginPath();
      for (const { share, fx, fy } of flowers) {
        context.moveTo(x + share * 2.5 * s, top - 1 * s);
        context.quadraticCurveTo(x + share * 4 * s, (top + fy) / 2, fx, fy);
      }
      // Pąki na zgiętych łodyżkach.
      const buds = Math.floor(stage / 2);
      const budSpots = [];
      for (let bud = 0; bud < buds; bud += 1) {
        const side = bud % 2 ? -1 : 1;
        const bx = x + side * (4.5 + stage * 1.1) * s;
        const by = top - (10 + stage * 3.4) * s;
        context.moveTo(x + side * 1.5 * s, top - 1 * s);
        context.bezierCurveTo(x + side * 2 * s, by - 5 * s, bx, by - 6 * s, bx, by);
        budSpots.push([bx, by]);
      }
      context.stroke();
      begin(shade(accent, -0.05));
      for (const [bx, by] of budSpots) ellipsePath(bx, by + 2 * s, 2 * s, 2.8 * s);
      context.fill();
      for (const { fx, fy, r } of flowers) {
        const at = turn(fx, fy, sun, r);
        begin(shade(color, -0.14));
        for (const side of [-1, 1]) ellipsePath(...at(side * 0.55, -0.42), r * 0.62, r * 0.72, sun + side * 0.35);
        context.fill();
        begin(color);
        ellipsePath(...at(0, -0.62), r * 0.74, r * 0.62, sun);
        context.fill();
        begin("#e2ef9a");
        ellipsePath(...at(0, -0.34), r * 0.26, r * 0.22, sun);
        context.fill();
        begin("#e8a21f");
        for (let stamen = 0; stamen < 8; stamen += 1) {
          const angle = (stamen * TAU) / 8;
          circlePath(...at(Math.cos(angle) * 0.4, -0.38 + Math.sin(angle) * 0.24), r * 0.07);
        }
        context.fill();
        begin(shade(color, 0.32));
        for (const side of [-1, 1]) ellipsePath(...at(side * 0.42, -0.06), r * 0.56, r * 0.38, sun - side * 0.3);
        context.fill();
      }
      begin("#ffffff");
      for (let flake = 0; flake < 3 + stage; flake += 1) {
        const range = (30 + stage * 6) * s;
        const fall = (time * 6 * s + flake * range * 0.31) % range;
        circlePath(x + Math.sin(time * 0.8 + flake * 2.4) * (13 + stage * 1.5) * s, top - range + fall, 0.8 * s);
      }
      context.fill();
    },

    // Zorzowiec: lodowe, przezroczyste liście, a nad nimi zamiast kwiatów falujące wstęgi zorzy — zielone, turkusowe
    // i fioletowe zasłony światła; w środku migoczą gwiazdki.
    aurora(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const height = (22 + stage * 7.4) * s;
      const half = (8 + stage * 2.3) * s;
      const ribbons = [
        [color, 1, 0],
        [accent, 0.86, 1.7],
        ["#6fc8ff", 0.72, 3.1],
        ["#ff9fd6", 0.6, 4.4],
      ].slice(0, 1 + Math.floor((stage + 1) / 2));
      halo(x, top - height * 0.62, half * 1.7, color, 0.3 + 0.08 * Math.sin(time * 1.3));
      // Wstęga: zasłona światła między falującą krawędzią dolną a górną, jasna u dołu i niknąca ku górze.
      for (const [index, [tone, size, phase]] of ribbons.entries()) {
        const lift = height * (0.24 + index * 0.07);
        const tall = height * 0.72 * size;
        const points = 15;
        const edge = Array.from({ length: points }, (_, point) => {
          const share = (point / (points - 1)) * 2 - 1;
          const wave = Math.sin(time * 1.1 + phase + share * 3.6);
          return {
            px: x + share * half * (1 - index * 0.1) + Math.cos(time * 0.9 + phase + share * 3) * 1.4 * s,
            low: top - lift - wave * 2.8 * s,
            high: tall * (0.84 + 0.16 * Math.sin(share * 9 + time * 1.4 + phase)) * (1 - 0.42 * share * share),
          };
        });
        const gradient = context.createLinearGradient(0, top - lift + 3 * s, 0, top - lift - tall);
        gradient.addColorStop(0, rgba(tone, 0.9));
        gradient.addColorStop(0.35, rgba(tone, 0.5));
        gradient.addColorStop(1, rgba(tone, 0));
        context.fillStyle = gradient;
        context.beginPath();
        context.moveTo(edge[0].px, edge[0].low);
        for (const { px, low } of edge) context.lineTo(px, low);
        for (const { px, low, high } of [...edge].reverse()) context.lineTo(px, low - high);
        context.closePath();
        context.fill();
        // Jasne promienie w zasłonie i świecąca dolna krawędź.
        stroke(rgba("#ffffff", 0.3), 0.8 * s);
        context.beginPath();
        for (let ray = 1; ray < points - 1; ray += 2) {
          const { px, low, high } = edge[ray];
          context.moveTo(px, low);
          context.lineTo(px, low - high * 0.55);
        }
        context.stroke();
        stroke(shade(tone, 0.5), 1.2 * s);
        context.beginPath();
        for (const [point, { px, low }] of edge.entries()) {
          if (point) context.lineTo(px, low);
          else context.moveTo(px, low);
        }
        context.stroke();
      }
      const blades = 4 + stage;
      for (const [tone, size] of [
        ["#8fd0f0", 1],
        ["#dff6ff", 0.6],
      ]) {
        begin(tone);
        for (let index = 0; index < blades; index += 1) {
          const share = index / (blades - 1) - 0.5;
          const angle = share * 2;
          const length = (11 + stage * 2.2 - Math.abs(share) * 5) * s * (size === 1 ? 1 : 0.8);
          const at = turn(x + share * 5 * s, top + 1 * s, angle, length);
          polygonPath([at(0, 0), at(-0.13 * size, -0.55), at(0, -1), at(0.13 * size, -0.55)]);
        }
        context.fill();
      }
      for (let index = 0; index < 2 + stage; index += 1) {
        const [px, py] = spiralPoint(index, 2 + stage, half * 0.95, height * 0.34);
        sparkle(x + px, top - height * 0.66 + py, (1.3 + (index % 2) * 0.6) * s, "#ffffff", time, index * 1.3);
      }
    },

    // Planetowiec: granatowa łodyga i liście w gwiazdki, a na gałązkach planety zamiast owoców — jedna z pierścieniem,
    // jedna w paski, jedna podobna do Ziemi; wokół największej krąży księżyc.
    planet(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const dark = "#4a4a8f";
      begin(dark);
      for (let index = 0; index < 4 + stage; index += 1) {
        const share = index / (3 + stage) - 0.5;
        leafPath(x, top + 1 * s, (8 + stage * 1.5) * s, (4 + stage * 0.25) * s, share * 2.8);
      }
      context.fill();
      begin("#fff6c2");
      for (let index = 0; index < 4 + stage; index += 1) {
        const angle = (index / (3 + stage) - 0.5) * 2.8;
        const reach = (5 + stage) * s;
        circlePath(x + Math.sin(angle) * reach, top + 1 * s - Math.cos(angle) * reach, 0.5 * s);
      }
      context.fill();
      const planets = [
        { side: 0, tall: 22 + stage * 6.2, size: 1, tone: color, ring: true },
        { side: -1, tall: 17 + stage * 3.8, size: 0.7, tone: "#5fb0f0", earth: true },
        { side: 1, tall: 14 + stage * 3.4, size: 0.74, tone: accent, bands: true },
        { side: -1.7, tall: 8 + stage * 1.9, size: 0.5, tone: "#ff8fb0", bands: true },
        { side: 1.75, tall: 9 + stage * 1.6, size: 0.46, tone: "#7fe0c0" },
      ].slice(0, stage);
      const placed = planets.map((planet, index) => ({
        ...planet,
        cx: x + planet.side * (8.5 + stage * 1.7) * s + sway(time, x, index) * 5 * s,
        cy: top - planet.tall * s + Math.sin(time * 1.3 + index * 2) * 1 * s,
        r: (6 + stage * 0.95) * s * planet.size,
      }));
      stroke(shade(dark, 0.2), 1.5 * s);
      context.beginPath();
      for (const { side, tall, cx, cy } of placed) {
        context.moveTo(x + side * 1.2 * s, top);
        context.quadraticCurveTo(x + side * 2 * s, top - tall * 0.6 * s, cx, cy);
      }
      context.stroke();
      for (const { cx, cy, r, tone, ring, bands, earth } of [...placed].reverse()) {
        const tilt = -0.35;
        // Połowa pierścienia (za planetą albo przed nią).
        const half = (from) => {
          stroke("#ffe3a8", r * 0.2);
          context.beginPath();
          context.ellipse(cx, cy, r * 1.62, r * 0.42, tilt, from, from + Math.PI);
          context.stroke();
        };
        halo(cx, cy, r * 1.7, tone, 0.35);
        if (ring) half(Math.PI);
        context.fillStyle = tone;
        circle(cx, cy, r);
        if (ring || bands) {
          stroke(shade(tone, 0.35), r * 0.17);
          context.beginPath();
          for (const level of [-0.42, 0.08, 0.5]) {
            const span = Math.sqrt(1 - level * level) * r * 0.84;
            context.moveTo(cx - span, cy + level * r + span * 0.12);
            context.quadraticCurveTo(cx, cy + level * r + span * 0.26, cx + span, cy + level * r - span * 0.05);
          }
          context.stroke();
        }
        if (earth) {
          begin("#6fcf7a");
          ellipsePath(cx - r * 0.35, cy - r * 0.32, r * 0.36, r * 0.25, 0.5);
          ellipsePath(cx + r * 0.4, cy + r * 0.12, r * 0.3, r * 0.4, 0.3);
          ellipsePath(cx - r * 0.3, cy + r * 0.52, r * 0.28, r * 0.15);
          context.fill();
        }
        context.fillStyle = "rgba(20, 20, 60, 0.16)";
        context.beginPath();
        context.arc(cx, cy, r, -0.6, Math.PI - 0.9);
        context.quadraticCurveTo(cx + r * 0.35, cy + r * 0.4, cx + r * 0.825, cy - r * 0.565);
        context.fill();
        context.fillStyle = "rgba(255, 255, 255, 0.6)";
        ellipse(cx - r * 0.42, cy - r * 0.5, r * 0.2, r * 0.12, -0.7);
        if (ring) half(0);
      }
      const { cx, cy, r } = placed[0];
      const orbit = time * 1.1;
      context.fillStyle = "#f4f2e6";
      circle(cx + Math.cos(orbit) * r * 1.9, cy + Math.sin(orbit) * r * 0.9 - r * 0.2, r * 0.24);
      for (let index = 0; index < stage; index += 1) {
        const [px, py] = spiralPoint(index, 5, 22 * s, 20 * s);
        sparkle(x + px, top - (18 + stage * 4) * s + py, 1.2 * s, "#fff6c2", time, index * 1.9);
      }
    },

    // Kometnik: łukowate łodyżki z gwiezdnymi kwiatami, za którymi ciągną się świetliste warkocze komet (falują
    // i skrzą się); z etapem przybywa komet, a warkocze są dłuższe.
    comet(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const dark = "#3f5f9a";
      begin(dark);
      for (let index = 0; index < 5 + stage; index += 1) {
        const share = index / (4 + stage) - 0.5;
        featherPath(x, top + 1 * s, (10 + stage * 2) * s, 0.12, share * 2.3 + sway(time, x, index), share * 0.8);
      }
      context.fill();
      const comets = [
        [0.35, 26 + stage * 7, 1],
        [-0.75, 20 + stage * 4.8, 0.84],
        [1.15, 14 + stage * 3.6, 0.76],
        [-1.45, 11 + stage * 2.4, 0.66],
        [0.2, 12 + stage * 2.6, 0.6],
      ].slice(0, stage);
      const placed = comets.map(([share, tall, size], index) => ({
        share,
        hx: x + share * (7.5 + stage * 1.7) * s + sway(time, x, index) * 8 * s,
        hy: top - tall * s,
        r: (4.8 + stage * 0.65) * s * size,
      }));
      stroke(shade(dark, 0.18), 1.1 * s);
      context.beginPath();
      for (const { share, hx, hy } of placed) {
        context.moveTo(x + share * 1.5 * s, top);
        context.quadraticCurveTo(x + share * 2.5 * s, (top + hy) / 2 - 4 * s, hx, hy);
      }
      context.stroke();
      for (const [index, { hx, hy, r }] of [...placed.entries()].reverse()) {
        const length = r * (3 + stage * 0.22);
        const wave = Math.sin(time * 2.2 + index) * r * 0.35;
        // Warkocz: trzy nakładające się smugi w lewo i w dół od głowy.
        for (const [part, width, alpha] of [
          [1, 0.95, 0.42],
          [0.78, 0.62, 0.6],
          [0.5, 0.34, 0.8],
        ]) {
          const ex = hx - length * part * 0.92;
          const ey = hy + length * part * 0.42 + wave * part;
          begin(part === 0.5 ? rgba("#d8f8ff", alpha) : rgba(color, alpha));
          context.moveTo(hx + r * 0.25, hy - r * width);
          context.quadraticCurveTo(hx - length * part * 0.45, hy - r * 0.35 + wave * 0.4, ex, ey);
          context.quadraticCurveTo(
            hx - length * part * 0.32,
            hy + r * 1.1 * width + wave * 0.2,
            hx + r * 0.3,
            hy + r * width,
          );
          context.closePath();
          context.fill();
        }
        halo(hx, hy, r * 2.1, accent, 0.5);
        begin(accent);
        starPath(hx, hy, r * 1.15, 5, 0.52, -Math.PI / 2 + Math.sin(time + index) * 0.15);
        context.fill();
        begin("#fffbe0");
        starPath(hx, hy, r * 0.68, 5, 0.52, -Math.PI / 2 + Math.sin(time + index) * 0.15);
        context.fill();
        for (let dust = 0; dust < 2; dust += 1) {
          const t = (time * 0.5 + dust * 0.5 + index * 0.23) % 1;
          sparkle(hx - length * t, hy + length * 0.45 * t + wave * t, 1.2 * s, "#ffffff", time, dust * 2 + index);
        }
      }
    },

    // Sowia wierzba: gładkie, wygięte witki, a na nich zamiast bazi puszyste sówki — mrugają nie razem i rozglądają się;
    // z etapem przybywa witek i sówek.
    owlWillow(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const twigs = [
        [-0.4, 0.45],
        [0.04, -0.72, 0.76],
        [-0.3, 0.34, -0.98, 1],
        [0.03, -0.55, 0.58, -1.06, 1.08],
        [0.03, -0.55, 0.58, -1.06, 1.08],
      ][stage - 1];
      const paths = twigs.map((lean, index) => {
        const height = (28 + stage * 8.4 - Math.abs(lean) * (7 + stage * 3.4)) * s;
        const move = sway(time, x, index) * 8 * s;
        const p0 = [x + lean * 4 * s, top + 1 * s];
        const p1 = [x + lean * (10 + stage) * s, top - height * 0.6];
        const p2 = [x + lean * (17 + stage * 3.2) * s + move, top - height];
        return [p0, p1, p2];
      });
      for (const [index, [p0, p1, p2]] of paths.entries()) {
        curve(...p0, ...p1, ...p2, index % 2 ? shade(accent, -0.14) : accent, (1.7 + stage * 0.16) * s);
      }
      begin("#a9cf7a");
      for (const [index, path] of paths.entries()) {
        for (const [part, t] of [0.24, 0.52].entries()) {
          const point = onCurve(...path, t);
          leafPath(point.x, point.y, (5 + stage * 0.5) * s, 1.5 * s, point.angle + ((index + part) % 2 ? 1 : -1) * 0.9);
        }
      }
      context.fill();
      const owls = Math.min(1 + stage * 2, twigs.length * 3);
      const size = (3.5 + stage * 0.34) * s;
      const tones = [color, "#e8c9a0", "#a8c8e8", "#f0b8c8"];
      for (let index = 0; index < owls; index += 1) {
        const path = paths[index % paths.length];
        const row = Math.floor(index / paths.length);
        const point = onCurve(...path, [0.98, 0.66, 0.4][row] + (row && index % 2 ? 0.05 : 0));
        const side = row ? ((index + row) % 2 ? 1 : -1) : 0;
        owlet(
          point.x + side * size * 0.75,
          point.y - size * 0.2,
          size * (row ? 0.86 : 1),
          tones[index % tones.length],
          Math.sin(time * 0.8 + index * 1.7),
          blinking(time, index * 0.73),
        );
      }
    },

    // Sowie drzewo: rozłożyste drzewo Sowiego gaju — gruby pień z dziuplą, w której siedzi duża sowa, okrągła korona
    // z listków i małe sówki na gałęziach (mrugają i rozglądają się); od 4. etapu lampiony, w dół lecą złote piórka.
    owlTree(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const height = (14 + stage * 4) * s;
      const rx = (10.5 + stage * 3.2) * s;
      const ry = (8.5 + stage * 2.2) * s;
      const cy = top - height - ry * 0.62;
      const trunk = (3 + stage * 1.1) * s;
      begin(shade(accent, -0.16));
      context.moveTo(x - trunk * 1.5, top + 1 * s);
      context.quadraticCurveTo(x - trunk * 0.75, top - height * 0.35, x - trunk * 0.8, cy);
      context.lineTo(x + trunk * 0.8, cy);
      context.quadraticCurveTo(x + trunk * 0.75, top - height * 0.35, x + trunk * 1.5, top + 1 * s);
      context.closePath();
      context.fill();
      stroke(shade(accent, 0.12), 0.8 * s);
      context.beginPath();
      for (const share of [-0.45, 0.4]) {
        context.moveTo(x + share * trunk * 1.6, top - 1 * s);
        context.quadraticCurveTo(x + share * trunk, top - height * 0.4, x + share * trunk * 0.9, cy + ry * 0.4);
      }
      context.stroke();
      halo(x, cy, rx * 1.6, color, 0.25);
      const crowns = [
        [0, 0, 1, 1],
        [-0.62, 0.34, 0.52, 0.6],
        [0.62, 0.34, 0.52, 0.6],
        [-0.42, -0.5, 0.48, 0.52],
        [0.42, -0.5, 0.48, 0.52],
      ];
      begin(shade(color, -0.32));
      for (const [px, py, w, h] of crowns) ellipsePath(x + px * rx, cy + py * ry + 1 * s, rx * w, ry * h);
      context.fill();
      const count = 24 + stage * 9;
      for (const [tone, toneColor] of [shade(color, -0.12), color, shade(color, 0.28)].entries()) {
        begin(toneColor);
        for (let index = tone; index < count; index += 3) {
          const [px, py] = spiralPoint(index, count, rx * 1.02, ry * 1.02);
          const length = (4.4 + stage * 0.35) * s;
          leafPath(
            x + px,
            cy + py + 1.5 * s,
            length,
            length * 0.44,
            px / rx + sway(time, x, index) * 2 + (index % 5) * 0.2 - 0.4,
          );
        }
        context.fill();
      }
      // Dziupla z dużą sową w pniu (od 2. etapu; wcześniej sówka siedzi na czubku).
      const look = Math.sin(time * 0.7);
      if (stage >= 2) {
        const hy = top - height * 0.42;
        const hr = trunk * 0.92;
        context.fillStyle = shade(accent, 0.22);
        ellipse(x, hy, hr * 1.12, hr * 1.24);
        context.fillStyle = "#4a3226";
        ellipse(x, hy, hr * 0.92, hr * 1.04);
        owlet(x, hy + hr * 0.14, hr * 0.72, "#c9a0d8", look, blinking(time, 0.4));
      }
      const perches = [
        [0, -0.98, 1],
        [-0.72, -0.16, 0.92],
        [0.74, -0.1, 0.92],
        [-0.12, 0.12, 0.86],
        [0.36, 0.52, 0.8],
        [-0.42, 0.58, 0.8],
      ].slice(0, 1 + stage);
      const tones = ["#e8b070", "#a8c8e8", "#f0b8c8", "#d8c8a8", "#b9a6d8", "#9fd0b0"];
      const size = (3.4 + stage * 0.4) * s;
      stroke(shade(accent, -0.05), 1.3 * s);
      context.beginPath();
      for (const [px, py] of perches.slice(1)) {
        context.moveTo(x + px * rx - size * 1.3, cy + py * ry + size * 1.05);
        context.lineTo(x + px * rx + size * 1.3, cy + py * ry + size * 1.05);
      }
      context.stroke();
      for (const [index, [px, py, scale]] of perches.entries()) {
        const hop = index ? 0 : Math.abs(Math.sin(time * 1.4)) * 0.8 * s;
        owlet(
          x + px * rx,
          cy + py * ry - hop,
          size * scale,
          tones[index],
          Math.sin(time * 0.9 + index * 1.4),
          blinking(time, index * 0.67 + 1),
        );
      }
      if (stage >= 4) {
        for (const [index, side] of [-1, 1].entries()) {
          const lx = x + side * rx * 0.86;
          const ly = cy + ry * 0.94;
          const swing = Math.sin(time * 1.6 + index) * 1 * s;
          line(lx, ly - 4 * s, lx + swing, ly + 2 * s, shade(accent, -0.3), 0.7 * s);
          halo(lx + swing, ly + 4.4 * s, 7 * s, "#ffd76a", 0.6 + 0.15 * Math.sin(time * 3 + index));
          context.fillStyle = "#ffd76a";
          ellipse(lx + swing, ly + 4.4 * s, 2.1 * s, 2.6 * s);
        }
      }
      for (let feather = 0; feather < stage; feather += 1) {
        const range = height + ry;
        const fall = (time * 6 * s + feather * range * 0.39) % range;
        const drift = Math.sin(time * 1.3 + feather * 2.2);
        context.globalAlpha = Math.sin((fall / range) * Math.PI);
        begin("#ffd76a");
        featherPath(x + drift * rx * 0.95, cy + ry * 0.2 + fall, 4.4 * s, 0.24, 1.2 + drift * 0.6, 0.3);
        context.fill();
        context.globalAlpha = 1;
      }
    },

    // ---------- Rozdział 33 (uwaga K22): ogród post-apo ----------

    // Śrubowiec: łodyga to gwintowany pręt, liście — zaśniedziałe klucze płaskie, a kwiat ma płatki z blaszek z nitami
    // i nakrętkę z buzią pośrodku; od 2. etapu boczne kwiaty chwieją się na sprężynkach, od 4. mruga żaróweczka.
    boltBloom(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const patina = "#6fb39c";
      const tall = 21 + stage * 8.2;
      const at = turn(x, top, sway(time, x) * 0.7, s);
      const bounce = (index) => Math.sin(time * 3.1 + index * 1.9) * 1.1;
      const heads = [
        { cx: at(0, -tall)[0], cy: at(0, -tall)[1], r: (6.4 + stage * 0.95) * s, from: null },
        ...[
          [-1, 0.62, 0.7],
          [1, 0.5, 0.66],
          [-1, 0.3, 0.56],
          [1, 0.22, 0.52],
        ]
          .slice(0, stage - 1)
          .map(([side, level, size], index) => {
            const [cx, cy] = at(side * (12 + stage * 1.9 - index * 0.7), -tall * level - 5 + bounce(index));
            return { cx, cy, r: (5.6 + stage * 0.8) * size * s, from: at(side * 1.6, -tall * level + 3) };
          }),
      ];
      // Sprężynki do bocznych kwiatów: zygzak wokół prostej.
      stroke(shade(accent, 0.12), 1.05 * s);
      context.beginPath();
      for (const { cx, cy, from } of heads) {
        if (!from) continue;
        const [dx, dy] = [cx - from[0], cy - from[1]];
        const length = Math.hypot(dx, dy) || 1;
        context.moveTo(...from);
        for (let step = 1; step <= 28; step += 1) {
          const t = step / 28;
          const side = Math.sin(t * TAU * 6) * 2.1 * s * Math.min(1, t * 6, (1 - t) * 6 + 0.2);
          context.lineTo(from[0] + dx * t - (dy / length) * side, from[1] + dy * t + (dx / length) * side);
        }
      }
      context.stroke();
      // Liście-klucze: trzonek i szczęki z wycięciem.
      const leaves = [];
      for (let index = 0; index < 2 + Math.min(stage, 4); index += 1) {
        const side = index % 2 ? 1 : -1;
        const row = Math.floor(index / 2);
        const [bx, by] = at(side * 1.6, -(2 + row * 6.4));
        const angle = side * (1.12 - row * 0.16) + Math.sin(time * 1.5 + index) * 0.05;
        const length = (9.4 + stage * 0.7 - row * 1.5) * s;
        leaves.push({ bx, by, angle, tip: [bx + Math.sin(angle) * length, by - Math.cos(angle) * length] });
      }
      for (const [tone, grow] of [
        [shade(patina, -0.22), 0.7],
        [patina, 0],
      ]) {
        stroke(tone, (2.5 + grow) * s);
        context.beginPath();
        for (const { bx, by, angle, tip } of leaves) {
          context.moveTo(bx, by);
          context.lineTo(...tip);
          const [jx, jy] = [tip[0] + Math.sin(angle) * 2.5 * s, tip[1] - Math.cos(angle) * 2.5 * s];
          const open = angle - Math.PI / 2;
          context.moveTo(jx + Math.cos(open + 0.62) * 2.7 * s, jy + Math.sin(open + 0.62) * 2.7 * s);
          context.arc(jx, jy, 2.7 * s, open + 0.62, open + TAU - 0.62);
        }
        context.stroke();
      }
      // Gwintowany pręt: cień, metal, skośne zwoje i połysk.
      line(...at(0, 1), ...at(0, -tall), shade(accent, -0.3), 5.2 * s);
      line(...at(0, 1), ...at(0, -tall), accent, 4.2 * s);
      stroke(shade(accent, -0.28), 0.8 * s);
      context.beginPath();
      for (let level = 2; level < tall - 2; level += 2.6) {
        context.moveTo(...at(-2, -level));
        context.lineTo(...at(2, -level - 1.5));
      }
      context.stroke();
      line(...at(-1.1, 0), ...at(-1.1, -tall), "rgba(255, 255, 255, 0.4)", 0.8 * s);
      // Żaróweczka na kabelku: mruga, jakby prąd dopiero wracał.
      if (stage >= 4) {
        const [wx, wy] = at(1.6, -tall * 0.62);
        const [lx, ly] = at(17.5 + Math.sin(time * 1.3) * 1.2, -tall * 0.8);
        const on = (time * 0.7) % 3 > 0.35 || (time * 6) % 1 > 0.5;
        curve(wx, wy, (wx + lx) / 2, wy - 12 * s, lx, ly - 3 * s, "#4a4358", 0.9 * s);
        if (on) halo(lx, ly + 1.6 * s, 9 * s, "#ffe27a", 0.6);
        context.fillStyle = "#4a4358";
        context.fillRect(lx - 1.5 * s, ly - 3.4 * s, 3 * s, 2.8 * s);
        context.fillStyle = on ? "#fff0a8" : "#d8d4c4";
        circle(lx, ly + 1.7 * s, 2.9 * s);
        context.fillStyle = "rgba(255, 255, 255, 0.9)";
        circle(lx - 0.9 * s, ly + 0.7 * s, 0.8 * s);
      }
      // Kwiaty (boczne za głównym): blaszki z nitami i nakrętka z buzią.
      for (const [index, { cx, cy, r }] of [...heads.entries()].reverse()) {
        const spin = Math.sin(time * 0.8 + index * 1.7) * 0.22 + index * 0.3;
        const tone = index % 2 ? "#e0a24e" : color;
        for (const [part, shift] of [
          [shade(tone, -0.24), 0.5],
          [tone, 0],
        ]) {
          begin(part);
          for (let petal = 0; petal < 8; petal += 1) {
            const angle = spin + ((petal + shift) * TAU) / 8;
            ellipsePath(cx + Math.cos(angle) * r * 0.86, cy + Math.sin(angle) * r * 0.86, r * 0.46, r * 0.31, angle);
          }
          context.fill();
        }
        begin(shade(accent, 0.55));
        for (let rivet = 0; rivet < 8; rivet += 1) {
          const angle = spin + (rivet * TAU) / 8;
          circlePath(cx + Math.cos(angle) * r * 1.08, cy + Math.sin(angle) * r * 1.08, r * 0.09);
        }
        context.fill();
        begin(shade(accent, -0.3));
        hexPath(cx, cy, r * 0.8, spin);
        context.fill();
        begin(shade(accent, 0.3));
        hexPath(cx, cy, r * 0.68, spin);
        context.fill();
        context.fillStyle = "#fff3dc";
        circle(cx, cy, r * 0.52);
        cuteFace(cx, cy - r * 0.04, r * 0.42, time, index * 1.3);
      }
    },

    // Promieniowiec: kwiat z trzema szerokimi płatkami (jak znaczek promieniowania, tylko uśmiechnięty), który powoli się
    // kręci i świeci na limonkowo; w liściach świecą kropki, w górę lecą iskierki, a od 4. etapu na doniczce siedzi
    // ślimaczek o trzech oczkach.
    trefoil(item, x, top, s, stage, time) {
      const { color, accent } = item;
      const dark = "#3f7a4a";
      const heads = [
        [0, 23 + stage * 7.4, 1],
        [-1, 16 + stage * 4.9, 0.74],
        [1, 13 + stage * 4.1, 0.7],
      ].slice(0, 1 + Math.floor(stage / 2));
      const placed = heads.map(([side, tall, size], index) => {
        const cx = x + side * (10.5 + stage * 2.5) * s + sway(time, x, index) * 5 * s;
        return { cx, cy: top - tall * s, r: (7.2 + stage * 1.15) * s * size, side, tall };
      });
      for (const [index, { cx, cy, r }] of placed.entries())
        halo(cx, cy, r * 1.9, color, 0.5 + 0.18 * Math.sin(time * 2.2 + index * 1.4));
      // Łodygi: ciemna z jasną, świecącą żyłką.
      for (const [tone, thick] of [
        [dark, 2.6],
        [shade(color, 0.1), 0.9],
      ]) {
        stroke(tone, thick * s);
        context.beginPath();
        for (const { cx, cy, side, tall } of placed) {
          context.moveTo(x + side * 1.4 * s, top + 1 * s);
          context.quadraticCurveTo(x + side * 2 * s, top - tall * 0.6 * s, cx, cy);
        }
        context.stroke();
      }
      // Liście z trzema klapkami i świecącymi kropkami.
      const leaves = [];
      for (let index = 0; index < 2 + stage; index += 1) {
        const side = index % 2 ? 1 : -1;
        const row = Math.floor(index / 2);
        const angle = side * (1.22 - row * 0.2) + sway(time, x, index);
        leaves.push({
          lx: x + side * 1.2 * s,
          ly: top - (1 + row * 5) * s,
          angle,
          size: (12 + stage * 1.1 - row * 2) * s,
        });
      }
      begin(dark);
      for (const { lx, ly, angle, size } of leaves) {
        leafPath(lx, ly, size, size * 0.3, angle);
        for (const side of [-1, 1]) {
          const from = turn(lx, ly, angle, size)(0, -0.35);
          leafPath(...from, size * 0.46, size * 0.17, angle + side * 0.75);
        }
      }
      context.fill();
      begin(color);
      for (const { lx, ly, angle, size } of leaves) {
        const at = turn(lx, ly, angle, size);
        for (const [px, py, pr] of [
          [0, -0.38, 0.055],
          [0, -0.6, 0.045],
          [0, -0.8, 0.035],
        ])
          circlePath(...at(px, py), Math.max(0.6, size * pr));
      }
      context.fill();
      // Kwiaty: trzy ciemne działki w przerwach, trzy świecące płatki, żółty środek z buzią.
      const wedge = (cx, cy, r, angle, half) => {
        context.moveTo(cx + Math.cos(angle - half) * r * 0.4, cy + Math.sin(angle - half) * r * 0.4);
        context.arc(cx, cy, r, angle - half, angle + half);
        context.lineTo(cx + Math.cos(angle + half) * r * 0.4, cy + Math.sin(angle + half) * r * 0.4);
        context.closePath();
      };
      for (const [index, { cx, cy, r }] of [...placed.entries()].reverse()) {
        const spin = time * 0.35 * (index % 2 ? -1 : 1) + index * 0.8 - Math.PI / 2;
        begin(dark);
        for (let part = 0; part < 3; part += 1) {
          const angle = spin + ((part + 0.5) * TAU) / 3;
          ellipsePath(cx + Math.cos(angle) * r * 0.62, cy + Math.sin(angle) * r * 0.62, r * 0.4, r * 0.2, angle);
        }
        context.fill();
        for (const [tone, radius, half, thick] of [
          [shade(color, -0.32), 1.12, 0.5, 0.22],
          [color, 1.1, 0.46, 0.12],
          [shade(color, 0.45), 0.86, 0.26, 0.08],
        ]) {
          begin(tone);
          for (let part = 0; part < 3; part += 1) wedge(cx, cy, r * radius, spin + (part * TAU) / 3, half);
          context.fill();
          stroke(tone, r * thick);
          context.stroke();
        }
        context.fillStyle = shade(accent, -0.25);
        circle(cx, cy, r * 0.54);
        context.fillStyle = accent;
        circle(cx, cy, r * 0.47);
        cuteFace(cx, cy - r * 0.03, r * 0.38, time, index * 1.5 + 0.4);
      }
      // Świecące iskierki lecące w górę.
      const range = (26 + stage * 9) * s;
      for (let spark = 0; spark < 2 + stage; spark += 1) {
        const rise = (time * 7 * s + spark * range * 0.31) % range;
        context.globalAlpha = Math.sin((rise / range) * Math.PI) * 0.9;
        context.fillStyle = spark % 3 ? color : accent;
        circle(
          x + Math.sin(spark * 2.3 + time * 0.8) * (9 + stage * 2) * s,
          top - 4 * s - rise,
          (0.8 + (spark % 2) * 0.45) * s,
        );
      }
      context.globalAlpha = 1;
      if (stage >= 4) {
        // Ślimaczek: muszla ze spiralą i trzy czułki z oczkami.
        const gx = x + 7.5 * s;
        const gy = top - 0.6 * s;
        const peek = Math.sin(time * 0.9) * 0.5;
        begin("#cdeb9a");
        ellipsePath(gx + 1.2 * s, gy, 6.4 * s, 1.7 * s);
        ellipsePath(gx + 6 * s, gy - 2.2 * s, 2.1 * s, 2.9 * s, 0.25);
        context.fill();
        context.fillStyle = "#a77fd8";
        circle(gx - 0.6 * s, gy - 3.8 * s, 4.2 * s);
        stroke("#d9c2f4", 1 * s);
        context.beginPath();
        for (let step = 0; step <= 14; step += 1) {
          const angle = step * 0.75;
          const radius = (0.3 + step * 0.22) * s;
          const point = [gx - 0.6 * s + Math.cos(angle) * radius, gy - 3.8 * s + Math.sin(angle) * radius];
          if (step) context.lineTo(...point);
          else context.moveTo(...point);
        }
        context.stroke();
        for (const [index, reach] of [-1.9, 0.2, 2.3].entries()) {
          const ex = gx + (6.2 + reach + peek * 0.6) * s;
          const ey = gy - (8 + (index === 1 ? 1.7 : 0)) * s;
          line(gx + 6.2 * s, gy - 4 * s, ex, ey, "#cdeb9a", 0.9 * s);
          eye(ex, ey, 1.35 * s, peek, blinking(time, index * 0.5));
        }
      }
    },
  };
}
