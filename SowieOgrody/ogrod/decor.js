// Sowie Ogrody — ozdoby rozdziałów od 7. (uwagi O3 i O7, 2026-11-01; rozdziały 15–22 — uwaga O9, 2026-11-15; rozdziały
// 23–32 — uwaga K8, 2026-12-24; rozdział 33 — uwaga K22, 2026-12-29):
// kolory i dekoracje teł. Rysowane w render.js: `drawSceneDecor` między niebem a podłożem (podłoże od `floor` = 60%
// wysokości). Kształty roślin były tu do uwagi O10 — od niej są w plants.js.

// Tło rozdziału: [niebo u góry, niebo u dołu, podłoże].
export const NEW_SCENES = Object.freeze({
  palmiarnia: ["#e9fff4", "#c7f0dc", "#9fcf8a"],
  dzungla: ["#a8e6b8", "#5fbf7f", "#4f8a3c"],
  japonski: ["#ffe9f1", "#fbd3e0", "#b9d98a"],
  oaza: ["#ffd9a0", "#ffeccc", "#e8c27a"],
  zimowy: ["#dfeefc", "#f7fbff", "#ffffff"],
  wodny: ["#c9f1ff", "#e9fbff", "#7fcfe0"],
  dach: ["#ffb38a", "#ffe0b8", "#a9a3b8"],
  ksiezycowy: ["#141b3d", "#3b2f6a", "#2f4a5a"],
  // Rozdziały 15–22 (uwaga O9) — krainy fantazji.
  czarownica: ["#3d2a5c", "#b07ab8", "#4f5a3a"],
  nawiedzony: ["#1e2a3a", "#56657a", "#3e4a3a"],
  zaczarowany: ["#163b2e", "#3f7f5a", "#2f5a32"],
  smoczy: ["#ff8a5c", "#ffd59e", "#7a5a48"],
  grota: ["#1a1838", "#3a3270", "#2e2a4a"],
  wrozki: ["#ffd9f2", "#e6fbff", "#a6e38f"],
  podniebny: ["#7cc8ff", "#e8f6ff", "#f4fbff"],
  drzewoSwiata: ["#1d3048", "#d7c48a", "#4f6b3a"],
  // Rozdziały 23–32 (uwaga K8) — dalekie krainy.
  podwodny: ["#2f8fc9", "#9fe6ea", "#f0dca8"],
  cukierkowy: ["#ffd0ea", "#fff3d6", "#f7b5d2"],
  koziaHala: ["#8fd0ff", "#e8f8ff", "#8fcf6a"],
  herbaciany: ["#ffe6c8", "#fff9ec", "#cfe3a8"],
  czasu: ["#3a2f5f", "#d99a86", "#6a5570"],
  dinozaury: ["#ffc98a", "#fff0c4", "#a3bd5f"],
  muzyczny: ["#ffd3e6", "#dbe6ff", "#a8d69a"],
  zorza: ["#0f1f3f", "#2f5f7a", "#eaf6ff"],
  kosmiczny: ["#140f33", "#4a2f7a", "#8a86a8"],
  sowiGaj: ["#33456b", "#f0c08f", "#5f8a4a"],
  // Rozdział 33 (uwaga K22).
  postapo: ["#6fa39c", "#f6dfa6", "#a39a86"],
});

