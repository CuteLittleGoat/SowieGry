// Sowia Farma — rysunki roślin z pamięci (Analiza 8, rozdz. 8.3, 16.3–16.4). Rośliny pola i ogrodu rysują grafiki F3
// (render/art/plants.js — zaakceptowane 2026-11-30). Pozostałe (szklarnia, palmiarnia, staw, dom — wnętrza to etap F4):
// rośliny z `look.shape` — te same funkcje co w Sowich Ogrodach (`createPlantShapes` — m.in. Monstera, storczyk,
// mrugający Sowi storczyk), reszta — prosty rysunek według rodziny (`look.family`: rozeta, krzak, główka, drzewko,
// Kozi liść, Humbakowiec…; rodziny roślin pola i ogrodu zostają jako zapas dla nowych roślin bez rysunku F3).
// Rysowanie z pamięci: każda roślina × etap × rozmiar (× mrugnięcie) rysuje się raz do małego płótna, a w klatce jest
// tylko `drawImage` (Analiza 6). Etapy: 0 — nasionko, 1–3 — rośnie, 4 — gotowa.
import { createPlantShapes } from "../../SowieOgrody/ogrod/plants.js";
import { plantById } from "../data/plants.js";
import { drawStrawCover } from "./art/frost.js";
import { hasArt, paintFarmPlant } from "./art/plants.js";

const TAU = Math.PI * 2;
const OUTLINE = "#3b2f4a";
// Wielkość rośliny na etapie 0–4 (ułamek pełnej) i etap rysunku Sowich Ogrodów (1–5) dla etapu Farmy.
export const GROWTH = Object.freeze([0.15, 0.4, 0.62, 0.82, 1]);
const OGRODY_STAGE = Object.freeze([1, 1, 2, 3, 5]);
// Płótno rośliny: szerokość i wysokość w kafelkach, punkt ziemi (środek dolnej krawędzi) — `BASE` od dołu.
export const CROP_BOX = Object.freeze({ width: 1.4, height: 1.7, base: 0.2 });
// Linia ziemi rośliny w kafelku (od góry): tu stoi dno doniczki — na grządce i na desce parapetu (render/interior.js).
export const GROUND_LINE = 0.8;
// Mrozy (Analiza 14, M1): płótno Słomianego kapturka — 1 kafelek szerokości, `height` wysokości, dół kapturka na
// `base` od góry płótna (= linia ziemi kafelka), kapturek wysoki na `size` kafelka.
export const COVER_BOX = Object.freeze({ height: 1.1, base: 1.02, size: 0.82 });
// Rośliny domowe z rysunkiem F3 (od etapu R5) — w doniczce, rysunek w tej części kafelka.
export const POTTED = 0.72;
export const FAMILIES = Object.freeze([
  "korzen",
  "glowka",
  "krzak",
  "pnacze",
  "kolba",
  "dynia",
  "kwiat",
  "rozeta",
  "drzewko",
  "sowiSlonecznik",
  "koziLisc",
  "humbakowiec",
  "pisklecePaki",
  // Etap 3 (P4b-2c) — rośliny od przyjaciół:
  "palemka",
  "krysztalowyKwiat",
  // Etap 4 (Z1) — rośliny-zwierzątka z Zagrody: zawsze rysunek z render/art/zagroda.js (bez rysunku rodziny).
  "zwierzatko",
]);
// Kryształowy kwiat: płatki w pięciu pastelowych odcieniach (przezroczyste — „mienią się kolorami”).
const CRYSTAL_PETALS = Object.freeze(["#d6efff", "#ffd6ec", "#e6dcff", "#d8fff0", "#fff3c4"]);
// Rośliny w stylu ulubionym przez gracza mrugają (co ok. 4,2 s przez 0,15 s — jak Sowi storczyk w Ogrodach).
export const blinking = (time, offset = 0) => (((time + offset) % 4.2) + 4.2) % 4.2 < 0.15;

