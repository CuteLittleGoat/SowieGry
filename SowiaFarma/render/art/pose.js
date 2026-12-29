// Sowia Farma — ruch postaci (prośba właściciela z 2026-12-23: „żeby NPC nie stali statycznie”): mieszkańcy Sowiogrodu,
// kózki dnia, wędrowni goście, goście na farmie, kózka-pomocnica i lekarze z przychodni oddychają, mrugają, kiwają
// główką, rozglądają się, machają, podskakują i drepczą w miejscu. Humbak Henio kołysze się na falach i puszcza
// fontannę.
//
// `residentPose` liczy pozę tylko z zegara gry i imienia (bez losowania i bez zapisu), w kilku stałych krokach — dzięki
// temu każda poza rysuje się raz do małego obrazka z pamięci (render/world.js), a w klatce jest jedno drawImage.
// Przesunięcia (`step`, `hop`) są poza obrazkiem: postać zostaje na swoim kafelku, więc stukanie działa bez zmian.
// Ograniczony ruch — zawsze `STILL`. Rysunki postaci: render/town.js, render/art/visitors.js, render/ground.js,
// render/art/clinic.js.
import { LINE, TAU, ell, hash, roundRect } from "./kit.js";

/**
 * Poza spoczynku. `breath` −1…1 — oddech, `blink` — zamknięte oczka, `tilt` −2…2 — przechylenie główki, `wave` 0–2 —
 * uniesione skrzydło (raciczka, łapka), `step` — przesunięcie w bok i `hop` — podskok (w kafelkach).
 */
export const STILL = Object.freeze({ breath: 0, blink: false, tilt: 0, wave: 0, step: 0, hop: 0 });

// Czynności na zmianę (każda trwa ACT_TIME sekund); „spokoj” częściej niż inne, żeby ulica nie była nerwowa.
export const ACTS = Object.freeze(["spokoj", "macha", "spokoj", "kiwa", "drepcze", "spokoj", "podskok", "rozglada"]);
export const ACT_TIME = 3.2;
// Najdalsze przesunięcie w bok przy dreptaniu i wysokość podskoku (kafelki).
export const STEP_MAX = 0.16;
export const HOP_MAX = 0.13;

// Liczba z imienia (każda postać ma swój rytm).
const seedOf = (id) => [...String(id)].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 9973, 7);

/** Czynność postaci `id` w chwili `time`: { act, phase 0…1, turn } — `near` (Sówka stoi obok): macha na powitanie. */
export function residentAct(id, time, near = false) {
  const seed = seedOf(id);
  const clock = Math.max(0, time) / ACT_TIME + (seed % 97) / 97;
  const turn = Math.floor(clock);
  const act = near ? "macha" : ACTS[Math.floor(hash(turn, seed, 91) * ACTS.length)];
  return { act, phase: clock - turn, turn };
}

/** Poza postaci `id` w chwili `time` (zegar gry w sekundach). */
export function residentPose(id, { time = 0, reducedMotion = false, near = false } = {}) {
  if (reducedMotion) return STILL;
  const seed = seedOf(id);
  const { act, phase, turn } = residentAct(id, time, near);
  const side = hash(turn, seed, 92) < 0.5 ? -1 : 1;
  const pose = { ...STILL };
  if (act === "spokoj") {
    pose.breath = Math.round(Math.sin(time * 2.4 + seed));
    pose.blink = (time + seed * 0.37) % 2.9 < 0.16;
  } else if (act === "macha") {
    // Trzy machnięcia i chwila odpoczynku.
    pose.wave = phase < 0.8 ? 1 + (Math.floor(phase * 10) % 2) : 0;
  } else if (act === "kiwa") pose.tilt = Math.round(Math.sin(phase * TAU * 2) * 2);
  else if (act === "rozglada") pose.tilt = phase < 0.42 ? side * 2 : phase < 0.52 || phase > 0.92 ? 0 : side * -2;
  else if (act === "drepcze") {
    pose.step = Math.sin(phase * Math.PI) * STEP_MAX * side;
    pose.hop = Math.abs(Math.sin(phase * Math.PI * 6)) * 0.035;
    pose.tilt = Math.floor(phase * 6) % 2 ? 1 : -1;
  } else if (act === "podskok" && phase < 0.6) {
    // Dwa radosne podskoki.
    pose.hop = Math.abs(Math.sin((phase / 0.6) * TAU)) * HOP_MAX;
    pose.wave = pose.hop > HOP_MAX * 0.4 ? 2 : 1;
  }
  return pose;
}