// Dekoracje: (context, szerokość, wysokość, floor, czas w s).
const DECOR = {
  // Palmiarnia: szklana kopuła (łuki i szprosy) i wysokie palmy po bokach.
  palmiarnia(context, width, height, floor, time) {
    context.strokeStyle = "rgba(255, 255, 255, 0.75)";
    context.lineWidth = 3;
    for (const radius of [0.48, 0.36]) {
      context.beginPath();
      context.ellipse(width / 2, floor, width * radius, height * (radius + 0.12), 0, Math.PI, Math.PI * 2);
      context.stroke();
    }
    for (let index = 1; index < 6; index += 1) {
      const angle = Math.PI + (index * Math.PI) / 6;
      context.beginPath();
      context.moveTo(width / 2, floor);
      context.lineTo(width / 2 + Math.cos(angle) * width * 0.48, floor + Math.sin(angle) * height * 0.6);
      context.stroke();
    }
    context.fillStyle = "rgba(63, 139, 91, 0.35)";
    for (const fx of [0.08, 0.92]) {
      const x = width * fx;
      context.fillRect(x - 3, floor - height * 0.45, 6, height * 0.45);
      for (let index = 0; index < 6; index += 1) {
        const angle = -Math.PI / 2 + (index - 2.5) * 0.5 + Math.sin(time + index) * 0.04;
        context.save();
        context.translate(x, floor - height * 0.45);
        context.rotate(angle + Math.PI / 2);
        context.beginPath();
        context.ellipse(0, -height * 0.12, 6, height * 0.12, 0, 0, Math.PI * 2);
        context.fill();
        context.restore();
      }
    }
  },

  // Dżungla: zwisające liany z listkami, wodospad w tle i wielkie liście przy ziemi.
  dzungla(context, width, height, floor, time) {
    context.fillStyle = "rgba(255, 255, 255, 0.45)";
    context.fillRect(width * 0.7, height * 0.05, width * 0.08, floor - height * 0.05);
    context.fillStyle = "rgba(255, 255, 255, 0.7)";
    for (let drop = 0; drop < 6; drop += 1) {
      const y = height * 0.05 + ((time * 80 + drop * 37) % (floor - height * 0.05));
      context.fillRect(width * 0.7 + (drop % 3) * width * 0.025, y, 3, 10);
    }
    context.strokeStyle = "rgba(47, 110, 60, 0.6)";
    context.lineWidth = 3;
    context.fillStyle = "rgba(63, 174, 106, 0.6)";
    for (const fx of [0.06, 0.22, 0.5, 0.88]) {
      const x = width * fx;
      const length = height * (0.25 + ((fx * 7) % 0.2));
      context.beginPath();
      context.moveTo(x, 0);
      context.quadraticCurveTo(x + Math.sin(time * 0.8 + fx * 9) * 8, length / 2, x, length);
      context.stroke();
      for (let leaf = 1; leaf <= 3; leaf += 1) {
        context.beginPath();
        context.ellipse(x + (leaf % 2 ? 6 : -6), (length * leaf) / 3.4, 6, 3, leaf % 2 ? 0.5 : -0.5, 0, Math.PI * 2);
        context.fill();
      }
    }
  },

  // Ogród japoński: łukowaty czerwony mostek nad stawem z karpiami i kamienna latarnia.
  japonski(context, width, height, floor, time) {
    context.fillStyle = "rgba(92, 200, 232, 0.6)";
    context.beginPath();
    context.ellipse(width * 0.72, floor - 4, width * 0.22, 12, 0, 0, Math.PI * 2);
    context.fill();
    for (let fish = 0; fish < 2; fish += 1) {
      const angle = time * 0.6 + fish * Math.PI;
      context.fillStyle = fish ? "#ff9d4d" : "#ffffff";
      context.beginPath();
      context.ellipse(
        width * 0.72 + Math.cos(angle) * width * 0.12,
        floor - 4 + Math.sin(angle) * 5,
        6,
        3,
        angle + Math.PI / 2,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.strokeStyle = "#d9433f";
    context.lineWidth = 5;
    context.beginPath();
    context.arc(width * 0.72, floor + height * 0.08, width * 0.18, Math.PI * 1.15, Math.PI * 1.85);
    context.stroke();
    context.fillStyle = "rgba(125, 117, 144, 0.7)";
    const lx = width * 0.14;
    context.fillRect(lx - 4, floor - height * 0.22, 8, height * 0.22);
    context.fillRect(lx - 12, floor - height * 0.27, 24, 6);
    context.fillStyle = "#ffe9a8";
    context.fillRect(lx - 6, floor - height * 0.24, 12, 8);
  },

  // Pustynna oaza: wydmy, słońce i mały staw z trzciną.
  oaza(context, width, height, floor, time) {
    context.fillStyle = "rgba(244, 197, 66, 0.8)";
    context.beginPath();
    context.arc(width * 0.82, height * 0.18, 18 + Math.sin(time) * 1.5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "rgba(232, 194, 122, 0.85)";
    for (const [fx, fw, fh] of [
      [0.2, 0.35, 0.12],
      [0.65, 0.45, 0.16],
    ]) {
      context.beginPath();
      context.ellipse(width * fx, floor, width * fw, height * fh, 0, Math.PI, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = "rgba(92, 200, 232, 0.75)";
    context.beginPath();
    context.ellipse(width * 0.5, floor - 3, width * 0.12, 7, 0, 0, Math.PI * 2);
    context.fill();
  },

  // Ogród zimowy: płatki śniegu, szron na szybie i zaśnieżone krzaczki.
  zimowy(context, width, height, floor, time) {
    context.fillStyle = "rgba(255, 255, 255, 0.85)";
    for (let flake = 0; flake < 24; flake += 1) {
      const x = ((flake * 53.7) % width) + Math.sin(time + flake) * 6;
      const y = (time * 25 + flake * 41) % floor;
      context.beginPath();
      context.arc(x, y, 2 + (flake % 3), 0, Math.PI * 2);
      context.fill();
    }
    context.strokeStyle = "rgba(160, 200, 230, 0.6)";
    context.lineWidth = 2;
    for (const [fx, fy] of [
      [0.1, 0.12],
      [0.9, 0.2],
    ]) {
      for (let arm = 0; arm < 6; arm += 1) {
        const angle = (arm * Math.PI) / 3;
        context.beginPath();
        context.moveTo(width * fx, height * fy);
        context.lineTo(width * fx + Math.cos(angle) * 14, height * fy + Math.sin(angle) * 14);
        context.stroke();
      }
    }
  },

  // Wodny ogród: tafla jeziora z falami, trzciny i liście grzybieni.
  wodny(context, width, height, floor, time) {
    context.fillStyle = "rgba(92, 200, 232, 0.5)";
    context.fillRect(0, floor - height * 0.12, width, height * 0.12);
    context.strokeStyle = "rgba(255, 255, 255, 0.6)";
    context.lineWidth = 2;
    for (let wave = 0; wave < 3; wave += 1) {
      context.beginPath();
      for (let x = 0; x <= width; x += 12) {
        const y = floor - height * (0.03 + wave * 0.035) + Math.sin(x / 25 + time * 1.5 + wave) * 2;
        if (x === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
    }
    context.strokeStyle = "rgba(90, 120, 60, 0.7)";
    context.lineWidth = 3;
    for (const fx of [0.05, 0.08, 0.93, 0.96]) {
      context.beginPath();
      context.moveTo(width * fx, floor);
      context.lineTo(width * fx + Math.sin(time + fx * 10) * 3, floor - height * 0.3);
      context.stroke();
    }
  },

  // Ogród na dachu: panorama miasta o zachodzie słońca (okna się świecą) i balustrada dachu.
  dach(context, width, height, floor) {
    context.fillStyle = "rgba(90, 80, 120, 0.45)";
    let x = 0;
    let index = 0;
    while (x < width) {
      const w = width * (0.08 + ((index * 37) % 7) * 0.012);
      const h = height * (0.18 + ((index * 53) % 9) * 0.025);
      context.fillRect(x, floor - h, w - 3, h);
      context.fillStyle = "rgba(255, 233, 168, 0.8)";
      for (let wy = floor - h + 6; wy < floor - 8; wy += 10) {
        if ((index + wy) % 3) context.fillRect(x + 4, wy, 4, 4);
      }
      context.fillStyle = "rgba(90, 80, 120, 0.45)";
      x += w;
      index += 1;
    }
    context.fillStyle = "rgba(59, 47, 74, 0.5)";
    context.fillRect(0, floor - height * 0.06, width, 3);
    for (let post = 6; post < width; post += 22) context.fillRect(post, floor - height * 0.06, 3, height * 0.06);
  },

  // Księżycowy ogród: księżyc z poświatą, gwiazdy i świetliki.
  ksiezycowy(context, width, height, floor, time) {
    const glow = context.createRadialGradient(width * 0.8, height * 0.2, 0, width * 0.8, height * 0.2, 60);
    glow.addColorStop(0, "rgba(233, 255, 216, 0.6)");
    glow.addColorStop(1, "rgba(233, 255, 216, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, floor);
    context.fillStyle = "#f4f2ff";
    context.beginPath();
    context.arc(width * 0.8, height * 0.2, 18, 0, Math.PI * 2);
    context.fill();
    for (let star = 0; star < 20; star += 1) {
      context.globalAlpha = 0.4 + 0.5 * (0.5 + 0.5 * Math.sin(time * 2 + star));
      context.fillRect((star * 71.3) % width, (star * 37.1) % (floor * 0.8), 2, 2);
    }
    context.fillStyle = "#e7ff8a";
    for (let fly = 0; fly < 8; fly += 1) {
      context.globalAlpha = 0.5 + 0.5 * Math.sin(time * 4 + fly * 2);
      const fx = (fly * 97.7 + Math.sin(time * 0.7 + fly) * 20) % width;
      const fy = floor - 10 - ((fly * 23) % (height * 0.3)) + Math.cos(time + fly) * 6;
      context.beginPath();
      context.arc(fx, fy, 2.5, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  },

  // ---------- Rozdziały 15–22 (uwaga O9) ----------

  // Ogród czarownicy: sierp księżyca i gwiazdy na fioletowym niebie, krzywa chatka ze świecącym okienkiem i dymem
  // z komina, miotła i bulgoczący zielony kocioł na ogniu.
  czarownica(context, width, height, floor, time) {
    stars(context, width, floor * 0.7, 14, time);
    context.fillStyle = "#fff6d6";
    circle(context, width * 0.16, height * 0.16, 14);
    context.fillStyle = "#3d2a5c";
    circle(context, width * 0.16 + 6, height * 0.16 - 4, 12);
    // Chatka: krzywe ściany, spiczasty dach, okno z poświatą, komin z dymem.
    const hx = width * 0.8;
    const hw = Math.min(90, width * 0.2);
    const hh = height * 0.2;
    context.fillStyle = "rgba(43, 30, 60, 0.9)";
    polygon(context, [
      [hx - hw / 2, floor],
      [hx - hw / 2 + 4, floor - hh],
      [hx + hw / 2 - 2, floor - hh - 4],
      [hx + hw / 2, floor],
    ]);
    polygon(context, [
      [hx - hw * 0.62, floor - hh + 2],
      [hx + hw * 0.08, floor - hh * 2.1],
      [hx + hw * 0.64, floor - hh - 6],
    ]);
    context.fillRect(hx + hw * 0.18, floor - hh * 1.75, 9, hh * 0.6);
    const light = 0.75 + 0.25 * Math.sin(time * 3);
    const windowGlow = context.createRadialGradient(
      hx - hw * 0.04,
      floor - hh * 0.56,
      0,
      hx - hw * 0.04,
      floor - hh * 0.56,
      hh * 0.6,
    );
    windowGlow.addColorStop(0, `rgba(255, 215, 106, ${0.5 * light})`);
    windowGlow.addColorStop(1, "rgba(255, 215, 106, 0)");
    context.fillStyle = windowGlow;
    circle(context, hx - hw * 0.04, floor - hh * 0.56, hh * 0.6);
    context.fillStyle = "#ffd76a";
    context.fillRect(hx - hw * 0.15, floor - hh * 0.72, hw * 0.22, hh * 0.32);
    context.fillStyle = "rgba(43, 30, 60, 0.9)";
    context.fillRect(hx - hw * 0.05, floor - hh * 0.72, 2, hh * 0.32);
    context.fillRect(hx - hw * 0.15, floor - hh * 0.57, hw * 0.22, 2);
    for (let puff = 0; puff < 4; puff += 1) {
      const rise = (time * 12 + puff * 14) % 56;
      context.fillStyle = `rgba(220, 210, 235, ${0.5 * (1 - rise / 56)})`;
      circle(context, hx + hw * 0.18 + 4 + Math.sin(time + puff) * 4, floor - hh * 1.8 - rise, 4 + rise * 0.12);
    }
    // Miotła oparta o chatkę.
    context.strokeStyle = "#8b5a2b";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(hx - hw / 2 - 2, floor - hh * 0.9);
    context.lineTo(hx - hw / 2 - 12, floor - 2);
    context.stroke();
    context.fillStyle = "#e0b45a";
    polygon(context, [
      [hx - hw / 2 - 10, floor - 8],
      [hx - hw / 2 - 18, floor],
      [hx - hw / 2 - 6, floor],
    ]);
    // Kocioł: ogień pod spodem, zielony wywar, bąbelki i para.
    const kx = width * 0.2;
    const kr = Math.min(22, width * 0.06);
    for (let flame = 0; flame < 3; flame += 1) {
      const flicker = 0.8 + 0.2 * Math.sin(time * 12 + flame * 2);
      context.fillStyle = flame === 1 ? "#ffd23f" : "#ff7a1a";
      ellipse(context, kx + (flame - 1) * kr * 0.45, floor - kr * 0.25, kr * 0.2, kr * 0.42 * flicker);
    }
    context.fillStyle = "#2b2233";
    context.beginPath();
    context.ellipse(kx, floor - kr * 0.85, kr, kr * 0.85, 0, 0, Math.PI);
    context.fill();
    context.fillStyle = "#3b3245";
    ellipse(context, kx, floor - kr * 0.85, kr * 1.08, kr * 0.22);
    context.fillStyle = "#7dff6a";
    ellipse(context, kx, floor - kr * 0.87, kr * 0.9, kr * 0.16);
    for (let bubble = 0; bubble < 5; bubble += 1) {
      const rise = (time * 16 + bubble * 9) % 40;
      context.fillStyle = `rgba(125, 255, 106, ${0.8 * (1 - rise / 40)})`;
      circle(context, kx + Math.sin(time * 2 + bubble * 1.7) * kr * 0.5, floor - kr - rise, 2 + (bubble % 3));
    }
  },

  // Nawiedzony ogród: pełnia za chmurami, krzywe nagie drzewo, płotek z kutych prętów, nagrobki, mgła przy ziemi,
  // dwa przyjazne duszki i nietoperze.
  nawiedzony(context, width, height, floor, time) {
    const moonX = width * 0.78;
    const moonY = height * 0.18;
    const glow = context.createRadialGradient(moonX, moonY, 0, moonX, moonY, 60);
    glow.addColorStop(0, "rgba(244, 242, 230, 0.45)");
    glow.addColorStop(1, "rgba(244, 242, 230, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, floor);
    context.fillStyle = "#f4f2e6";
    circle(context, moonX, moonY, 20);
    context.fillStyle = "rgba(200, 200, 190, 0.5)";
    circle(context, moonX - 6, moonY - 4, 4);
    circle(context, moonX + 5, moonY + 6, 3);
    context.fillStyle = "rgba(60, 72, 90, 0.75)";
    for (let cloud = 0; cloud < 2; cloud += 1) {
      const cx = ((time * 8 + cloud * width * 0.6) % (width + 120)) - 60;
      ellipse(context, cx, height * (0.12 + cloud * 0.1), 34, 9);
      ellipse(context, cx + 18, height * (0.12 + cloud * 0.1) - 5, 18, 8);
    }
    // Nagie, krzywe drzewo z lewej.
    context.strokeStyle = "rgba(20, 22, 32, 0.8)";
    context.lineCap = "round";
    const tx = width * 0.1;
    for (const [x0, y0, x1, y1, w] of [
      [tx, floor, tx + 6, floor - height * 0.32, 7],
      [tx + 6, floor - height * 0.32, tx + 30, floor - height * 0.45, 4],
      [tx + 5, floor - height * 0.24, tx - 18, floor - height * 0.4, 4],
      [tx + 22, floor - height * 0.41, tx + 38, floor - height * 0.38, 2],
      [tx - 12, floor - height * 0.36, tx - 16, floor - height * 0.47, 2],
    ]) {
      context.lineWidth = w;
      context.beginPath();
      context.moveTo(x0, y0);
      context.lineTo(x1, y1);
      context.stroke();
    }
    // Płotek z prętami zakończonymi grotami.
    context.fillStyle = "rgba(20, 22, 32, 0.55)";
    context.fillRect(0, floor - height * 0.09, width, 2);
    for (let post = 8; post < width; post += 16) {
      context.fillRect(post - 1, floor - height * 0.13, 2, height * 0.13);
      polygon(context, [
        [post - 3, floor - height * 0.13],
        [post, floor - height * 0.13 - 5],
        [post + 3, floor - height * 0.13],
      ]);
    }
    // Nagrobki (zaokrąglone, z rysą) — z dala od środka, gdzie stoi sowa.
    for (const [fx, size] of [
      [0.28, 1],
      [0.7, 0.85],
      [0.88, 1.1],
    ]) {
      const gx = width * fx;
      const gw = 16 * size;
      const gh = 22 * size;
      context.fillStyle = "#8a8f9a";
      context.beginPath();
      context.roundRect(gx - gw / 2, floor - gh, gw, gh, [gw / 2, gw / 2, 2, 2]);
      context.fill();
      context.strokeStyle = "rgba(40, 44, 56, 0.6)";
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(gx - 3 * size, floor - gh * 0.7);
      context.lineTo(gx + 3 * size, floor - gh * 0.7);
      context.moveTo(gx, floor - gh * 0.82);
      context.lineTo(gx, floor - gh * 0.5);
      context.stroke();
    }
    // Duszki: białe, półprzezroczyste, z falbanką u dołu; unoszą się i powoli przelatują.
    for (let ghost = 0; ghost < 2; ghost += 1) {
      const span = width + 80;
      const gx = ((((time * 14 * (ghost ? -1 : 1) + ghost * span * 0.5) % span) + span) % span) - 40;
      const gy = height * (0.3 + ghost * 0.12) + Math.sin(time * 2 + ghost * 3) * 6;
      context.fillStyle = "rgba(255, 255, 255, 0.7)";
      context.beginPath();
      context.arc(gx, gy, 10, Math.PI, 0);
      context.lineTo(gx + 10, gy + 12);
      for (let wave = 0; wave < 4; wave += 1) {
        context.lineTo(gx + 10 - (wave + 0.5) * 5, gy + 9 + ((wave + Math.floor(time * 4)) % 2) * 3);
        context.lineTo(gx + 10 - (wave + 1) * 5, gy + 12);
      }
      context.closePath();
      context.fill();
      context.fillStyle = "#2b2233";
      circle(context, gx - 3.5, gy - 1, 1.6);
      circle(context, gx + 3.5, gy - 1, 1.6);
    }
    bats(context, width, height, time);
    // Mgła przy ziemi.
    context.fillStyle = "rgba(220, 228, 236, 0.18)";
    for (let wisp = 0; wisp < 4; wisp += 1) {
      const wx = ((time * 10 + wisp * width * 0.33) % (width + 160)) - 80;
      ellipse(context, wx, floor - 4, 70, 9);
    }
  },

  // Zaczarowany las: ciemne pnie w tle, smugi światła, świetliki i strumyk z płynącymi wiankami ze świeczkami (noc
  // Kupały — wtedy kwitnie kwiat paproci).
  zaczarowany(context, width, height, floor, time) {
    context.fillStyle = "rgba(255, 255, 210, 0.07)";
    for (const fx of [0.25, 0.55, 0.8]) {
      polygon(context, [
        [width * fx, 0],
        [width * fx + 28, 0],
        [width * fx - 30, floor],
        [width * fx - 70, floor],
      ]);
    }
    for (const [fx, w, crown] of [
      [0.06, 14, 30],
      [0.24, 10, 24],
      [0.68, 12, 28],
      [0.92, 16, 34],
    ]) {
      context.fillStyle = "rgba(8, 28, 20, 0.55)";
      context.fillRect(width * fx - w / 2, floor * 0.18, w, floor * 0.82);
      context.fillStyle = "rgba(12, 46, 30, 0.6)";
      circle(context, width * fx, floor * 0.18, crown);
      circle(context, width * fx - crown * 0.7, floor * 0.24, crown * 0.7);
      circle(context, width * fx + crown * 0.7, floor * 0.22, crown * 0.75);
    }
    fireflies(context, width, floor, 12, time, "#e7ff8a");
    // Strumyk i wianki.
    const sy = floor - 6;
    context.fillStyle = "rgba(92, 160, 200, 0.55)";
    context.fillRect(0, sy - 5, width, 9);
    context.strokeStyle = "rgba(255, 255, 255, 0.35)";
    context.lineWidth = 1;
    context.beginPath();
    for (let x = 0; x <= width; x += 10) context.lineTo(x, sy - 2 + Math.sin(x / 18 + time * 2) * 1.2);
    context.stroke();
    for (let wreath = 0; wreath < 2; wreath += 1) {
      const span = width + 60;
      const wx = ((time * 10 + wreath * span * 0.55) % span) - 30;
      context.strokeStyle = "#4f8a3c";
      context.lineWidth = 3;
      context.beginPath();
      context.ellipse(wx, sy, 9, 3, 0, 0, Math.PI * 2);
      context.stroke();
      for (let flower = 0; flower < 5; flower += 1) {
        const angle = (flower / 5) * Math.PI * 2;
        context.fillStyle = ["#ff6b6b", "#ffd43b", "#ffffff", "#9775fa", "#ff9fb2"][flower];
        circle(context, wx + Math.cos(angle) * 9, sy + Math.sin(angle) * 3, 1.6);
      }
      context.fillStyle = "#fffaf2";
      context.fillRect(wx - 1, sy - 7, 2, 6);
      context.fillStyle = `rgba(255, 210, 74, ${0.7 + 0.3 * Math.sin(time * 10 + wreath)})`;
      ellipse(context, wx, sy - 9, 1.6, 2.6);
    }
  },

  // Smocza dolina: skaliste góry, dymiący wulkan z lawą, łuna przy horyzoncie i mały zielony smok przelatujący
  // przez niebo (macha skrzydłami).
  smoczy(context, width, height, floor, time) {
    context.fillStyle = "rgba(110, 70, 80, 0.45)";
    polygon(context, [
      [0, floor],
      [width * 0.12, floor - height * 0.28],
      [width * 0.26, floor - height * 0.16],
      [width * 0.4, floor - height * 0.34],
      [width * 0.56, floor - height * 0.2],
      [width * 0.66, floor],
    ]);
    const vx = width * 0.8;
    context.fillStyle = "rgba(90, 55, 60, 0.75)";
    polygon(context, [
      [vx - width * 0.2, floor],
      [vx - width * 0.05, floor - height * 0.36],
      [vx + width * 0.05, floor - height * 0.36],
      [vx + width * 0.2, floor],
    ]);
    const pulse = 0.7 + 0.3 * Math.sin(time * 2.5);
    const crater = context.createRadialGradient(vx, floor - height * 0.36, 0, vx, floor - height * 0.36, 40);
    crater.addColorStop(0, `rgba(255, 140, 40, ${0.8 * pulse})`);
    crater.addColorStop(1, "rgba(255, 140, 40, 0)");
    context.fillStyle = crater;
    circle(context, vx, floor - height * 0.36, 40);
    context.strokeStyle = "rgba(255, 120, 30, 0.85)";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(vx - 4, floor - height * 0.35);
    context.quadraticCurveTo(vx - 12, floor - height * 0.2, vx - 24, floor - height * 0.05);
    context.moveTo(vx + 6, floor - height * 0.35);
    context.quadraticCurveTo(vx + 10, floor - height * 0.18, vx + 22, floor - height * 0.08);
    context.stroke();
    for (let puff = 0; puff < 4; puff += 1) {
      const rise = (time * 10 + puff * 16) % 64;
      context.fillStyle = `rgba(120, 100, 110, ${0.45 * (1 - rise / 64)})`;
      circle(context, vx + Math.sin(time * 0.8 + puff) * 8, floor - height * 0.4 - rise, 7 + rise * 0.25);
    }
    const horizon = context.createLinearGradient(0, floor - 24, 0, floor);
    horizon.addColorStop(0, "rgba(255, 120, 40, 0)");
    horizon.addColorStop(1, "rgba(255, 120, 40, 0.35)");
    context.fillStyle = horizon;
    context.fillRect(0, floor - 24, width, 24);
    // Smok: leci w kółko z lewej na prawą, macha skrzydłami.
    const span = width + 120;
    const dx = ((time * 30) % span) - 60;
    const dy = height * 0.16 + Math.sin(time * 1.5) * 8;
    const flap = Math.sin(time * 8);
    context.fillStyle = "#4f9a5a";
    polygon(context, [
      [dx - 6, dy - 1],
      [dx - 14, dy - 14 * flap - 4],
      [dx + 4, dy - 2],
    ]);
    context.strokeStyle = "#4f9a5a";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(dx - 10, dy + 1);
    context.quadraticCurveTo(dx - 22, dy + 6, dx - 26, dy - 2);
    context.stroke();
    ellipse(context, dx, dy, 11, 5);
    ellipse(context, dx + 12, dy - 5, 5, 4);
    context.fillStyle = "#3f7f4a";
    polygon(context, [
      [dx - 2, dy - 1],
      [dx - 8, dy - 16 * flap - 6],
      [dx + 8, dy - 2],
    ]);
    context.fillStyle = "#ffd23f";
    circle(context, dx + 14, dy - 6, 1.2);
    context.fillStyle = "#ff7a1a";
    for (let spark = 0; spark < 3; spark += 1) {
      circle(context, dx + 19 + spark * 4, dy - 4 + Math.sin(time * 10 + spark) * 1.5, 1.6 - spark * 0.4);
    }
  },

  // Kryształowa grota: ciemne ściany jaskini, stalaktyty z kapiącymi kroplami i pulsujące, świecące kryształy.
  grota(context, width, height, floor, time) {
    context.fillStyle = "rgba(14, 12, 34, 0.75)";
    polygon(context, [
      [0, 0],
      [width * 0.14, 0],
      [width * 0.08, floor * 0.4],
      [width * 0.12, floor * 0.75],
      [width * 0.04, floor],
      [0, floor],
    ]);
    polygon(context, [
      [width, 0],
      [width * 0.86, 0],
      [width * 0.92, floor * 0.35],
      [width * 0.87, floor * 0.7],
      [width * 0.95, floor],
      [width, floor],
    ]);
    context.fillStyle = "rgba(70, 60, 120, 0.9)";
    const tips = [];
    for (let index = 0; index < 9; index += 1) {
      const sx = width * (0.06 + index * 0.11);
      const length = height * (0.06 + ((index * 37) % 5) * 0.025);
      polygon(context, [
        [sx - 7, 0],
        [sx + 7, 0],
        [sx, length],
      ]);
      tips.push([sx, length]);
    }
    context.fillStyle = "rgba(150, 220, 255, 0.85)";
    for (const [index, [sx, length]] of tips.entries()) {
      if (index % 3) continue;
      const fall = (time * 60 + index * 23) % (floor - length);
      ellipse(context, sx, length + fall, 1.3, 2.4);
    }
    for (const [fx, base, size] of [
      [0.12, floor, 1],
      [0.88, floor, 1.15],
      [0.32, floor, 0.6],
      [0.67, floor, 0.7],
    ]) {
      crystals(context, width * fx, base, 26 * size, time, fx);
    }
    for (let index = 0; index < 8; index += 1) {
      const twinkle = 0.5 + 0.5 * Math.sin(time * 3 + index * 1.9);
      context.fillStyle = `rgba(220, 240, 255, ${0.25 + 0.6 * twinkle})`;
      circle(context, (index * 83.7) % width, (index * 41.3) % (floor * 0.85), 1.2 + twinkle);
    }
  },

  // Łąka wróżek: tęcza, puszyste chmurki, kwiatki na łące i wróżki — świecące kropki z przezroczystymi skrzydełkami.
  wrozki(context, width, height, floor, time) {
    const colors = ["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#9775fa"];
    context.lineWidth = 6;
    for (const [index, color] of colors.entries()) {
      context.strokeStyle = color;
      context.globalAlpha = 0.35;
      context.beginPath();
      context.arc(width * 0.5, floor + 10, width * 0.42 - index * 6, Math.PI, Math.PI * 2);
      context.stroke();
    }
    context.globalAlpha = 1;
    context.fillStyle = "rgba(255, 255, 255, 0.9)";
    for (const [fx, fy] of [
      [0.18, 0.14],
      [0.8, 0.22],
    ]) {
      const cx = width * fx + Math.sin(time * 0.3 + fx * 10) * 6;
      ellipse(context, cx, height * fy, 22, 8);
      circle(context, cx - 8, height * fy - 5, 8);
      circle(context, cx + 6, height * fy - 7, 10);
    }
    for (let index = 0; index < 14; index += 1) {
      const fx = (index * 61.7) % width;
      const fy = floor - 3 - (index % 3) * 2;
      context.fillStyle = colors[index % colors.length];
      for (let petal = 0; petal < 5; petal += 1) {
        const angle = (petal / 5) * Math.PI * 2;
        circle(context, fx + Math.cos(angle) * 2.2, fy + Math.sin(angle) * 2.2, 1.6);
      }
      context.fillStyle = "#fff6c2";
      circle(context, fx, fy, 1.2);
    }
    for (let fairy = 0; fairy < 4; fairy += 1) {
      const fx = width * (0.15 + fairy * 0.23) + Math.sin(time * 0.9 + fairy * 1.7) * 30;
      const fy = height * (0.25 + (fairy % 2) * 0.15) + Math.cos(time * 1.3 + fairy) * 14;
      const flap = Math.abs(Math.sin(time * 14 + fairy));
      const glow = context.createRadialGradient(fx, fy, 0, fx, fy, 12);
      glow.addColorStop(0, "rgba(255, 246, 194, 0.8)");
      glow.addColorStop(1, "rgba(255, 246, 194, 0)");
      context.fillStyle = glow;
      circle(context, fx, fy, 12);
      context.fillStyle = "rgba(200, 235, 255, 0.75)";
      ellipse(context, fx - 3, fy - 2, 3.5 * flap + 0.8, 2.2, -0.6);
      ellipse(context, fx + 3, fy - 2, 3.5 * flap + 0.8, 2.2, 0.6);
      context.fillStyle = "#fffbe0";
      circle(context, fx, fy, 2);
    }
  },

  // Podniebny ogród: słońce z promieniami, latające wyspy z wodospadami, chmury i ptaki, a ogród stoi na chmurze
  // (puszysty brzeg nad podłożem).
  podniebny(context, width, height, floor, time) {
    const sunX = width * 0.85;
    const sunY = height * 0.14;
    context.strokeStyle = "rgba(255, 236, 150, 0.6)";
    context.lineWidth = 3;
    for (let ray = 0; ray < 10; ray += 1) {
      const angle = (ray / 10) * Math.PI * 2 + time * 0.2;
      context.beginPath();
      context.moveTo(sunX + Math.cos(angle) * 22, sunY + Math.sin(angle) * 22);
      context.lineTo(sunX + Math.cos(angle) * 32, sunY + Math.sin(angle) * 32);
      context.stroke();
    }
    context.fillStyle = "#ffe27a";
    circle(context, sunX, sunY, 17);
    for (const [fx, fy, size] of [
      [0.14, 0.24, 1],
      [0.62, 0.16, 0.7],
      [0.38, 0.38, 0.55],
    ]) {
      const ix = width * fx;
      const iy = height * fy + Math.sin(time * 0.8 + fx * 7) * 4;
      const iw = 34 * size;
      context.fillStyle = "#9a7b55";
      polygon(context, [
        [ix - iw, iy],
        [ix + iw, iy],
        [ix + iw * 0.2, iy + iw * 0.9],
        [ix - iw * 0.3, iy + iw * 0.7],
      ]);
      context.fillStyle = "#7fbf62";
      ellipse(context, ix, iy, iw * 1.05, iw * 0.22);
      context.fillStyle = "#3f8b5b";
      circle(context, ix - iw * 0.4, iy - iw * 0.3, iw * 0.28);
      circle(context, ix + iw * 0.3, iy - iw * 0.22, iw * 0.2);
      context.strokeStyle = "rgba(160, 220, 255, 0.8)";
      context.lineWidth = 2 * size + 1;
      context.beginPath();
      context.moveTo(ix + iw * 0.7, iy + 2);
      context.lineTo(ix + iw * 0.7, iy + iw * 1.3);
      context.stroke();
      context.fillStyle = "rgba(255, 255, 255, 0.6)";
      for (let drop = 0; drop < 3; drop += 1) {
        const fall = (time * 30 + drop * 9) % (iw * 1.4);
        circle(context, ix + iw * 0.7, iy + fall, 1.2);
      }
    }
    context.fillStyle = "rgba(255, 255, 255, 0.75)";
    for (let cloud = 0; cloud < 3; cloud += 1) {
      const span = width + 120;
      const cx = ((time * (6 + cloud * 3) + cloud * span * 0.37) % span) - 60;
      const cy = height * (0.08 + cloud * 0.14);
      ellipse(context, cx, cy, 26, 7);
      circle(context, cx + 8, cy - 5, 8);
    }
    context.strokeStyle = "rgba(59, 47, 74, 0.55)";
    context.lineWidth = 1.5;
    for (let bird = 0; bird < 3; bird += 1) {
      const span = width + 60;
      const bx = ((time * 22 + bird * 40) % span) - 30;
      const by = height * 0.3 + bird * 9 + Math.sin(time * 2 + bird) * 3;
      const flap = Math.sin(time * 9 + bird) * 3;
      context.beginPath();
      context.moveTo(bx - 5, by - flap);
      context.lineTo(bx, by);
      context.lineTo(bx + 5, by - flap);
      context.stroke();
    }
    // Puszysty brzeg chmury, na której stoi ogród.
    context.fillStyle = "#f4fbff";
    for (let puff = 0; puff * 22 < width + 22; puff += 1) circle(context, puff * 22, floor + 2, 14 + (puff % 3) * 3);
    context.fillStyle = "rgba(160, 200, 230, 0.35)";
    context.fillRect(0, floor - 2, width, 2);
  },

  // Drzewo świata: ogromny pień w tle z korzeniami wzdłuż ziemi, korona z jasnymi plamkami przy górnej krawędzi,
  // spadające złote liście, unoszące się świetliste duszki i gwiazdy.
  drzewoSwiata(context, width, height, floor, time) {
    stars(context, width, floor * 0.5, 10, time);
    context.fillStyle = "rgba(60, 44, 32, 0.6)";
    polygon(context, [
      [width * 0.4, floor],
      [width * 0.44, floor * 0.1],
      [width * 0.56, floor * 0.1],
      [width * 0.6, floor],
    ]);
    context.strokeStyle = "rgba(60, 44, 32, 0.6)";
    context.lineCap = "round";
    for (const side of [-1, 1]) {
      context.lineWidth = 10;
      context.beginPath();
      context.moveTo(width * 0.5 + side * width * 0.05, floor * 0.2);
      context.quadraticCurveTo(
        width * 0.5 + side * width * 0.25,
        floor * 0.05,
        width * 0.5 + side * width * 0.45,
        floor * 0.1,
      );
      context.stroke();
      context.lineWidth = 7;
      context.beginPath();
      context.moveTo(width * 0.5 + side * width * 0.08, floor);
      context.quadraticCurveTo(width * 0.5 + side * width * 0.2, floor - 18, width * 0.5 + side * width * 0.38, floor);
      context.stroke();
    }
    context.fillStyle = "rgba(40, 80, 50, 0.7)";
    for (let crown = 0; crown < 7; crown += 1) {
      circle(context, width * (crown / 6), -6 + (crown % 2) * 8, 44);
    }
    for (let spot = 0; spot < 12; spot += 1) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 2 + spot * 1.3);
      context.fillStyle = `rgba(200, 255, 170, ${0.25 + 0.35 * pulse})`;
      circle(context, (spot * 67.3) % width, 8 + ((spot * 29) % 30), 2 + pulse * 1.5);
    }
    context.fillStyle = "#e8c35a";
    for (let leaf = 0; leaf < 6; leaf += 1) {
      const fall = (time * 18 + leaf * 37) % floor;
      const lx = (leaf * 97.3 + Math.sin(time + leaf) * 12) % width;
      ellipse(context, lx, 30 + fall * 0.9, 3, 1.6, time * 2 + leaf);
    }
    for (let orb = 0; orb < 6; orb += 1) {
      const rise = (time * 12 + orb * 31) % floor;
      const alpha = Math.sin((rise / floor) * Math.PI);
      const ox = width * (0.15 + orb * 0.14) + Math.sin(time + orb * 2) * 10;
      const glow = context.createRadialGradient(ox, floor - rise, 0, ox, floor - rise, 8);
      glow.addColorStop(0, `rgba(246, 255, 224, ${0.8 * alpha})`);
      glow.addColorStop(1, "rgba(246, 255, 224, 0)");
      context.fillStyle = glow;
      circle(context, ox, floor - rise, 8);
    }
  },

  // ---------- Rozdziały 23–32 (uwaga K8) ----------

  // Podwodny ogród: smugi światła spod powierzchni, wielki uśmiechnięty humbak płynący w głębi, ławica rybek, falujące
  // wodorosty po bokach, skrzynia ze skarbem i bąbelki.
  podwodny(context, width, height, floor, time) {
    for (let ray = 0; ray < 5; ray += 1) {
      const rx = width * (0.08 + ray * 0.22) + Math.sin(time * 0.3 + ray) * 10;
      context.fillStyle = `rgba(255, 255, 255, ${0.1 + 0.05 * Math.sin(time * 0.8 + ray * 1.7)})`;
      polygon(context, [
        [rx, 0],
        [rx + 26, 0],
        [rx + 62, floor],
        [rx + 6, floor],
      ]);
    }
    // Humbak w głębi: płynie powoli w prawo, macha płetwą i ogonem.
    const span = width + 260;
    const wx = ((time * 9 + span * 0.45) % span) - 130;
    const wy = height * 0.2 + Math.sin(time * 0.6) * 6;
    const flap = Math.sin(time * 1.4);
    context.fillStyle = "rgba(38, 92, 146, 0.75)";
    ellipse(context, wx, wy, 56, 23);
    polygon(context, [
      [wx - 44, wy - 10],
      [wx - 88, wy - 6 + flap * 4],
      [wx - 104, wy - 22 + flap * 8],
      [wx - 92, wy - 2 + flap * 6],
      [wx - 106, wy + 12 + flap * 8],
      [wx - 84, wy + 5 + flap * 4],
      [wx - 40, wy + 12],
    ]);
    context.fillStyle = "rgba(214, 238, 250, 0.8)";
    ellipse(context, wx + 14, wy + 12, 38, 9, -0.06);
    context.strokeStyle = "rgba(38, 92, 146, 0.45)";
    context.lineWidth = 1.5;
    context.beginPath();
    for (let groove = 0; groove < 4; groove += 1) {
      context.moveTo(wx - 12 + groove * 3, wy + 9 + groove * 3);
      context.lineTo(wx + 44 - groove * 3, wy + 7 + groove * 3);
    }
    context.stroke();
    context.fillStyle = "rgba(30, 74, 122, 0.85)";
    ellipse(context, wx - 2, wy + 18 + flap * 2, 6, 17, 0.7 + flap * 0.25);
    context.fillStyle = "#ffffff";
    circle(context, wx + 34, wy - 2, 3.6);
    context.fillStyle = "#1e2a4a";
    if ((time + 1) % 4.6 < 0.18) context.fillRect(wx + 30.5, wy - 3, 7, 2);
    else circle(context, wx + 35, wy - 2, 2);
    context.fillStyle = "rgba(255, 150, 170, 0.6)";
    ellipse(context, wx + 29, wy + 4, 3.6, 2);
    // Ławica rybek.
    for (let fish = 0; fish < 7; fish += 1) {
      const reach = width + 60;
      const fx = reach - ((time * 26 + fish * 17 + (fish % 3) * 9) % reach) - 30;
      const fy = height * 0.4 + ((fish * 23) % 34) + Math.sin(time * 2 + fish) * 3;
      context.fillStyle = ["#ffd43b", "#ff9f7a", "#ff8fb8"][fish % 3];
      ellipse(context, fx, fy, 6, 3.4);
      polygon(context, [
        [fx + 5, fy],
        [fx + 10, fy - 4],
        [fx + 10, fy + 4],
      ]);
      context.fillStyle = "#2b2233";
      circle(context, fx - 3, fy - 0.6, 0.8);
    }
    // Wodorosty po bokach.
    context.lineCap = "round";
    for (let weed = 0; weed < 8; weed += 1) {
      const side = weed % 2 ? 1 : 0;
      const bx = side ? width - 8 - Math.floor(weed / 2) * 15 : 8 + Math.floor(weed / 2) * 15;
      const tall = height * (0.34 - Math.floor(weed / 2) * 0.055);
      context.strokeStyle = weed % 3 ? "#2f9a7a" : "#5fbf6a";
      context.lineWidth = 6 - Math.floor(weed / 2);
      context.beginPath();
      context.moveTo(bx, floor);
      const move = Math.sin(time * 1.1 + weed) * 9;
      context.bezierCurveTo(
        bx + 9 + move * 0.3,
        floor - tall * 0.35,
        bx - 9 + move,
        floor - tall * 0.7,
        bx + move,
        floor - tall,
      );
      context.stroke();
    }
    // Skrzynia ze skarbem.
    const cx = width * 0.76;
    context.fillStyle = "#8a5a35";
    context.beginPath();
    context.roundRect(cx - 17, floor - 17, 34, 17, 3);
    context.fill();
    context.fillStyle = "#ffd76a";
    ellipse(context, cx, floor - 17, 14, 4.5);
    for (let coin = 0; coin < 4; coin += 1) circle(context, cx - 9 + coin * 6, floor - 20 - (coin % 2) * 2, 3);
    context.fillStyle = "#a8703f";
    context.save();
    context.translate(cx - 17, floor - 18);
    context.rotate(-0.55 - 0.05 * Math.sin(time * 1.2));
    context.beginPath();
    context.roundRect(0, -9, 34, 9, [8, 8, 0, 0]);
    context.fill();
    context.restore();
    context.fillStyle = "#ffd76a";
    context.fillRect(cx - 2.5, floor - 13, 5, 6);
    for (let bubble = 0; bubble < 12; bubble += 1) {
      const rise = (time * (14 + (bubble % 4) * 5) + bubble * 41) % (floor + 20);
      const bx = (bubble * 83.7 + 24) % width;
      context.fillStyle = "rgba(255, 255, 255, 0.4)";
      circle(context, bx + Math.sin(time * 1.5 + bubble) * 5, floor - rise, 2 + (bubble % 3));
    }
  },

  // Cukierkowa kraina: pagórki z lukru w paski, piernikowa chatka, laski cukrowe, obłoki z waty i sypiąca się kolorowa
  // posypka; brzeg podłoża spływa jak polewa.
  cukierkowy(context, width, height, floor, time) {
    // Obłoki z waty cukrowej.
    for (let cloud = 0; cloud < 3; cloud += 1) {
      const span = width + 140;
      const cx = ((time * (4 + cloud * 2) + cloud * span * 0.37) % span) - 70;
      const cy = height * (0.1 + cloud * 0.08);
      context.fillStyle = cloud % 2 ? "#c9ecff" : "#ffc2e2";
      for (const [dx, dy, r] of [
        [-18, 3, 11],
        [-4, -4, 15],
        [13, -1, 13],
        [26, 4, 9],
      ])
        circle(context, cx + dx, cy + dy, r);
    }
    // Pagórki w cukrowe paski.
    for (const [fx, r, tone, stripe] of [
      [0.16, 0.3, "#ff9fc8", "#ffd6ea"],
      [0.5, 0.24, "#ffe08a", "#fff3c8"],
      [0.88, 0.32, "#9fe0cc", "#d8f6ec"],
    ]) {
      const hx = width * fx;
      const hw = width * r;
      const hh = height * 0.24;
      context.save();
      context.beginPath();
      context.ellipse(hx, floor, hw, hh, 0, Math.PI, Math.PI * 2);
      context.fillStyle = tone;
      context.fill();
      context.clip();
      context.strokeStyle = stripe;
      context.lineWidth = 9;
      for (let line = -4; line <= 4; line += 1) {
        context.beginPath();
        context.moveTo(hx + line * hw * 0.3, floor);
        context.quadraticCurveTo(hx + line * hw * 0.2, floor - hh * 0.8, hx + line * hw * 0.05, floor - hh);
        context.stroke();
      }
      context.restore();
    }
    // Piernikowa chatka: ściany, dach z lukrem i cukierkami, drzwi i okno-serduszko.
    const hx = width * 0.82;
    const hw = Math.min(74, width * 0.19);
    const hh = height * 0.17;
    context.fillStyle = "#b9733f";
    context.fillRect(hx - hw / 2, floor - hh, hw, hh);
    context.fillStyle = "#8a4f2a";
    polygon(context, [
      [hx - hw * 0.66, floor - hh + 3],
      [hx, floor - hh * 1.95],
      [hx + hw * 0.66, floor - hh + 3],
    ]);
    context.fillStyle = "#ffffff";
    for (let drop = 0; drop <= 6; drop += 1) {
      const t = drop / 6;
      circle(context, hx - hw * 0.62 + hw * 1.24 * t, floor - hh + 3, 5 + (drop % 2) * 2.5);
    }
    for (let candy = 0; candy < 5; candy += 1) {
      const t = (candy + 0.5) / 5;
      const side = t < 0.5 ? t * 2 : (1 - t) * 2;
      context.fillStyle = ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#c98ad8"][candy];
      circle(context, hx - hw * 0.42 + hw * 0.84 * t, floor - hh * (1.08 + side * 0.62), 3.4);
    }
    context.fillStyle = "#6b3a22";
    context.beginPath();
    context.roundRect(hx - 8, floor - hh * 0.66, 16, hh * 0.66, [8, 8, 0, 0]);
    context.fill();
    context.fillStyle = "#ffe9a8";
    circle(context, hx + 5, floor - hh * 0.3, 1.5);
    for (const side of [-1, 1]) {
      context.fillStyle = "#fff3c8";
      context.beginPath();
      context.roundRect(hx + side * hw * 0.32 - 6, floor - hh * 0.72, 12, 12, 3);
      context.fill();
    }
    // Laski cukrowe.
    for (const [fx, size, flip] of [
      [0.09, 1, 1],
      [0.27, 0.72, -1],
      [0.66, 0.66, 1],
    ]) {
      const lx = width * fx;
      const tall = height * 0.22 * size;
      const r = 9 * size;
      const path = () => {
        context.beginPath();
        context.moveTo(lx, floor);
        context.lineTo(lx, floor - tall);
        context.arc(lx + flip * r, floor - tall, r, flip > 0 ? Math.PI : 0, flip > 0 ? Math.PI * 2 : Math.PI, flip < 0);
      };
      context.lineCap = "round";
      context.strokeStyle = "#ffffff";
      context.lineWidth = 8 * size;
      path();
      context.stroke();
      context.strokeStyle = "#ff5a7a";
      context.lineCap = "butt";
      context.setLineDash([6 * size, 7 * size]);
      path();
      context.stroke();
      context.setLineDash([]);
    }
    // Posypka z nieba.
    for (let sprinkle = 0; sprinkle < 16; sprinkle += 1) {
      const fall = (time * (16 + (sprinkle % 4) * 4) + sprinkle * 29) % floor;
      context.fillStyle = ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#c98ad8"][sprinkle % 5];
      ellipse(context, (sprinkle * 61.7 + 11) % width, fall, 3, 1.2, time * 1.5 + sprinkle);
    }
    // Polewa spływająca z brzegu podłoża.
    context.fillStyle = "#ffd6ea";
    for (let drip = 0; drip * 20 < width + 20; drip += 1) circle(context, drip * 20, floor + 1, 9 + (drip % 3) * 2);
  },

  // Kozia hala: góry ze śniegiem, bacówka, obłoki, płotek i trzy kózki — skubią trawę, mrugają, a jedna podskakuje.
  koziaHala(context, width, height, floor, time) {
    context.fillStyle = "#ffe27a";
    circle(context, width * 0.12, height * 0.13, 15);
    for (const [fx, tall, wide, tone] of [
      [0.24, 0.4, 0.34, "#8fa3c4"],
      [0.78, 0.44, 0.38, "#8198be"],
      [0.5, 0.52, 0.4, "#6f88b2"],
    ]) {
      const mx = width * fx;
      const top = floor - height * tall;
      const half = width * wide;
      context.fillStyle = tone;
      polygon(context, [
        [mx - half, floor],
        [mx, top],
        [mx + half, floor],
      ]);
      context.fillStyle = "#ffffff";
      polygon(context, [
        [mx - half * 0.24, top + height * tall * 0.24],
        [mx, top],
        [mx + half * 0.24, top + height * tall * 0.24],
        [mx + half * 0.12, top + height * tall * 0.19],
        [mx + half * 0.03, top + height * tall * 0.27],
        [mx - half * 0.1, top + height * tall * 0.18],
      ]);
    }
    context.fillStyle = "rgba(255, 255, 255, 0.85)";
    for (let cloud = 0; cloud < 3; cloud += 1) {
      const span = width + 120;
      const cx = ((time * (5 + cloud * 2) + cloud * span * 0.4) % span) - 60;
      const cy = height * (0.1 + cloud * 0.1);
      ellipse(context, cx, cy, 25, 7);
      circle(context, cx + 7, cy - 5, 8);
      circle(context, cx - 7, cy - 3, 6);
    }
    context.fillStyle = "#79bd5c";
    ellipse(context, width * 0.16, floor + 4, width * 0.34, height * 0.12);
    ellipse(context, width * 0.86, floor + 4, width * 0.36, height * 0.14);
    // Bacówka z dymem z komina.
    const hx = width * 0.88;
    const hy = floor - height * 0.09;
    context.fillStyle = "#9a6a42";
    context.fillRect(hx - 21, hy - 20, 42, 24);
    context.strokeStyle = "rgba(70, 44, 26, 0.5)";
    context.lineWidth = 1.5;
    context.beginPath();
    for (const dy of [-14, -8, -2]) {
      context.moveTo(hx - 21, hy + dy);
      context.lineTo(hx + 21, hy + dy);
    }
    context.stroke();
    context.fillStyle = "#6a4a34";
    polygon(context, [
      [hx - 29, hy - 18],
      [hx, hy - 42],
      [hx + 29, hy - 18],
    ]);
    context.fillStyle = "#ffe9a8";
    context.fillRect(hx - 14, hy - 13, 9, 9);
    context.fillStyle = "#4a3226";
    context.fillRect(hx + 3, hy - 14, 10, 18);
    for (let puff = 0; puff < 3; puff += 1) {
      const rise = (time * 9 + puff * 13) % 39;
      context.fillStyle = `rgba(255, 255, 255, ${0.6 * (1 - rise / 39)})`;
      circle(context, hx + 14 + Math.sin(time + puff) * 3, hy - 38 - rise, 3 + rise * 0.12);
    }
    // Płotek.
    context.fillStyle = "#c9a06a";
    context.fillRect(0, floor - 15, width, 3);
    context.fillRect(0, floor - 8, width, 3);
    for (let post = 10; post < width; post += 34) context.fillRect(post, floor - 20, 4, 20);
    // Kózki: biała przy lewym brzegu, ruda skubiąca trawę i mała, która podskakuje.
    const hop = Math.abs(Math.sin(time * 2.4)) * 9;
    goat(context, width * 0.11, floor - height * 0.075, 1, 1, "#ffffff", time, 0);
    goat(context, width * 0.27, floor - 3, 0.82, -1, "#d9a066", time, 1.6);
    goat(context, width * 0.71, floor - 3 - hop, 0.66, 1, "#fff3e0", time, 2.9);
  },

  // Herbaciany ogród: girlanda z chorągiewek, wielki czajnik nalewający herbatę do filiżanki i stolik w kratkę z wieżą
  // filiżanek i babeczką; para układa się w serduszka.
  herbaciany(context, width, height, floor, time) {
    // Girlanda z chorągiewek.
    context.strokeStyle = "#c98a6a";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(0, height * 0.05);
    context.quadraticCurveTo(width * 0.25, height * 0.2, width * 0.5, height * 0.07);
    context.quadraticCurveTo(width * 0.75, height * 0.2, width, height * 0.05);
    context.stroke();
    for (let flag = 0; flag < 12; flag += 1) {
      const half = flag < 6 ? 0 : 1;
      const t = ((flag % 6) + 0.5) / 6;
      const u = 1 - t;
      const fx = (half * 0.5 + 0.5 * t) * width;
      const y0 = half ? 0.07 : 0.05;
      const y1 = half ? 0.05 : 0.07;
      const fy = (u * u * y0 + 2 * u * t * 0.2 + t * t * y1) * height;
      const swing = Math.sin(time * 1.6 + flag) * 2;
      context.fillStyle = ["#ff9fb2", "#ffd76a", "#9fd8c0", "#a8c8f8"][flag % 4];
      polygon(context, [
        [fx - 7, fy],
        [fx + 7, fy],
        [fx + swing, fy + 14],
      ]);
    }
    // Krzewy w tle.
    context.fillStyle = "rgba(120, 178, 110, 0.55)";
    for (const [fx, r] of [
      [0.04, 34],
      [0.4, 26],
      [0.6, 24],
      [0.97, 38],
    ])
      circle(context, width * fx, floor - r * 0.35, r);
    // Czajnik: pękaty, w kropki, przechyla się i nalewa herbatę.
    const px = width * 0.17;
    const py = floor - height * 0.27;
    const pr = Math.min(31, width * 0.082);
    const tilt = 0.28 + 0.05 * Math.sin(time * 0.9);
    const cupX = px + pr * 2.05;
    context.fillStyle = "#b9743a";
    context.fillRect(cupX - 1.8, py + pr * 0.42, 3.6, floor - pr * 0.75 - py - pr * 0.42);
    context.save();
    context.translate(px, py);
    context.rotate(tilt);
    context.strokeStyle = "#5f9fd0";
    context.lineWidth = pr * 0.22;
    context.lineCap = "round";
    context.beginPath();
    context.arc(-pr * 0.95, 0, pr * 0.55, Math.PI * 0.5, Math.PI * 1.5);
    context.stroke();
    context.fillStyle = "#6fb0e0";
    polygon(context, [
      [pr * 0.6, pr * 0.35],
      [pr * 1.75, -pr * 0.55],
      [pr * 1.98, -pr * 0.36],
      [pr * 0.75, pr * 0.72],
    ]);
    context.fillStyle = "#7fc0ee";
    ellipse(context, 0, 0, pr * 1.08, pr * 0.95);
    context.fillStyle = "#ffffff";
    for (const [dx, dy] of [
      [-0.5, -0.3],
      [0.1, -0.5],
      [0.55, -0.05],
      [-0.2, 0.15],
      [-0.7, 0.3],
      [0.3, 0.5],
    ])
      circle(context, dx * pr, dy * pr, pr * 0.11);
    context.fillStyle = "#5f9fd0";
    ellipse(context, 0, -pr * 0.88, pr * 0.55, pr * 0.16);
    context.fillStyle = "#ffd76a";
    circle(context, 0, -pr * 1.1, pr * 0.16);
    context.restore();
    // Filiżanka pod czajnikiem.
    teacupDecor(context, cupX, floor, pr * 0.62, "#ffb3cf");
    // Stolik z kraciastym obrusem.
    const tx = width * 0.82;
    const tw = Math.min(88, width * 0.24);
    const ty = floor - height * 0.15;
    context.fillStyle = "#a8764a";
    context.fillRect(tx - 3, ty, 6, floor - ty);
    context.fillRect(tx - tw * 0.22, floor - 4, tw * 0.44, 4);
    context.fillStyle = "#fffaf0";
    context.beginPath();
    context.roundRect(tx - tw / 2, ty - 4, tw, 15, 5);
    context.fill();
    context.fillStyle = "#ff9fb2";
    const squares = 10;
    for (let square = 0; square < squares; square += 1) {
      const qx = tx - tw / 2 + 2 + (square * (tw - 4)) / squares;
      context.fillRect(qx, square % 2 ? ty - 3 : ty + 3.5, (tw - 4) / squares, 6);
    }
    for (const [index, tone] of ["#b7e3a8", "#ffd76a", "#c9b0f0"].entries()) {
      teacupDecor(
        context,
        tx - tw * 0.2 + Math.sin(time * 1.2 + index) * index * 0.8,
        ty - 4 - index * 11,
        10 - index,
        tone,
      );
    }
    context.fillStyle = "#c98a4b";
    polygon(context, [
      [tx + tw * 0.14, ty - 15],
      [tx + tw * 0.4, ty - 15],
      [tx + tw * 0.35, ty - 4],
      [tx + tw * 0.19, ty - 4],
    ]);
    context.fillStyle = "#ffb3dc";
    circle(context, tx + tw * 0.2, ty - 17, 6);
    circle(context, tx + tw * 0.34, ty - 17, 6);
    circle(context, tx + tw * 0.27, ty - 21, 7);
    context.fillStyle = "#e8302c";
    circle(context, tx + tw * 0.27, ty - 29, 3);
    // Para w kształcie serduszek.
    for (let puff = 0; puff < 5; puff += 1) {
      const rise = (time * 10 + puff * 15) % 75;
      const sx = puff % 2 ? cupX : tx - tw * 0.2;
      const sy = (puff % 2 ? floor - pr * 0.9 : ty - 42) - rise;
      heartDecor(
        context,
        sx + Math.sin(time * 1.4 + puff * 2) * 5,
        sy,
        3 + rise * 0.05,
        `rgba(255, 150, 170, ${0.6 * (1 - rise / 75)})`,
      );
    }
  },

  // Ogród czasu: wielki księżyc-zegar z chodzącymi wskazówkami, kręcące się koła zębate, wahadło, klepsydra
  // z przesypującym się piaskiem i drobne iskierki.
  czasu(context, width, height, floor, time) {
    stars(context, width, floor * 0.7, 16, time);
    const mx = width * 0.77;
    const my = height * 0.25;
    const mr = Math.min(52, height * 0.2);
    const glow = context.createRadialGradient(mx, my, 0, mx, my, mr * 1.9);
    glow.addColorStop(0, "rgba(255, 226, 160, 0.55)");
    glow.addColorStop(1, "rgba(255, 226, 160, 0)");
    context.fillStyle = glow;
    circle(context, mx, my, mr * 1.9);
    context.fillStyle = "#d9a24a";
    circle(context, mx, my, mr * 1.08);
    context.fillStyle = "#fff3d0";
    circle(context, mx, my, mr);
    context.strokeStyle = "#8a6a5a";
    for (let hour = 0; hour < 12; hour += 1) {
      const angle = (hour * Math.PI) / 6;
      const from = hour % 3 ? 0.84 : 0.74;
      context.lineWidth = hour % 3 ? 2 : 3.5;
      context.beginPath();
      context.moveTo(mx + Math.cos(angle) * mr * from, my + Math.sin(angle) * mr * from);
      context.lineTo(mx + Math.cos(angle) * mr * 0.92, my + Math.sin(angle) * mr * 0.92);
      context.stroke();
    }
    context.lineCap = "round";
    context.strokeStyle = "#4a3a5a";
    for (const [angle, length, thick] of [
      [time * 0.03 + 0.9, 0.46, 4.5],
      [time * 0.36, 0.7, 3],
    ]) {
      context.lineWidth = thick;
      context.beginPath();
      context.moveTo(mx, my);
      context.lineTo(mx + Math.sin(angle) * mr * length, my - Math.cos(angle) * mr * length);
      context.stroke();
    }
    context.fillStyle = "#e8604f";
    circle(context, mx, my, 4);
    // Koła zębate — zazębione, kręcą się w przeciwne strony.
    cog(context, width * 0.1, floor - 30, 36, 14, time * 0.35, "#b9824f");
    cog(context, width * 0.1 + 54, floor - 62, 22, 9, -time * 0.55 + 0.2, "#d9a24a");
    cog(context, width * 0.1 - 2, floor - 92, 19, 8, -time * 0.62, "#9a6f8a");
    // Wahadło.
    const wx = width * 0.4;
    const swing = Math.sin(time * 1.7) * 0.42;
    const length = height * 0.32;
    const bobX = wx + Math.sin(swing) * length;
    const bobY = Math.cos(swing) * length;
    context.strokeStyle = "#d9a24a";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(wx, 0);
    context.lineTo(bobX, bobY);
    context.stroke();
    context.fillStyle = "#ffcf6a";
    circle(context, bobX, bobY, 11);
    context.fillStyle = "rgba(255, 255, 255, 0.6)";
    circle(context, bobX - 3.5, bobY - 3.5, 3.5);
    // Klepsydra.
    const kx = width * 0.9;
    const kh = height * 0.2;
    const kw = kh * 0.52;
    const sand = (time * 0.05) % 1;
    context.fillStyle = "rgba(220, 240, 255, 0.55)";
    polygon(context, [
      [kx - kw / 2, floor - kh],
      [kx + kw / 2, floor - kh],
      [kx + 2, floor - kh / 2],
      [kx + kw / 2, floor],
      [kx - kw / 2, floor],
      [kx - 2, floor - kh / 2],
    ]);
    context.fillStyle = "#ffcf6a";
    const upper = (1 - sand) * 0.8;
    polygon(context, [
      [kx - (kw / 2) * upper, floor - kh / 2 - (kh / 2) * upper],
      [kx + (kw / 2) * upper, floor - kh / 2 - (kh / 2) * upper],
      [kx, floor - kh / 2],
    ]);
    polygon(context, [
      [kx - (kw / 2) * 0.92, floor - 3],
      [kx, floor - 3 - kh * 0.4 * sand],
      [kx + (kw / 2) * 0.92, floor - 3],
    ]);
    context.fillRect(kx - 0.8, floor - kh / 2, 1.6, kh / 2 - 3);
    context.fillStyle = "#8a5a3a";
    context.fillRect(kx - kw * 0.6, floor - kh - 4, kw * 1.2, 5);
    context.fillRect(kx - kw * 0.6, floor - 4, kw * 1.2, 5);
    fireflies(context, width, floor, 8, time, "#ffe9a8");
  },

  // Dolina dinozaurów: dymiący wulkan, wielkie paprocie, latające pterodaktyle i długoszyi dinozaur, który rozgląda się,
  // mruga i macha ogonem; obok jajka w gnieździe.
  dinozaury(context, width, height, floor, time) {
    context.fillStyle = "rgba(255, 255, 255, 0.55)";
    circle(context, width * 0.2, height * 0.15, 20);
    // Wulkan.
    const vx = width * 0.2;
    const vt = floor - height * 0.36;
    for (let puff = 0; puff < 5; puff += 1) {
      const rise = (time * 11 + puff * 16) % 80;
      context.fillStyle = `rgba(150, 120, 120, ${0.55 * (1 - rise / 80)})`;
      circle(context, vx + Math.sin(time * 0.8 + puff) * 6 + rise * 0.2, vt - 4 - rise, 7 + rise * 0.18);
    }
    context.fillStyle = "#a87558";
    polygon(context, [
      [vx - width * 0.26, floor],
      [vx - 17, vt],
      [vx + 17, vt],
      [vx + width * 0.26, floor],
    ]);
    context.fillStyle = "#ff8a3c";
    const spill = 0.5 + 0.5 * Math.sin(time * 1.5);
    polygon(context, [
      [vx - 17, vt],
      [vx + 17, vt],
      [vx + 13, vt + 14 + spill * 5],
      [vx + 7, vt + 9],
      [vx + 1, vt + 25 + spill * 8],
      [vx - 6, vt + 11],
      [vx - 12, vt + 17],
    ]);
    context.fillStyle = "#ffd23f";
    ellipse(context, vx, vt, 16, 3.5);
    // Pagórki w oddali.
    context.fillStyle = "rgba(130, 170, 90, 0.6)";
    ellipse(context, width * 0.55, floor + 2, width * 0.3, height * 0.1);
    ellipse(context, width * 0.95, floor + 2, width * 0.3, height * 0.13);
    // Pterodaktyle.
    context.fillStyle = "rgba(120, 90, 110, 0.75)";
    for (let bird = 0; bird < 2; bird += 1) {
      const span = width + 90;
      const bx = ((time * (20 + bird * 7) + bird * span * 0.55) % span) - 45;
      const by = height * (0.12 + bird * 0.12) + Math.sin(time * 1.6 + bird) * 6;
      const flap = Math.sin(time * 4 + bird * 2) * 8;
      polygon(context, [
        [bx - 22, by - flap],
        [bx - 5, by - 2],
        [bx + 8, by - 3],
        [bx + 20, by - 6],
        [bx + 9, by + 2],
        [bx, by + 5],
      ]);
      polygon(context, [
        [bx + 12, by - 5],
        [bx + 3, by - 9],
        [bx + 7, by - 3],
      ]);
      polygon(context, [
        [bx - 4, by + 2],
        [bx + 24, by - flap * 0.9 - 2],
        [bx + 6, by + 3],
      ]);
    }
    // Długoszyi dinozaur (po prawej): ogon, brzuch, nogi, szyja i głowa z buzią.
    const dx = width * 0.8;
    const size = Math.min(1.15, width / 360);
    const body = "#6fb88a";
    const sway = Math.sin(time * 0.9);
    const headX = dx - 44 * size + sway * 7;
    const headY = floor - height * 0.4 + Math.cos(time * 0.9) * 3;
    context.strokeStyle = body;
    context.lineCap = "round";
    context.lineWidth = 15 * size;
    context.beginPath();
    context.moveTo(dx - 14 * size, floor - 36 * size);
    context.quadraticCurveTo(dx - 44 * size, floor - 48 * size, headX + 2, headY + 6);
    context.stroke();
    context.lineWidth = 10 * size;
    context.beginPath();
    context.moveTo(dx + 24 * size, floor - 26 * size);
    context.quadraticCurveTo(dx + 56 * size, floor - 22 * size, dx + 64 * size, floor - 40 * size + sway * 6);
    context.stroke();
    context.fillStyle = "#5da379";
    for (const leg of [-14, 18]) {
      context.beginPath();
      context.roundRect(dx + (leg - 6) * size, floor - 24 * size, 13 * size, 24 * size, 5);
      context.fill();
    }
    context.fillStyle = body;
    ellipse(context, dx + 4 * size, floor - 32 * size, 34 * size, 20 * size);
    for (const leg of [-22, 10]) {
      context.beginPath();
      context.roundRect(dx + (leg - 6) * size, floor - 24 * size, 13 * size, 24 * size, 5);
      context.fill();
    }
    context.fillStyle = "#a8dcb0";
    ellipse(context, dx + 4 * size, floor - 24 * size, 24 * size, 9 * size);
    context.fillStyle = "#4f8f6a";
    for (const [spotX, spotY, r] of [
      [-10, -42, 3.4],
      [4, -46, 4],
      [18, -42, 3.2],
      [-26, -58, 2.6],
      [-34, -72, 2.2],
    ])
      circle(context, dx + spotX * size, floor + spotY * size, r * size);
    context.fillStyle = body;
    ellipse(context, headX - 5 * size, headY, 14 * size, 9.5 * size, -0.12);
    context.fillStyle = "#2b2233";
    if (time % 3.8 < 0.16) context.fillRect(headX - 9 * size, headY - 3 * size, 6 * size, 1.6);
    else circle(context, headX - 6 * size, headY - 2.6 * size, 2.1 * size);
    context.fillStyle = "rgba(255, 130, 150, 0.6)";
    ellipse(context, headX - 1 * size, headY + 2.4 * size, 2.8 * size, 1.7 * size);
    context.strokeStyle = "#2b2233";
    context.lineWidth = 1.4;
    context.beginPath();
    context.arc(headX - 11 * size, headY + 1.4 * size, 3.4 * size, 0.3, 1.7);
    context.stroke();
    // Gniazdo z jajkami.
    const nx = width * 0.36;
    for (const [egg, tone] of ["#fff3dc", "#d8f0ff", "#ffe0ec"].entries()) {
      const wiggle = egg === 1 ? Math.sin(time * 9) * 0.12 * Math.max(0, Math.sin(time * 0.8)) : 0;
      context.fillStyle = tone;
      ellipse(context, nx - 10 + egg * 10, floor - 11, 6.4, 8.6, wiggle);
      context.fillStyle = "rgba(150, 120, 90, 0.4)";
      circle(context, nx - 12 + egg * 10, floor - 13, 1.4);
      circle(context, nx - 8 + egg * 10, floor - 9, 1.1);
    }
    context.fillStyle = "#a88a55";
    ellipse(context, nx, floor - 2, 22, 6);
    // Wielkie paprocie po bokach: łukowate liście z listkami po obu stronach.
    context.strokeStyle = "#4f8a3c";
    context.lineWidth = 2.5;
    for (const fx of [0.01, 0.99]) {
      for (let frond = 0; frond < 5; frond += 1) {
        const lean = (frond - 2) * 0.45 + Math.sin(time + frond) * 0.04;
        const x0 = width * fx;
        const x1 = x0 + Math.sin(lean) * 14;
        const y1 = floor - height * 0.16;
        const x2 = x0 + Math.sin(lean) * height * 0.22;
        const y2 = floor - Math.cos(lean) * height * 0.22;
        context.beginPath();
        context.moveTo(x0, floor);
        context.quadraticCurveTo(x1, y1, x2, y2);
        context.stroke();
        context.fillStyle = frond % 2 ? "#6aa84f" : "#5a9a45";
        for (let leaf = 2; leaf <= 8; leaf += 1) {
          const t = leaf / 8;
          const u = 1 - t;
          const px = u * u * x0 + 2 * u * t * x1 + t * t * x2;
          const py = u * u * floor + 2 * u * t * y1 + t * t * y2;
          const along = Math.atan2(u * (y1 - floor) + t * (y2 - y1), u * (x1 - x0) + t * (x2 - x1));
          const size = 8.5 * (1.15 - t * 0.75);
          for (const side of [-1, 1]) {
            const angle = along + side * 0.95;
            ellipse(
              context,
              px + Math.cos(angle) * size * 0.8,
              py + Math.sin(angle) * size * 0.8,
              size,
              size * 0.32,
              angle,
            );
          }
        }
      }
    }
  },

  // Muzyczny ogród: falująca pięciolinia przez całe niebo z tańczącymi nutami, gramofon z drgającą tubą, bębenek
  // i klawisze fortepianu wzdłuż ziemi (co chwilę któryś się wciska).
  muzyczny(context, width, height, floor, time) {
    const wave = (px, line) =>
      height * (0.13 + line * 0.035) +
      Math.sin(px * 0.018 + time * 0.8) * height * 0.045 +
      Math.sin(px * 0.007) * height * 0.03;
    context.strokeStyle = "rgba(120, 100, 170, 0.45)";
    context.lineWidth = 1.6;
    for (let line = 0; line < 5; line += 1) {
      context.beginPath();
      for (let px = 0; px <= width + 12; px += 12) {
        if (px) context.lineTo(px, wave(px, line));
        else context.moveTo(px, wave(px, line));
      }
      context.stroke();
    }
    const tones = ["#ff7fb0", "#5f8fe8", "#f0a030", "#5fbf8a", "#a97fe0"];
    for (let note = 0; note < 7; note += 1) {
      const span = width + 40;
      const nx = ((time * 14 + note * span * 0.143) % span) - 20;
      const ny = wave(nx, (note * 3) % 5) + Math.sin(time * 3 + note) * 2;
      noteDecor(context, nx, ny, 5.4, tones[note % 5], note % 3 === 0);
    }
    // Gramofon: skrzynka z korbką i wielka tuba-kwiat, z której lecą nutki.
    const gx = width * 0.15;
    const beat = 1 + 0.05 * Math.sin(time * 6);
    context.fillStyle = "#8a5a35";
    context.beginPath();
    context.roundRect(gx - 25, floor - 24, 50, 24, 4);
    context.fill();
    context.fillStyle = "#6a4226";
    context.fillRect(gx - 28, floor - 27, 56, 5);
    context.fillStyle = "#2b2233";
    ellipse(context, gx, floor - 29, 20, 4);
    context.fillStyle = "#ff7f7a";
    ellipse(context, gx + Math.cos(time * 3) * 5, floor - 29, 4.5, 1.4);
    context.strokeStyle = "#c98a3a";
    context.lineWidth = 5;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(gx + 16, floor - 30);
    context.quadraticCurveTo(gx + 30, floor - 52, gx + 14, floor - 58);
    context.stroke();
    context.save();
    context.translate(gx + 14, floor - 58);
    context.rotate(-0.55);
    context.scale(beat, beat);
    context.fillStyle = "#ffc24a";
    polygon(context, [
      [-4, 3],
      [4, 3],
      [23, -36],
      [-23, -36],
    ]);
    context.fillStyle = "#ffd98a";
    for (let petal = -2; petal <= 2; petal += 1) ellipse(context, petal * 10, -37, 7.5, 6);
    context.fillStyle = "#c97a2a";
    ellipse(context, 0, -37, 19, 4.6);
    context.restore();
    for (let puff = 0; puff < 3; puff += 1) {
      const rise = (time * 13 + puff * 19) % 57;
      context.globalAlpha = 1 - rise / 57;
      noteDecor(
        context,
        gx - 10 - rise * 0.35 + Math.sin(time * 2 + puff) * 4,
        floor - 98 - rise * 0.5,
        4,
        tones[puff + 1],
        puff % 2 === 1,
      );
      context.globalAlpha = 1;
    }
    // Bębenek z pałeczkami.
    const bx = width * 0.85;
    const drum = Math.max(0, Math.sin(time * 6));
    context.fillStyle = "#e8605f";
    context.fillRect(bx - 23, floor - 30, 46, 26);
    ellipse(context, bx, floor - 5, 23, 6);
    context.strokeStyle = "#fff3d0";
    context.lineWidth = 2;
    context.beginPath();
    for (let zig = 0; zig < 6; zig += 1) {
      const zx = bx - 23 + zig * 9.2;
      if (zig) context.lineTo(zx, zig % 2 ? floor - 7 : floor - 27);
      else context.moveTo(zx, floor - 27);
    }
    context.stroke();
    context.fillStyle = "#ffd76a";
    ellipse(context, bx, floor - 30, 24.5, 7.4);
    context.fillStyle = "#fffaf0";
    ellipse(context, bx, floor - 31, 21, 5.6);
    context.strokeStyle = "#a8764a";
    context.lineWidth = 3;
    for (const side of [-1, 1]) {
      const lift = side > 0 ? drum : 1 - drum;
      context.beginPath();
      context.moveTo(bx + side * 27, floor - 54 - lift * 8);
      context.lineTo(bx + side * 7, floor - 34 - lift * 10);
      context.stroke();
      context.fillStyle = "#ffffff";
      circle(context, bx + side * 7, floor - 34 - lift * 10, 3);
    }
    // Klawisze fortepianu wzdłuż ziemi.
    const key = 15;
    const pressed = Math.floor(time * 3) * 5;
    const keys = Math.ceil(width / key);
    for (let index = 0; index < keys; index += 1) {
      const down = index === pressed % keys || index === (pressed + 7) % keys ? 2.5 : 0;
      context.fillStyle = down ? tones[index % 5] : "#ffffff";
      context.fillRect(index * key + 0.6, floor - 12 + down, key - 1.2, 13);
    }
    context.fillStyle = "#3b2f4a";
    for (let index = 0; index < keys; index += 1) {
      if ([0, 1, 3, 4, 5].includes(index % 7)) context.fillRect(index * key + key * 0.7, floor - 12, key * 0.58, 7);
    }
  },

  // Kraina zorzy: gwiazdy i falujące zasłony zorzy na nocnym niebie, ośnieżone świerki, igloo ze światłem, renifer, który
  // mruga i kręci uszami, i padający śnieg.
  zorza(context, width, height, floor, time) {
    stars(context, width, floor * 0.8, 24, time);
    // Zasłony zorzy: falująca, jasna dolna krawędź i światło niknące ku górze (jeden gradient na zasłonę — tani
    // w każdej klatce).
    for (const [layer, tone] of ["180, 140, 255", "111, 200, 255", "95, 232, 176"].entries()) {
      const base = height * (0.17 + layer * 0.075);
      const top = base - height * 0.24;
      const low = (px) =>
        base +
        Math.sin(px * 0.013 + time * 0.45 + layer * 2.1) * height * 0.045 +
        Math.sin(px * 0.041 - time * 0.7 + layer) * height * 0.014;
      const glow = context.createLinearGradient(0, top, 0, base + height * 0.06);
      glow.addColorStop(0, `rgba(${tone}, 0)`);
      glow.addColorStop(0.45, `rgba(${tone}, 0.12)`);
      glow.addColorStop(1, `rgba(${tone}, 0.62)`);
      const edge = [];
      for (let px = 0; px <= width + 12; px += 12) edge.push([px, low(px)]);
      context.fillStyle = glow;
      context.beginPath();
      context.moveTo(edge.at(-1)[0], top);
      context.lineTo(0, top);
      for (const [px, py] of edge) context.lineTo(px, py);
      context.fill();
      context.strokeStyle = `rgba(${tone}, 0.55)`;
      context.lineWidth = 2;
      context.beginPath();
      for (const [px, py] of edge) context.lineTo(px, py);
      context.stroke();
      // Pojedyncze promienie wędrujące w zasłonie.
      context.fillStyle = `rgba(${tone}, 0.16)`;
      for (let ray = 0; ray < 10; ray += 1) {
        const px = ((ray * 67 + layer * 29 + time * 4) % (width + 20)) - 10;
        const long = height * (0.1 + 0.12 * Math.sin(time * 0.8 + ray * 1.9 + layer) ** 2);
        context.fillRect(px, low(px) - long, 6, long);
      }
    }
    // Zaspy i świerki.
    context.fillStyle = "#cfe6f5";
    ellipse(context, width * 0.2, floor + 4, width * 0.34, height * 0.1);
    ellipse(context, width * 0.82, floor + 4, width * 0.34, height * 0.12);
    for (const [fx, size] of [
      [0.05, 1],
      [0.16, 0.74],
      [0.96, 1.05],
    ]) {
      const tx = width * fx;
      const tall = height * 0.36 * size;
      context.fillStyle = "#6a4a3a";
      context.fillRect(tx - 3, floor - 14, 6, 14);
      for (let tier = 0; tier < 3; tier += 1) {
        const ty = floor - 10 - (tall / 3.3) * tier;
        const tw = (26 - tier * 6.5) * size;
        context.fillStyle = "#2f6a5f";
        polygon(context, [
          [tx - tw, ty],
          [tx, ty - tall * 0.42],
          [tx + tw, ty],
        ]);
        context.fillStyle = "#f4fbff";
        polygon(context, [
          [tx - tw * 0.46, ty - tall * 0.225],
          [tx, ty - tall * 0.42],
          [tx + tw * 0.46, ty - tall * 0.225],
          [tx + tw * 0.14, ty - tall * 0.18],
          [tx - tw * 0.16, ty - tall * 0.2],
        ]);
      }
    }
    // Igloo z ciepłym światłem w wejściu.
    const ix = width * 0.79;
    const ir = Math.min(40, width * 0.11);
    context.fillStyle = "#eaf6ff";
    context.beginPath();
    context.ellipse(ix, floor, ir, ir * 0.92, 0, Math.PI, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#a9cfe4";
    context.lineWidth = 1.6;
    context.beginPath();
    for (const level of [0.3, 0.58, 0.82]) {
      const half = Math.sqrt(1 - level * level) * ir;
      context.moveTo(ix - half, floor - ir * 0.92 * level);
      context.lineTo(ix + half, floor - ir * 0.92 * level);
    }
    for (const [offset, from, to] of [
      [-0.5, 0, 0.3],
      [0.55, 0, 0.3],
      [-0.2, 0.3, 0.58],
      [0.35, 0.3, 0.58],
      [0, 0.58, 0.82],
    ]) {
      context.moveTo(ix + offset * ir, floor - ir * 0.92 * from);
      context.lineTo(ix + offset * ir * 0.94, floor - ir * 0.92 * to);
    }
    context.stroke();
    const warm = 0.8 + 0.2 * Math.sin(time * 2.6);
    context.fillStyle = "#d8ecf8";
    context.beginPath();
    context.ellipse(ix - ir * 0.62, floor, ir * 0.42, ir * 0.54, 0, Math.PI, Math.PI * 2);
    context.fill();
    context.fillStyle = `rgba(255, 201, 96, ${warm})`;
    context.beginPath();
    context.ellipse(ix - ir * 0.66, floor, ir * 0.27, ir * 0.38, 0, Math.PI, Math.PI * 2);
    context.fill();
    // Renifer: tułów, nogi, szyja z białym kołnierzem, poroże i czerwony nosek.
    const rx = width * 0.29;
    const nod = Math.sin(time * 0.9) * 2;
    context.fillStyle = "#8a6248";
    for (const leg of [-12, -6, 7, 13]) context.fillRect(rx + leg - 1.6, floor - 17, 3.2, 17);
    ellipse(context, rx, floor - 22, 18, 9.5);
    context.fillStyle = "#f4ece0";
    ellipse(context, rx + 15, floor - 29, 7, 9, 0.5);
    circle(context, rx - 18, floor - 25, 3.4);
    context.strokeStyle = "#b98a5f";
    context.lineWidth = 2.4;
    context.lineCap = "round";
    context.beginPath();
    for (const side of [-1, 1]) {
      const ax = rx + 20 + side * 3;
      const ay = floor - 45 + nod;
      context.moveTo(ax, ay);
      context.quadraticCurveTo(ax + side * 9, ay - 8, ax + side * 6, ay - 19);
      context.moveTo(ax + side * 6, ay - 8);
      context.lineTo(ax + side * 12, ay - 13);
    }
    context.stroke();
    context.fillStyle = "#9a7050";
    ellipse(context, rx + 14, floor - 42 + nod, 5, 2.3, -0.5 + Math.sin(time * 3) * 0.12);
    ellipse(context, rx + 22, floor - 40 + nod, 9, 6.6, 0.25);
    context.fillStyle = "#e8403a";
    circle(context, rx + 30, floor - 38 + nod, 2.8);
    context.fillStyle = "#2b2233";
    if ((time + 2) % 4.1 < 0.16) context.fillRect(rx + 20, floor - 42 + nod, 5, 1.4);
    else circle(context, rx + 22.5, floor - 41.5 + nod, 1.7);
    // Śnieg.
    context.fillStyle = "rgba(255, 255, 255, 0.85)";
    for (let flake = 0; flake < 22; flake += 1) {
      const fall = (time * (12 + (flake % 5) * 4) + flake * 37) % (floor + 8);
      circle(
        context,
        (flake * 53.9 + Math.sin(time * 0.7 + flake) * 12 + width) % width,
        fall,
        1.1 + (flake % 3) * 0.6,
      );
    }
  },

  // Kosmiczny ogród: mgławica i gwiazdy, Ziemia, planeta z pierścieniem, sowia rakieta okrążająca niebo, spadające
  // gwiazdy i zielony kosmita w spodku; ziemia z kraterami.
  kosmiczny(context, width, height, floor, time) {
    for (const [fx, fy, r, tone] of [
      [0.3, 0.2, 0.34, "180, 90, 220"],
      [0.72, 0.36, 0.3, "70, 130, 235"],
    ]) {
      const nebula = context.createRadialGradient(width * fx, height * fy, 0, width * fx, height * fy, width * r);
      nebula.addColorStop(0, `rgba(${tone}, 0.42)`);
      nebula.addColorStop(1, `rgba(${tone}, 0)`);
      context.fillStyle = nebula;
      circle(context, width * fx, height * fy, width * r);
    }
    stars(context, width, floor, 38, time);
    // Ziemia.
    const ex = width * 0.16;
    const ey = height * 0.22;
    const er = Math.min(27, width * 0.075);
    context.fillStyle = "rgba(120, 200, 255, 0.25)";
    circle(context, ex, ey, er * 1.25);
    context.fillStyle = "#4f9fe8";
    circle(context, ex, ey, er);
    context.save();
    context.beginPath();
    context.arc(ex, ey, er, 0, Math.PI * 2);
    context.clip();
    context.fillStyle = "#6fcf7a";
    for (let land = 0; land < 4; land += 1) {
      const lx = ((land * 26 + time * 3) % 104) - 52;
      ellipse(
        context,
        ex + lx * (er / 27),
        ey - 8 + ((land * 13) % 21),
        er * 0.42,
        er * (0.24 + (land % 2) * 0.12),
        0.4,
      );
    }
    context.fillStyle = "rgba(255, 255, 255, 0.7)";
    ellipse(context, ex - er * 0.3 + Math.sin(time * 0.3) * 6, ey + er * 0.35, er * 0.5, er * 0.1);
    context.fillStyle = "rgba(10, 10, 50, 0.25)";
    ellipse(context, ex + er * 0.6, ey + er * 0.4, er * 0.75, er);
    context.restore();
    // Planeta z pierścieniem.
    const px = width * 0.85;
    const py = height * 0.17;
    const pr = Math.min(21, width * 0.058);
    const ring = (from) => {
      context.strokeStyle = "rgba(255, 226, 170, 0.9)";
      context.lineWidth = 4;
      context.beginPath();
      context.ellipse(px, py, pr * 1.75, pr * 0.45, -0.35, from, from + Math.PI);
      context.stroke();
    };
    ring(Math.PI);
    context.fillStyle = "#ff9f7a";
    circle(context, px, py, pr);
    context.fillStyle = "rgba(255, 220, 190, 0.7)";
    ellipse(context, px - 2, py - pr * 0.35, pr * 0.8, pr * 0.14, -0.35);
    ellipse(context, px + 1, py + pr * 0.3, pr * 0.86, pr * 0.12, -0.35);
    ring(0);
    // Spadająca gwiazda co kilka sekund.
    const shoot = time % 5;
    if (shoot < 0.9) {
      const sx = width * (0.35 + shoot * 0.4);
      const sy = height * (0.05 + shoot * 0.22);
      const trail = context.createLinearGradient(sx - 46, sy - 25, sx, sy);
      trail.addColorStop(0, "rgba(255, 255, 255, 0)");
      trail.addColorStop(1, "rgba(255, 255, 255, 0.9)");
      context.strokeStyle = trail;
      context.lineWidth = 2.5;
      context.beginPath();
      context.moveTo(sx - 46, sy - 25);
      context.lineTo(sx, sy);
      context.stroke();
    }
    // Rakieta z sową w okienku leci łukiem przez niebo.
    const flight = ((time * 0.055) % 1.25) - 0.12;
    const fx = width * flight;
    const fy = height * (0.42 - 0.26 * Math.sin(Math.max(0, Math.min(1, flight)) * Math.PI));
    context.save();
    context.translate(fx, fy);
    context.rotate(Math.PI / 2 - 0.5 * Math.cos(Math.max(0, Math.min(1, flight)) * Math.PI));
    context.fillStyle = "#ffb03b";
    polygon(context, [
      [-5, 15],
      [5, 15],
      [0, 28 + Math.sin(time * 30) * 4],
    ]);
    context.fillStyle = "#e8605f";
    polygon(context, [
      [-7, 6],
      [-14, 18],
      [-5, 15],
    ]);
    polygon(context, [
      [7, 6],
      [14, 18],
      [5, 15],
    ]);
    context.fillStyle = "#f4f6ff";
    ellipse(context, 0, 0, 8.5, 18);
    context.fillStyle = "#e8605f";
    polygon(context, [
      [-6, -12],
      [0, -20],
      [6, -12],
    ]);
    context.fillStyle = "#8fd8ff";
    circle(context, 0, -3, 5.4);
    context.fillStyle = "#a8764a";
    circle(context, 0, -2.4, 3.9);
    context.fillStyle = "#ffffff";
    circle(context, -1.6, -3.2, 1.6);
    circle(context, 1.6, -3.2, 1.6);
    context.fillStyle = "#2b2233";
    circle(context, -1.6, -3.2, 0.8);
    circle(context, 1.6, -3.2, 0.8);
    context.restore();
    // Spodek z machającym kosmitą.
    const ux = width * 0.8 + Math.sin(time * 0.6) * 16;
    const uy = height * 0.42 + Math.sin(time * 1.5) * 5;
    context.fillStyle = "rgba(190, 255, 190, 0.16)";
    polygon(context, [
      [ux - 12, uy + 4],
      [ux + 12, uy + 4],
      [ux + 27, floor],
      [ux - 27, floor],
    ]);
    context.fillStyle = "rgba(200, 240, 255, 0.6)";
    circle(context, ux, uy - 5, 12);
    context.fillStyle = "#8fe07a";
    circle(context, ux, uy - 5, 7);
    context.strokeStyle = "#8fe07a";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(ux + 5, uy - 4);
    context.lineTo(ux + 11, uy - 11 + Math.sin(time * 6) * 3);
    context.stroke();
    context.fillStyle = "#2b2233";
    circle(context, ux - 2.5, uy - 6, 1.5);
    circle(context, ux + 2.5, uy - 6, 1.5);
    context.fillStyle = "#b9b6d8";
    ellipse(context, ux, uy + 2, 25, 6.5);
    for (let light = 0; light < 5; light += 1) {
      context.fillStyle = (light + Math.floor(time * 4)) % 2 ? "#ffd76a" : "#ff8fb8";
      circle(context, ux - 16 + light * 8, uy + 3, 1.8);
    }
    // Pagórki księżycowe z kraterami.
    context.fillStyle = "#9b97bc";
    ellipse(context, width * 0.08, floor + 4, width * 0.24, height * 0.07);
    ellipse(context, width * 0.94, floor + 4, width * 0.28, height * 0.08);
    context.fillStyle = "rgba(70, 64, 110, 0.4)";
    ellipse(context, width * 0.06, floor - 8, 11, 3.6);
    ellipse(context, width * 0.18, floor - 4, 7, 2.4);
    ellipse(context, width * 0.92, floor - 9, 12, 4);
  },

  // Sowi gaj: złoty wieczór, wielki księżyc, stare drzewa z dziuplami i świecącymi okienkami, sowie oczy mrugające
  // w ciemności, domki dla sów z lampionami, przelatująca sowa i spadające piórka.
  sowiGaj(context, width, height, floor, time) {
    const moonX = width * 0.5;
    const moonY = height * 0.2;
    const glow = context.createRadialGradient(moonX, moonY, 0, moonX, moonY, height * 0.42);
    glow.addColorStop(0, "rgba(255, 240, 200, 0.65)");
    glow.addColorStop(1, "rgba(255, 240, 200, 0)");
    context.fillStyle = glow;
    circle(context, moonX, moonY, height * 0.42);
    context.fillStyle = "#fff3cf";
    circle(context, moonX, moonY, Math.min(34, height * 0.13));
    stars(context, width, floor * 0.5, 14, time);
    // Dalszy las i mrugające pary oczu.
    context.fillStyle = "rgba(52, 74, 86, 0.6)";
    for (let tree = 0; tree < 9; tree += 1) {
      const tx = (tree / 8) * width;
      const tall = height * (0.2 + ((tree * 37) % 10) * 0.012);
      ellipse(context, tx, floor - tall * 0.6, width * 0.075, tall * 0.62);
    }
    for (let pair = 0; pair < 6; pair += 1) {
      const px = width * (0.24 + pair * 0.105);
      const py = floor - height * (0.09 + ((pair * 7) % 4) * 0.028);
      if ((time + pair * 1.37) % 5.2 < 0.35) continue;
      const look = Math.sin(time * 0.7 + pair) * 0.8;
      context.fillStyle = "#ffe07a";
      circle(context, px - 3.6, py, 3);
      circle(context, px + 3.6, py, 3);
      context.fillStyle = "#2b2233";
      circle(context, px - 3.6 + look, py, 1.4);
      circle(context, px + 3.6 + look, py, 1.4);
    }
    // Wielkie drzewa po bokach: pień, konary, korona, dziupla i okienka.
    for (const side of [-1, 1]) {
      const tx = side < 0 ? width * 0.06 : width * 0.94;
      context.fillStyle = "#6a4a3a";
      polygon(context, [
        [tx - 27, floor],
        [tx - 15, floor - height * 0.3],
        [tx - 19, 0],
        [tx + 19, 0],
        [tx + 15, floor - height * 0.3],
        [tx + 27, floor],
      ]);
      context.strokeStyle = "#6a4a3a";
      context.lineCap = "round";
      context.lineWidth = 9;
      context.beginPath();
      context.moveTo(tx, floor - height * 0.3);
      context.quadraticCurveTo(
        tx - side * width * 0.1,
        floor - height * 0.34,
        tx - side * width * 0.19,
        floor - height * 0.31,
      );
      context.stroke();
      context.fillStyle = "#3f6a4a";
      for (const [dx, dy, r] of [
        [0, -6, 42],
        [-side * 34, 2, 30],
        [-side * 62, -10, 25],
      ])
        circle(context, tx + dx, dy, r);
      context.fillStyle = "rgba(255, 224, 122, 0.35)";
      circle(context, tx, floor - height * 0.16, 17);
      context.fillStyle = "#ffd76a";
      circle(context, tx, floor - height * 0.16, 9.5);
      context.strokeStyle = "#4a3226";
      context.lineWidth = 2;
      context.beginPath();
      context.arc(tx, floor - height * 0.16, 9.5, 0, Math.PI * 2);
      context.moveTo(tx, floor - height * 0.16 - 9.5);
      context.lineTo(tx, floor - height * 0.16 + 9.5);
      context.moveTo(tx - 9.5, floor - height * 0.16);
      context.lineTo(tx + 9.5, floor - height * 0.16);
      context.stroke();
      // Domek dla sówki na konarze i sówka w okienku.
      const hx = tx - side * width * 0.15;
      const hy = floor - height * 0.31 + 5;
      context.strokeStyle = "#4a3226";
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(hx, hy - 6);
      context.lineTo(hx, hy + 5);
      context.stroke();
      context.fillStyle = side < 0 ? "#e8a06a" : "#8fb8d8";
      context.fillRect(hx - 12, hy + 12, 24, 23);
      context.fillStyle = side < 0 ? "#b9573f" : "#5f7fb0";
      polygon(context, [
        [hx - 17, hy + 14],
        [hx, hy + 1],
        [hx + 17, hy + 14],
      ]);
      context.fillStyle = "#4a3226";
      circle(context, hx, hy + 23, 8);
      const blink = (time + (side < 0 ? 0 : 1.9)) % 4.4 < 0.16;
      const bob = Math.sin(time * 1.4 + side) * 1;
      context.fillStyle = side < 0 ? "#d8c0f0" : "#f0c8a8";
      circle(context, hx, hy + 24.5 + bob, 6.4);
      for (const eyeSide of [-1, 1]) {
        context.fillStyle = "#ffffff";
        circle(context, hx + eyeSide * 2.5, hy + 23 + bob, 2.4);
        context.fillStyle = "#2b2233";
        if (blink) context.fillRect(hx + eyeSide * 2.5 - 2.2, hy + 22.6 + bob, 4.4, 1);
        else circle(context, hx + eyeSide * 2.5, hy + 23 + bob, 1.2);
      }
      context.fillStyle = "#f0a030";
      polygon(context, [
        [hx - 1.4, hy + 25 + bob],
        [hx + 1.4, hy + 25 + bob],
        [hx, hy + 27.6 + bob],
      ]);
    }
    // Sowa przelatująca na tle księżyca.
    const span = width + 100;
    const ox = ((time * 20) % span) - 50;
    const oy = height * 0.2 + Math.sin(time * 0.8) * 10;
    const flap = Math.sin(time * 3.4) * 9;
    context.fillStyle = "#6a5068";
    ellipse(context, ox, oy, 9, 6.5);
    circle(context, ox + 8, oy - 3, 5.4);
    polygon(context, [
      [ox - 4, oy - 2],
      [ox - 13, oy - 14 - flap],
      [ox + 6, oy - 3],
    ]);
    polygon(context, [
      [ox - 2, oy],
      [ox - 20, oy - 6 - flap * 0.8],
      [ox + 5, oy + 2],
    ]);
    context.fillStyle = "#ffe07a";
    circle(context, ox + 10, oy - 3.6, 1.6);
    // Złote piórka i świetliki.
    for (let feather = 0; feather < 6; feather += 1) {
      const fall = (time * 13 + feather * 41) % floor;
      const drift = Math.sin(time * 1.2 + feather * 2);
      context.fillStyle = "rgba(255, 215, 106, 0.85)";
      ellipse(context, (feather * 89.3 + 40 + drift * 16) % width, fall, 5, 1.7, drift * 0.8);
    }
    fireflies(context, width, floor, 10, time, "#fff0a0");
  },

  // Ogród post-apo: turkusowo-żółta mgła, a w niej ruiny wieżowców, które zarosły drzewami i bluszczem (w kilku oknach
  // świeci się światło). Po lewej zardzewiałe auto pełne kwiatów i kózka w goglach na dachu, dalej mrugający
  // neon-sówka, po prawej wieża ciśnień i mały robot, który podlewa kiełek. Toczy się kłębek gałązek, ze szczelin
  // rosną mlecze, a dmuchawce lecą w górę.
  postapo(context, width, height, floor, time) {
    const u = Math.max(0.68, Math.min(1.15, floor / 178));
    for (const [radius, alpha] of [
      [50, 0.16],
      [36, 0.26],
      [23, 0.9],
    ]) {
      context.fillStyle = `rgba(255, 244, 200, ${alpha})`;
      circle(context, width * 0.56, height * 0.17, radius * u);
    }
    // Smugi pyłu na niebie.
    for (let streak = 0; streak < 4; streak += 1) {
      const span = width + 160;
      const sx = ((time * (3 + streak) + streak * span * 0.31) % span) - 80;
      context.fillStyle = "rgba(255, 246, 214, 0.3)";
      ellipse(context, sx, height * (0.07 + streak * 0.075), 46 + streak * 7, 5);
    }
    // Dalekie ruiny we mgle.
    context.fillStyle = "rgba(94, 128, 130, 0.42)";
    for (const [fx, wide, tall, cut] of [
      [0.02, 0.12, 0.36, 0.08],
      [0.2, 0.09, 0.44, -0.07],
      [0.36, 0.13, 0.3, 0.05],
      [0.62, 0.1, 0.4, -0.08],
      [0.77, 0.12, 0.47, 0.06],
      [0.92, 0.12, 0.33, -0.05],
    ]) {
      const left = width * fx;
      const right = left + width * wide;
      const top = floor - height * tall;
      polygon(context, [
        [left, floor],
        [left, top + height * Math.max(0, cut)],
        [left + (right - left) * 0.45, top + height * 0.02],
        [left + (right - left) * 0.6, top + height * 0.055],
        [right, top + height * Math.max(0, -cut)],
        [right, floor],
      ]);
    }
    ruin(context, -6, floor, width * 0.2 + 6, height * 0.42, "#8d9a92", 1, [4, 9], time);
    ruin(context, width * 0.81, floor, width * 0.2, height * 0.46, "#968c82", 3, [2, 7], time);
    ruin(context, width * 0.6, floor, width * 0.13, height * 0.3, "#84938f", 5, [3], time);
    neonOwl(context, width * 0.37, floor, u, time);
    // Wieża ciśnień: nogi z krzyżakami, zbiornik z łatą i kapiąca woda.
    const wx = width * 0.905;
    const deck = floor - 64 * u;
    context.strokeStyle = "#6a5f66";
    context.lineWidth = 3 * u;
    context.beginPath();
    for (const side of [-1, 1]) {
      context.moveTo(wx + side * 22 * u, floor);
      context.lineTo(wx + side * 15 * u, deck);
    }
    context.stroke();
    context.lineWidth = 1.6 * u;
    context.beginPath();
    context.moveTo(wx - 21 * u, floor - 8 * u);
    context.lineTo(wx + 16.5 * u, floor - 46 * u);
    context.moveTo(wx + 21 * u, floor - 8 * u);
    context.lineTo(wx - 16.5 * u, floor - 46 * u);
    context.stroke();
    context.fillStyle = "#a8704a";
    context.beginPath();
    context.roundRect(wx - 21 * u, deck - 34 * u, 42 * u, 36 * u, 5 * u);
    context.fill();
    context.fillStyle = "#8a5838";
    for (const band of [-28, -14, -1]) context.fillRect(wx - 21 * u, deck + band * u, 42 * u, 2.4 * u);
    polygon(context, [
      [wx - 25 * u, deck - 33 * u],
      [wx, deck - 51 * u],
      [wx + 25 * u, deck - 33 * u],
    ]);
    context.fillStyle = "#9fc4bd";
    context.fillRect(wx + 3 * u, deck - 24 * u, 11 * u, 8.5 * u);
    heartDecor(context, wx - 9 * u, deck - 8 * u, 4 * u, "#ffd9a8");
    const drip = (time * 0.8) % 1;
    context.fillStyle = "#7fd0f0";
    ellipse(context, wx - 13 * u, deck + 4 * u + drip * drip * 56 * u, 1.5 * u, 2.6 * u);
    // Auto z kózką na dachu (gogle na czole ruszają się razem z głową).
    const cx = Math.max(44 * u, width * 0.15);
    rustyCar(context, cx, floor, u, time);
    const gx = cx - 6 * u;
    const gy = floor - 38.5 * u;
    const size = 0.72 * u;
    goat(context, gx, gy, size, 1, "#fff6ec", time, 1.2);
    const nibble = Math.max(0, Math.sin(time * 0.6 + 1.2)) ** 2 * 9;
    context.save();
    context.translate(gx, gy);
    context.scale(size, size);
    context.translate(18, -31 + nibble);
    context.strokeStyle = "#4a4358";
    context.lineWidth = 2.4;
    context.beginPath();
    context.moveTo(-7.6, -3);
    context.lineTo(5.8, -7);
    context.stroke();
    context.fillStyle = "#c98a3a";
    circle(context, 1.4, -6.6, 3.8);
    context.fillStyle = "#8fe0ea";
    circle(context, 1.4, -6.6, 2.5);
    context.fillStyle = "rgba(255, 255, 255, 0.85)";
    circle(context, 0.5, -7.5, 0.85);
    context.restore();
    gardenRobot(context, width * 0.735, floor, u, time);
    // Kłębek suchych gałązek.
    const span = width * 1.9;
    const roll = (time * 26) % span;
    if (roll < width + 40) {
      const tx = roll - 20;
      const ty = floor - 9 * u - Math.abs(Math.sin(time * 2.6)) * 9 * u;
      context.strokeStyle = "#a8814f";
      context.lineWidth = 1.5 * u;
      context.beginPath();
      for (let twig = 0; twig < 5; twig += 1) {
        const angle = time * 3 + (twig * Math.PI) / 5;
        context.moveTo(tx + Math.cos(angle) * 9 * u, ty + Math.sin(angle) * 9 * u);
        context.ellipse(tx, ty, 9 * u, (3 + twig) * u, angle, 0, Math.PI * 2);
      }
      context.stroke();
    }
    // Mlecze ze szczelin i lecące nasionka.
    for (const [fx, tall, puff] of [
      [0.29, 13, false],
      [0.45, 17, true],
      [0.49, 11, false],
      [0.585, 14, true],
      [0.97, 15, false],
    ])
      dandelion(context, width * fx, floor, tall * u, puff, time);
    context.lineWidth = 0.9;
    for (let seed = 0; seed < 7; seed += 1) {
      const rise = (time * (9 + (seed % 3) * 2) + seed * 41) % (floor * 0.9);
      const sx = width * (0.44 + (seed % 2) * 0.14) + rise * (0.25 + (seed % 3) * 0.16) + Math.sin(time + seed) * 5;
      const sy = floor - 16 * u - rise;
      context.globalAlpha = Math.max(0, 1 - rise / (floor * 0.9));
      context.strokeStyle = "#ffffff";
      context.beginPath();
      for (const ray of [-0.7, 0, 0.7]) {
        context.moveTo(sx, sy);
        context.lineTo(sx + Math.sin(ray) * 4.5, sy - Math.cos(ray) * 4.5);
      }
      context.moveTo(sx, sy);
      context.lineTo(sx - 0.6, sy + 3.6);
      context.stroke();
      context.fillStyle = "#b58a5a";
      circle(context, sx - 0.6, sy + 4, 0.9);
    }
    context.globalAlpha = 1;
  },
};

// ---------- Pomocnicze (tła rozdziałów 15–22) ----------

// Wypełnione koło, elipsa i wielokąt (promienie co najmniej 0,5 px).
function circle(context, x, y, radius) {
  context.beginPath();
  context.arc(x, y, Math.max(0.5, radius), 0, Math.PI * 2);
  context.fill();
}

function ellipse(context, x, y, rx, ry, angle = 0) {
  context.beginPath();
  context.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), angle, 0, Math.PI * 2);
  context.fill();
}

function polygon(context, points) {
  context.beginPath();
  context.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) context.lineTo(points[index][0], points[index][1]);
  context.closePath();
  context.fill();
}

// Migoczące gwiazdy w górnej części nieba (do `bottom`).
function stars(context, width, bottom, count, time) {
  for (let star = 0; star < count; star += 1) {
    const twinkle = 0.4 + 0.5 * (0.5 + 0.5 * Math.sin(time * 2 + star * 1.7));
    context.fillStyle = `rgba(255, 250, 230, ${twinkle})`;
    context.fillRect((star * 71.3 + 13) % width, (star * 37.1) % bottom, 2, 2);
  }
}

// Świetliki: pulsujące kropki krążące nad podłożem.
function fireflies(context, width, floor, count, time, color) {
  context.fillStyle = color;
  for (let fly = 0; fly < count; fly += 1) {
    context.globalAlpha = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(time * 4 + fly * 2));
    const fx = (fly * 83.1 + Math.sin(time * 0.6 + fly) * 24 + width) % width;
    const fy = floor - 8 - ((fly * 29) % (floor * 0.7)) + Math.cos(time * 0.9 + fly) * 8;
    circle(context, fx, fy, 2);
  }
  context.globalAlpha = 1;
}

// Nietoperze: trzy sylwetki machające skrzydłami, przelatujące przez niebo.
function bats(context, width, height, time) {
  context.fillStyle = "rgba(20, 18, 30, 0.8)";
  for (let bat = 0; bat < 3; bat += 1) {
    const span = width + 80;
    const bx = ((time * (26 + bat * 6) + bat * span * 0.4) % span) - 40;
    const by = height * (0.1 + bat * 0.07) + Math.sin(time * 3 + bat * 2) * 6;
    const flap = Math.sin(time * 14 + bat) * 4;
    polygon(context, [
      [bx - 8, by - flap],
      [bx - 3, by],
      [bx, by - 2],
      [bx + 3, by],
      [bx + 8, by - flap],
      [bx, by + 3],
    ]);
  }
}

// Kępka kryształów: kilka wydłużonych graniastosłupów (cyjan i fiolet) z odblaskiem; pulsująca poświata.
function crystals(context, x, base, size, time, seed) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 2 + seed * 10);
  const glow = context.createRadialGradient(x, base - size * 0.5, 0, x, base - size * 0.5, size * 1.4);
  glow.addColorStop(0, `rgba(140, 230, 255, ${0.25 + 0.25 * pulse})`);
  glow.addColorStop(1, "rgba(140, 230, 255, 0)");
  context.fillStyle = glow;
  circle(context, x, base - size * 0.5, size * 1.4);
  for (const [offset, tall, lean, color] of [
    [-0.45, 0.65, -0.35, "#b9a6ff"],
    [0.4, 0.75, 0.3, "#7fe0ff"],
    [0, 1, 0, "#9fd8ff"],
  ]) {
    const cx = x + offset * size;
    const h = tall * size;
    const w = size * 0.18;
    const tipX = cx + Math.sin(lean) * h;
    const tipY = base - Math.cos(lean) * h;
    context.fillStyle = color;
    polygon(context, [
      [cx - w, base],
      [tipX - w, tipY + w * 1.4],
      [tipX, tipY],
      [tipX + w, tipY + w * 1.4],
      [cx + w, base],
    ]);
    context.fillStyle = "rgba(255, 255, 255, 0.45)";
    polygon(context, [
      [cx - w, base],
      [tipX - w, tipY + w * 1.4],
      [tipX, tipY],
      [cx, base],
    ]);
  }
}

// ---------- Pomocnicze (tła rozdziałów 23–32) ----------

// Kózka: raciczki w (x, y), wielkość `size`, `dir` 1 — patrzy w prawo; skubie trawę, mruga i macha ogonkiem.
function goat(context, x, y, size, dir, color, time, offset) {
  const nibble = Math.max(0, Math.sin(time * 0.6 + offset)) ** 2 * 9;
  context.save();
  context.translate(x, y);
  context.scale(size * dir, size);
  context.fillStyle = "#6a5040";
  for (const leg of [-10, -5, 6, 11]) context.fillRect(leg - 1.6, -13, 3.2, 13);
  context.fillStyle = color;
  ellipse(context, 0, -18, 15, 9);
  ellipse(context, -15, -23 + Math.sin(time * 6 + offset), 4, 2.4, -0.7);
  ellipse(context, 13, -25 + nibble * 0.4, 5, 8, 0.6);
  const hx = 18;
  const hy = -31 + nibble;
  context.strokeStyle = "#b9a48a";
  context.lineWidth = 2.6;
  context.lineCap = "round";
  context.beginPath();
  for (const horn of [-2, 2]) {
    context.moveTo(hx + horn - 1, hy - 5);
    context.quadraticCurveTo(hx + horn - 3, hy - 12, hx + horn - 8, hy - 12);
  }
  context.stroke();
  context.fillStyle = color;
  ellipse(context, hx, hy, 8, 6.2, 0.3);
  ellipse(context, hx - 6, hy - 1, 5, 2, 0.5 + Math.sin(time * 2 + offset) * 0.15);
  polygon(context, [
    [hx + 2, hy + 4],
    [hx + 7, hy + 4],
    [hx + 4, hy + 12],
  ]);
  context.fillStyle = "#ffb3c0";
  ellipse(context, hx + 6.6, hy + 1.8, 2, 1.6);
  context.fillStyle = "#2b2233";
  if ((time + offset * 2) % 4 < 0.16) context.fillRect(hx - 0.5, hy - 2, 4, 1.2);
  else circle(context, hx + 1.6, hy - 1.6, 1.5);
  context.restore();
}

// Filiżanka na spodku stojąca na wysokości `base` (szerokość 2 × `r`).
function teacupDecor(context, x, base, r, color) {
  context.fillStyle = "#fffaf0";
  ellipse(context, x, base - r * 0.12, r * 1.35, r * 0.22);
  context.strokeStyle = color;
  context.lineWidth = r * 0.22;
  context.beginPath();
  context.arc(x + r * 0.95, base - r * 0.66, r * 0.32, -Math.PI / 2, Math.PI / 2);
  context.stroke();
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(x - r, base - r * 1.15);
  context.quadraticCurveTo(x - r * 0.9, base - r * 0.15, x - r * 0.4, base - r * 0.15);
  context.lineTo(x + r * 0.4, base - r * 0.15);
  context.quadraticCurveTo(x + r * 0.9, base - r * 0.15, x + r, base - r * 1.15);
  context.closePath();
  context.fill();
  context.fillStyle = "#b9743a";
  ellipse(context, x, base - r * 1.13, r * 0.9, r * 0.2);
}

// Serduszko o środku (x, y) i pół szerokości `r`.
function heartDecor(context, x, y, r, color) {
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(x, y + r);
  context.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.8, y - r * 1.3, x, y - r * 0.4);
  context.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.1, x, y + r);
  context.fill();
}

// Koło zębate: `teeth` zębów, obrót `spin`, dziurka i szprychy z okrągłych otworów.
function cog(context, x, y, radius, teeth, spin, color) {
  const corners = [];
  for (let index = 0; index < teeth * 4; index += 1) {
    const angle = spin + (index * Math.PI) / (teeth * 2);
    const r = index % 4 < 2 ? radius : radius * 0.82;
    corners.push([x + Math.cos(angle) * r, y + Math.sin(angle) * r]);
  }
  context.fillStyle = color;
  polygon(context, corners);
  context.fillStyle = "rgba(58, 42, 74, 0.45)";
  for (let hole = 0; hole < 5; hole += 1) {
    const angle = spin + (hole * Math.PI * 2) / 5;
    circle(context, x + Math.cos(angle) * radius * 0.48, y + Math.sin(angle) * radius * 0.48, radius * 0.15);
  }
  context.fillStyle = "#fff0c8";
  circle(context, x, y, radius * 0.16);
}

// Nutka: główka o promieniu `r` w (x, y), ogonek w górę; `double` — dwie główki połączone belką.
function noteDecor(context, x, y, r, color, double) {
  context.strokeStyle = color;
  context.lineWidth = r * 0.36;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(x + r * 0.85, y);
  context.lineTo(x + r * 0.85, y - r * 3.4);
  if (double) {
    context.lineTo(x + r * 3.5, y - r * 4);
    context.lineTo(x + r * 3.5, y - r * 0.6);
  } else context.quadraticCurveTo(x + r * 2.3, y - r * 2.7, x + r * 1.8, y - r * 1.5);
  context.stroke();
  context.fillStyle = color;
  ellipse(context, x, y, r * 1.05, r * 0.78, -0.35);
  if (double) ellipse(context, x + r * 2.65, y - r * 0.6, r * 1.05, r * 0.78, -0.35);
}

// ---------- Pomocnicze (tło rozdziału 33) ----------

// Ruina wieżowca: poszarpany dach, okna (`lit` — numery tych, w których ktoś zapalił światło), krzaczki i drzewko na
// górze, zwisający bluszcz. `x` — lewy brzeg, `base` — ziemia.
function ruin(context, x, base, wide, tall, tone, seed, lit, time) {
  const roof = [0.1, 0, 0.16, 0.05, 0.24, 0.12].map((dip, index) => [
    x + (wide * index) / 5,
    base - tall * (1 - dip * (0.6 + ((seed * 7 + index * 3) % 5) * 0.12)),
  ]);
  context.fillStyle = tone;
  polygon(context, [[x, base], ...roof, [x + wide, base]]);
  // Pręty wystające z dachu.
  context.strokeStyle = "rgba(74, 67, 88, 0.55)";
  context.lineWidth = 1.4;
  context.beginPath();
  for (const index of [1, 4]) {
    context.moveTo(roof[index][0], roof[index][1] + 3);
    context.lineTo(roof[index][0] + (index % 2 ? -3 : 4), roof[index][1] - 8);
  }
  context.stroke();
  const columns = Math.max(2, Math.round(wide / 14));
  const rows = Math.max(2, Math.floor((tall * 0.72) / 15));
  const step = wide / columns;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const id = row * columns + column;
      if ((id * 5 + seed * 3) % 7 === 0 && !lit.includes(id)) continue;
      context.fillStyle = lit.includes(id) ? "#ffd97a" : "rgba(58, 52, 74, 0.42)";
      context.fillRect(x + step * (column + 0.5) - 3.2, base - tall * 0.72 + row * 15, 6.4, 8.4);
    }
  }
  // Zieleń na dachu.
  for (const [index, [px, py]] of roof.entries()) {
    if ((index + seed) % 3 === 2) continue;
    context.fillStyle = index % 2 ? "#6fae5a" : "#5a9a52";
    circle(context, px, py + 1, 4.4 + ((index + seed) % 3) * 1.3);
    circle(context, px + 4, py + 2.5, 3.6);
  }
  const [tx, ty] = roof[3];
  context.strokeStyle = "#7a5a40";
  context.lineWidth = 2.2;
  context.beginPath();
  context.moveTo(tx, ty + 2);
  context.lineTo(tx + 1, ty - 9);
  context.stroke();
  const lean = Math.sin(time * 1.1 + seed) * 1.2;
  context.fillStyle = "#4f8f4e";
  circle(context, tx + 1 + lean, ty - 14, 7);
  context.fillStyle = "#7fbf62";
  circle(context, tx - 1.5 + lean, ty - 16, 4.4);
  // Bluszcz po ścianie.
  context.lineWidth = 1.6;
  for (const [share, length] of [
    [0.16, 0.42],
    [0.84, 0.56],
  ]) {
    const vx = x + wide * share;
    const vy = base - tall * 0.84;
    const end = tall * length;
    context.strokeStyle = "#4f8f4e";
    context.beginPath();
    context.moveTo(vx, vy);
    context.quadraticCurveTo(vx + 4, vy + end / 2, vx + Math.sin(time + seed + share) * 1.5, vy + end);
    context.stroke();
    context.fillStyle = "#6fb35c";
    for (let leaf = 0; leaf * 7 < end; leaf += 1)
      ellipse(context, vx + (leaf % 2 ? 3.4 : -2.2), vy + leaf * 7, 3.2, 2, leaf % 2 ? 0.5 : -0.5);
  }
}