// Ustawia kreskę konturu (grubość, kolor, zaokrąglone łączenia i końce).
function line(context, width, color = OUTLINE) {
  context.lineWidth = width;
  context.strokeStyle = color;
  context.lineJoin = "round";
  context.lineCap = "round";
}

// Wypełniona elipsa (opcjonalnie z konturem `width` i obrotem).
function blob(context, x, y, rx, ry, fill, width, angle = 0) {
  context.beginPath();
  context.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), angle, 0, TAU);
  context.fillStyle = fill;
  context.fill();
  if (width) {
    line(context, width);
    context.stroke();
  }
}

// Listek z dwóch łuków od nasady (x, y) pod kątem `angle` (0 — w górę).
function leaf(context, x, y, length, width, angle, fill, stroke) {
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  const mx = x + dx * length * 0.5;
  const my = y + dy * length * 0.5;
  const nx = Math.cos(angle) * width;
  const ny = Math.sin(angle) * width;
  context.beginPath();
  context.moveTo(x, y);
  context.quadraticCurveTo(mx + nx, my + ny, x + dx * length, y + dy * length);
  context.quadraticCurveTo(mx - nx, my - ny, x, y);
  context.fillStyle = fill;
  context.fill();
  line(context, stroke);
  context.stroke();
}

// Sowie oczka (otwarte albo zmrużone w mrugnięciu) i pomarańczowy dziobek.
function eyes(context, x, y, r, closed) {
  for (const side of [-1, 1]) {
    if (closed) {
      line(context, r * 0.5);
      context.beginPath();
      context.arc(x + side * r * 1.3, y, r * 0.8, 0.2, Math.PI - 0.2);
      context.stroke();
    } else {
      blob(context, x + side * r * 1.3, y, r, r, "#ffffff", r * 0.3);
      blob(context, x + side * r * 1.3, y + r * 0.1, r * 0.5, r * 0.5, OUTLINE, 0);
    }
  }
  context.beginPath();
  context.moveTo(x - r * 0.4, y + r * 1.1);
  context.lineTo(x + r * 0.4, y + r * 1.1);
  context.lineTo(x, y + r * 1.8);
  context.closePath();
  context.fillStyle = "#f59e3b";
  context.fill();
}

