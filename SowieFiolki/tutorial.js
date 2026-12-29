// Sowie Fiolki — samouczek: na pierwszej planszy ręka pokazuje dwa pierwsze ruchy (skąd, potem dokąd), a Sówka mówi
// jednym zdaniem, co zrobić. Dobry ruch podaje program rozwiązujący, więc samouczek działa na każdej planszy. Kto
// zrobi po swojemu, nic nie psuje — ręka pokazuje dalszy ciąg od nowego ustawienia. Używa go też finał eventu.

export const TUTORIAL_MOVES = 2;

/**
 * `next()` → dobry ruch `[skąd, dokąd]` albo null, `showHand(numer | -1)`, `say(zdanie)`, `isDone()` / `setDone()`.
 * → `start()`, `picked(numer)` (podniesiona fiolka), `dropped()` (odłożona), `poured()` (przelane; `true`, gdy samouczek
 * coś powiedział), `stop()`, `active()`.
 */
export function createTutorial({ isDone, setDone, next, showHand, say, moves = TUTORIAL_MOVES }) {
  let left = 0;
  let move = null;

  // Ręka na fiolce, z której przelać.
  function point() {
    move = next();
    if (!move) {
      stop();
      return;
    }
    showHand(move[0]);
    say(left === moves ? "Stuknij fiolkę, żeby ją podnieść." : "Jeszcze raz: podnieś fiolkę…");
  }

  function stop() {
    left = 0;
    move = null;
    showHand(-1);
  }

  return {
    start() {
      stop();
      if (isDone()) return;
      left = moves;
      point();
    },
    picked(index) {
      if (!left) return;
      // Inna fiolka niż pokazana: ręka znika, a gracz robi po swojemu.
      if (!move || index !== move[0]) {
        showHand(-1);
        say("Przelej na ten sam kolor albo do pustej fiolki.");
        return;
      }
      showHand(move[1]);
      say(
        left === moves
          ? "Teraz stuknij fiolkę, do której przelać: pustą albo z tym samym kolorem na górze."
          : "…i przelej ją tutaj.",
      );
    },
    dropped() {
      if (left) point();
    },
    poured() {
      if (!left) return false;
      left -= 1;
      if (left) {
        point();
        return true;
      }
      stop();
      setDone();
      say("Brawo! Dalej już umiesz. Pomylić się nie da: każdy ruch można cofnąć.");
      return true;
    },
    stop,
    active: () => left > 0,
  };
}
