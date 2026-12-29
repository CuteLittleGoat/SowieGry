// Sowa w Chmurach — przechylanie telefonu (czysta logika, testy jednostkowe): przechył ekranu w bok → docelowa
// prędkość sowy. Dane z `deviceorientation` (beta, gamma w stopniach) i obrotu ekranu (`screen.orientation.angle`).
// Przeciąganie palcem i klawiatura działają dalej (mają pierwszeństwo — `stepOwl`).
import { TILT } from "./config.js";

const RAD = Math.PI / 180;

/**
 * Prawdziwy przechył ekranu w bok (stopnie, dodatni — prawa krawędź ekranu w dół): kąt między poziomem a osią ekranu
 * „w prawo”, liczony z kierunku siły ciężkości w układzie telefonu (x: cos β · sin γ, y: −sin β). Samo `gamma` (do
 * 2026-12-29) przy telefonie trzymanym prawie pionowo pokazywało kilkanaście stopni przy obrocie o 2°, a za pionem
 * zmieniało znak — sowa sama leciała w bok (uwaga K16).
 */
export function sideAngle({ beta, gamma } = {}, angle = 0) {
  const right = Math.cos((beta ?? 0) * RAD) * Math.sin((gamma ?? 0) * RAD);
  const up = Math.sin((beta ?? 0) * RAD);
  const side =
    { 0: right, 90: up, 180: -right, 270: -up }[(((Math.round(angle / 90) * 90) % 360) + 360) % 360] ?? right;
  return Math.asin(Math.max(-1, Math.min(1, side))) / RAD;
}

/**
 * Docelowa prędkość w bok (m/s): martwa strefa `TILT.dead`°, pełna prędkość `TILT.speed` od `TILT.full`°, między
 * nimi liniowo; kąty powyżej 90° (telefon do góry nogami) przycięte.
 */
export function tiltSpeed(degrees) {
  const angle = Math.max(-90, Math.min(90, Number(degrees) || 0));
  const size = Math.abs(angle);
  if (size <= TILT.dead) return 0;
  const share = Math.min(1, (size - TILT.dead) / (TILT.full - TILT.dead));
  return Math.sign(angle) * share * TILT.speed;
}

/**
 * Sterowanie przechylaniem w locie. „Prosto” to pozycja telefonu z początku lotu (i z chwili powrotu po pauzie): średnia
 * z pierwszych `TILT.settle` s odczytów — stuknięcie w Start potrafi na moment przekrzywić telefon.
 */
export function createTiltSteering() {
  let angle = null; // ostatni odczyt (°); null — czujnik jeszcze nic nie przysłał
  let zero = 0;
  let count = 0;
  let left = TILT.settle;
  // Nowa pozycja „prosto” od najbliższych odczytów.
  function reset() {
    zero = 0;
    count = 0;
    left = TILT.settle;
  }
  return {
    reset,
    // Odczyt czujnika (zdarzenie `deviceorientation`) przy obrocie ekranu `screenAngle`.
    read(event, screenAngle) {
      angle = sideAngle(event, screenAngle);
    },
    // Przechylanie wyłączone: zapomina odczyt.
    clear() {
      angle = null;
      reset();
    },
    // Krok lotu: docelowa prędkość w bok (m/s) albo null (brak odczytu).
    step(dt) {
      if (angle === null) return null;
      if (left > 0) {
        left -= dt;
        count += 1;
        zero += (angle - zero) / count;
        return 0;
      }
      return tiltSpeed(angle - zero);
    },
    angle: () => angle,
    zero: () => zero,
  };
}