// Rysunki rodzin: (kontekst, x — środek, base — linia ziemi, u — kafelek w px, g — wzrost 0–1, etap, roślina, czas).
const FAMILY_DRAW = {
  // Korzeń (np. marchew): wachlarz liści, od etapu 3 widać czubek korzenia.
  korzen(context, x, base, u, g, stage, look) {
    const count = 2 + stage;
    for (let index = 0; index < count; index += 1) {
      const angle = (index - (count - 1) / 2) * 0.38;
      leaf(context, x, base - u * 0.02, u * (0.25 + 0.45 * g), u * 0.08, angle, look.accent, u * 0.025);
    }
    if (stage >= 3) blob(context, x, base - u * 0.02, u * (0.1 + 0.06 * g), u * 0.08, look.color, u * 0.025);
  },
  // Główka (np. sałata): sześć liści dookoła i główka w środku.
  glowka(context, x, base, u, g, stage, look) {
    const radius = u * (0.12 + 0.28 * g);
    for (let index = 0; index < 6; index += 1) {
      const angle = (index / 6) * TAU;
      blob(
        context,
        x + Math.cos(angle) * radius * 0.6,
        base - radius * 0.7 + Math.sin(angle) * radius * 0.25,
        radius * 0.55,
        radius * 0.4,
        look.accent,
        u * 0.02,
      );
    }
    blob(context, x, base - radius * 0.8, radius * 0.6, radius * 0.5, look.color, u * 0.025);
  },
  // Krzak: trzy kule liści, od etapu 3 owoce (2, w pełni — 5).
  krzak(context, x, base, u, g, stage, look) {
    const radius = u * (0.12 + 0.3 * g);
    blob(context, x - radius * 0.55, base - radius * 0.8, radius * 0.7, radius * 0.65, look.accent, u * 0.025);
    blob(context, x + radius * 0.55, base - radius * 0.85, radius * 0.7, radius * 0.65, look.accent, u * 0.025);
    blob(context, x, base - radius * 1.3, radius * 0.8, radius * 0.7, look.accent, u * 0.025);
    if (stage >= 3) {
      const fruits = stage === 4 ? 5 : 2;
      for (let index = 0; index < fruits; index += 1) {
        const angle = (index / fruits) * TAU + 0.4;
        blob(
          context,
          x + Math.cos(angle) * radius * 0.7,
          base - radius * 1 + Math.sin(angle) * radius * 0.45,
          u * 0.075,
          u * 0.075,
          look.color,
          u * 0.02,
        );
      }
    }
  },
  // Pnącze: tyczka z listkami na zmianę, w pełni dwa strączki.
  pnacze(context, x, base, u, g, stage, look) {
    const height = u * (0.25 + 0.75 * g);
    line(context, u * 0.05, "#c9a47e");
    context.beginPath();
    context.moveTo(x, base);
    context.lineTo(x, base - height);
    context.stroke();
    for (let index = 0; index < 1 + stage; index += 1) {
      const side = index % 2 ? 1 : -1;
      leaf(context, x, base - height * (0.25 + index * 0.18), u * 0.3, u * 0.1, side * 1.1, look.accent, u * 0.02);
    }
    if (stage === 4) {
      for (const side of [-1, 1])
        blob(context, x + side * u * 0.16, base - height * 0.45, u * 0.06, u * 0.13, look.color, u * 0.02);
    }
  },
  // Kolba (np. kukurydza): wysoka łodyga z długimi liśćmi, w pełni kolba z boku.
  kolba(context, x, base, u, g, stage, look) {
    const height = u * (0.3 + 0.95 * g);
    line(context, u * 0.06, look.accent);
    context.beginPath();
    context.moveTo(x, base);
    context.lineTo(x, base - height);
    context.stroke();
    for (let index = 0; index < 2 + stage; index += 1) {
      const side = index % 2 ? 1 : -1;
      leaf(context, x, base - height * (0.15 + index * 0.15), u * 0.42, u * 0.07, side * 0.9, look.accent, u * 0.02);
    }
    if (stage === 4) blob(context, x + u * 0.12, base - height * 0.55, u * 0.08, u * 0.18, look.color, u * 0.025, 0.3);
  },
  // Dynia: dwa duże liście, od etapu 2 rosnąca dynia z bruzdą.
  dynia(context, x, base, u, g, stage, look) {
    for (const side of [-1, 1])
      leaf(context, x, base - u * 0.05, u * (0.2 + 0.3 * g), u * 0.14, side * 1.2, look.accent, u * 0.02);
    if (stage >= 2) {
      const radius = u * (0.12 + 0.24 * g);
      blob(context, x, base - radius * 0.85, radius * 1.15, radius * 0.85, look.color, u * 0.03);
      line(context, u * 0.025, look.accent);
      context.beginPath();
      context.moveTo(x, base - radius * 1.7);
      context.lineTo(x, base);
      context.stroke();
    }
  },
  // Kwiat: łodyżka z dwoma listkami, na etapie 3 pąk, w pełni pięć płatków i żółty środek.
  kwiat(context, x, base, u, g, stage, look) {
    const height = u * (0.2 + 0.6 * g);
    line(context, u * 0.04, look.accent);
    context.beginPath();
    context.moveTo(x, base);
    context.lineTo(x, base - height);
    context.stroke();
    for (const side of [-1, 1])
      leaf(context, x, base - height * 0.3, u * 0.22, u * 0.07, side * 0.9, look.accent, u * 0.02);
    if (stage === 3) blob(context, x, base - height, u * 0.07, u * 0.1, look.color, u * 0.02);
    if (stage === 4) {
      for (let index = 0; index < 5; index += 1) {
        const angle = (index / 5) * TAU;
        blob(
          context,
          x + Math.cos(angle) * u * 0.1,
          base - height + Math.sin(angle) * u * 0.1,
          u * 0.09,
          u * 0.09,
          look.color,
          u * 0.02,
        );
      }
      blob(context, x, base - height, u * 0.06, u * 0.06, "#f4c542", u * 0.015);
    }
  },
  // Rozeta (np. ananas): wachlarz wąskich liści, w pełni owoc z pióropuszem liści.
  rozeta(context, x, base, u, g, stage, look) {
    const count = 4 + stage;
    for (let index = 0; index < count; index += 1) {
      const angle = (index - (count - 1) / 2) * 0.42;
      leaf(context, x, base, u * (0.2 + 0.4 * g), u * 0.06, angle, look.accent, u * 0.02);
    }
    if (stage === 4) {
      blob(context, x, base - u * 0.28, u * 0.15, u * 0.22, look.color, u * 0.03);
      leaf(context, x, base - u * 0.48, u * 0.2, u * 0.05, 0, look.accent, u * 0.02);
    }
  },
  // Drzewko: pień i korona, od etapu 3 owoce (2, w pełni — 5).
  drzewko(context, x, base, u, g, stage, look) {
    const height = u * (0.3 + 0.7 * g);
    line(context, u * 0.08, "#8a5a3b");
    context.beginPath();
    context.moveTo(x, base);
    context.lineTo(x, base - height * 0.6);
    context.stroke();
    blob(context, x, base - height * 0.75, u * (0.12 + 0.35 * g), u * (0.1 + 0.28 * g), look.accent, u * 0.03);
    if (stage >= 3) {
      for (let index = 0; index < (stage === 4 ? 5 : 2); index += 1) {
        const angle = (index / 5) * TAU + 0.3;
        blob(
          context,
          x + Math.cos(angle) * u * 0.25 * g,
          base - height * 0.75 + Math.sin(angle) * u * 0.18 * g,
          u * 0.06,
          u * 0.07,
          look.color,
          u * 0.02,
        );
      }
    }
  },
  // Sowi słonecznik: środek kwiatu to sowia buzia (mruga).
  sowiSlonecznik(context, x, base, u, g, stage, look, blink) {
    const height = u * (0.25 + 0.85 * g);
    line(context, u * 0.05, "#3fae6a");
    context.beginPath();
    context.moveTo(x, base);
    context.lineTo(x, base - height);
    context.stroke();
    for (const side of [-1, 1])
      leaf(context, x, base - height * 0.35, u * 0.28, u * 0.09, side * 1, "#3fae6a", u * 0.02);
    if (stage < 3) return;
    const radius = u * (stage === 4 ? 0.2 : 0.12);
    for (let index = 0; index < 10; index += 1) {
      const angle = (index / 10) * TAU;
      blob(
        context,
        x + Math.cos(angle) * radius,
        base - height + Math.sin(angle) * radius,
        radius * 0.45,
        radius * 0.25,
        look.color,
        u * 0.015,
        angle,
      );
    }
    blob(context, x, base - height, radius * 0.8, radius * 0.8, look.accent, u * 0.02);
    if (stage === 4) eyes(context, x, base - height - radius * 0.15, radius * 0.22, blink);
  },
  // Kozi liść: liście jak główki kózek (białe, z różkami i oczkami).
  koziLisc(context, x, base, u, g, stage, look, blink) {
    const count = 1 + Math.min(4, stage);
    for (let index = 0; index < count; index += 1) {
      const angle = (index - (count - 1) / 2) * 0.55;
      const length = u * (0.25 + 0.4 * g);
      const tipX = x + Math.sin(angle) * length;
      const tipY = base - Math.cos(angle) * length;
      line(context, u * 0.03, look.color);
      context.beginPath();
      context.moveTo(x, base);
      context.lineTo(tipX, tipY);
      context.stroke();
      const head = u * (0.06 + 0.05 * g);
      line(context, u * 0.03, "#c9a47e");
      context.beginPath();
      context.moveTo(tipX - head * 0.6, tipY - head * 0.6);
      context.lineTo(tipX - head * 0.9, tipY - head * 1.4);
      context.moveTo(tipX + head * 0.6, tipY - head * 0.6);
      context.lineTo(tipX + head * 0.9, tipY - head * 1.4);
      context.stroke();
      blob(context, tipX, tipY, head, head * 0.9, look.accent, u * 0.02);
      if (stage >= 2) eyes(context, tipX, tipY - head * 0.1, head * 0.22, blink);
    }
  },
  // Humbakowiec: liście jak małe humbaki na wodzie; dojrzały tryska fontanną.
  humbakowiec(context, x, base, u, g, stage, look, blink) {
    blob(context, x, base - u * 0.05, u * 0.4, u * 0.1, "#5cc8e8", u * 0.02);
    const count = 1 + Math.min(3, stage);
    for (let index = 0; index < count; index += 1) {
      const dx = (index - (count - 1) / 2) * u * 0.22;
      const size = u * (0.08 + 0.06 * g);
      blob(context, x + dx, base - u * 0.12, size * 1.4, size * 0.7, look.color, u * 0.02);
      blob(context, x + dx - size * 1.5, base - u * 0.16, size * 0.4, size * 0.25, look.color, u * 0.015, 0.6);
      if (!blink) blob(context, x + dx + size * 0.7, base - u * 0.14, size * 0.12, size * 0.12, OUTLINE, 0);
    }
    if (stage === 4) {
      line(context, u * 0.03, "#dff5fb");
      context.beginPath();
      context.moveTo(x, base - u * 0.2);
      context.quadraticCurveTo(x - u * 0.1, base - u * 0.55, x - u * 0.18, base - u * 0.45);
      context.moveTo(x, base - u * 0.2);
      context.quadraticCurveTo(x + u * 0.1, base - u * 0.55, x + u * 0.18, base - u * 0.45);
      context.stroke();
    }
  },
  // Kokosowa palemka (P4b-2c, od Henia): wygięty pień w słoje, pióropusz liści, od etapu 3 — kokosy pod liśćmi.
  palemka(context, x, base, u, g, stage, look) {
    const height = u * (0.3 + 0.62 * g);
    const lean = u * 0.12 * g;
    const top = { x: x + lean, y: base - height };
    const trunk = () => {
      context.beginPath();
      context.moveTo(x, base);
      context.quadraticCurveTo(x - lean * 0.4, base - height * 0.55, top.x, top.y);
    };
    line(context, u * 0.11);
    trunk();
    context.stroke();
    line(context, u * 0.075, "#c98d5e");
    trunk();
    context.stroke();
    // Słoje pnia.
    line(context, u * 0.018, "#8a5a3b");
    context.beginPath();
    for (let step = 1; step < 5; step += 1) {
      const t = step / 5;
      const px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * (x - lean * 0.4) + t * t * top.x;
      const py = (1 - t) * (1 - t) * base + 2 * (1 - t) * t * (base - height * 0.55) + t * t * top.y;
      context.moveTo(px - u * 0.035, py);
      context.lineTo(px + u * 0.035, py - u * 0.01);
    }
    context.stroke();
    const fronds = Math.min(6, 2 + stage);
    const length = u * (0.16 + 0.36 * g);
    // Liście rozchylone na boki i lekko w dół (pióropusz) — żaden nie sterczy prosto w górę.
    for (let index = 0; index < fronds; index += 1) {
      const side = index % 2 ? 1 : -1;
      const angle = side * (0.55 + Math.floor(index / 2) * 0.55);
      leaf(context, top.x, top.y, length, u * 0.08, angle, look.accent, u * 0.02);
    }
    if (stage < 3) return;
    const nuts = stage === 4 ? 3 : 2;
    for (let index = 0; index < nuts; index += 1) {
      const dx = (index - (nuts - 1) / 2) * u * 0.1;
      blob(context, top.x + dx, top.y + u * 0.07, u * 0.065, u * 0.06, look.color, u * 0.02);
      blob(context, top.x + dx - u * 0.02, top.y + u * 0.05, u * 0.015, u * 0.012, "rgba(255, 255, 255, 0.8)", 0);
    }
  },
  // Kryształowy kwiat (P4b-2c, od Flory): łodyżka z dwoma listkami, pąk-kryształek, kwiat z pięciu przezroczystych
  // płatków-kryształków w różnych kolorach, różowy klejnot w środku; gotowy — iskierka.
  krysztalowyKwiat(context, x, base, u, g, stage, look) {
    const height = u * (0.2 + 0.55 * g);
    line(context, u * 0.04, "#3fae6a");
    context.beginPath();
    context.moveTo(x, base);
    context.lineTo(x, base - height);
    context.stroke();
    for (const side of [-1, 1])
      leaf(context, x, base - height * 0.3, u * 0.2, u * 0.06, side * 1.1, "#a6e8c9", u * 0.02);
    const gem = (gx, gy, r, angle, fill) => {
      context.save();
      context.translate(gx, gy);
      context.rotate(angle);
      context.beginPath();
      context.moveTo(0, -r);
      context.lineTo(r * 0.55, 0);
      context.lineTo(0, r * 0.7);
      context.lineTo(-r * 0.55, 0);
      context.closePath();
      context.globalAlpha = 0.85;
      context.fillStyle = fill;
      context.fill();
      context.globalAlpha = 1;
      line(context, u * 0.018);
      context.stroke();
      // Szlif — biała kreska.
      line(context, u * 0.012, "rgba(255, 255, 255, 0.9)");
      context.beginPath();
      context.moveTo(-r * 0.2, -r * 0.55);
      context.lineTo(r * 0.15, -r * 0.1);
      context.stroke();
      context.restore();
    };
    if (stage < 2) return;
    const cy = base - height;
    if (stage === 2) {
      gem(x, cy - u * 0.04, u * 0.09, 0, look.color);
      return;
    }
    const r = u * (stage === 4 ? 0.15 : 0.11);
    for (let index = 0; index < 5; index += 1) {
      const angle = (index / 5) * TAU;
      gem(x + Math.sin(angle) * r * 0.75, cy - Math.cos(angle) * r * 0.75, r, angle, CRYSTAL_PETALS[index]);
    }
    blob(context, x, cy, r * 0.3, r * 0.3, look.accent, u * 0.018);
    blob(context, x - r * 0.1, cy - r * 0.1, r * 0.08, r * 0.08, "#ffffff", 0);
    if (stage === 4) {
      // Iskierka obok kwiatu.
      context.beginPath();
      for (let index = 0; index < 8; index += 1) {
        const a = (index / 8) * TAU;
        const rr = index % 2 ? u * 0.018 : u * 0.05;
        context.lineTo(x + r * 1.5 + Math.cos(a) * rr, cy - r * 1.2 + Math.sin(a) * rr);
      }
      context.closePath();
      context.fillStyle = "#fff3a8";
      context.fill();
      line(context, u * 0.012);
      context.stroke();
    }
  },
  // Pisklęce pąki: pąki jak pisklęta w skorupkach.
  pisklecePaki(context, x, base, u, g, stage, look, blink) {
    const count = Math.max(1, Math.min(3, stage));
    for (let index = 0; index < count; index += 1) {
      const dx = (index - (count - 1) / 2) * u * 0.26;
      const height = u * (0.2 + 0.5 * g) * (index === 1 ? 1.15 : 1);
      line(context, u * 0.035, "#3fae6a");
      context.beginPath();
      context.moveTo(x, base);
      context.lineTo(x + dx, base - height);
      context.stroke();
      if (stage < 2) continue;
      const size = u * (stage === 4 ? 0.11 : 0.08);
      blob(context, x + dx, base - height - size * 0.4, size, size, look.accent, u * 0.02);
      if (stage >= 3) eyes(context, x + dx, base - height - size * 0.55, size * 0.22, blink);
      // Skorupka (zygzak) na dole pąka.
      context.beginPath();
      context.moveTo(x + dx - size * 1.1, base - height);
      for (let step = 0; step <= 4; step += 1)
        context.lineTo(x + dx - size * 1.1 + step * size * 0.55, base - height - (step % 2 ? size * 0.35 : 0));
      context.lineTo(x + dx + size * 1.1, base - height + size * 0.6);
      context.lineTo(x + dx - size * 1.1, base - height + size * 0.6);
      context.closePath();
      context.fillStyle = look.color;
      context.fill();
      line(context, u * 0.02);
      context.stroke();
    }
  },
};