/** Klucz obrazka pozy (bez przesunięć — te są przy stawianiu obrazka). */
export const poseKey = (pose) => `${pose.breath}${pose.blink ? "z" : "o"}${pose.tilt}${pose.wave}`;

/** Fale i fontanna Henia: { bob — kołysanie (kafelki), spout 0…1 — wysokość fontanny, blink, wave — faza fal }. */
export function whalePose({ time = 0, reducedMotion = false } = {}) {
  if (reducedMotion) return { bob: 0, spout: 1, blink: false, drift: 0 };
  // Fontanna: co 5 sekund wielki plusk, poza tym mała kropelka.
  const breath = (time % 5) / 5;
  return {
    bob: Math.sin(time * 1.3) * 0.045,
    spout: breath < 0.5 ? 0.35 + 0.85 * Math.sin((breath / 0.5) * Math.PI) : 0.35,
    blink: time % 4.3 < 0.18,
    drift: Math.sin(time * 1.7) * 0.05,
  };
}

/** Tułów: rysuje `paint` z oddechem — lekko wyższy albo niższy, zaczepiony w stopach (x, y). */
export function withBreath(context, x, y, pose, paint) {
  if (!pose.breath) {
    paint();
    return;
  }
  context.save();
  context.translate(x, y);
  context.scale(1 - pose.breath * 0.012, 1 + pose.breath * 0.022);
  context.translate(-x, -y);
  paint();
  context.restore();
}

/** Główka: rysuje `paint` przechyloną wokół szyi (x, y). */
export function withTilt(context, x, y, pose, paint) {
  if (!pose.tilt) {
    paint();
    return;
  }
  context.save();
  context.translate(x, y);
  context.rotate(pose.tilt * 0.085);
  context.translate(-x, -y);
  paint();
  context.restore();
}

// Kąt machającej ręki (skrzydła, raciczki, łapki): 1 — w bok, 2 — wysoko.
const waveAngle = (pose) => -(pose.wave > 1 ? 2.35 : 1.75);

/**
 * Skrzydło sowy po stronie `side` (−1 lewe, 1 prawe) w kolorze `fill`: (x, y) — środek stóp, `s` — połowa rozmiaru.
 * Przy ciele odchylone na bok; w pozie `wave` prawe macha wokół barku.
 */
export function owlWing(context, x, y, s, side, pose, fill) {
  if (side < 0 || !pose.wave) {
    ell(context, x + side * s * 0.56, y - s * 0.62, s * 0.18, s * 0.4, fill, LINE, side * 0.25);
    return;
  }
  context.save();
  context.translate(x + s * 0.5, y - s * 0.86);
  context.rotate(waveAngle(pose));
  ell(context, 0, s * 0.32, s * 0.17, s * 0.4, fill);
  context.restore();
}

/** Uniesiona raciczka (macha w pozie `wave`): (x, y) — bark. */
export function goatHoof(context, x, y, s, pose) {
  context.save();
  context.translate(x, y);
  context.rotate(waveAngle(pose));
  roundRect(context, -s * 0.08, 0, s * 0.16, s * 0.46, s * 0.06, "#fffaf2", LINE * 0.8);
  roundRect(context, -s * 0.08, s * 0.36, s * 0.16, s * 0.12, s * 0.04, "#b99a78", LINE * 0.7);
  context.restore();
}