// Neon-sówka na przechylonym słupie: ciemna tablica, świecący kontur sówki; co kilka sekund mruga. `x`, `base` — stopa
// słupa, `u` — skala.
function neonOwl(context, x, base, u, time) {
  const blink = time % 5.2;
  const on = !(blink < 0.12 || (blink > 0.24 && blink < 0.32));
  context.save();
  context.translate(x, base);
  context.rotate(-0.07);
  context.scale(u, u);
  context.fillStyle = "#6a5f66";
  context.fillRect(-2.4, -66, 4.8, 68);
  context.fillStyle = "#b5673f";
  context.fillRect(-2.4, -30, 4.8, 6);
  context.fillStyle = "#3a3450";
  context.beginPath();
  context.roundRect(-23, -112, 46, 50, 7);
  context.fill();
  const outline = () => {
    context.beginPath();
    context.moveTo(-12, -101);
    context.quadraticCurveTo(-15, -73, 0, -71);
    context.quadraticCurveTo(15, -73, 12, -101);
    context.quadraticCurveTo(0, -94, -12, -101);
    context.stroke();
  };
  const face = () => {
    context.beginPath();
    for (const side of [-1, 1]) {
      context.moveTo(side * 5.4 + 3.8, -89);
      context.arc(side * 5.4, -89, 3.8, 0, Math.PI * 2);
    }
    context.moveTo(-2, -83.5);
    context.lineTo(0, -80.5);
    context.lineTo(2, -83.5);
    context.stroke();
  };
  context.lineCap = "round";
  context.lineJoin = "round";
  if (on) {
    context.lineWidth = 6.5;
    context.strokeStyle = "rgba(255, 120, 190, 0.28)";
    outline();
    context.strokeStyle = "rgba(120, 240, 255, 0.25)";
    face();
  }
  context.lineWidth = 2;
  context.strokeStyle = on ? "#ff8fc6" : "#7a6078";
  outline();
  context.strokeStyle = on ? "#9ff4ff" : "#6a7486";
  face();
  context.restore();
}