/** Nasionko na grządce (etap 0): kopczyk i dwa ziarenka. */
function seedling(context, x, base, u) {
  blob(context, x, base - u * 0.03, u * 0.16, u * 0.07, "#8a5a3b", 0);
  blob(context, x - u * 0.05, base - u * 0.07, u * 0.03, u * 0.025, "#fff6e3", 0);
  blob(context, x + u * 0.05, base - u * 0.06, u * 0.03, u * 0.025, "#fff6e3", 0);
}

/** Gliniana doniczka roślin domowych: dolna krawędź DOKŁADNIE na `bottom` (uwaga D1a). → górna krawędź doniczki. */
export function paintPot(context, x, bottom, u) {
  const width = u * 0.46;
  const height = u * 0.32;
  const top = bottom - height;
  context.beginPath();
  context.moveTo(x - width / 2, top);
  context.lineTo(x + width / 2, top);
  context.lineTo(x + width * 0.38, bottom);
  context.lineTo(x - width * 0.38, bottom);
  context.closePath();
  context.fillStyle = "#e57a5c";
  context.fill();
  line(context, u * 0.025);
  context.stroke();
  context.fillStyle = "rgba(59, 47, 74, 0.18)";
  context.fillRect(x - width / 2, top, width, u * 0.05);
  return top;
}

