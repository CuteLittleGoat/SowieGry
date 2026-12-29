// Sowi Pupil — „Pieśń humbaka” (Humbaczek, od Podlotka): palec prowadzi po fali z nutek, od lewej do prawej, a każda
// dotknięta nutka śpiewa — im wyżej, tym wyższy głos. Cztery zwrotki, bez pośpiechu. Wynik: zaśpiewane nutki.
import { blob, inkOval, oval } from "../zwierzak/rysunek.js";
import { group, move, near, waves } from "./rysuj.js";

const VERSES = 4;
const NOTES = 15;
const REACH = 30;
// Kształt zwrotki: [wysokość fali, ile fal, skręt].
const SHAPES = [
  [46, 1, 0],
  [56, 1.5, 0.12],
  [50, 2, -0.12],
  [64, 2.5, 0.1],
];

export function createSong(pole) {
  const { losuj } = pole;
  group(
    pole.tyl,
    `${[
      [40, 30, 5],
      [330, 60, 7],
      [366, 210, 5],
      [24, 230, 8],
      [220, 14, 4],
    ]
      .map(([x, y, r]) => oval(x, y, r, r, "#8fd3ee", 'opacity=".5"'))
      .join("")}${blob(waves(416, 14), "#2c5f8a")}`,
  );
  const path = group(pole.przod);
  const beads = Array.from({ length: NOTES }, () => ({ node: group(pole.przod), x: 0, y: 0, lit: false }));
  const guide = group(
    pole.przod,
    '<circle r="24" fill="none" stroke="#ffe08a" stroke-width="4" stroke-dasharray="7 7"/>',
  );
  let verse = 0;
  let next = 0;
  let sung = 0;
  let phase = "start";
  let clock = 0;
  let time = 0;
  pole.zwierzak.place({ x: 200, y: 424, scale: 0.68 });
  pole.wynik("0");

  function paint(bead) {
    bead.node.innerHTML = inkOval(0, 0, 11, 11, bead.lit ? "#ffe08a" : "#ffffff", 3.2);
  }

  function newVerse() {
    const [height, waves, tilt] = SHAPES[verse];
    const flip = losuj() < 0.5 ? -1 : 1;
    beads.forEach((bead, index) => {
      const share = index / (NOTES - 1);
      bead.x = 32 + share * 336;
      bead.y = 142 + Math.sin(share * waves * Math.PI * 2) * height * flip + (share - 0.5) * tilt * 260;
      bead.lit = false;
      paint(bead);
      move(bead.node, bead.x, bead.y);
    });
    // Gładka krzywa przez wszystkie nutki.
    const d = beads
      .map(({ x, y }, index) => {
        if (!index) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
        const before = beads[index - 1];
        const half = (x - before.x) / 2;
        return `C${(before.x + half).toFixed(1)} ${before.y.toFixed(1)} ${(x - half).toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ");
    path.innerHTML = `<path d="${d}" fill="none" stroke="#dff5fb" stroke-width="16" stroke-linecap="round" opacity=".55"/>`;
    next = 0;
    phase = "spiewa";
  }

  function sing(x, y) {
    if (phase !== "spiewa") return;
    pole.zwierzak.look((x - 200) / 140, -0.9);
    // Zwrotka zaczyna się z lewej, a potem można nutki omijać: zostają białe i nic się nie dzieje.
    for (let index = next; index < NOTES; index += 1) {
      const bead = beads[index];
      if (!near(x, y, bead.x, bead.y, REACH) || (!next && index > 3)) continue;
      next = index + 1;
      bead.lit = true;
      sung += 1;
      paint(bead);
      pole.wynik(String(sung));
      pole.dzwiek("nuta", { pitch: 0.62 + ((230 - bead.y) / 190) * 0.8, variation: false, volume: 0.8 });
      if (index % 3 === 0) pole.drobina("nutka", bead.x, bead.y - 14, { dy: -50 });
      break;
    }
    if (next >= NOTES || (x > 376 && next > NOTES / 2)) finishVerse();
  }

  function finishVerse() {
    phase = "refren";
    clock = 2;
    pole.zwierzak.play(verse % 2 ? "popis" : "radosc", { restart: true });
    pole.dzwiek("humbak-piesn", { pitch: 1 + verse * 0.08 });
    pole.wybuch(["nutka", "serce"], 200, 250, 8, 100);
    for (const bead of beads.filter(({ lit }) => lit)) bead.jump = 1;
  }

  return {
    pointer(type, x, y) {
      if (type === "down" || type === "move") sing(x, y);
    },
    update(dt) {
      time += dt;
      if (phase === "start") newVerse();
      const at = beads[Math.min(next, NOTES - 1)];
      guide.style.display = phase === "spiewa" ? "" : "none";
      move(guide, at.x, at.y, time * 40, 1 + Math.sin(time * 5) * 0.08);
      if (phase !== "refren") return;
      clock -= dt;
      beads.forEach((bead, index) => {
        if (bead.lit) move(bead.node, bead.x, bead.y - Math.max(0, Math.sin(time * 7 - index * 0.5)) * 14);
      });
      if (clock > 0) return;
      verse += 1;
      if (verse < VERSES) newVerse();
      else {
        phase = "koniec";
        pole.koniec({
          punkty: sung,
          tekst: `Zaśpiewane nutki: ${sung} z ${NOTES * VERSES}. Słychać było aż na drugim końcu oceanu.`,
        });
      }
    },
    test: () => ({ faza: phase, nutki: beads.map(({ x, y }) => ({ x, y })), zwrotka: verse }),
  };
}
