// Automatyczny gracz zabaw Sowiego Pupila (testy pupil-zabawy.spec.js): działa w przeglądarce, przesuwa czas gry
// przez `SowiPupil.step` i dotyka pola zdarzeniami palca. `miss` — celowo gra źle (sprawdza, że też się kończy).

/** Gra w zabawę `id` do końca. Zwraca { punkty, sekundy } albo { utknela: true, stan }. */
function playToEnd({ id, miss = false, limit = 200 }) {
  const api = window.SowiPupil;
  api.freeze(true);
  document.querySelector("[data-pobaw]").click();
  document.querySelector(`[data-zabawa="${id}"]`).click();
  const field = document.querySelector(".pupil-gra-pole");
  const send = (type, x, y) => {
    const box = document.querySelector("[data-scena]").getBoundingClientRect();
    const unit = box.width / 400;
    field.dispatchEvent(
      new PointerEvent(type, {
        pointerId: 7,
        clientX: box.left + x * unit,
        clientY: box.top + y * unit,
        bubbles: true,
      }),
    );
  };
  const tap = (x, y) => {
    send("pointerdown", x, y);
    send("pointerup", x, y);
  };
  let time = 0;
  const wait = (seconds) => {
    api.step(seconds, 1 / 60);
    time += seconds;
  };
  const game = () => api.game();
  const over = () => !game() || game().ended;
  let held = false;
  let sweep = 0;
  const players = {
    siano() {
      if (!sweep) send("pointerdown", 40, 285);
      sweep += 1;
      const row = Math.floor(sweep / 20) % 8;
      const along = (sweep % 20) / 19;
      send("pointermove", row % 2 ? 370 - along * 340 : 30 + along * 340, 282 + row * 20);
      wait(0.05);
    },
    skalki() {
      const side = miss ? 1 - game().nastepna : game().nastepna;
      tap(side ? 320 : 80, 200);
      wait(0.6);
    },
    szalik() {
      if (miss ? game().doUderzenia > 0.6 : game().doUderzenia < 0.03) tap(200, 200);
      wait(1 / 60);
    },
    akuku() {
      const { faza, lisc } = game();
      if (faza === "zgaduj") {
        if (miss) tap(lisc.x === 200 ? 92 : 200, lisc.y);
        tap(lisc.x, lisc.y);
      }
      wait(0.1);
    },
    echo() {
      const { faza, nastepne, pola } = game();
      if (faza === "gra") {
        const pad = pola[miss ? (nastepne + 1) % 4 : nastepne];
        tap(pad.x, pad.y);
      }
      wait(0.15);
    },
    lot() {
      const { y, cel, predkosc } = game();
      const want = !miss && y + predkosc * 0.25 > cel;
      if (want !== held) send(want ? "pointerdown" : "pointerup", 200, 200);
      held = want;
      wait(1 / 30);
    },
    banki() {
      if (!miss) for (const { x, y } of game().banki.slice(0, 1)) tap(x, y);
      wait(0.25);
    },
    pilka() {
      const { pilka, gwiazdka } = game();
      // Piłka goni fontannę, więc Humbaczek prowadzi ją powoli w stronę gwiazdki.
      const lead = Math.max(-24, Math.min(24, gwiazdka.x - pilka.x));
      send("pointermove", miss ? 60 : pilka.x + lead, 380);
      wait(1 / 30);
    },
    piesn() {
      const { faza, nutki } = game();
      if (faza === "spiewa") {
        send("pointerdown", nutki[0].x, nutki[0].y);
        for (const { x, y } of nutki) send("pointermove", x, miss ? y + 60 : y);
        if (miss) for (const { x, y } of nutki.slice(-9)) send("pointermove", x, y);
        send("pointerup", 390, 200);
      }
      wait(0.2);
    },
  };
  while (!over() && time < limit) players[id]();
  const last = game();
  return last?.ended ? { punkty: last.punkty, sekundy: Math.round(time) } : { utknela: true, stan: last };
}

module.exports = { playToEnd };