/**
 * Rysuje roślinę `entry` na etapie 0–4 w pikselach: (x, base) — środek linii ziemi, `u` — kafelek w px. Rośliny domowe
 * stoją w doniczce (jej dno na `base`), roślina rośnie od górnej krawędzi doniczki.
 */
export function paintPlant(context, shapes, entry, stage, x, base, u, time = 0) {
  // Rośliny pola i ogrodu — grafiki F3 (render/art/plants.js); pozostałe (szklarnia, palmiarnia, staw, dom) — rysunki
  // Ogrodów albo rodziny Farmy (wnętrza — etap F4). Od etapu R5 (Analiza 12) nowe rośliny wnętrz też mają rysunek F3,
  // a domowe stoją w doniczce: rysunek F3 rośnie z jej górnej krawędzi, zmniejszony do POTTED kafelka.
  const farmBlink = isAnimated(entry) && time === 0;
  if (entry?.place === "dom" && hasArt(entry.id)) {
    const top = paintPot(context, x, base, u);
    paintFarmPlant(context, entry, stage, x, top + u * 0.02, u * POTTED, farmBlink);
    return;
  }
  if (paintFarmPlant(context, entry, stage, x, base, u, farmBlink)) return;
  if (entry?.place === "dom") base = paintPot(context, x, base, u);
  if (!entry || stage <= 0) {
    if (entry) seedling(context, x, base, u);
    else blob(context, x, base - u * 0.15, u * 0.08, u * 0.12, "#3fae6a", u * 0.02);
    return;
  }
  const look = entry.look;
  const blink = Boolean(look.owl) && blinking(time, entry.id.length * 0.37);
  if (look.shape && shapes[look.shape]) {
    const scale = (u / 82) * (0.55 + 0.45 * GROWTH[stage]);
    context.save();
    shapes[look.shape](look, x, base, scale, OGRODY_STAGE[stage], time);
    context.restore();
    return;
  }
  const draw = FAMILY_DRAW[look.family];
  if (!draw) return;
  context.save();
  draw(context, x, base, u, GROWTH[stage], stage, look, blink);
  context.restore();
}