// Zardzewiałe auto na cegłach: z okien i maski rosną kwiaty. `x` — środek, `base` — ziemia, `u` — skala.
function rustyCar(context, x, base, u, time) {
  context.save();
  context.translate(x, base);
  context.scale(u, u);
  // Kwiaty spod maski — za blachą.
  for (const [index, [fx, fy, tone]] of [
    [27, -32, "#ff9f5a"],
    [34, -29, "#ffffff"],
    [21, -30, "#7fd0ff"],
  ].entries()) {
    const swing = Math.sin(time * 1.5 + index) * 1.3;
    context.strokeStyle = "#5a9a52";
    context.lineWidth = 1.8;
    context.beginPath();
    context.moveTo(fx, -16);
    context.lineTo(fx + swing, fy);
    context.stroke();
    context.fillStyle = tone;
    for (let petal = 0; petal < 5; petal += 1) {
      const angle = (petal * Math.PI * 2) / 5 + index;
      circle(context, fx + swing + Math.cos(angle) * 3, fy + Math.sin(angle) * 3, 2.3);
    }
    context.fillStyle = tone === "#ffffff" ? "#ffd84a" : "#fff3c8";
    circle(context, fx + swing, fy, 1.8);
  }
  // Kabina z oknami.
  context.fillStyle = "#7fae9f";
  polygon(context, [
    [-25, -21],
    [-19, -39],
    [9, -39],
    [18, -21],
  ]);
  context.fillStyle = "#4a5560";
  polygon(context, [
    [-20.5, -23],
    [-16, -35.5],
    [-5, -35.5],
    [-5, -23],
  ]);
  polygon(context, [
    [-1.5, -23],
    [-1.5, -35.5],
    [7, -35.5],
    [13, -23],
  ]);
  context.fillStyle = "#6fb35c";
  for (const [lx, ly, angle] of [
    [-16, -25, -0.5],
    [-11, -27, 0.3],
    [2, -26, -0.3],
    [7, -25, 0.6],
  ])
    ellipse(context, lx, ly, 4.4, 2.6, angle);
  for (const [fx, fy, tone] of [
    [-13, -29, "#ff8fb0"],
    [4.5, -29.5, "#ffd84a"],
  ]) {
    context.fillStyle = tone;
    for (let petal = 0; petal < 5; petal += 1) {
      const angle = (petal * Math.PI * 2) / 5;
      circle(context, fx + Math.cos(angle) * 2.3, fy + Math.sin(angle) * 2.3, 1.8);
    }
    context.fillStyle = "#fff3c8";
    circle(context, fx, fy, 1.4);
  }
  // Nadwozie w dwóch kolorach: resztka lakieru i rdza.
  context.fillStyle = "#7fae9f";
  context.beginPath();
  context.roundRect(-41, -23, 82, 15, [7, 9, 4, 4]);
  context.fill();
  context.fillStyle = "#b96f45";
  context.beginPath();
  context.roundRect(-41, -13.5, 82, 6.5, [0, 0, 4, 4]);
  context.fill();
  for (const [rx, ry, rw, rh] of [
    [-31, -18, 6.5, 3.2],
    [-3, -15, 9, 2.8],
    [25, -18, 5.4, 3],
  ])
    ellipse(context, rx, ry, rw, rh);
  context.fillStyle = "#fff0b0";
  circle(context, 37.5, -17.5, 2.8);
  context.fillStyle = "#8a5a48";
  context.fillRect(7, -19, 5, 1.6);
  // Z tyłu koło, z przodu cegły.
  context.fillStyle = "#3f3a4a";
  circle(context, -24, -7, 7.4);
  context.fillStyle = "#a9a3b0";
  circle(context, -24, -7, 3);
  context.fillStyle = "#c4715a";
  context.fillRect(19, -7, 13, 3.2);
  context.fillRect(17, -3.4, 13, 3.4);
  context.restore();
}

