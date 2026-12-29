// Sowi Pupil — „Piłka na fontannie” (Humbaczek, od Brzdąca): palec przesuwa Humbaczka, jego fontanna podbija piłkę,
// a piłka zbiera gwiazdki. Gdy spadnie, robi plusk i Humbaczek podrzuca ją znowu. Trwa 40 sekund, wynik: gwiazdki.
import { blob, line, shape } from "../zwierzak/rysunek.js";
import { group, move, near, plural, waves } from "./rysuj.js";

const TIME = 40;
const FLOOR = 344;
const BALL = 27;

export function createFountain(pole) {
  const { losuj, etap } = pole;
  // Czubek głowy Humbaczka — stąd tryska fontanna.
  pole.zwierzak.place({ x: 200, y: FLOOR + 74, scale: 0.6 });
  const top = pole.zwierzak.point(pole.zwierzak.art().kotwice.glowa).y;
  group(
    pole.tyl,
    `<circle cx="318" cy="46" r="30" fill="#ffe08a"/>${blob("M40 90 C24 90 26 68 44 70 C48 50 82 50 86 66 C102 58 118 72 110 90 Z M230 130 C218 130 220 114 234 116 C238 100 262 102 264 114 C278 108 288 120 282 130 Z", "#ffffff")}${blob(waves(330), "#8fd8ee")}`,
  );
  const water = group(pole.tyl);
  group(pole.przod, blob(waves(398), "#5cc8e8", 'opacity=".85"'));
  const star = group(
    pole.przod,
    shape(
      "M0 -20 L5.8 -6.6 L20 -5.4 L9.4 4 L12.6 18.6 L0 10.8 L-12.6 18.6 L-9.4 4 L-20 -5.4 L-5.8 -6.6 Z",
      "#f4c542",
      3,
    ),
  );
  const ball = group(
    pole.przod,
    `<circle r="${BALL}" fill="#ffffff" stroke="#3b2f4a" stroke-width="3.6"/><path d="M0 -${BALL} C-22 -10 -22 10 0 ${BALL} C22 10 22 -10 0 -${BALL} Z" fill="#ff6f91"/><circle r="${BALL}" fill="none" stroke="#3b2f4a" stroke-width="3.6"/>${line("M-16 -12 Q-10 -19 -3 -20", 3.6, "#ffffff")}`,
  );
  let time = TIME;
  let whale = 200;
  let want = 200;
  let x = 200;
  let y = top - 60;
  let vx = 0;
  let vy = 0;
  let turn = 0;
  let score = 0;
  let falls = 0;
  let phase = 0;
  let wet = 0;
  // Tu piłka unosi się na fontannie; gwiazdki są zawsze w zasięgu, także małego Humbaczka.
  const hover = top - 103;
  let target = { x: 256, y: hover - 20 };
  pole.wynik("0");
  pole.zwierzak.play("zabawa");

  function newStar() {
    // Zawsze po drugiej stronie, w zasięgu fontanny.
    const side = target.x > 200 ? -1 : 1;
    target = { x: 200 + side * (30 + losuj() * 90), y: hover - 50 + losuj() * 65 };
  }

  // Trzy strumyki fontanny; wysokość lekko faluje.
  function drawWater() {
    const height = 150 + Math.sin(phase * 7) * 8;
    const base = top + 14;
    water.innerHTML = `${line(`M${whale} ${base} V${base - height}`, 22, "#bfe9f7")}${line(`M${whale - 5} ${base} Q${whale - 8} ${base - height} ${whale - 34} ${base - height + 26} M${whale + 5} ${base} Q${whale + 8} ${base - height} ${whale + 34} ${base - height + 26}`, 8, "#bfe9f7")}${line(`M${whale - 3} ${base} V${base - height + 12}`, 5, "#ffffff")}`;
  }

  return {
    pointer(type, at) {
      if (type !== "up") want = Math.max(50, Math.min(350, at));
    },
    update(dt) {
      time -= dt;
      phase += dt;
      wet -= dt;
      whale += (want - whale) * (1 - Math.exp(-dt * 9));
      pole.zwierzak.place({
        x: whale,
        y: FLOOR + 74,
        scale: 0.6,
        turn: Math.max(-9, Math.min(9, (want - whale) * 0.12)),
      });
      pole.zwierzak.look((x - whale) / 80, -1);
      const off = x - whale;
      const level = top - 118 + Math.sin(phase * 2.2) * 26;
      if (Math.abs(off) < 50 && y > level - 40) {
        // W strumieniu: im głębiej, tym mocniej w górę; na boki piłka goni środek fontanny. Za szybki ruch ją gubi.
        vy += (-1500 * Math.min(1, Math.max(0, (y - level + 40) / 130)) - vy * 3.2) * dt;
        vx += (-off * [16, 16, 20, 24][etap] - vx * 3) * dt;
      }
      vy += 640 * dt;
      vx *= Math.exp(-dt * 0.5);
      x += vx * dt;
      y += vy * dt;
      turn += vx * dt * 2.4;
      if (x < BALL || x > 400 - BALL) {
        x = Math.max(BALL, Math.min(400 - BALL, x));
        vx *= -0.6;
      }
      if (y > FLOOR + 40) {
        falls += 1;
        wet = 0.5;
        pole.dzwiek("humbak-plusk", { pitch: 1.2 });
        pole.wybuch(["kropla", "banka"], x, FLOOR + 20, 8, 70);
        if (falls <= 2) pole.powiedz("Plusk! Nic nie szkodzi, piłka umie pływać.", { time: 1.8 });
        // Humbaczek podrzuca piłkę ogonem prosto na fontannę.
        y = FLOOR + 38;
        vy = -720;
        vx = (whale - x) * 1.15;
      }
      if (near(x, y, target.x, target.y, BALL + 26)) {
        score += 1;
        pole.wynik(String(score));
        pole.dzwiek("gwiazdka", { pitch: 0.9 + (score % 7) * 0.07 });
        pole.wybuch(["gwiazdka"], target.x, target.y, 6, 60);
        newStar();
      }
      drawWater();
      move(ball, x, y, turn);
      move(star, target.x, target.y + Math.sin(phase * 3) * 4, Math.sin(phase * 2) * 10);
      if (time <= 0)
        pole.koniec({
          punkty: score,
          tekst: `${score} ${plural(score, "gwiazdka", "gwiazdki", "gwiazdek")} w koszyczku. Wszyscy mokrzy, wszyscy zadowoleni.`,
        });
    },
    test: () => ({ pilka: { x, y }, gwiazdka: { ...target }, mokro: wet > 0 }),
  };
}