/**
 * Czy wygląd rośliny zmienia się w czasie (mruganie, kołysanie) — wtedy jej obrazek rysuje się częściej. Mrugają
 * rośliny „sowie” i roślinki-zwierzątka z Zagrody (etap 4, Z1).
 */
export const isAnimated = (entry) => Boolean(entry?.look.owl) || entry?.category === "zagroda";

/**
 * Rysowanie roślin z pamięci: `draw(kontekst świata, roślina, etap, x, y, px na kafelek, czas)` — (x, y) to lewy
 * górny róg kafelka (jednostki świata). Obrazek ma CROP_BOX kafelków i stoi na linii ziemi kafelka.
 */
export function createCropPainter({
  createCanvas = (width, height) => Object.assign(document.createElement("canvas"), { width, height }),
  limit = 400,
} = {}) {
  const cache = new Map();
  let stats = { drawn: 0, cached: 0 };

  // Obrazek rośliny z pamięci (klucz: roślina, etap, gęstość, mrugnięcie); pełna pamięć — czyszczenie.
  function image(entry, stage, ppu, time) {
    const px = Math.max(8, Math.round(ppu));
    const blink = isAnimated(entry) && stage >= 2 && blinking(time, entry.id.length * 0.37);
    const key = `${entry?.id || "?"}|${stage}|${px}|${blink ? 1 : 0}`;
    let canvas = cache.get(key);
    if (!canvas) {
      if (cache.size >= limit) cache.clear();
      canvas = createCanvas(Math.ceil(px * CROP_BOX.width), Math.ceil(px * CROP_BOX.height));
      const context = canvas.getContext("2d");
      paintPlant(
        context,
        createPlantShapes(context),
        entry,
        stage,
        canvas.width / 2,
        canvas.height - px * CROP_BOX.base,
        px,
        blink ? 0 : 1,
      );
      cache.set(key, canvas);
      stats.drawn += 1;
    } else stats.cached += 1;
    return canvas;
  }

  return {
    draw(context, plantId, stage, x, y, ppu, time = 0) {
      const entry = plantById(plantId);
      const canvas = image(entry, stage, ppu, time);
      // Linia ziemi rośliny = 0,8 wysokości kafelka (grządka ma rządki niżej; we wnętrzach — deska parapetu).
      const left = x + 0.5 - CROP_BOX.width / 2;
      const top = y + GROUND_LINE + CROP_BOX.base - CROP_BOX.height;
      context.drawImage(canvas, left, top, CROP_BOX.width, CROP_BOX.height);
    },
    /**
     * Mrozy (Analiza 14, M1): Słomiany kapturek na grządce zamiast rośliny (roślina śpi pod nim) — (x, y) jak w `draw`;
     * `snow` — zimą z czapką śniegu. Obrazek z pamięci (klucz: gęstość, śnieg).
     */
    drawCover(context, x, y, ppu, snow = false) {
      const px = Math.max(8, Math.round(ppu));
      const key = `kapturek|${px}|${snow ? 1 : 0}`;
      let canvas = cache.get(key);
      if (!canvas) {
        if (cache.size >= limit) cache.clear();
        canvas = createCanvas(px, Math.ceil(px * COVER_BOX.height));
        const paint = canvas.getContext("2d");
        paint.save();
        paint.scale(px, px);
        drawStrawCover(paint, 0.5, COVER_BOX.base, COVER_BOX.size, { snow });
        paint.restore();
        cache.set(key, canvas);
        stats.drawn += 1;
      } else stats.cached += 1;
      context.drawImage(canvas, x, y + GROUND_LINE - COVER_BOX.base, 1, COVER_BOX.height);
    },
    /** Obrazek rośliny do arkuszy (dom, szklarnia, plecak): płótno w pikselach CSS. */
    canvasFor: (plantId, stage, px, time = 0) => image(plantById(plantId), stage, px, time),
    clear() {
      cache.clear();
    },
    stats: () => ({ ...stats, size: cache.size }),
    resetStats() {
      stats = { drawn: 0, cached: 0 };
    },
  };
}