// Mały robot z konewką: podlewa kiełek po swojej lewej, mruga ekranikiem, na antence świeci lampka.
function gardenRobot(context, x, base, u, time) {
  const nod = Math.sin(time * 1.4) * 1.2;
  context.save();
  context.translate(x, base);
  context.scale(u, u);
  // Kiełek i krople z konewki.
  const grow = 1 + 0.06 * Math.sin(time * 2);
  context.strokeStyle = "#5a9a52";
  context.lineWidth = 2.2;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(-31, 0);
  context.lineTo(-31, -10 * grow);
  context.stroke();
  context.fillStyle = "#7fcf62";
  ellipse(context, -35.4, -11.5 * grow, 5, 2.7, 0.45);
  ellipse(context, -26.6, -11.5 * grow, 5, 2.7, -0.45);
  context.fillStyle = "#7fd0f0";
  for (let drop = 0; drop < 4; drop += 1) {
    const fall = (time * 1.1 + drop * 0.25) % 1;
    ellipse(context, -29.5 - drop * 0.9 - fall * 1.5, -25 + fall * 14, 1, 1.9);
  }
  // Gąsienice.
  context.fillStyle = "#4a4358";
  context.beginPath();
  context.roundRect(-11, -7, 24, 7, 3.5);
  context.fill();
  context.fillStyle = "#a9a3b0";
  for (const wheel of [-6.5, 1, 8.5]) circle(context, wheel, -3.5, 2);
  // Ramię z konewką.
  context.strokeStyle = "#8a8496";
  context.lineWidth = 2.8;
  context.beginPath();
  context.moveTo(-6, -17);
  context.lineTo(-15, -21 + nod * 0.4);
  context.stroke();
  context.save();
  context.translate(-18, -22 + nod * 0.4);
  context.rotate(-0.42);
  context.fillStyle = "#e8785a";
  context.fillRect(-4, -5, 9, 8.5);
  polygon(context, [
    [-4, 1.5],
    [-11.5, -4],
    [-10, -6],
    [-4, -2],
  ]);
  context.strokeStyle = "#c25a42";
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(0.5, -5, 3.6, Math.PI, Math.PI * 2);
  context.stroke();
  context.restore();
  // Tułów z łatą i serduszkiem.
  context.fillStyle = "#8fb8bd";
  context.beginPath();
  context.roundRect(-9, -24, 20, 18, 4);
  context.fill();
  context.fillStyle = "#c98a5a";
  context.fillRect(3.5, -12, 6, 4.6);
  heartDecor(context, -2, -16, 2.8, "#ff7f9a");
  // Głowa-ekranik i antenka.
  context.save();
  context.translate(1, -31);
  context.rotate(nod * 0.05);
  context.strokeStyle = "#8a8496";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(4, -6);
  context.lineTo(6, -14);
  context.stroke();
  context.fillStyle = Math.sin(time * 4) > 0 ? "#ff7f7a" : "#a85a58";
  circle(context, 6, -15, 2);
  context.fillStyle = "#a9ccd0";
  context.beginPath();
  context.roundRect(-10.5, -7, 21, 14, 4);
  context.fill();
  context.fillStyle = "#2f3a4a";
  context.beginPath();
  context.roundRect(-8, -5, 16, 10, 2.8);
  context.fill();
  context.fillStyle = "#a6ffb8";
  if (time % 3.7 < 0.16) {
    context.fillRect(-5, -1, 3, 1.2);
    context.fillRect(2, -1, 3, 1.2);
  } else {
    ellipse(context, -3.5, -0.8, 1.6, 2.1);
    ellipse(context, 3.5, -0.8, 1.6, 2.1);
  }
  context.strokeStyle = "#a6ffb8";
  context.lineWidth = 1;
  context.beginPath();
  context.arc(0, 1.4, 1.7, 0.3, Math.PI - 0.3);
  context.stroke();
  context.restore();
  context.restore();
}

// Mlecz ze szczeliny w asfalcie: `puff` — dmuchawiec, inaczej żółty kwiat. (x, base) — ziemia.
function dandelion(context, x, base, tall, puff, time) {
  const tip = x + Math.sin(time * 1.4 + x) * 1.6;
  context.strokeStyle = "#5f9a4a";
  context.lineWidth = 1.8;
  context.beginPath();
  context.moveTo(x, base);
  context.quadraticCurveTo(x, base - tall * 0.6, tip, base - tall);
  context.stroke();
  context.fillStyle = "#6fae52";
  ellipse(context, x - 5, base - 1.5, 5.5, 1.9, 0.35);
  ellipse(context, x + 5, base - 1.5, 5.5, 1.9, -0.35);
  if (puff) {
    context.fillStyle = "rgba(255, 255, 255, 0.55)";
    circle(context, tip, base - tall, 5.4);
    context.fillStyle = "#ffffff";
    for (let seed = 0; seed < 9; seed += 1) {
      const angle = (seed * Math.PI * 2) / 9;
      circle(context, tip + Math.cos(angle) * 4.6, base - tall + Math.sin(angle) * 4.6, 0.9);
    }
    context.fillStyle = "#b58a5a";
    circle(context, tip, base - tall, 1.3);
  } else {
    context.fillStyle = "#ffb92e";
    circle(context, tip, base - tall, 4.6);
    context.fillStyle = "#ffdc4a";
    circle(context, tip, base - tall - 0.6, 3.2);
  }
}

/** Rysuje dekoracje rozdziału `id` (od 7.); `false` dla sześciu pierwszych rozdziałów (ich tło rysuje render.js). */
export function drawSceneDecor(context, id, width, height, floor, time) {
  const decor = DECOR[id];
  if (!decor) return false;
  context.save();
  decor(context, width, height, floor, time);
  context.restore();
  return true;
}
