// Generator dźwięków SowieGry: efekty i muzyka syntetyzowane w kodzie (własna twórczość, CC0),
// zapis do MP3 (@breezystack/lamejs) i manifestu assets/audio/audio.json.
// Uruchomienie: node scripts/make-audio.mjs (wynik jest w repozytorium; wynik jest powtarzalny — stałe ziarno).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Mp3Encoder } from "@breezystack/lamejs";

const SR = 44100;
const TAU = Math.PI * 2;
const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "audio");
const ONSET_THRESHOLD = 0.02;

// ---------- narzędzia ----------

// Powtarzalny generator liczb losowych (mulberry32) — ten sam wynik przy każdym uruchomieniu.
function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let random = mulberry32(2026);

// Liczba próbek dla czasu w sekundach (co najmniej 1); `buffer` — pusty bufor tej długości.
const samples = (seconds) => Math.max(1, Math.round(seconds * SR));
const buffer = (seconds) => new Float32Array(samples(seconds));
const NOTE_INDEX = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
// Częstotliwość nuty, np. note("A4") = 440, note("C#5"), note("Bb3").
function note(name) {
  const match = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  const semitone =
    NOTE_INDEX[match[1]] + (match[2] === "#" ? 1 : match[2] === "b" ? -1 : 0) + (Number(match[3]) - 4) * 12;
  return 440 * 2 ** (semitone / 12);
}

// Obwiednia ADSR (sekundy): atak liniowy, zanik wykładniczy do podtrzymania, wybrzmienie po czasie trwania.
function envelope(t, duration, { a = 0.005, d = 0.1, s = 0.6, r = 0.1 } = {}) {
  if (t < a) return t / a;
  const held = t < duration ? s + (1 - s) * Math.exp(-(t - a) / Math.max(d, 1e-4)) : 0;
  if (t < duration) return held;
  const atEnd = s + (1 - s) * Math.exp(-(duration - a) / Math.max(d, 1e-4));
  return atEnd * Math.exp(-(t - duration) / Math.max(r, 1e-4));
}

// Oscylator o ograniczonym paśmie (suma harmonicznych do połowy częstotliwości próbkowania — bez aliasingu).
function bandLimited(wave, phase, frequency) {
  if (wave === "sine") return Math.sin(TAU * phase);
  const limit = Math.min(40, Math.floor(SR / 2 / Math.max(frequency, 1)));
  let value = 0;
  for (let n = 1; n <= limit; n += 1) {
    if (wave === "square") {
      if (n % 2) value += Math.sin(TAU * phase * n) / n;
    } else if (wave === "saw") {
      value += Math.sin(TAU * phase * n) / n;
    } else if (wave === "triangle") {
      if (n % 2) value += ((n % 4 === 1 ? 1 : -1) * Math.sin(TAU * phase * n)) / (n * n);
    }
  }
  if (wave === "square") return (4 / Math.PI) * value;
  if (wave === "saw") return (2 / Math.PI) * value;
  return (8 / (Math.PI * Math.PI)) * value;
}

// Głos: fala, częstotliwość (liczba albo funkcja czasu), obwiednia, vibrato, filtr dolnoprzepustowy, panorama.
function voice(out, start, duration, options) {
  const {
    frequency,
    wave = "sine",
    env = {},
    gain = 0.5,
    vibrato = null,
    lowpass = null,
    pan = 0,
    harmonics = null,
  } = options;
  const release = env.r ?? 0.1;
  const total = samples(duration + release * 5);
  const first = samples(start);
  const channels = Array.isArray(out) ? out : [out];
  const panGains =
    channels.length === 2 ? [Math.cos(((pan + 1) * Math.PI) / 4), Math.sin(((pan + 1) * Math.PI) / 4)] : [1];
  let phase = random();
  let filtered = 0;
  for (let index = 0; index < total; index += 1) {
    const at = first + index;
    if (at >= channels[0].length) break;
    const t = index / SR;
    let f = typeof frequency === "function" ? frequency(t) : frequency;
    if (vibrato && t > (vibrato.delay || 0)) f *= 1 + vibrato.depth * Math.sin(TAU * vibrato.rate * t);
    phase += f / SR;
    let value;
    if (wave === "noise") value = random() * 2 - 1;
    else if (harmonics) {
      value = 0;
      for (const [n, amplitude] of harmonics) if (f * n < SR / 2) value += amplitude * Math.sin(TAU * phase * n);
    } else value = bandLimited(wave, phase, f);
    if (lowpass) {
      const cutoff = typeof lowpass === "function" ? lowpass(t) : lowpass;
      const alpha = 1 - Math.exp((-TAU * cutoff) / SR);
      filtered += alpha * (value - filtered);
      value = filtered;
    }
    const level = envelope(t, duration, env) * gain;
    if (level < 1e-5 && t > duration) break;
    channels.forEach((channel, c) => (channel[at] += value * level * panGains[c]));
  }
}

// Filtr pasmowy (biquad RBJ) — formanty głosów (hu-hu, meee, „pracu!”).
function bandpass(data, center, q = 4) {
  const w = (TAU * center) / SR;
  const alpha = Math.sin(w) / (2 * q);
  const a0 = 1 + alpha;
  const b0 = alpha / a0;
  const b2 = -alpha / a0;
  const a1 = (-2 * Math.cos(w)) / a0;
  const a2 = (1 - alpha) / a0;
  const result = new Float32Array(data.length);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let index = 0; index < data.length; index += 1) {
    const x = data[index];
    const y = b0 * x + b2 * x2 - a1 * y1 - a2 * y2;
    result[index] = y;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
  }
  return result;
}

// Filtr górnoprzepustowy pierwszego rzędu (`cutoff` w Hz) — nowy bufor.
function highpass(data, cutoff) {
  const alpha = Math.exp((-TAU * cutoff) / SR);
  const result = new Float32Array(data.length);
  let previousIn = 0;
  let previousOut = 0;
  for (let index = 0; index < data.length; index += 1) {
    previousOut = alpha * (previousOut + data[index] - previousIn);
    previousIn = data[index];
    result[index] = previousOut;
  }
  return result;
}

// Domiksowanie `source` do `target` od czasu `offset` (s) z głośnością `gain` (bez wychodzenia poza bufor).
function add(target, source, offset = 0, gain = 1) {
  const first = samples(offset);
  for (let index = 0; index < source.length && first + index < target.length; index += 1) {
    target[first + index] += source[index] * gain;
  }
  return target;
}

// Szum w obwiedni (plusk, szelest, werbel).
function noiseBurst(duration, { a = 0.002, d = 0.05, s = 0, r = 0.05, gain = 0.5, lowpass = null } = {}) {
  const out = buffer(duration + r * 5);
  voice(out, 0, duration, { wave: "noise", env: { a, d, s, r }, gain, lowpass });
  return out;
}

// Echo (linia opóźniająca ze sprzężeniem).
function echo(data, delay = 0.18, feedback = 0.35) {
  const offset = samples(delay);
  const result = new Float32Array(data.length + offset * 6);
  result.set(data);
  for (let index = offset; index < result.length; index += 1) result[index] += result[index - offset] * feedback;
  return result;
}

// Prosty pogłos (4 filtry grzebieniowe + 2 wszechprzepustowe, jak Schroeder).
function reverb(data, { size = 1, mix = 0.18 } = {}) {
  const combs = [1557, 1617, 1491, 1422].map((length) => Math.round(length * size));
  const tail = samples(1.2 * size);
  const wet = new Float32Array(data.length + tail);
  for (const length of combs) {
    const line = new Float32Array(length);
    let position = 0;
    let store = 0;
    for (let index = 0; index < wet.length; index += 1) {
      const input = index < data.length ? data[index] : 0;
      const output = line[position];
      store = output * 0.8 + store * 0.2;
      line[position] = input + store * 0.78;
      position = (position + 1) % length;
      wet[index] += output / combs.length;
    }
  }
  for (const length of [556, 441]) {
    const line = new Float32Array(length);
    let position = 0;
    for (let index = 0; index < wet.length; index += 1) {
      const input = wet[index];
      const buffered = line[position];
      wet[index] = -input + buffered;
      line[position] = input + buffered * 0.5;
      position = (position + 1) % length;
    }
  }
  const result = new Float32Array(wet.length);
  for (let index = 0; index < result.length; index += 1)
    result[index] = (index < data.length ? data[index] : 0) * (1 - mix) + wet[index] * mix;
  return result;
}

// Obcięcie ciszy na końcu (zostaje 10 ms zapasu).
function trimSilence(data, threshold = 1e-4) {
  let end = data.length;
  while (end > 1 && Math.abs(data[end - 1]) < threshold) end -= 1;
  return data.slice(0, Math.min(data.length, end + samples(0.01)));
}

// Normalizacja szczytu (domyślnie −1 dBFS) z miękkim obcięciem.
function normalize(data, peak = 0.89) {
  let max = 0;
  for (const value of data) max = Math.max(max, Math.abs(value));
  const scale = max > 0 ? peak / max : 1;
  for (let index = 0; index < data.length; index += 1)
    data[index] = Math.tanh(data[index] * scale * 1.1) / Math.tanh(1.1);
  return data;
}

// Krótkie wyciszenie końca (bez trzasku).
function fadeOut(data, seconds = 0.01) {
  const length = Math.min(data.length, samples(seconds));
  for (let index = 0; index < length; index += 1) data[data.length - 1 - index] *= index / length;
  return data;
}

// ---------- efekty (ok. 25) ----------

const glide =
  (from, to, time, curve = 1) =>
  (t) =>
    from + (to - from) * Math.min(1, (t / time) ** curve);

const EFFECTS = {
  skok: {
    label: "Skok",
    volume: 0.7,
    render() {
      const out = buffer(0.3);
      voice(out, 0, 0.12, {
        wave: "square",
        frequency: glide(280, 720, 0.12, 0.7),
        env: { a: 0.003, d: 0.08, s: 0.3, r: 0.05 },
        gain: 0.25,
        lowpass: 3500,
      });
      voice(out, 0, 0.12, {
        frequency: glide(280, 720, 0.12, 0.7),
        env: { a: 0.003, d: 0.1, s: 0.4, r: 0.05 },
        gain: 0.4,
      });
      return out;
    },
  },
  "podwojny-skok": {
    label: "Podwójny skok",
    volume: 0.7,
    render() {
      const out = buffer(0.4);
      voice(out, 0, 0.08, {
        wave: "square",
        frequency: glide(500, 900, 0.08),
        env: { a: 0.002, d: 0.05, s: 0.3, r: 0.03 },
        gain: 0.22,
        lowpass: 4000,
      });
      voice(out, 0.08, 0.12, {
        wave: "square",
        frequency: glide(700, 1300, 0.12),
        env: { a: 0.002, d: 0.08, s: 0.3, r: 0.05 },
        gain: 0.22,
        lowpass: 4500,
      });
      voice(out, 0.08, 0.15, { frequency: 2600, env: { a: 0.002, d: 0.06, s: 0, r: 0.08 }, gain: 0.12 });
      return out;
    },
  },
  szybowanie: {
    label: "Szybowanie (pętla)",
    volume: 0.35,
    loop: true,
    render() {
      // Pętla 2 s: szum pasmowy z wolnym „falowaniem”; zapętlenie bez szwu (renderowanie po okręgu).
      const length = samples(2);
      const noise = new Float32Array(length * 2);
      for (let index = 0; index < noise.length; index += 1) noise[index] = random() * 2 - 1;
      const band = bandpass(noise, 700, 0.9);
      const out = new Float32Array(length);
      for (let index = 0; index < length; index += 1) {
        const t = index / SR;
        const swell = 0.55 + 0.45 * Math.sin(TAU * 0.5 * t);
        // przenikanie drugiej kopii — koniec płynnie przechodzi w początek
        const mix = index / length;
        out[index] = (band[index + length] * (1 - mix) + band[index] * mix) * swell;
      }
      return out;
    },
  },
  slizg: {
    label: "Ślizg",
    volume: 0.6,
    render() {
      const out = buffer(0.45);
      voice(out, 0, 0.3, {
        wave: "noise",
        env: { a: 0.01, d: 0.3, s: 0.5, r: 0.1 },
        gain: 0.35,
        lowpass: glide(3000, 600, 0.35),
      });
      voice(out, 0, 0.25, { frequency: glide(300, 140, 0.25), env: { a: 0.01, d: 0.2, s: 0.3, r: 0.08 }, gain: 0.25 });
      return out;
    },
  },
  ladowanie: {
    label: "Lądowanie",
    volume: 0.6,
    render() {
      const out = buffer(0.25);
      voice(out, 0, 0.08, { frequency: glide(190, 55, 0.08), env: { a: 0.001, d: 0.06, s: 0.2, r: 0.05 }, gain: 0.8 });
      add(out, noiseBurst(0.03, { d: 0.02, gain: 0.25, lowpass: 1800 }));
      return out;
    },
  },
  lisc: {
    label: "Liść",
    volume: 0.55,
    maxVoices: 4,
    minGap: 0.03,
    render() {
      const out = buffer(0.35);
      voice(out, 0, 0.02, {
        frequency: note("E6"),
        env: { a: 0.001, d: 0.12, s: 0, r: 0.12 },
        gain: 0.5,
        harmonics: [
          [1, 1],
          [2, 0.25],
          [3, 0.08],
        ],
      });
      voice(out, 0.012, 0.02, { frequency: note("B6"), env: { a: 0.001, d: 0.08, s: 0, r: 0.1 }, gain: 0.2 });
      return out;
    },
  },
  "lisc-zloty": {
    label: "Złoty liść",
    volume: 0.6,
    render() {
      const out = buffer(0.7);
      [note("E6"), note("B6"), note("E7")].forEach((frequency, index) =>
        voice(out, index * 0.06, 0.03, {
          frequency,
          env: { a: 0.001, d: 0.2, s: 0, r: 0.25 },
          gain: 0.35,
          harmonics: [
            [1, 1],
            [2, 0.3],
            [3, 0.1],
          ],
        }),
      );
      add(
        out,
        noiseBurst(0.3, { a: 0.01, d: 0.2, gain: 0.05 }).map((value, index) => value * Math.sin(index / 30)),
        0.1,
      );
      return out;
    },
  },
  "lisc-teczowy": {
    label: "Tęczowy liść",
    volume: 0.65,
    render() {
      const out = buffer(1.0);
      ["C6", "E6", "G6", "C7", "E7"].forEach((name, index) =>
        voice(out, index * 0.05, 0.04, {
          frequency: note(name),
          env: { a: 0.001, d: 0.25, s: 0, r: 0.3 },
          gain: 0.3,
          harmonics: [
            [1, 1],
            [2, 0.3],
            [4, 0.1],
          ],
        }),
      );
      voice(out, 0.25, 0.3, {
        wave: "triangle",
        frequency: note("C7"),
        env: { a: 0.01, d: 0.3, s: 0.2, r: 0.3 },
        gain: 0.12,
        vibrato: { rate: 9, depth: 0.01 },
      });
      return out;
    },
  },
  "goraczka-start": {
    label: "Start Gorączki Monster",
    volume: 0.7,
    render() {
      const out = buffer(1.3);
      voice(out, 0, 0.5, {
        wave: "noise",
        env: { a: 0.3, d: 0.3, s: 0.6, r: 0.1 },
        gain: 0.25,
        lowpass: glide(400, 6000, 0.5),
      });
      for (const name of ["C5", "E5", "G5", "C6"]) {
        voice(out, 0.5, 0.35, {
          wave: "saw",
          frequency: note(name),
          env: { a: 0.005, d: 0.25, s: 0.4, r: 0.3 },
          gain: 0.12,
          lowpass: 3000,
        });
      }
      voice(out, 0.5, 0.2, { frequency: glide(140, 50, 0.15), env: { a: 0.001, d: 0.12, s: 0, r: 0.1 }, gain: 0.7 });
      return out;
    },
  },
  "trafienie-pracu": {
    label: "Trafienie przez Pracu („pracu!”)",
    volume: 0.7,
    render() {
      // Dwa piski „pra-cu!” z formantami (pisk dymka).
      const raw = buffer(0.5);
      voice(raw, 0, 0.12, {
        wave: "saw",
        frequency: glide(700, 1100, 0.1),
        env: { a: 0.005, d: 0.1, s: 0.6, r: 0.03 },
        gain: 0.5,
        vibrato: { rate: 30, depth: 0.03 },
      });
      voice(raw, 0.16, 0.16, {
        wave: "saw",
        frequency: glide(1000, 560, 0.16),
        env: { a: 0.005, d: 0.15, s: 0.5, r: 0.05 },
        gain: 0.5,
        vibrato: { rate: 30, depth: 0.03 },
      });
      const formant = add(bandpass(raw, 1300, 2.5), bandpass(raw, 2700, 4), 0, 0.6);
      return add(formant, noiseBurst(0.02, { gain: 0.2, lowpass: 5000 }));
    },
  },
  "trafienie-amic": {
    label: "Trafienie przez Amic (bonk)",
    volume: 0.7,
    render() {
      // Metaliczne „bonk”: składowe nieharmoniczne i niskie tąpnięcie.
      const out = buffer(0.8);
      for (const [frequency, gain, decay] of [
        [220, 0.5, 0.25],
        [563, 0.3, 0.2],
        [1130, 0.2, 0.12],
        [1790, 0.12, 0.08],
        [2650, 0.08, 0.05],
      ]) {
        voice(out, 0, 0.005, { frequency, env: { a: 0.001, d: decay, s: 0, r: decay }, gain });
      }
      voice(out, 0, 0.06, { frequency: glide(120, 60, 0.06), env: { a: 0.001, d: 0.05, s: 0.3, r: 0.06 }, gain: 0.6 });
      return out;
    },
  },
  "koza-meee": {
    label: "Kózka („meee”)",
    volume: 0.6,
    render() {
      // Beczenie: piła z szybkim drżeniem (18 Hz) i formantami „e”.
      const raw = buffer(0.8);
      voice(raw, 0, 0.5, {
        wave: "saw",
        frequency: glide(470, 400, 0.5),
        env: { a: 0.03, d: 0.4, s: 0.7, r: 0.1 },
        gain: 0.5,
        vibrato: { rate: 18, depth: 0.05 },
      });
      const tremolo = raw.map((value, index) => value * (0.7 + 0.3 * Math.sin((TAU * 18 * index) / SR)));
      return add(bandpass(tremolo, 600, 3), bandpass(tremolo, 2300, 5), 0, 0.8);
    },
  },
  "powerup-start": {
    label: "Start power-upu",
    volume: 0.6,
    render() {
      const out = buffer(0.6);
      ["C5", "E5", "G5", "C6", "E6"].forEach((name, index) =>
        voice(out, index * 0.05, 0.05, {
          wave: "square",
          frequency: note(name),
          env: { a: 0.002, d: 0.06, s: 0.4, r: 0.05 },
          gain: 0.16,
          lowpass: 5000,
        }),
      );
      return out;
    },
  },
  "powerup-koniec": {
    label: "Koniec power-upu",
    volume: 0.55,
    render() {
      const out = buffer(0.6);
      ["E6", "C6", "G5", "C5"].forEach((name, index) =>
        voice(out, index * 0.07, 0.06, {
          wave: "square",
          frequency: note(name),
          env: { a: 0.002, d: 0.06, s: 0.3, r: 0.06 },
          gain: 0.14,
          lowpass: 3500,
        }),
      );
      return out;
    },
  },
  "humbak-plusk": {
    label: "Plusk humbaka",
    volume: 0.7,
    render() {
      const out = buffer(1.2);
      add(out, noiseBurst(0.25, { a: 0.005, d: 0.25, s: 0.1, r: 0.3, gain: 0.6, lowpass: glide(5000, 900, 0.5) }));
      voice(out, 0, 0.1, { frequency: glide(160, 60, 0.1), env: { a: 0.002, d: 0.1, s: 0.2, r: 0.1 }, gain: 0.5 });
      // bąbelki: krótkie sinusy o rosnącej wysokości
      for (let index = 0; index < 9; index += 1) {
        const base = 500 + random() * 900;
        voice(out, 0.15 + random() * 0.6, 0.03, {
          frequency: glide(base, base * 1.8, 0.03),
          env: { a: 0.002, d: 0.03, s: 0, r: 0.03 },
          gain: 0.15,
        });
      }
      return out;
    },
  },
  "humbak-piesn": {
    label: "Zawołanie humbaka",
    volume: 0.6,
    render() {
      const raw = buffer(2.2);
      const contour = (t) =>
        t < 0.7 ? 300 + (520 - 300) * (t / 0.7) : 520 - (520 - 260) * Math.min(1, (t - 0.7) / 1.1);
      voice(raw, 0, 1.7, {
        frequency: contour,
        env: { a: 0.2, d: 1, s: 0.8, r: 0.3 },
        gain: 0.5,
        vibrato: { rate: 5, depth: 0.015, delay: 0.3 },
        harmonics: [
          [1, 1],
          [2, 0.35],
          [3, 0.12],
        ],
        lowpass: 1500,
      });
      return reverb(echo(raw, 0.22, 0.3), { size: 1.3, mix: 0.3 });
    },
  },
  "bonus-start": {
    label: "Start bonusu",
    volume: 0.7,
    render() {
      const out = buffer(1.4);
      [
        ["C5", 0],
        ["E5", 0.1],
        ["G5", 0.2],
        ["C6", 0.3],
      ].forEach(([name, at], index) =>
        voice(out, at, index === 3 ? 0.5 : 0.08, {
          wave: "square",
          frequency: note(name),
          env: { a: 0.003, d: 0.1, s: 0.5, r: 0.2 },
          gain: 0.14,
          lowpass: 4500,
          vibrato: index === 3 ? { rate: 6, depth: 0.01, delay: 0.1 } : null,
        }),
      );
      for (const name of ["C4", "G4", "E5"])
        voice(out, 0.3, 0.5, {
          wave: "triangle",
          frequency: note(name),
          env: { a: 0.01, d: 0.4, s: 0.4, r: 0.25 },
          gain: 0.15,
        });
      return out;
    },
  },
  zycie: {
    label: "Dodatkowe życie",
    volume: 0.65,
    render() {
      const out = buffer(0.9);
      ["G5", "C6", "E6", "G6"].forEach((name, index) =>
        voice(out, index * 0.09, 0.05, {
          frequency: note(name),
          env: { a: 0.002, d: 0.2, s: 0, r: 0.3 },
          gain: 0.35,
          harmonics: [
            [1, 1],
            [2, 0.4],
            [3, 0.15],
          ],
        }),
      );
      return out;
    },
  },
  rekord: {
    label: "Nowy rekord",
    volume: 0.7,
    render() {
      const out = buffer(2.0);
      [
        ["C5", 0, 0.1],
        ["E5", 0.12, 0.1],
        ["G5", 0.24, 0.1],
        ["C6", 0.36, 0.7],
      ].forEach(([name, at, length]) =>
        voice(out, at, length, {
          wave: "square",
          frequency: note(name),
          env: { a: 0.003, d: 0.15, s: 0.55, r: 0.3 },
          gain: 0.13,
          lowpass: 4000,
          vibrato: length > 0.5 ? { rate: 6, depth: 0.012, delay: 0.15 } : null,
        }),
      );
      for (const name of ["C4", "E4", "G4", "C5"])
        voice(out, 0.36, 0.7, {
          wave: "triangle",
          frequency: note(name),
          env: { a: 0.02, d: 0.5, s: 0.5, r: 0.4 },
          gain: 0.1,
        });
      for (let index = 0; index < 8; index += 1) {
        voice(out, 0.4 + index * 0.07, 0.02, {
          frequency: note("C7") * (1 + random() * 0.5),
          env: { a: 0.001, d: 0.08, s: 0, r: 0.1 },
          gain: 0.08,
        });
      }
      return out;
    },
  },
  klik: {
    label: "Kliknięcie",
    volume: 0.45,
    minGap: 0.03,
    render() {
      const out = buffer(0.08);
      voice(out, 0, 0.01, { frequency: glide(1800, 1100, 0.02), env: { a: 0.001, d: 0.02, s: 0, r: 0.02 }, gain: 0.5 });
      add(out, noiseBurst(0.004, { d: 0.004, gain: 0.15, lowpass: 6000 }));
      return out;
    },
  },
  zakup: {
    label: "Zakup",
    volume: 0.6,
    render() {
      const out = buffer(0.5);
      voice(out, 0, 0.06, {
        wave: "square",
        frequency: note("B5"),
        env: { a: 0.002, d: 0.05, s: 0.6, r: 0.02 },
        gain: 0.15,
        lowpass: 5000,
      });
      voice(out, 0.06, 0.2, {
        wave: "square",
        frequency: note("E6"),
        env: { a: 0.002, d: 0.15, s: 0.4, r: 0.15 },
        gain: 0.15,
        lowpass: 5000,
      });
      return out;
    },
  },
  polaczenie: {
    label: "Połączenie (merge)",
    volume: 0.6,
    render() {
      const out = buffer(0.6);
      voice(out, 0, 0.1, { frequency: glide(620, 300, 0.1), env: { a: 0.002, d: 0.08, s: 0.3, r: 0.05 }, gain: 0.5 });
      voice(out, 0.1, 0.03, {
        frequency: note("G6"),
        env: { a: 0.001, d: 0.2, s: 0, r: 0.25 },
        gain: 0.35,
        harmonics: [
          [1, 1],
          [2, 0.3],
        ],
      });
      voice(out, 0.14, 0.03, { frequency: note("D7"), env: { a: 0.001, d: 0.15, s: 0, r: 0.2 }, gain: 0.2 });
      return out;
    },
  },
  odliczanie: {
    label: "Odliczanie (3, 2, 1)",
    volume: 0.55,
    render() {
      const out = buffer(0.25);
      voice(out, 0, 0.1, {
        wave: "triangle",
        frequency: note("A5"),
        env: { a: 0.002, d: 0.1, s: 0.6, r: 0.05 },
        gain: 0.5,
      });
      return out;
    },
  },
  "odliczanie-start": {
    label: "Odliczanie — start",
    volume: 0.6,
    render() {
      const out = buffer(0.55);
      voice(out, 0, 0.3, {
        wave: "triangle",
        frequency: note("E6"),
        env: { a: 0.002, d: 0.2, s: 0.6, r: 0.12 },
        gain: 0.5,
      });
      voice(out, 0, 0.3, { frequency: note("E5"), env: { a: 0.002, d: 0.2, s: 0.5, r: 0.12 }, gain: 0.3 });
      return out;
    },
  },
  "koniec-gry": {
    label: "Koniec gry (smutne „hu-hu”)",
    volume: 0.7,
    render() {
      return hoots([
        [note("G4"), note("F4"), 0, 0.28],
        [note("E4"), note("C4"), 0.42, 0.42],
      ]);
    },
  },
  "hu-hu": {
    label: "Sowa „hu-hu!”",
    volume: 0.65,
    render() {
      return hoots([
        [note("A4"), note("A4"), 0, 0.2],
        [note("C5"), note("D5"), 0.3, 0.3],
      ]);
    },
  },
  // Sowia Farma (etap F8, Analiza 8 rozdz. 16.5): odgłosy farmy — gołąb, warchlaki, deszcz, ziewnięcie Sówki,
  // przekop, siew, zbiór i kołysanka nocy.
  gruchanie: {
    label: "Gołąb („gru-gru”)",
    volume: 0.45,
    render() {
      // Dwa niskie, okrągłe tony z formantem ok. 500 Hz i lekkim drżeniem gardła.
      const out = buffer(1.0);
      for (const [start, from, to, length] of [
        [0, 330, 300, 0.22],
        [0.3, 360, 280, 0.38],
      ]) {
        voice(out, start, length, {
          frequency: glide(from, to, length),
          env: { a: 0.04, d: 0.2, s: 0.7, r: 0.1 },
          gain: 0.5,
          harmonics: [
            [1, 1],
            [2, 0.35],
            [3, 0.12],
          ],
          vibrato: { rate: 22, depth: 0.03 },
        });
      }
      return reverb(add(bandpass(out, 500, 1.5), out, 0, 0.4), { size: 0.4, mix: 0.1 });
    },
  },
  chrumkanie: {
    label: "Warchlaki (chrumkanie)",
    volume: 0.5,
    render() {
      // Trzy krótkie chrząknięcia: piła z filtrem i formantem „o”, z odrobiną szumu.
      const raw = buffer(0.7);
      for (const [start, frequency] of [
        [0, 150],
        [0.18, 175],
        [0.34, 140],
      ]) {
        voice(raw, start, 0.09, {
          wave: "saw",
          frequency: glide(frequency, frequency * 1.3, 0.09),
          env: { a: 0.005, d: 0.06, s: 0.4, r: 0.04 },
          gain: 0.5,
          lowpass: 1200,
        });
        add(raw, noiseBurst(0.05, { d: 0.04, gain: 0.12, lowpass: 900 }), start);
      }
      return add(bandpass(raw, 450, 2), raw, 0, 0.3);
    },
  },
  // Zagroda Sowiej Farmy (etap 4, Z2 — Analiza 11, rozdz. 9): pogłaskanie roślinki i krótkie głosy roślinek-zwierzątek
  // przy zbiorze (chrumknięcie Boczkowca to `chrumkanie`).
  glaskanie: {
    label: "Pogłaskanie roślinki (cichy dzwoneczek z mruczeniem)",
    volume: 0.4,
    render() {
      // Miękkie „mrrr” (niski trójkąt z drżeniem) i dwa ciche dzwoneczki w górę.
      const out = buffer(0.7);
      voice(out, 0, 0.3, {
        wave: "triangle",
        frequency: glide(140, 165, 0.3),
        env: { a: 0.04, d: 0.2, s: 0.5, r: 0.1 },
        gain: 0.25,
        lowpass: 600,
        vibrato: { rate: 26, depth: 0.08 },
      });
      for (const [start, name] of [
        [0.05, "E6"],
        [0.17, "B6"],
      ])
        voice(out, start, 0.16, {
          frequency: note(name),
          env: { a: 0.004, d: 0.14, s: 0.2, r: 0.18 },
          gain: 0.22,
          harmonics: [
            [1, 1],
            [2.76, 0.18],
          ],
        });
      return reverb(out, { size: 0.5, mix: 0.15 });
    },
  },
  muu: {
    label: "Mlecz-krówka („muu” i dzwoneczek)",
    volume: 0.5,
    render() {
      // Krótkie, miękkie „muu”: piła z formantem „u” (ok. 350 Hz), potem dzwoneczek krówki.
      const raw = buffer(1.0);
      voice(raw, 0, 0.42, {
        wave: "saw",
        frequency: glide(210, 175, 0.42),
        env: { a: 0.06, d: 0.3, s: 0.7, r: 0.1 },
        gain: 0.5,
        lowpass: 900,
        vibrato: { rate: 6, depth: 0.02, delay: 0.1 },
      });
      const out = add(bandpass(raw, 350, 2), raw, 0, 0.25);
      voice(out, 0.48, 0.2, {
        frequency: note("G6"),
        env: { a: 0.002, d: 0.2, s: 0.15, r: 0.25 },
        gain: 0.25,
        harmonics: [
          [1, 1],
          [2.4, 0.3],
          [5.4, 0.08],
        ],
      });
      return out;
    },
  },
  koko: {
    label: "Kurkowy krzaczek („ko-ko”)",
    volume: 0.45,
    render() {
      // Dwa krótkie gdaknięcia: kwadrat z szybkim zjazdem i formantem „o”.
      const raw = buffer(0.45);
      for (const [start, frequency] of [
        [0, 520],
        [0.16, 600],
      ]) {
        voice(raw, start, 0.07, {
          wave: "square",
          frequency: glide(frequency, frequency * 0.75, 0.07),
          env: { a: 0.003, d: 0.05, s: 0.3, r: 0.03 },
          gain: 0.4,
          lowpass: 2200,
        });
      }
      return add(bandpass(raw, 800, 2.5), raw, 0, 0.3);
    },
  },
  bee: {
    label: "Wełnianka-owieczka („bee”)",
    volume: 0.45,
    render() {
      // Łagodniejsze i wyższe niż kózka: piła z drżeniem 11 Hz i formantem „e”.
      const raw = buffer(0.7);
      voice(raw, 0, 0.4, {
        wave: "saw",
        frequency: glide(560, 520, 0.4),
        env: { a: 0.04, d: 0.3, s: 0.6, r: 0.1 },
        gain: 0.45,
        vibrato: { rate: 11, depth: 0.04 },
        lowpass: 3000,
      });
      const tremolo = raw.map((value, index) => value * (0.75 + 0.25 * Math.sin((TAU * 11 * index) / SR)));
      return add(bandpass(tremolo, 700, 3), bandpass(tremolo, 2500, 5), 0, 0.6);
    },
  },
  kwa: {
    label: "Kaczeńczyk („kwa”)",
    volume: 0.45,
    render() {
      // Nosowe „kwa”: piła z szybkim zjazdem i wąskim formantem ok. 1200 Hz.
      const raw = buffer(0.4);
      voice(raw, 0, 0.13, {
        wave: "saw",
        frequency: glide(640, 470, 0.13),
        env: { a: 0.006, d: 0.1, s: 0.5, r: 0.05 },
        gain: 0.45,
      });
      return add(bandpass(raw, 1200, 4), bandpass(raw, 2600, 6), 0, 0.5);
    },
  },
  // Pralnia pod Bąbelkiem Sowiej Farmy (etap 4, PR7 — Analiza 10 rozdz. 7): bąbelki prania, szum bębna suszarki,
  // „psss” żelazka, tykanie sowy-robota i „fiu” wiatru, który porywa skarpetkę (dzyń kasy przy wydaniu to `zakup`).
  babelki: {
    label: "Bąbelki prania (balia i pralka)",
    volume: 0.4,
    render() {
      // Dziewięć bąbelków: krótkie sinusy z szybkim podjazdem w górę (pyk), w przypadkowych chwilach i wysokościach.
      const out = buffer(1.0);
      for (let bubble = 0; bubble < 9; bubble += 1) {
        const at = bubble ? 0.04 + random() * 0.7 : 0;
        const base = 380 + random() * 520;
        voice(out, at, 0.05, {
          frequency: glide(base, base * 2.4, 0.05, 0.6),
          env: { a: 0.002, d: 0.04, s: 0.1, r: 0.03 },
          gain: 0.3 + random() * 0.15,
        });
      }
      return reverb(out, { size: 0.4, mix: 0.12 });
    },
  },
  beben: {
    label: "Szum bębna suszarki",
    volume: 0.35,
    render() {
      // Bęben obraca się: przyciemniony szum z wahaniem głośności 2,5 Hz i niskie buczenie silniczka, wycisza się.
      const length = samples(1.2);
      const out = new Float32Array(length);
      let low = 0;
      for (let index = 0; index < length; index += 1) {
        const t = index / SR;
        low += 0.06 * (random() * 2 - 1 - low);
        const turn = 0.65 + 0.35 * Math.sin(TAU * 2.5 * t);
        const fade = Math.min(1, t / 0.12) * Math.min(1, (1.2 - t) / 0.35);
        out[index] = (low * 2.2 * turn + 0.18 * Math.sin(TAU * 95 * t) * (0.8 + 0.2 * turn)) * fade;
      }
      voice(out, 0.3, 0.02, {
        frequency: 1400,
        env: { a: 0.001, d: 0.02, s: 0, r: 0.02 },
        gain: 0.12,
      });
      return out;
    },
  },
  psss: {
    label: "„Psss” żelazka parowego",
    volume: 0.4,
    render() {
      // Para: szum z filtrem górnoprzepustowym i pasmem ok. 5 kHz, miękki atak i długie wybrzmienie.
      const raw = noiseBurst(0.35, { a: 0.03, d: 0.25, s: 0.35, r: 0.15, gain: 0.6 });
      return bandpass(highpass(raw, 2400), 5200, 0.8);
    },
  },
  tykanie: {
    label: "Tykanie sowy-robota (nakręcanie)",
    volume: 0.45,
    render() {
      // Sześć tyknięć „tik-tak” (na zmianę wyżej i niżej) z metalicznym kliknięciem, na końcu cichy dzyń sprężynki.
      const out = buffer(0.95);
      for (let tick = 0; tick < 6; tick += 1) {
        const at = tick * 0.12;
        const pitch = tick % 2 ? 2100 : 2900;
        voice(out, at, 0.012, {
          frequency: pitch,
          env: { a: 0.001, d: 0.012, s: 0, r: 0.012 },
          gain: 0.4,
          harmonics: [
            [1, 1],
            [2.7, 0.4],
          ],
        });
        add(out, bandpass(noiseBurst(0.01, { d: 0.008, gain: 0.3 }), 4200, 3), at);
      }
      voice(out, 0.74, 0.1, {
        frequency: note("E7"),
        env: { a: 0.002, d: 0.08, s: 0.15, r: 0.12 },
        gain: 0.18,
        harmonics: [
          [1, 1],
          [2.76, 0.2],
        ],
      });
      return out;
    },
  },
  fiu: {
    label: "„Fiu” — wiatr porywa skarpetkę",
    volume: 0.45,
    render() {
      // Gwizdnięcie w górę i w dół (sinus 900 → 2100 → 1300 Hz) na tle podmuchu (szum z pasmem wędrującym w górę).
      const out = buffer(0.8);
      voice(out, 0, 0.45, {
        frequency: (t) => (t < 0.18 ? 900 + (1200 * t) / 0.18 : 2100 - 800 * Math.min(1, (t - 0.18) / 0.27)),
        env: { a: 0.02, d: 0.25, s: 0.5, r: 0.12 },
        gain: 0.3,
      });
      const gust = noiseBurst(0.4, { a: 0.08, d: 0.2, s: 0.3, r: 0.15, gain: 0.5 });
      add(out, bandpass(gust, 1600, 1.2), 0, 0.5);
      return out;
    },
  },
  deszcz: {
    label: "Deszcz (pętla)",
    volume: 0.3,
    loop: true,
    render() {
      // Pętla 3 s: szum z filtrem górnoprzepustowym (szelest kropli) i pojedyncze „pac” kropel; zapętlenie przez
      // przenikanie dwóch kopii (jak szybowanie).
      const length = samples(3);
      const noise = new Float32Array(length * 2);
      for (let index = 0; index < noise.length; index += 1) noise[index] = random() * 2 - 1;
      const hiss = bandpass(highpass(noise, 1200), 3500, 0.7);
      for (let drop = 0; drop < 40; drop += 1) {
        const at = random() * (noise.length / SR - 0.05);
        const pitch = 1800 + random() * 2500;
        const tick = buffer(0.03);
        voice(tick, 0, 0.005, {
          frequency: glide(pitch, pitch * 0.6, 0.02),
          env: { a: 0.001, d: 0.01, s: 0, r: 0.01 },
          gain: 0.5,
        });
        add(hiss, tick, at, 0.4);
      }
      const out = new Float32Array(length);
      for (let index = 0; index < length; index += 1) {
        const mix = index / length;
        out[index] = hiss[index + length] * (1 - mix) + hiss[index] * mix;
      }
      return out;
    },
  },
  ziewniecie: {
    label: "Ziewnięcie Sówki",
    volume: 0.5,
    render() {
      // Długie „aaah” w dół: sinus z harmonicznymi przez formanty „a”, z oddechem.
      const raw = buffer(1.3);
      voice(raw, 0, 0.9, {
        frequency: glide(520, 250, 0.9),
        env: { a: 0.15, d: 0.5, s: 0.7, r: 0.25 },
        gain: 0.45,
        harmonics: [
          [1, 1],
          [2, 0.5],
          [3, 0.3],
          [4, 0.15],
        ],
        vibrato: { rate: 5, depth: 0.015, delay: 0.3 },
      });
      add(raw, noiseBurst(0.9, { a: 0.2, d: 0.5, s: 0.4, r: 0.2, gain: 0.12, lowpass: 2500 }));
      return reverb(add(bandpass(raw, 800, 2), bandpass(raw, 1200, 3), 0, 0.6), { size: 0.5, mix: 0.12 });
    },
  },
  przekop: {
    label: "Przekop (motyka)",
    volume: 0.55,
    maxVoices: 4,
    minGap: 0.04,
    render() {
      // Głuche „puk” ziemi: niski ton w dół i szum ziemi.
      const out = buffer(0.3);
      voice(out, 0, 0.06, { frequency: glide(140, 60, 0.06), env: { a: 0.001, d: 0.06, s: 0.2, r: 0.05 }, gain: 0.8 });
      add(out, noiseBurst(0.08, { d: 0.06, gain: 0.35, lowpass: 900 }));
      return out;
    },
  },
  siew: {
    label: "Siew (szelest nasion)",
    volume: 0.45,
    maxVoices: 4,
    minGap: 0.04,
    render() {
      // Krótki szelest: szum górnoprzepustowy z drżeniem (nasionka sypią się z garści).
      const out = highpass(noiseBurst(0.18, { a: 0.01, d: 0.12, s: 0.3, r: 0.06, gain: 0.5 }), 2500);
      return out.map((value, index) => value * (0.6 + 0.4 * Math.sin((TAU * 45 * index) / SR)));
    },
  },
  zbior: {
    label: "Zbiór („pop”)",
    volume: 0.55,
    maxVoices: 4,
    minGap: 0.04,
    render() {
      // „Pop” wyrwanej rośliny: szybki ton w górę i kliknięcie.
      const out = buffer(0.25);
      voice(out, 0, 0.05, { frequency: glide(380, 950, 0.05), env: { a: 0.001, d: 0.05, s: 0.1, r: 0.04 }, gain: 0.6 });
      add(out, noiseBurst(0.01, { d: 0.008, gain: 0.3 }));
      return out;
    },
  },
  kolysanka: {
    label: "Kołysanka nocy",
    volume: 0.5,
    render() {
      // Pozytywka: cztery dźwięki w dół (E6–C6–A5–G5) z pogłosem — noc na farmie.
      const out = buffer(2.6);
      ["E6", "C6", "A5", "G5", "C6"].forEach((name, index) =>
        voice(out, index * 0.38, 0.05, {
          frequency: note(name),
          env: { a: 0.002, d: 0.5, s: 0, r: 0.5 },
          gain: 0.3,
          harmonics: [
            [1, 1],
            [3, 0.2],
            [5.4, 0.06],
          ],
        }),
      );
      return reverb(out, { size: 1.2, mix: 0.3 });
    },
  },
  dzwonek: {
    label: "Dzwonek (zapowiedź Pracu)",
    volume: 0.55,
    render() {
      // Krótki dzwonek telefonu: dwa tony z drżeniem 20 Hz, dwa razy.
      const out = buffer(0.7);
      for (const at of [0, 0.3]) {
        for (const frequency of [1400, 1750]) {
          voice(out, at, 0.18, {
            frequency,
            env: { a: 0.003, d: 0.1, s: 0.6, r: 0.05 },
            gain: 0.18,
            vibrato: { rate: 20, depth: 0.004 },
          });
        }
      }
      return out.map((value, index) => value * (0.6 + 0.4 * Math.sin((TAU * 20 * index) / SR)));
    },
  },
  // ---------- Sowia Farma — kopalnia, walka i boss (etap K7, Analiza 9 rozdz. 9) ----------
  kilof: {
    label: "Kilof w kamień",
    volume: 0.5,
    maxVoices: 4,
    minGap: 0.04,
    render() {
      // Metaliczne „dzyń” (nieharmoniczne alikwoty jak stal) i głuche „puk” kamienia z szumem.
      const out = buffer(0.35);
      voice(out, 0, 0.02, {
        frequency: 1850,
        env: { a: 0.001, d: 0.09, s: 0, r: 0.08 },
        gain: 0.35,
        harmonics: [
          [1, 1],
          [2.76, 0.5],
          [5.4, 0.25],
          [8.9, 0.1],
        ],
      });
      voice(out, 0, 0.05, { frequency: glide(220, 90, 0.05), env: { a: 0.001, d: 0.05, s: 0.1, r: 0.04 }, gain: 0.6 });
      add(out, noiseBurst(0.06, { d: 0.04, gain: 0.4, lowpass: 2500 }));
      return out;
    },
  },
  kamien: {
    label: "Rozbity kamień",
    volume: 0.55,
    render() {
      // Kruszenie: niski „bum”, pięć coraz cichszych i ciemniejszych porcji szumu i cztery kamyczki („tik”).
      const out = buffer(0.6);
      voice(out, 0, 0.08, { frequency: glide(160, 55, 0.08), env: { a: 0.001, d: 0.08, s: 0.1, r: 0.06 }, gain: 0.7 });
      [0, 0.05, 0.11, 0.18, 0.27].forEach((at, index) =>
        add(out, noiseBurst(0.05, { d: 0.035, gain: 0.45 - index * 0.06, lowpass: 1800 - index * 200 }), at),
      );
      [0.14, 0.22, 0.31, 0.4].forEach((at, index) =>
        voice(out, at, 0.01, {
          frequency: 2400 + index * 370,
          env: { a: 0.001, d: 0.02, s: 0, r: 0.02 },
          gain: 0.12,
        }),
      );
      return out;
    },
  },
  krysztal: {
    label: "Kryształ („dzyń!”)",
    volume: 0.5,
    render() {
      // Szklane dzwoneczki w górę (E-dur: E6–G#6–H6–E7) z iskrą szumu i pogłosem.
      const out = buffer(1.2);
      ["E6", "G#6", "B6", "E7"].forEach((name, index) =>
        voice(out, index * 0.045, 0.02, {
          frequency: note(name),
          env: { a: 0.001, d: 0.35, s: 0, r: 0.3 },
          gain: 0.22,
          harmonics: [
            [1, 1],
            [2.4, 0.3],
            [5.1, 0.1],
          ],
        }),
      );
      add(out, highpass(noiseBurst(0.04, { d: 0.03, gain: 0.25 }), 5000));
      return reverb(out, { size: 0.9, mix: 0.3 });
    },
  },
  drewno: {
    label: "Kilof w drewno („tok”)",
    volume: 0.5,
    maxVoices: 4,
    minGap: 0.04,
    render() {
      // Drewniany „tok”: 520 Hz z alikwotami 2,3 i 4,1 (jak klocek) i krótki szum.
      const out = buffer(0.3);
      voice(out, 0, 0.03, {
        frequency: 520,
        env: { a: 0.001, d: 0.06, s: 0, r: 0.05 },
        gain: 0.5,
        harmonics: [
          [1, 1],
          [2.3, 0.35],
          [4.1, 0.12],
        ],
      });
      add(out, noiseBurst(0.03, { d: 0.02, gain: 0.25, lowpass: 1600 }));
      return out;
    },
  },
  machniecie: {
    label: "Machnięcie skrzydłem",
    volume: 0.45,
    maxVoices: 4,
    minGap: 0.05,
    render() {
      // „Fiu”: szum z filtrem otwierającym się 500 → 4000 Hz w 0,1 s, bez basu.
      const out = buffer(0.25);
      voice(out, 0, 0.1, {
        wave: "noise",
        env: { a: 0.03, d: 0.06, s: 0.3, r: 0.05 },
        gain: 0.7,
        lowpass: glide(500, 4000, 0.1),
      });
      return highpass(out, 350);
    },
  },
  gwiazdka: {
    label: "Gwiazdka („pyk”)",
    volume: 0.45,
    maxVoices: 4,
    minGap: 0.05,
    render() {
      // „Pyk” w górę (700 → 1500 Hz) i błysk E7.
      const out = buffer(0.4);
      voice(out, 0, 0.04, {
        frequency: glide(700, 1500, 0.04),
        env: { a: 0.001, d: 0.04, s: 0.1, r: 0.03 },
        gain: 0.45,
      });
      voice(out, 0.03, 0.02, {
        frequency: note("E7"),
        env: { a: 0.001, d: 0.12, s: 0, r: 0.1 },
        gain: 0.15,
        harmonics: [
          [1, 1],
          [2.7, 0.2],
        ],
      });
      return out;
    },
  },
  puf: {
    label: "Trafienie szkodnika („puf”)",
    volume: 0.4,
    maxVoices: 4,
    minGap: 0.04,
    render() {
      // Miękkie „puf” (poduszka): ton 300 → 140 Hz i ciemny szum.
      const out = buffer(0.25);
      voice(out, 0, 0.04, { frequency: glide(300, 140, 0.04), env: { a: 0.001, d: 0.04, s: 0.1, r: 0.03 }, gain: 0.5 });
      add(out, noiseBurst(0.07, { a: 0.003, d: 0.05, gain: 0.35, lowpass: 1500 }));
      return out;
    },
  },
  szelest: {
    label: "Szelest skrzydełek (szkodnik odlatuje)",
    volume: 0.4,
    maxVoices: 3,
    minGap: 0.08,
    render() {
      // Trzepot: jasny szum z drżeniem 24 Hz (uderzenia skrzydełek), coraz cichszy — odlatuje.
      const raw = highpass(noiseBurst(0.45, { a: 0.02, d: 0.3, s: 0.4, r: 0.1, gain: 0.6, lowpass: 5000 }), 900);
      return raw.map(
        (value, index) => value * (0.5 + 0.5 * Math.sin((TAU * 24 * index) / SR)) * (1 - (index / raw.length) * 0.6),
      );
    },
  },
  tupot: {
    label: "Tupot pajączków",
    volume: 0.35,
    maxVoices: 2,
    minGap: 0.3,
    render() {
      // Dziesięć drobnych „tik” co 0,04 s (co drugi lekko spóźniony), trzy wysokości na zmianę.
      const out = buffer(0.5);
      for (let index = 0; index < 10; index += 1)
        voice(out, index * 0.04 + (index % 2) * 0.008, 0.005, {
          frequency: 900 + (index % 3) * 260,
          env: { a: 0.001, d: 0.012, s: 0, r: 0.01 },
          gain: 0.3,
          harmonics: [
            [1, 1],
            [3.1, 0.3],
          ],
        });
      return out;
    },
  },
  au: {
    label: "Sówka oberwała („ojej”)",
    volume: 0.5,
    minGap: 0.2,
    render() {
      // Krótkie „uu” w dół: piła 780 → 470 Hz z drżeniem i formantami 750 i 1300 Hz.
      const raw = buffer(0.5);
      voice(raw, 0, 0.22, {
        wave: "saw",
        frequency: glide(780, 470, 0.22),
        env: { a: 0.01, d: 0.15, s: 0.5, r: 0.06 },
        gain: 0.45,
        vibrato: { rate: 14, depth: 0.03 },
      });
      return add(bandpass(raw, 750, 3), bandpass(raw, 1300, 5), 0, 0.5);
    },
  },
  lyk: {
    label: "Łyk mikstury („glug”)",
    volume: 0.5,
    render() {
      // Dwa bąbelki „glug” (180 → 420 Hz) i błysk C-dur na koniec.
      const out = buffer(0.8);
      [0, 0.17].forEach((at) =>
        voice(out, at, 0.08, {
          frequency: glide(180, 420, 0.08, 0.6),
          env: { a: 0.005, d: 0.07, s: 0.3, r: 0.04 },
          gain: 0.55,
        }),
      );
      ["C6", "E6", "G6"].forEach((name, index) =>
        voice(out, 0.36 + index * 0.06, 0.02, {
          frequency: note(name),
          env: { a: 0.001, d: 0.2, s: 0, r: 0.15 },
          gain: 0.16,
        }),
      );
      return out;
    },
  },
  przelanie: {
    label: "Przelanie płynu (Sowie Fiolki)",
    volume: 0.5,
    maxVoices: 2,
    render() {
      // Cichy szum strumyka i sześć bąbelków, każdy następny wyżej — jak napełniana fiolka.
      const out = buffer(0.55);
      add(out, noiseBurst(0.26, { a: 0.03, d: 0.2, s: 0.35, r: 0.05, gain: 0.12, lowpass: 1500 }));
      for (let index = 0; index < 6; index += 1) {
        const base = 380 + index * 95 + random() * 40;
        voice(out, 0.01 + index * 0.048 + random() * 0.008, 0.045, {
          frequency: glide(base, base * 1.55, 0.045),
          env: { a: 0.004, d: 0.04, s: 0.25, r: 0.025 },
          gain: 0.34,
        });
      }
      return out;
    },
  },
  korek: {
    label: "Korek w fiolce (Sowie Fiolki)",
    volume: 0.55,
    render() {
      // Krótkie „pyk” korka i szklany dzwoneczek (E7 i H7).
      const out = buffer(0.7);
      voice(out, 0, 0.03, { frequency: glide(900, 260, 0.03), env: { a: 0.001, d: 0.03, s: 0, r: 0.02 }, gain: 0.55 });
      add(out, noiseBurst(0.02, { a: 0.001, d: 0.015, s: 0, r: 0.01, gain: 0.25, lowpass: 3000 }));
      voice(out, 0.06, 0.03, { frequency: note("E7"), env: { a: 0.001, d: 0.22, s: 0, r: 0.25 }, gain: 0.24 });
      voice(out, 0.12, 0.03, { frequency: note("B7"), env: { a: 0.001, d: 0.18, s: 0, r: 0.22 }, gain: 0.13 });
      return out;
    },
  },
  swist: {
    label: "Ostrzeżenie (szkodnik zaraz uderzy)",
    volume: 0.4,
    minGap: 0.25,
    render() {
      // Rosnący gwizdek 700 → 1600 Hz z drżeniem.
      const out = buffer(0.45);
      voice(out, 0, 0.3, {
        frequency: glide(700, 1600, 0.3, 1.5),
        env: { a: 0.02, d: 0.2, s: 0.6, r: 0.06 },
        gain: 0.3,
        vibrato: { rate: 9, depth: 0.02 },
      });
      return out;
    },
  },
  "boss-faza": {
    label: "Boss zmienia fazę („buuu”)",
    volume: 0.5,
    render() {
      // Niski, zabawny róg: piła G3 → D3 i kwadrat D4 → A3 z filtrem, pogłos.
      const out = buffer(1.0);
      voice(out, 0, 0.6, {
        wave: "saw",
        frequency: glide(196, 147, 0.6),
        env: { a: 0.05, d: 0.3, s: 0.7, r: 0.15 },
        gain: 0.3,
        lowpass: 900,
        vibrato: { rate: 6, depth: 0.02 },
      });
      voice(out, 0, 0.6, {
        wave: "square",
        frequency: glide(294, 220, 0.6),
        env: { a: 0.05, d: 0.3, s: 0.6, r: 0.15 },
        gain: 0.12,
        lowpass: 1400,
      });
      return reverb(out, { size: 1, mix: 0.25 });
    },
  },
  umiejetnosc: {
    label: "Umiejętność klasy",
    volume: 0.45,
    render() {
      // Magiczny błysk: arpeggio A-dur w górę (A5–C#7) i jasny szum, pogłos.
      const out = buffer(0.9);
      ["A5", "C#6", "E6", "A6", "C#7"].forEach((name, index) =>
        voice(out, index * 0.05, 0.08, {
          frequency: note(name),
          env: { a: 0.003, d: 0.2, s: 0.2, r: 0.2 },
          gain: 0.15,
          harmonics: [
            [1, 1],
            [2, 0.3],
            [3, 0.1],
          ],
        }),
      );
      add(out, highpass(noiseBurst(0.35, { a: 0.05, d: 0.2, s: 0.3, r: 0.1, gain: 0.12 }), 6000));
      return reverb(out, { size: 0.8, mix: 0.25 });
    },
  },
  drabina: {
    label: "Drabina w dół (dżingiel)",
    volume: 0.5,
    render() {
      // Ksylofon po szczeblach w dół: E6–C6–A5–E5–A4 co 0,13 s, pogłos jak w korytarzu.
      const out = buffer(1.6);
      ["E6", "C6", "A5", "E5", "A4"].forEach((name, index) =>
        voice(out, index * 0.13, 0.03, {
          frequency: note(name),
          env: { a: 0.001, d: 0.25, s: 0, r: 0.2 },
          gain: 0.3,
          harmonics: [
            [1, 1],
            [4, 0.25],
            [9.2, 0.06],
          ],
        }),
      );
      return reverb(out, { size: 1.1, mix: 0.3 });
    },
  },
  skrzynka: {
    label: "Skrzynka otwarta (dżingiel)",
    volume: 0.5,
    render() {
      // Skrzypnięcie wieka (piła 140 → 260 Hz z drżeniem 30 Hz) i iskierki C-dur w górę.
      const out = buffer(1.4);
      voice(out, 0, 0.22, {
        wave: "saw",
        frequency: glide(140, 260, 0.22),
        env: { a: 0.01, d: 0.15, s: 0.5, r: 0.05 },
        gain: 0.18,
        lowpass: 1200,
        vibrato: { rate: 30, depth: 0.05 },
      });
      ["C6", "E6", "G6", "C7"].forEach((name, index) =>
        voice(out, 0.26 + index * 0.07, 0.03, {
          frequency: note(name),
          env: { a: 0.001, d: 0.3, s: 0, r: 0.25 },
          gain: 0.2,
          harmonics: [
            [1, 1],
            [3, 0.15],
          ],
        }),
      );
      return reverb(out, { size: 0.9, mix: 0.22 });
    },
  },
  "boss-wygrana": {
    label: "Wygrana z bossem (fanfara)",
    volume: 0.55,
    render() {
      // Fanfara: G5 ×3, C6, E6, G6 (kwadrat z filtrem) i akord C-dur pod ostatnią nutą.
      const out = buffer(2.6);
      for (const [name, at, length] of [
        ["G5", 0, 0.12],
        ["G5", 0.15, 0.12],
        ["G5", 0.3, 0.12],
        ["C6", 0.45, 0.35],
        ["E6", 0.85, 0.2],
        ["G6", 1.1, 0.7],
      ])
        voice(out, at, length, {
          wave: "square",
          frequency: note(name),
          env: { a: 0.005, d: 0.12, s: 0.6, r: 0.12 },
          gain: 0.14,
          lowpass: 3500,
          vibrato: { rate: 6, depth: 0.008, delay: 0.15 },
        });
      for (const name of ["C4", "E4", "G4", "C5"])
        voice(out, 1.1, 0.7, {
          wave: "triangle",
          frequency: note(name),
          env: { a: 0.01, d: 0.4, s: 0.5, r: 0.3 },
          gain: 0.12,
        });
      return reverb(out, { size: 1, mix: 0.2 });
    },
  },
  omdlenie: {
    label: "Omdlenie (Sówka mdleje)",
    volume: 0.5,
    render() {
      // Gwizdek w dół (1200 → 300 Hz) i trzy miękkie nuty E5–C5–A4 — smutno, ale łagodnie.
      const out = buffer(1.8);
      voice(out, 0, 0.9, {
        frequency: glide(1200, 300, 0.9, 0.8),
        env: { a: 0.02, d: 0.6, s: 0.6, r: 0.1 },
        gain: 0.3,
        vibrato: { rate: 7, depth: 0.02 },
      });
      ["E5", "C5", "A4"].forEach((name, index) =>
        voice(out, 0.95 + index * 0.18, 0.05, {
          frequency: note(name),
          env: { a: 0.002, d: 0.3, s: 0, r: 0.25 },
          gain: 0.25,
          harmonics: [
            [1, 1],
            [3, 0.2],
          ],
        }),
      );
      return reverb(out, { size: 1, mix: 0.25 });
    },
  },
  powierzchnia: {
    label: "Powrót na powierzchnię (dżingiel)",
    volume: 0.5,
    render() {
      // Jasne arpeggio C-dur w górę (C5–E6) i dwa ćwierknięcia ptaszków (2800 → 4200 Hz).
      const out = buffer(1.8);
      ["C5", "E5", "G5", "C6", "E6"].forEach((name, index) =>
        voice(out, index * 0.09, 0.05, {
          frequency: note(name),
          env: { a: 0.002, d: 0.3, s: 0.2, r: 0.25 },
          gain: 0.2,
          harmonics: [
            [1, 1],
            [2, 0.2],
            [3, 0.08],
          ],
        }),
      );
      [0.6, 0.75].forEach((at) =>
        voice(out, at, 0.06, {
          frequency: glide(2800, 4200, 0.06),
          env: { a: 0.002, d: 0.05, s: 0.2, r: 0.03 },
          gain: 0.12,
        }),
      );
      return reverb(out, { size: 0.9, mix: 0.2 });
    },
  },
  // Sowi Pupil (Analiza 17): opieka i zabawy ze zwierzątkiem.
  nuta: {
    label: "Nutka (pieśń humbaka, pudełko z melodyjką)",
    volume: 0.5,
    minGap: 0.04,
    maxVoices: 6,
    render() {
      // Miękka kalimba na C5: szybki atak, długie wybrzmienie i cichy wyższy składnik.
      const out = buffer(0.9);
      voice(out, 0, 0.05, {
        frequency: note("C5"),
        env: { a: 0.002, d: 0.45, s: 0, r: 0.3 },
        gain: 0.5,
        harmonics: [
          [1, 1],
          [3, 0.16],
          [5.4, 0.05],
        ],
      });
      return reverb(out, { size: 0.8, mix: 0.2 });
    },
  },
  chrup: {
    label: "Chrupanie smakołyka",
    volume: 0.5,
    render() {
      // Cztery chrupnięcia: krótkie wiązki szumu w paśmie 1,4–2,6 kHz, każda z kilku ziarenek.
      const out = buffer(1.5);
      [0, 0.34, 0.68, 1.02].forEach((at, index) => {
        for (let grain = 0; grain < 4; grain += 1) {
          const crack = noiseBurst(0.02, { a: 0.001, d: 0.018, s: 0, r: 0.012, gain: 0.9 - grain * 0.15 });
          add(out, bandpass(crack, 1400 + random() * 1200, 1.6), at + grain * (0.016 + random() * 0.012));
        }
        voice(out, at, 0.03, {
          frequency: 150 + (index % 2) * 25,
          env: { a: 0.002, d: 0.04, s: 0, r: 0.03 },
          gain: 0.16,
        });
      });
      return out;
    },
  },
  siorb: {
    label: "Siorbanie i mlaśnięcie",
    volume: 0.45,
    render() {
      // Wciągane powietrze: szum z pasmem jadącym w górę i bulgot, na końcu małe „mlask”.
      const out = buffer(1.1);
      const air = noiseBurst(0.5, { a: 0.12, d: 0.3, s: 0.6, r: 0.06, gain: 0.55 });
      add(out, bandpass(air, 1500, 2.4), 0, 0.8);
      add(out, bandpass(air, 2600, 3), 0.08, 0.5);
      for (let bubble = 0; bubble < 7; bubble += 1)
        voice(out, 0.05 + bubble * 0.065, 0.03, {
          frequency: glide(260 + random() * 120, 520 + random() * 200, 0.03),
          env: { a: 0.004, d: 0.03, s: 0.2, r: 0.02 },
          gain: 0.2,
        });
      voice(out, 0.72, 0.03, {
        frequency: glide(700, 260, 0.04),
        env: { a: 0.002, d: 0.05, s: 0, r: 0.03 },
        gain: 0.45,
      });
      return out;
    },
  },
  szczotka: {
    label: "Szczotka po futerku",
    volume: 0.35,
    minGap: 0.22,
    render() {
      // Jedno długie pociągnięcie: szum górą pasma z drobnym drżeniem włosia.
      const raw = noiseBurst(0.3, { a: 0.06, d: 0.2, s: 0.5, r: 0.08, gain: 0.5 });
      for (let index = 0; index < raw.length; index += 1) raw[index] *= 0.72 + 0.28 * Math.sin((TAU * 46 * index) / SR);
      return bandpass(highpass(raw, 1200), 3200, 0.9);
    },
  },
  piana: {
    label: "Pianka i bąbelki",
    volume: 0.4,
    minGap: 0.2,
    render() {
      // Miękkie „szszu” gąbki i pękające bąbelki: krótkie sinusy z podjazdem w górę.
      const out = buffer(0.5);
      add(out, bandpass(noiseBurst(0.22, { a: 0.05, d: 0.15, s: 0.4, r: 0.06, gain: 0.35 }), 1800, 1.1));
      for (let bubble = 0; bubble < 6; bubble += 1) {
        const from = 600 + random() * 700;
        voice(out, 0.04 + random() * 0.3, 0.02, {
          frequency: glide(from, from * 1.9, 0.025),
          env: { a: 0.002, d: 0.025, s: 0.1, r: 0.015 },
          gain: 0.3,
        });
      }
      return out;
    },
  },
  apsik: {
    label: "Kichnięcie zwierzątka",
    volume: 0.5,
    render() {
      // „A…” — cichy wdech w górę, potem „psik”: krótki szum i pisk w dół.
      const out = buffer(1.2);
      voice(out, 0, 0.4, {
        frequency: glide(420, 640, 0.4),
        env: { a: 0.12, d: 0.3, s: 0.6, r: 0.05 },
        gain: 0.16,
        harmonics: [
          [1, 1],
          [2, 0.4],
          [3, 0.15],
        ],
        vibrato: { rate: 9, depth: 0.02 },
      });
      add(out, highpass(noiseBurst(0.12, { a: 0.003, d: 0.1, s: 0.2, r: 0.05, gain: 0.8 }), 2200), 0.52);
      voice(out, 0.55, 0.12, {
        frequency: glide(1100, 520, 0.12),
        env: { a: 0.004, d: 0.12, s: 0.2, r: 0.05 },
        gain: 0.4,
        harmonics: [
          [1, 1],
          [2, 0.3],
        ],
      });
      return reverb(out, { size: 0.5, mix: 0.1 });
    },
  },
  czkawka: {
    label: "Czkawka („hup!”)",
    volume: 0.5,
    render() {
      // Dwa krótkie „hup”: skok wysokości w górę urwany w połowie.
      const out = buffer(0.9);
      for (const [at, base] of [
        [0, 330],
        [0.5, 380],
      ])
        voice(out, at, 0.07, {
          frequency: glide(base, base * 2.1, 0.07),
          env: { a: 0.004, d: 0.06, s: 0.5, r: 0.012 },
          gain: 0.5,
          harmonics: [
            [1, 1],
            [2, 0.35],
            [3, 0.1],
          ],
        });
      return out;
    },
  },
  fanfara: {
    label: "Mała fanfara (Wielki dzień, zdrowie, nowa sztuczka)",
    volume: 0.5,
    render() {
      // Cztery nuty pozytywki w górę (G4–C5–E5–G5) i dzwoneczkowy akord na końcu.
      const out = buffer(1.9);
      [
        ["G4", 0],
        ["C5", 0.13],
        ["E5", 0.26],
        ["G5", 0.42],
        ["C5", 0.62],
        ["E5", 0.62],
        ["C6", 0.62],
      ].forEach(([name, at], index) =>
        voice(out, at, index > 3 ? 0.3 : 0.08, {
          frequency: note(name),
          env: { a: 0.003, d: 0.4, s: 0.15, r: 0.35 },
          gain: 0.26,
          harmonics: [
            [1, 1],
            [2, 0.25],
            [3, 0.12],
            [5, 0.04],
          ],
        }),
      );
      return reverb(out, { size: 0.9, mix: 0.22 });
    },
  },
};

// Pohukiwanie sowy: sinus z oddechem, formant ok. 450 Hz; każde [od, do, start, długość].
function hoots(parts) {
  const out = buffer(1.4);
  for (const [from, to, start, length] of parts) {
    voice(out, start, length, {
      frequency: glide(from, to, length),
      env: { a: 0.05, d: 0.3, s: 0.8, r: 0.12 },
      gain: 0.55,
      harmonics: [
        [1, 1],
        [2, 0.15],
        [3, 0.05],
      ],
      vibrato: { rate: 6, depth: 0.01 },
    });
    const breath = noiseBurst(length, { a: 0.04, d: 0.2, s: 0.5, r: 0.1, gain: 0.25 });
    add(out, bandpass(breath, from * 1.1, 6), start, 0.5);
  }
  return reverb(out, { size: 0.8, mix: 0.15 });
}

// ---------- muzyka ----------

// Renderowanie „po okręgu”: to, co wybrzmiewa po końcu pętli, trafia na jej początek (pętla bez szwu).
function circular(length, render) {
  const extended = [new Float32Array(length + samples(4)), new Float32Array(length + samples(4))];
  render(extended);
  return extended.map((channel) => {
    const loop = channel.slice(0, length);
    for (let index = length; index < channel.length; index += 1) loop[(index - length) % length] += channel[index];
    return loop;
  });
}

// Perkusja stereo według 16-krokowego wzoru (`k` — stopa, `s` — werbel; hi-hat co drugi krok) przez `bars` taktów.
function drums(channels, beat, pattern, bars, { kick = 0.7, snare = 0.3, hat = 0.12 } = {}) {
  const kickSound = buffer(0.3);
  voice(kickSound, 0, 0.12, { frequency: glide(130, 45, 0.12), env: { a: 0.001, d: 0.12, s: 0.1, r: 0.08 }, gain: 1 });
  const snareSound = highpass(noiseBurst(0.12, { d: 0.08, gain: 0.8, lowpass: 7000 }), 900);
  voice(snareSound, 0, 0.04, { frequency: 190, env: { a: 0.001, d: 0.05, s: 0, r: 0.04 }, gain: 0.4 });
  const hatSound = highpass(noiseBurst(0.03, { d: 0.02, gain: 0.8 }), 6000);
  for (let bar = 0; bar < bars; bar += 1) {
    for (let step = 0; step < 16; step += 1) {
      const at = (bar * 16 + step) * (beat / 4);
      const symbol = pattern[step];
      const [left, right] = channels;
      if (symbol === "k") {
        add(left, kickSound, at, kick);
        add(right, kickSound, at, kick);
      } else if (symbol === "s") {
        add(left, snareSound, at, snare);
        add(right, snareSound, at, snare * 0.9);
      }
      if (step % 2 === 0) {
        add(left, hatSound, at, hat * (step % 4 === 0 ? 1 : 0.6));
        add(right, hatSound, at + 0.004, hat * 0.8);
      }
    }
  }
}

// Motyw menu: pogodny, 112 BPM, C-dur, 8 taktów (ok. 17 s).
function menuTheme() {
  const bpm = 112;
  const beat = 60 / bpm;
  const bars = 8;
  const length = samples(bars * 4 * beat);
  const chords = [
    ["C3", "C4", "E4", "G4"],
    ["A2", "A3", "C4", "E4"],
    ["F2", "F3", "A3", "C4"],
    ["G2", "G3", "B3", "D4"],
    ["C3", "C4", "E4", "G4"],
    ["A2", "A3", "C4", "E4"],
    ["F2", "F3", "A3", "C4"],
    ["G2", "G3", "B3", "D4"],
  ];
  // Melodia: [nuta, początek w ćwierćnutach, długość w ćwierćnutach].
  const melody = [
    ["E5", 0, 1],
    ["G5", 1, 1],
    ["A5", 2, 0.5],
    ["G5", 2.5, 0.5],
    ["E5", 3, 1],
    ["C5", 4, 1],
    ["D5", 5, 0.5],
    ["E5", 5.5, 0.5],
    ["C5", 6, 2],
    ["F5", 8, 1],
    ["A5", 9, 1],
    ["G5", 10, 0.5],
    ["F5", 10.5, 0.5],
    ["E5", 11, 1],
    ["D5", 12, 1.5],
    ["E5", 13.5, 0.5],
    ["D5", 14, 1],
    ["G4", 15, 1],
    ["E5", 16, 1],
    ["G5", 17, 1],
    ["C6", 18, 1],
    ["B5", 19, 0.5],
    ["A5", 19.5, 0.5],
    ["G5", 20, 1],
    ["E5", 21, 1],
    ["C5", 22, 2],
    ["F5", 24, 0.5],
    ["E5", 24.5, 0.5],
    ["D5", 25, 1],
    ["A5", 26, 1],
    ["G5", 27, 1],
    ["D5", 28, 1],
    ["E5", 29, 0.5],
    ["D5", 29.5, 0.5],
    ["C5", 30, 2],
  ];
  return circular(length, (channels) => {
    chords.forEach((chord, bar) => {
      const at = bar * 4 * beat;
      // bas: pół nuty prymy i kwinty
      const root = note(chord[0]);
      [0, 2].forEach((offset, index) =>
        voice(channels, at + offset * beat, beat * 1.6, {
          wave: "triangle",
          frequency: root * (index ? 1.5 : 1),
          env: { a: 0.005, d: 0.3, s: 0.5, r: 0.1 },
          gain: 0.32,
        }),
      );
      // akordy: marimba na „i” (ósemki 2 i 4)
      for (const step of [1, 3, 5, 7]) {
        chord.slice(1).forEach((name, index) =>
          voice(channels, at + step * (beat / 2), 0.05, {
            frequency: note(name),
            env: { a: 0.002, d: 0.25, s: 0, r: 0.25 },
            gain: 0.09,
            harmonics: [
              [1, 1],
              [4, 0.15],
            ],
            pan: (index - 1) * 0.4,
          }),
        );
      }
    });
    for (const [name, start, length] of melody) {
      voice(channels, start * beat, length * beat * 0.9, {
        wave: "square",
        frequency: note(name),
        env: { a: 0.01, d: 0.2, s: 0.5, r: 0.12 },
        gain: 0.11,
        lowpass: 2600,
        vibrato: { rate: 5.5, depth: 0.008, delay: 0.15 },
        pan: 0.1,
      });
      voice(channels, start * beat, 0.05, {
        frequency: note(name) * 2,
        env: { a: 0.002, d: 0.12, s: 0, r: 0.12 },
        gain: 0.05,
        pan: -0.2,
      });
    }
    drums(channels, beat, ["k", "", "", "", "s", "", "", "", "k", "", "k", "", "s", "", "", ""], bars, {
      kick: 0.55,
      snare: 0.18,
      hat: 0.07,
    });
  });
}

// Motyw Sowiej Ucieczki: bieg, 125 BPM, G-dur (G–e–C–D), 8 taktów (ok. 15 s): bas ósemkami z oktawą na „i”,
// krótkie akordy marimby, skoczna melodia i perkusja z dodatkowym uderzeniem stopy (napęd biegu).
function runTheme() {
  const bpm = 125;
  const beat = 60 / bpm;
  const bars = 8;
  const length = samples(bars * 4 * beat);
  const chords = [
    ["G2", "G3", "B3", "D4"],
    ["E2", "E3", "G3", "B3"],
    ["C3", "C4", "E4", "G4"],
    ["D3", "D4", "F#4", "A4"],
    ["G2", "G3", "B3", "D4"],
    ["E2", "E3", "G3", "B3"],
    ["C3", "C4", "E4", "G4"],
    ["D3", "D4", "F#4", "A4"],
  ];
  // Melodia: [nuta, początek w ćwierćnutach, długość w ćwierćnutach].
  const melody = [
    ["B4", 0, 0.5],
    ["D5", 0.5, 0.5],
    ["G5", 1, 1],
    ["F#5", 2, 0.5],
    ["G5", 2.5, 0.5],
    ["D5", 3, 1],
    ["E5", 4, 0.5],
    ["G5", 4.5, 0.5],
    ["B5", 5, 1],
    ["A5", 6, 0.5],
    ["G5", 6.5, 0.5],
    ["E5", 7, 1],
    ["C5", 8, 0.5],
    ["E5", 8.5, 0.5],
    ["G5", 9, 1],
    ["A5", 10, 0.5],
    ["G5", 10.5, 0.5],
    ["E5", 11, 1],
    ["D5", 12, 1],
    ["F#5", 13, 0.5],
    ["A5", 13.5, 0.5],
    ["D6", 14, 1.5],
    ["C6", 15.5, 0.5],
    ["B5", 16, 0.5],
    ["A5", 16.5, 0.5],
    ["G5", 17, 1],
    ["D5", 18, 0.5],
    ["G5", 18.5, 0.5],
    ["B5", 19, 1],
    ["G5", 20, 0.5],
    ["E5", 20.5, 0.5],
    ["B4", 21, 1],
    ["E5", 22, 0.5],
    ["F#5", 22.5, 0.5],
    ["G5", 23, 1],
    ["E5", 24, 0.5],
    ["G5", 24.5, 0.5],
    ["C6", 25, 1],
    ["B5", 26, 0.5],
    ["A5", 26.5, 0.5],
    ["G5", 27, 1],
    ["A5", 28, 1],
    ["F#5", 29, 0.5],
    ["E5", 29.5, 0.5],
    ["D5", 30, 1],
    ["A4", 31, 1],
  ];
  return circular(length, (channels) => {
    chords.forEach((chord, bar) => {
      const at = bar * 4 * beat;
      const root = note(chord[0]);
      // bas: ósemki prymy, na „i” oktawa wyżej
      for (let step = 0; step < 8; step += 1) {
        voice(channels, at + step * (beat / 2), beat * 0.4, {
          wave: "triangle",
          frequency: root * (step % 2 ? 2 : 1),
          env: { a: 0.004, d: 0.12, s: 0.4, r: 0.06 },
          gain: step % 2 ? 0.18 : 0.3,
        });
      }
      // akordy: krótka marimba na „i” (ósemki 2, 4, 6, 8)
      for (const step of [1, 3, 5, 7]) {
        chord.slice(1).forEach((name, index) =>
          voice(channels, at + step * (beat / 2), 0.04, {
            frequency: note(name),
            env: { a: 0.002, d: 0.18, s: 0, r: 0.18 },
            gain: 0.08,
            harmonics: [
              [1, 1],
              [4, 0.15],
            ],
            pan: (index - 1) * 0.4,
          }),
        );
      }
    });
    for (const [name, start, length] of melody) {
      voice(channels, start * beat, length * beat * 0.85, {
        wave: "square",
        frequency: note(name),
        env: { a: 0.008, d: 0.15, s: 0.45, r: 0.08 },
        gain: 0.1,
        lowpass: 3000,
        vibrato: { rate: 6, depth: 0.006, delay: 0.12 },
        pan: 0.1,
      });
      voice(channels, start * beat, 0.04, {
        frequency: note(name) * 2,
        env: { a: 0.002, d: 0.1, s: 0, r: 0.1 },
        gain: 0.045,
        pan: -0.2,
      });
    }
    drums(channels, beat, ["k", "", "", "", "s", "", "", "k", "k", "", "", "", "s", "", "k", ""], bars, {
      kick: 0.6,
      snare: 0.22,
      hat: 0.09,
    });
  });
}

// Motywy plansz Sowich Torów (E5e): wspólny układ jak motyw Sowiej Ucieczki — bas, marimba na „i”, melodia
// z dzwoneczkiem oktawę wyżej i perkusja; każda plansza ma własne tempo, tonację, barwę melodii i rytm.
// `bars` — melodia w taktach: [nuta | "-" (pauza), długość w ćwierćnutach], każdy takt = 4 ćwierćnuty.
// `pluck` (K7) — krótkie szarpnięcie zamiast trzymanej nuty (pizzicato); `harmonics` (K7) — barwa melodii z alikwotów
// (organy-zabawki); `after(channels, beat)` (K7) — dodatkowe głosy w tej samej pętli. Bez nich motyw jak dawniej.
function stageTheme({
  bpm,
  chords,
  bars,
  lead,
  leadGain = 0.1,
  lowpass = 3000,
  bass = "eighths",
  drums: kit,
  pluck = false,
  harmonics = null,
  after = null,
}) {
  const beat = 60 / bpm;
  const length = samples(chords.length * 4 * beat);
  const melody = [];
  bars.forEach((bar, index) => {
    let at = index * 4;
    for (const [name, duration] of bar) {
      if (name !== "-") melody.push([name, at, duration]);
      at += duration;
    }
    if (Math.abs(at - (index + 1) * 4) > 1e-9) throw new Error(`Motyw planszy, takt ${index + 1}: zła długość`);
  });
  return circular(length, (channels) => {
    chords.forEach((chord, bar) => {
      const at = bar * 4 * beat;
      const root = note(chord[0]);
      if (bass === "eighths") {
        for (let step = 0; step < 8; step += 1) {
          voice(channels, at + step * (beat / 2), beat * 0.4, {
            wave: "triangle",
            frequency: root * (step % 2 ? 2 : 1),
            env: { a: 0.004, d: 0.12, s: 0.4, r: 0.06 },
            gain: step % 2 ? 0.17 : 0.28,
          });
        }
      } else {
        [0, 2].forEach((offset, index) =>
          voice(channels, at + offset * beat, beat * 1.6, {
            wave: "triangle",
            frequency: root * (index ? 1.5 : 1),
            env: { a: 0.005, d: 0.3, s: 0.5, r: 0.1 },
            gain: 0.3,
          }),
        );
      }
      for (const step of [1, 3, 5, 7]) {
        chord.slice(1).forEach((name, index) =>
          voice(channels, at + step * (beat / 2), 0.04, {
            frequency: note(name),
            env: { a: 0.002, d: 0.2, s: 0, r: 0.2 },
            gain: 0.075,
            harmonics: [
              [1, 1],
              [4, 0.15],
            ],
            pan: (index - 1) * 0.4,
          }),
        );
      }
    });
    for (const [name, start, duration] of melody) {
      voice(channels, start * beat, pluck ? 0.03 : duration * beat * 0.85, {
        wave: lead,
        frequency: note(name),
        env: pluck ? { a: 0.002, d: 0.12, s: 0, r: 0.1 } : { a: 0.008, d: 0.15, s: 0.45, r: 0.08 },
        gain: leadGain,
        lowpass,
        vibrato: { rate: 6, depth: lead === "sine" ? 0.01 : 0.006, delay: 0.12 },
        pan: 0.1,
        ...(harmonics ? { harmonics } : {}),
      });
      voice(channels, start * beat, 0.04, {
        frequency: note(name) * 2,
        env: { a: 0.002, d: 0.1, s: 0, r: 0.1 },
        gain: 0.04,
        pan: -0.2,
      });
    }
    drums(channels, beat, kit.pattern, chords.length, kit.gains);
    after?.(channels, beat);
  });
}

// Sowa w Chmurach (E6e): motyw lotu — 100 BPM, G-dur (G–e–C–D ×2), lekki flet (sinus bez filtra) w górę po
// akordach, bas półnutami, delikatna perkusja — spokojna wspinaczka.
const cloudTheme = () =>
  stageTheme({
    bpm: 100,
    chords: [
      ["G2", "G3", "B3", "D4"],
      ["E2", "E3", "G3", "B3"],
      ["C3", "C4", "E4", "G4"],
      ["D3", "D4", "F#4", "A4"],
      ["G2", "G3", "B3", "D4"],
      ["E2", "E3", "G3", "B3"],
      ["C3", "C4", "E4", "G4"],
      ["D3", "D4", "F#4", "A4"],
    ],
    bars: [
      [
        ["D5", 0.5],
        ["G5", 0.5],
        ["B5", 1],
        ["A5", 0.5],
        ["G5", 0.5],
        ["D5", 1],
      ],
      [
        ["E5", 0.5],
        ["G5", 0.5],
        ["B5", 1],
        ["D6", 1],
        ["B5", 1],
      ],
      [
        ["C5", 0.5],
        ["E5", 0.5],
        ["G5", 1],
        ["A5", 0.5],
        ["G5", 0.5],
        ["E5", 1],
      ],
      [
        ["D5", 1],
        ["F#5", 0.5],
        ["A5", 0.5],
        ["D6", 2],
      ],
      [
        ["B5", 0.5],
        ["A5", 0.5],
        ["G5", 1],
        ["D5", 1],
        ["G5", 1],
      ],
      [
        ["G5", 0.5],
        ["B5", 0.5],
        ["E6", 1],
        ["D6", 0.5],
        ["B5", 0.5],
        ["G5", 1],
      ],
      [
        ["E5", 0.5],
        ["G5", 0.5],
        ["C6", 1],
        ["B5", 0.5],
        ["A5", 0.5],
        ["G5", 1],
      ],
      [
        ["A5", 1],
        ["F#5", 0.5],
        ["A5", 0.5],
        ["G5", 2],
      ],
    ],
    lead: "sine",
    leadGain: 0.18,
    lowpass: null,
    bass: "half",
    drums: {
      pattern: ["k", "", "", "", "", "", "s", "", "", "", "k", "", "", "", "s", ""],
      gains: { kick: 0.4, snare: 0.1, hat: 0.05 },
    },
  });

// Biedronka: sklepowy dżingiel, 118 BPM, F-dur (F–d–B–C), marimba w melodii, równy rytm „zakupów”.
const shopTheme = () =>
  stageTheme({
    bpm: 118,
    chords: [
      ["F2", "F3", "A3", "C4"],
      ["D2", "D3", "F3", "A3"],
      ["Bb2", "Bb3", "D4", "F4"],
      ["C3", "C4", "E4", "G4"],
      ["F2", "F3", "A3", "C4"],
      ["D2", "D3", "F3", "A3"],
      ["Bb2", "Bb3", "D4", "F4"],
      ["C3", "C4", "E4", "G4"],
    ],
    bars: [
      [
        ["C5", 0.5],
        ["F5", 0.5],
        ["A5", 1],
        ["G5", 0.5],
        ["F5", 0.5],
        ["A5", 1],
      ],
      [
        ["D5", 0.5],
        ["F5", 0.5],
        ["A5", 1],
        ["C6", 1],
        ["A5", 1],
      ],
      [
        ["Bb4", 0.5],
        ["D5", 0.5],
        ["F5", 1],
        ["G5", 0.5],
        ["F5", 0.5],
        ["D5", 1],
      ],
      [
        ["C5", 1],
        ["E5", 0.5],
        ["G5", 0.5],
        ["C6", 2],
      ],
      [
        ["A5", 0.5],
        ["G5", 0.5],
        ["F5", 1],
        ["C5", 1],
        ["F5", 1],
      ],
      [
        ["F5", 0.5],
        ["A5", 0.5],
        ["D6", 1],
        ["C6", 0.5],
        ["A5", 0.5],
        ["F5", 1],
      ],
      [
        ["D5", 0.5],
        ["F5", 0.5],
        ["Bb5", 1],
        ["A5", 0.5],
        ["G5", 0.5],
        ["F5", 1],
      ],
      [
        ["G5", 1],
        ["E5", 1],
        ["C5", 1],
        ["-", 1],
      ],
    ],
    lead: "triangle",
    leadGain: 0.16,
    drums: {
      pattern: ["k", "", "", "", "s", "", "", "", "k", "", "k", "", "s", "", "", ""],
      gains: { kick: 0.55, snare: 0.2, hat: 0.08 },
    },
  });

// Festiwal roślin: pogodnie i lekko, 104 BPM, A-dur (A–fis–D–E), flet (sinus z vibrato), bas półnutami.
const festivalTheme = () =>
  stageTheme({
    bpm: 104,
    chords: [
      ["A2", "A3", "C#4", "E4"],
      ["F#2", "F#3", "A3", "C#4"],
      ["D2", "D3", "F#3", "A3"],
      ["E2", "E3", "G#3", "B3"],
      ["A2", "A3", "C#4", "E4"],
      ["F#2", "F#3", "A3", "C#4"],
      ["D2", "D3", "F#3", "A3"],
      ["E2", "E3", "G#3", "B3"],
    ],
    bars: [
      [
        ["E5", 1],
        ["A5", 1],
        ["C#6", 1.5],
        ["B5", 0.5],
      ],
      [
        ["A5", 1],
        ["F#5", 1],
        ["A5", 2],
      ],
      [
        ["D5", 0.5],
        ["F#5", 0.5],
        ["A5", 1],
        ["B5", 1],
        ["A5", 1],
      ],
      [
        ["G#5", 1],
        ["E5", 1],
        ["B4", 2],
      ],
      [
        ["E5", 0.5],
        ["A5", 0.5],
        ["C#6", 1],
        ["E6", 1],
        ["C#6", 1],
      ],
      [
        ["B5", 1],
        ["A5", 0.5],
        ["F#5", 0.5],
        ["C#6", 2],
      ],
      [
        ["B5", 0.5],
        ["A5", 0.5],
        ["F#5", 1],
        ["D5", 1],
        ["F#5", 1],
      ],
      [
        ["E5", 1],
        ["G#5", 1],
        ["A5", 2],
      ],
    ],
    lead: "sine",
    leadGain: 0.2,
    lowpass: null,
    bass: "half",
    drums: {
      pattern: ["k", "", "", "", "", "", "s", "", "k", "", "", "", "", "", "s", ""],
      gains: { kick: 0.45, snare: 0.14, hat: 0.06 },
    },
  });

// Blokowisko PRL: pościg dzików, 132 BPM, a-moll (a–F–G–E), szybki kwadratowy syntezator i gęsta perkusja.
const prlTheme = () =>
  stageTheme({
    bpm: 132,
    chords: [
      ["A2", "A3", "C4", "E4"],
      ["F2", "F3", "A3", "C4"],
      ["G2", "G3", "B3", "D4"],
      ["E2", "E3", "G#3", "B3"],
      ["A2", "A3", "C4", "E4"],
      ["F2", "F3", "A3", "C4"],
      ["G2", "G3", "B3", "D4"],
      ["E2", "E3", "G#3", "B3"],
    ],
    bars: [
      [
        ["A4", 0.5],
        ["C5", 0.5],
        ["E5", 0.5],
        ["A5", 0.5],
        ["G5", 0.5],
        ["E5", 0.5],
        ["C5", 1],
      ],
      [
        ["F4", 0.5],
        ["A4", 0.5],
        ["C5", 0.5],
        ["F5", 0.5],
        ["E5", 0.5],
        ["C5", 0.5],
        ["A4", 1],
      ],
      [
        ["G4", 0.5],
        ["B4", 0.5],
        ["D5", 0.5],
        ["G5", 0.5],
        ["F5", 0.5],
        ["D5", 0.5],
        ["B4", 1],
      ],
      [
        ["E5", 0.5],
        ["G#5", 0.5],
        ["B5", 0.5],
        ["E6", 0.5],
        ["D6", 1],
        ["B5", 1],
      ],
      [
        ["A5", 1],
        ["G5", 0.5],
        ["E5", 0.5],
        ["C5", 1],
        ["E5", 1],
      ],
      [
        ["F5", 1],
        ["E5", 0.5],
        ["C5", 0.5],
        ["A4", 1],
        ["C5", 1],
      ],
      [
        ["D5", 1],
        ["B4", 0.5],
        ["G4", 0.5],
        ["B4", 1],
        ["D5", 1],
      ],
      [
        ["E5", 0.5],
        ["D5", 0.5],
        ["C5", 0.5],
        ["B4", 0.5],
        ["G#4", 2],
      ],
    ],
    lead: "square",
    leadGain: 0.09,
    lowpass: 2600,
    drums: {
      pattern: ["k", "", "k", "", "s", "", "k", "", "k", "", "k", "", "s", "", "k", "k"],
      gains: { kick: 0.6, snare: 0.24, hat: 0.1 },
    },
  });

// Stacja Amic: jazda na całego, 126 BPM, D-dur (D–h–G–A), piłokształtny syntezator z filtrem, bas ósemkami.
const stationTheme = () =>
  stageTheme({
    bpm: 126,
    chords: [
      ["D2", "D3", "F#3", "A3"],
      ["B1", "B2", "D3", "F#3"],
      ["G2", "G3", "B3", "D4"],
      ["A2", "A3", "C#4", "E4"],
      ["D2", "D3", "F#3", "A3"],
      ["B1", "B2", "D3", "F#3"],
      ["G2", "G3", "B3", "D4"],
      ["A2", "A3", "C#4", "E4"],
    ],
    bars: [
      [
        ["D5", 0.5],
        ["F#5", 0.5],
        ["A5", 1],
        ["F#5", 0.5],
        ["A5", 0.5],
        ["D6", 1],
      ],
      [
        ["B4", 0.5],
        ["D5", 0.5],
        ["F#5", 1],
        ["B5", 1],
        ["A5", 1],
      ],
      [
        ["G5", 0.5],
        ["F#5", 0.5],
        ["E5", 0.5],
        ["D5", 0.5],
        ["B4", 1],
        ["D5", 1],
      ],
      [
        ["E5", 1],
        ["A5", 1],
        ["C#6", 1],
        ["A5", 1],
      ],
      [
        ["D6", 0.5],
        ["C#6", 0.5],
        ["A5", 1],
        ["F#5", 0.5],
        ["A5", 0.5],
        ["D6", 1],
      ],
      [
        ["B5", 0.5],
        ["A5", 0.5],
        ["F#5", 1],
        ["D5", 1],
        ["F#5", 1],
      ],
      [
        ["G5", 1],
        ["B5", 1],
        ["D6", 0.5],
        ["B5", 0.5],
        ["G5", 1],
      ],
      [
        ["A5", 0.5],
        ["G5", 0.5],
        ["F#5", 0.5],
        ["E5", 0.5],
        ["D5", 2],
      ],
    ],
    lead: "saw",
    leadGain: 0.08,
    lowpass: 2200,
    drums: {
      pattern: ["k", "", "", "", "s", "", "", "k", "k", "", "", "", "s", "", "", ""],
      gains: { kick: 0.6, snare: 0.22, hat: 0.1 },
    },
  });

// Motyw humbaka: ocean, wolno, 72 BPM, D-dur, 8 taktów (ok. 27 s): pady, pieśń wieloryba, krople.
function whaleTheme() {
  const bpm = 72;
  const beat = 60 / bpm;
  const bars = 8;
  const length = samples(bars * 4 * beat);
  const chords = [
    ["D3", "F#3", "A3", "C#4"],
    ["B2", "D3", "F#3", "A3"],
    ["G2", "B2", "D3", "F#3"],
    ["A2", "C#3", "E3", "A3"],
    ["D3", "F#3", "A3", "C#4"],
    ["B2", "D3", "F#3", "A3"],
    ["G2", "B2", "D3", "F#3"],
    ["A2", "C#3", "E3", "G3"],
  ];
  const song = [
    [0, "A4", "D5", 2.5],
    [8, "F#5", "B4", 3],
    [16, "D5", "A5", 2],
    [20, "A5", "E5", 2.5],
    [26, "C#5", "D5", 3],
  ];
  const channels = circular(length, (output) => {
    const [left, right] = output;
    chords.forEach((chord, bar) => {
      const at = bar * 4 * beat;
      chord.forEach((name, index) => {
        const frequency = note(name);
        for (const [detune, pan] of [
          [0.997, -0.6],
          [1.003, 0.6],
        ]) {
          voice(output, at, 4 * beat, {
            wave: "saw",
            frequency: frequency * detune,
            env: { a: 1.2, d: 2, s: 0.8, r: 1.5 },
            gain: 0.05,
            lowpass: 900,
            pan: pan * (index % 2 ? 1 : -1),
          });
        }
      });
      voice(output, at, 4 * beat, { frequency: note(chord[0]) / 2, env: { a: 0.8, d: 2, s: 0.7, r: 1.2 }, gain: 0.22 });
      // krople: rzadkie, wysokie dźwięki marimby
      for (const step of [1.5, 3]) {
        const name = chord[(bar + Math.round(step * 2)) % chord.length];
        voice(output, at + step * beat, 0.04, {
          frequency: note(name) * 4,
          env: { a: 0.002, d: 0.3, s: 0, r: 0.3 },
          gain: 0.06,
          harmonics: [
            [1, 1],
            [3, 0.1],
          ],
          pan: step > 2 ? 0.5 : -0.5,
        });
      }
    });
    for (const [start, from, to, length] of song) {
      const a = note(from);
      const b = note(to);
      const call = buffer(length * beat + 3);
      voice(call, 0, length * beat, {
        frequency: (t) => a + (b - a) * (0.5 - 0.5 * Math.cos(Math.min(1, t / (length * beat)) * Math.PI)),
        env: { a: 0.4, d: 1.5, s: 0.7, r: 0.8 },
        gain: 0.16,
        harmonics: [
          [1, 1],
          [2, 0.3],
          [3, 0.1],
        ],
        vibrato: { rate: 4.5, depth: 0.012, delay: 0.4 },
        lowpass: 1400,
      });
      const wet = echo(call, beat * 0.75, 0.35);
      add(left, wet, start * beat, 0.9);
      add(right, wet, start * beat + 0.012, 0.8);
    }
    // szum fal (bardzo cichy)
    const waves = new Float32Array(left.length);
    let low = 0;
    for (let index = 0; index < waves.length; index += 1) {
      low += 0.01 * (random() * 2 - 1 - low);
      waves[index] = low * (0.5 + 0.5 * Math.sin((TAU * index) / SR / 6.6)) * 2.2;
    }
    add(left, waves, 0, 0.35);
    add(right, waves, 0, 0.3);
  });
  return channels.map((channel) => reverb(channel, { size: 1.4, mix: 0.25 }).slice(0, length));
}

// ---------- zapis ----------

// Pierwsza próbka głośniejsza niż ONSET_THRESHOLD (początek dźwięku do manifestu).
function onsetOf(channel) {
  for (let index = 0; index < channel.length; index += 1) if (Math.abs(channel[index]) > ONSET_THRESHOLD) return index;
  return 0;
}

// Kanał float (−1…1) → 16-bitowe próbki dla kodera MP3.
function toInt16(channel) {
  const result = new Int16Array(channel.length);
  for (let index = 0; index < channel.length; index += 1)
    result[index] = Math.max(-1, Math.min(1, channel[index])) * 32767;
  return result;
}

// Kodowanie MP3 (lamejs) ramkami po 1152 próbki — mono albo stereo.
function encode(channels, kbps) {
  const encoder = new Mp3Encoder(channels.length, SR, kbps);
  const ints = channels.map(toInt16);
  const parts = [];
  for (let index = 0; index < ints[0].length; index += 1152) {
    const chunk = ints.map((channel) => channel.subarray(index, index + 1152));
    const data = channels.length === 2 ? encoder.encodeBuffer(chunk[0], chunk[1]) : encoder.encodeBuffer(chunk[0]);
    if (data.length) parts.push(Buffer.from(data));
  }
  const tail = encoder.flush();
  if (tail.length) parts.push(Buffer.from(tail));
  return Buffer.concat(parts);
}

// „Odcisk” początku pętli: pierwsze 4096 próbek kanału 0 jako Int8 w base64. Silnik szuka go w zdekodowanym
// buforze (korelacja), bo dekodery MP3 różnie traktują opóźnienie kodera — dzięki temu pętla nie ma szwu.
const FINGERPRINT_LENGTH = 4096;
function fingerprintOf(channel) {
  const bytes = new Int8Array(FINGERPRINT_LENGTH);
  for (let index = 0; index < FINGERPRINT_LENGTH; index += 1)
    bytes[index] = Math.round(Math.max(-1, Math.min(1, channel[index] || 0)) * 127);
  return Buffer.from(bytes.buffer).toString("base64");
}

// Zapis MP3 (sfx/ albo music/) i wpis do manifestu: plik, bajty, czas, próbki, początek, opis (pętla — z odciskiem).
function write(kind, name, channels, kbps, meta) {
  const file = `${kind}/${name}.mp3`;
  const target = join(OUT, file);
  mkdirSync(dirname(target), { recursive: true });
  const data = encode(channels, kbps);
  writeFileSync(target, data);
  const length = channels[0].length;
  return {
    file,
    bytes: data.length,
    duration: Number((length / SR).toFixed(4)),
    samples: length,
    onset: Number((onsetOf(channels[0]) / SR).toFixed(5)),
    ...meta,
    ...(meta.loop ? { fingerprint: fingerprintOf(channels[0]) } : {}),
  };
}

// Nagrania właściciela (opcjonalne): assets/audio/glosy/<nazwa-efektu>.wav (PCM 16 bit, dowolna częstotliwość,
// mono albo stereo) zastępuje syntezowany efekt, np. glosy/hu-hu.wav, glosy/trafienie-pracu.wav.
function readWav(path) {
  const file = readFileSync(path);
  if (file.toString("ascii", 0, 4) !== "RIFF" || file.toString("ascii", 8, 12) !== "WAVE")
    throw new Error(`${path}: to nie jest plik WAV`);
  let offset = 12;
  let format = null;
  while (offset + 8 <= file.length) {
    const id = file.toString("ascii", offset, offset + 4);
    const size = file.readUInt32LE(offset + 4);
    const body = offset + 8;
    if (id === "fmt ") {
      format = {
        code: file.readUInt16LE(body),
        channels: file.readUInt16LE(body + 2),
        rate: file.readUInt32LE(body + 4),
        bits: file.readUInt16LE(body + 14),
      };
    } else if (id === "data" && format) {
      if (format.code !== 1 || format.bits !== 16) throw new Error(`${path}: potrzebny WAV PCM 16 bit`);
      const frames = Math.floor(size / (2 * format.channels));
      const mono = new Float32Array(frames);
      for (let frame = 0; frame < frames; frame += 1) {
        let sum = 0;
        for (let channel = 0; channel < format.channels; channel += 1)
          sum += file.readInt16LE(body + (frame * format.channels + channel) * 2) / 32768;
        mono[frame] = sum / format.channels;
      }
      // przepróbkowanie liniowe do 44,1 kHz
      const length = Math.round((frames * SR) / format.rate);
      const result = new Float32Array(length);
      for (let index = 0; index < length; index += 1) {
        const position = (index * format.rate) / SR;
        const left = Math.floor(position);
        const fraction = position - left;
        result[index] = (mono[left] ?? 0) * (1 - fraction) + (mono[left + 1] ?? mono[left] ?? 0) * fraction;
      }
      return result;
    }
    offset = body + size + (size % 2);
  }
  throw new Error(`${path}: brak danych dźwięku`);
}

const manifest = { version: 1, sampleRate: SR, onsetThreshold: ONSET_THRESHOLD, sfx: {}, music: {} };

for (const [name, effect] of Object.entries(EFFECTS)) {
  random = mulberry32(name.length * 7919 + name.charCodeAt(0));
  const recording = join(OUT, "glosy", `${name}.wav`);
  const recorded = existsSync(recording);
  let data = recorded ? readWav(recording) : effect.render();
  if (!effect.loop) data = fadeOut(trimSilence(data));
  normalize(data);
  manifest.sfx[name] = write("sfx", name, [data], 64, {
    label: effect.label,
    volume: effect.volume,
    loop: Boolean(effect.loop),
    maxVoices: effect.maxVoices ?? 3,
    minGap: effect.minGap ?? 0.06,
    ...(recorded ? { recorded: true } : {}),
  });
}

// Sowie Ogrody (E7d1): motyw ogrodu — 84 BPM, F-dur (F–d–B–C ×2), miękki trójkąt z filtrem (spokojne
// popołudnie na działce), bas półnutami, cicha perkusja — muzyka do gry idle, która nie męczy w tle.
const gardenTheme = () =>
  stageTheme({
    bpm: 84,
    chords: [
      ["F2", "F3", "A3", "C4"],
      ["D2", "D3", "F3", "A3"],
      ["Bb2", "Bb3", "D4", "F4"],
      ["C3", "C4", "E4", "G4"],
      ["F2", "F3", "A3", "C4"],
      ["D2", "D3", "F3", "A3"],
      ["Bb2", "Bb3", "D4", "F4"],
      ["C3", "C4", "E4", "G4"],
    ],
    bars: [
      [
        ["A5", 1],
        ["C6", 0.5],
        ["A5", 0.5],
        ["G5", 1],
        ["F5", 1],
      ],
      [
        ["D5", 0.5],
        ["F5", 0.5],
        ["A5", 1],
        ["G5", 1],
        ["F5", 1],
      ],
      [
        ["D5", 1],
        ["F5", 0.5],
        ["Bb5", 0.5],
        ["A5", 1],
        ["G5", 1],
      ],
      [
        ["E5", 0.5],
        ["G5", 0.5],
        ["C6", 1],
        ["Bb5", 1],
        ["G5", 1],
      ],
      [
        ["F5", 0.5],
        ["A5", 0.5],
        ["C6", 1],
        ["D6", 0.5],
        ["C6", 0.5],
        ["A5", 1],
      ],
      [
        ["A5", 1],
        ["F5", 0.5],
        ["D5", 0.5],
        ["F5", 2],
      ],
      [
        ["G5", 0.5],
        ["A5", 0.5],
        ["Bb5", 1],
        ["A5", 0.5],
        ["G5", 0.5],
        ["F5", 1],
      ],
      [
        ["E5", 1],
        ["G5", 1],
        ["F5", 2],
      ],
    ],
    lead: "triangle",
    leadGain: 0.16,
    lowpass: 2400,
    bass: "half",
    drums: {
      pattern: ["k", "", "", "", "", "", "", "", "k", "", "", "", "s", "", "", ""],
      gains: { kick: 0.3, snare: 0.06, hat: 0.035 },
    },
  });

// Łącz i Hoduj (uwaga właściciela L1): motyw szklarni — 76 BPM, G-dur (G–e–C–D ×2), łagodna sinusoida z filtrem,
// bas półnutami, ledwie słyszalna perkusja — spokojne tło do gry logicznej (myślenie, nie pośpiech).
const greenhouseTheme = () =>
  stageTheme({
    bpm: 76,
    chords: [
      ["G2", "G3", "B3", "D4"],
      ["E2", "E3", "G3", "B3"],
      ["C3", "C4", "E4", "G4"],
      ["D3", "D4", "F#4", "A4"],
      ["G2", "G3", "B3", "D4"],
      ["E2", "E3", "G3", "B3"],
      ["C3", "C4", "E4", "G4"],
      ["D3", "D4", "F#4", "A4"],
    ],
    bars: [
      [
        ["B5", 1],
        ["D6", 1],
        ["B5", 1],
        ["G5", 1],
      ],
      [
        ["E5", 1.5],
        ["G5", 0.5],
        ["B5", 2],
      ],
      [
        ["C6", 1],
        ["E6", 1],
        ["D6", 1],
        ["C6", 1],
      ],
      [
        ["A5", 1],
        ["F#5", 1],
        ["A5", 2],
      ],
      [
        ["G5", 0.5],
        ["A5", 0.5],
        ["B5", 1],
        ["D6", 1],
        ["B5", 1],
      ],
      [
        ["G5", 1],
        ["E5", 1],
        ["G5", 2],
      ],
      [
        ["E6", 1],
        ["D6", 0.5],
        ["C6", 0.5],
        ["B5", 1],
        ["C6", 1],
      ],
      [
        ["A5", 1],
        ["B5", 1],
        ["G5", 2],
      ],
    ],
    lead: "sine",
    leadGain: 0.18,
    lowpass: 2000,
    bass: "half",
    drums: {
      pattern: ["k", "", "", "", "", "", "", "", "", "", "", "", "s", "", "", ""],
      gains: { kick: 0.22, snare: 0.04, hat: 0.02 },
    },
  });

// Sowia Farma (etap F8, Analiza 8 rozdz. 16.5): „Farma” — dzień, spokojnie (92 BPM, C-dur C–a–F–G, flet-sinus,
// bas półnutami, cicha perkusja); „Dom” — wieczór, cicho (70 BPM, F-dur F–d–B–C, miękki trójkąt z filtrem, bez
// bębna); „Miasteczko” — wesoło (112 BPM, G-dur G–e–C–D, kwadratowy syntezator z filtrem, bas ósemkami, perkusja).
const farmTheme = () =>
  stageTheme({
    bpm: 92,
    chords: [
      ["C3", "C4", "E4", "G4"],
      ["A2", "A3", "C4", "E4"],
      ["F2", "F3", "A3", "C4"],
      ["G2", "G3", "B3", "D4"],
      ["C3", "C4", "E4", "G4"],
      ["A2", "A3", "C4", "E4"],
      ["F2", "F3", "A3", "C4"],
      ["G2", "G3", "B3", "D4"],
    ],
    bars: [
      [
        ["E5", 1],
        ["G5", 1],
        ["C6", 1.5],
        ["B5", 0.5],
      ],
      [
        ["A5", 1],
        ["E5", 1],
        ["C5", 2],
      ],
      [
        ["F5", 1],
        ["A5", 0.5],
        ["G5", 0.5],
        ["F5", 1],
        ["C5", 1],
      ],
      [
        ["D5", 1],
        ["G5", 1],
        ["B5", 2],
      ],
      [
        ["C6", 1],
        ["B5", 0.5],
        ["A5", 0.5],
        ["G5", 1],
        ["E5", 1],
      ],
      [
        ["A5", 1.5],
        ["G5", 0.5],
        ["E5", 2],
      ],
      [
        ["F5", 1],
        ["E5", 1],
        ["D5", 1],
        ["C5", 1],
      ],
      [
        ["D5", 1],
        ["B4", 1],
        ["C5", 2],
      ],
    ],
    lead: "sine",
    leadGain: 0.17,
    lowpass: 2400,
    bass: "half",
    drums: {
      pattern: ["k", "", "", "", "h", "", "", "", "k", "", "", "", "h", "", "", ""],
      gains: { kick: 0.2, snare: 0.03, hat: 0.03 },
    },
  });

// Sowia Farma — „Dom” (opis wyżej, przy farmTheme).
const homeTheme = () =>
  stageTheme({
    bpm: 70,
    chords: [
      ["F2", "F3", "A3", "C4"],
      ["D2", "D3", "F3", "A3"],
      ["Bb2", "Bb3", "D4", "F4"],
      ["C3", "C4", "E4", "G4"],
      ["F2", "F3", "A3", "C4"],
      ["D2", "D3", "F3", "A3"],
      ["Bb2", "Bb3", "D4", "F4"],
      ["C3", "C4", "E4", "G4"],
    ],
    bars: [
      [
        ["C5", 2],
        ["A4", 2],
      ],
      [
        ["D5", 1],
        ["F5", 1],
        ["A4", 2],
      ],
      [
        ["Bb4", 2],
        ["D5", 1],
        ["F5", 1],
      ],
      [
        ["E5", 2],
        ["G4", 2],
      ],
      [
        ["A4", 1],
        ["C5", 1],
        ["F5", 2],
      ],
      [
        ["F5", 1],
        ["E5", 1],
        ["D5", 2],
      ],
      [
        ["D5", 1],
        ["C5", 1],
        ["Bb4", 2],
      ],
      [
        ["G4", 2],
        ["C5", 2],
      ],
    ],
    lead: "triangle",
    leadGain: 0.15,
    lowpass: 1400,
    bass: "half",
    drums: {
      pattern: ["", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
      gains: { kick: 0, snare: 0, hat: 0 },
    },
  });

// Sowia Farma — Pralnia pod Bąbelkiem (etap 4, PR3): 104 BPM, C-dur (C–a–F–G ×2), skoczne szarpane nuty (pizzicato),
// bas ósemkami, lekka perkusja i „bąbelki” — krótkie sinusy z szybkim podjazdem w górę na słabe części taktu.
const laundryTheme = () =>
  stageTheme({
    bpm: 104,
    chords: [
      ["C3", "C4", "E4", "G4"],
      ["A2", "A3", "C4", "E4"],
      ["F2", "F3", "A3", "C4"],
      ["G2", "G3", "B3", "D4"],
      ["C3", "C4", "E4", "G4"],
      ["A2", "A3", "C4", "E4"],
      ["F2", "F3", "A3", "C4"],
      ["G2", "G3", "B3", "D4"],
    ],
    bars: [
      [
        ["E5", 0.5],
        ["G5", 0.5],
        ["C6", 1],
        ["G5", 0.5],
        ["E5", 0.5],
        ["G5", 1],
      ],
      [
        ["A5", 0.5],
        ["C6", 0.5],
        ["E6", 1],
        ["C6", 1],
        ["A5", 1],
      ],
      [
        ["F5", 0.5],
        ["A5", 0.5],
        ["C6", 1],
        ["A5", 0.5],
        ["F5", 0.5],
        ["A5", 1],
      ],
      [
        ["G5", 1],
        ["B5", 0.5],
        ["D6", 0.5],
        ["G5", 2],
      ],
      [
        ["C6", 0.5],
        ["G5", 0.5],
        ["E5", 1],
        ["G5", 0.5],
        ["C6", 0.5],
        ["E6", 1],
      ],
      [
        ["E6", 0.5],
        ["C6", 0.5],
        ["A5", 1],
        ["C6", 1],
        ["E6", 1],
      ],
      [
        ["F6", 0.5],
        ["E6", 0.5],
        ["D6", 0.5],
        ["C6", 0.5],
        ["A5", 1],
        ["F5", 1],
      ],
      [
        ["G5", 0.5],
        ["B5", 0.5],
        ["D6", 1],
        ["C6", 2],
      ],
    ],
    lead: "triangle",
    leadGain: 0.16,
    lowpass: 2600,
    pluck: true,
    bass: "eighths",
    drums: {
      pattern: ["k", "", "h", "", "s", "", "h", "", "k", "", "h", "k", "s", "", "h", ""],
      gains: { kick: 0.16, snare: 0.05, hat: 0.03 },
    },
    after: (channels, beat) => {
      // Bąbelki: 2–3 na takt, na „i” (pół miary), wysokość losowa (z ziarnem nazwy motywu).
      for (let bar = 0; bar < 8; bar += 1)
        for (const step of [1.5, 2.5, 3.5]) {
          if (step === 2.5 && random() < 0.5) continue;
          const base = 520 + random() * 420;
          voice(channels, (bar * 4 + step) * beat, 0.07, {
            frequency: (t) => base * (1 + Math.min(1, t / 0.07) * 1.1),
            env: { a: 0.003, d: 0.06, s: 0, r: 0.05 },
            gain: 0.06,
            pan: random() * 1.2 - 0.6,
          });
        }
    },
  });

// Sowia Farma — „Miasteczko” Sowiogród (opis przy farmTheme).
const townTheme = () =>
  stageTheme({
    bpm: 112,
    chords: [
      ["G2", "G3", "B3", "D4"],
      ["E2", "E3", "G3", "B3"],
      ["C3", "C4", "E4", "G4"],
      ["D3", "D4", "F#4", "A4"],
      ["G2", "G3", "B3", "D4"],
      ["E2", "E3", "G3", "B3"],
      ["C3", "C4", "E4", "G4"],
      ["D3", "D4", "F#4", "A4"],
    ],
    bars: [
      [
        ["D5", 0.5],
        ["G5", 0.5],
        ["B5", 1],
        ["A5", 0.5],
        ["G5", 0.5],
        ["D5", 1],
      ],
      [
        ["E5", 0.5],
        ["G5", 0.5],
        ["B5", 1],
        ["G5", 2],
      ],
      [
        ["C6", 1],
        ["B5", 0.5],
        ["A5", 0.5],
        ["G5", 1],
        ["E5", 1],
      ],
      [
        ["F#5", 1],
        ["A5", 1],
        ["D6", 2],
      ],
      [
        ["B5", 0.5],
        ["A5", 0.5],
        ["G5", 1],
        ["B5", 1],
        ["D6", 1],
      ],
      [
        ["E6", 1],
        ["D6", 0.5],
        ["B5", 0.5],
        ["G5", 2],
      ],
      [
        ["E5", 0.5],
        ["G5", 0.5],
        ["C6", 1],
        ["B5", 0.5],
        ["A5", 0.5],
        ["G5", 1],
      ],
      [
        ["A5", 1],
        ["F#5", 1],
        ["G5", 2],
      ],
    ],
    lead: "square",
    leadGain: 0.09,
    lowpass: 2600,
    bass: "eighths",
    drums: {
      pattern: ["k", "", "h", "", "s", "", "h", "", "k", "", "h", "k", "s", "", "h", ""],
      gains: { kick: 0.35, snare: 0.12, hat: 0.05 },
    },
  });

// ---------- Sowia Farma — kopalnia (etap K7, Analiza 9 rozdz. 9) ----------

// Takty melodii [[nuta | "-", długość w ćwierćnutach]…] → [nuta, początek, długość] (każdy takt = 4 ćwierćnuty).
function barsToMelody(bars, label) {
  const melody = [];
  bars.forEach((bar, index) => {
    let at = index * 4;
    for (const [name, duration] of bar) {
      if (name !== "-") melody.push([name, at, duration]);
      at += duration;
    }
    if (Math.abs(at - (index + 1) * 4) > 1e-9) throw new Error(`${label}, takt ${index + 1}: zła długość`);
  });
  return melody;
}

// Przedsionek (poziom 0): ciepło przy ognisku — 76 BPM, F-dur (F–a–B–C, F–d–g–C), miękki trójkąt z filtrem, bas
// półnutami, ledwie słyszalny bęben i trzaskanie ogniska (40 krótkich trzasków w stałych, losowych miejscach).
const lobbyTheme = () =>
  stageTheme({
    bpm: 76,
    chords: [
      ["F2", "F3", "A3", "C4"],
      ["A2", "A3", "C4", "E4"],
      ["Bb2", "Bb3", "D4", "F4"],
      ["C3", "C4", "E4", "G4"],
      ["F2", "F3", "A3", "C4"],
      ["D2", "D3", "F3", "A3"],
      ["G2", "G3", "Bb3", "D4"],
      ["C3", "C4", "E4", "G4"],
    ],
    bars: [
      [
        ["A4", 1],
        ["C5", 1],
        ["F5", 2],
      ],
      [
        ["E5", 1.5],
        ["D5", 0.5],
        ["C5", 2],
      ],
      [
        ["D5", 1],
        ["F5", 1],
        ["Bb4", 2],
      ],
      [
        ["G4", 1],
        ["C5", 1],
        ["E5", 2],
      ],
      [
        ["F5", 1],
        ["E5", 0.5],
        ["F5", 0.5],
        ["A5", 2],
      ],
      [
        ["F5", 1],
        ["D5", 1],
        ["A4", 2],
      ],
      [
        ["Bb4", 1],
        ["D5", 1],
        ["G5", 1],
        ["F5", 1],
      ],
      [
        ["E5", 2],
        ["C5", 2],
      ],
    ],
    lead: "triangle",
    leadGain: 0.14,
    lowpass: 1600,
    bass: "half",
    drums: {
      pattern: ["k", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
      gains: { kick: 0.12, snare: 0, hat: 0 },
    },
    after(channels, beat) {
      const loop = 8 * 4 * beat;
      for (let index = 0; index < 40; index += 1) {
        const at = random() * loop;
        const pop = highpass(noiseBurst(0.008, { d: 0.006, gain: 0.25 }), 1500);
        const gain = 0.05 + random() * 0.08;
        add(channels[0], pop, at, gain);
        add(channels[1], pop, at + 0.003, gain * 0.8);
      }
    },
  });

// Kopalnia — zwiedzanie: tajemniczo i spokojnie — 80 BPM, a-moll (a–F–G–e, a–F–d–E), bas półnutami, ciche tło
// akordu (sinusy), ksylofon ćwierćnutami po akordzie, melodia dzwoneczków z echem (¾ ćwierćnuty, sprzężenie 0,32),
// 7 kropli wody z echem w stałych, losowych miejscach i cichy bęben na raz.
function caveTheme() {
  const bpm = 80;
  const beat = 60 / bpm;
  const chords = [
    ["A2", "A3", "C4", "E4"],
    ["F2", "F3", "A3", "C4"],
    ["G2", "G3", "B3", "D4"],
    ["E2", "E3", "G3", "B3"],
    ["A2", "A3", "C4", "E4"],
    ["F2", "F3", "A3", "C4"],
    ["D2", "D3", "F3", "A3"],
    ["E2", "E3", "G#3", "B3"],
  ];
  const melody = barsToMelody(
    [
      [
        ["E5", 1.5],
        ["C5", 0.5],
        ["A4", 2],
      ],
      [
        ["-", 1],
        ["F5", 1],
        ["E5", 1],
        ["C5", 1],
      ],
      [
        ["D5", 2],
        ["B4", 1],
        ["G4", 1],
      ],
      [
        ["-", 1],
        ["E5", 1],
        ["B4", 2],
      ],
      [
        ["A5", 1.5],
        ["G5", 0.5],
        ["E5", 2],
      ],
      [
        ["-", 1],
        ["C6", 1],
        ["A5", 1],
        ["F5", 1],
      ],
      [
        ["F5", 1],
        ["E5", 1],
        ["D5", 2],
      ],
      [
        ["G#5", 2],
        ["B5", 1],
        ["-", 1],
      ],
    ],
    "Kopalnia",
  );
  const length = samples(chords.length * 4 * beat);
  return circular(length, (channels) => {
    chords.forEach((chord, bar) => {
      const at = bar * 4 * beat;
      [0, 2].forEach((offset) =>
        voice(channels, at + offset * beat, beat * 1.6, {
          wave: "triangle",
          frequency: note(chord[0]),
          env: { a: 0.01, d: 0.4, s: 0.5, r: 0.2 },
          gain: 0.26,
        }),
      );
      chord.slice(1).forEach((name, index) =>
        voice(channels, at, 4 * beat * 0.95, {
          frequency: note(name),
          env: { a: 0.4, d: 1, s: 0.6, r: 0.5 },
          gain: 0.035,
          pan: (index - 1) * 0.5,
          vibrato: { rate: 0.3 + index * 0.1, depth: 0.003 },
        }),
      );
      [1, 2, 3, 2].forEach((tone, step) =>
        voice(channels, at + step * beat, 0.02, {
          frequency: note(chord[tone]) * 2,
          env: { a: 0.001, d: 0.18, s: 0, r: 0.15 },
          gain: 0.06,
          harmonics: [
            [1, 1],
            [3.9, 0.2],
            [9.5, 0.05],
          ],
          pan: step % 2 ? 0.4 : -0.4,
        }),
      );
    });
    const bells = [new Float32Array(channels[0].length), new Float32Array(channels[1].length)];
    for (const [name, start] of melody)
      voice(bells, start * beat, 0.03, {
        frequency: note(name),
        env: { a: 0.001, d: 0.6, s: 0, r: 0.5 },
        gain: 0.14,
        harmonics: [
          [1, 1],
          [2.76, 0.25],
          [5.4, 0.08],
        ],
        pan: 0.15,
      });
    bells.forEach((data, index) => add(channels[index], echo(data, beat * 0.75, 0.32)));
    const loop = length / SR;
    for (let index = 0; index < 7; index += 1) {
      const at = random() * loop;
      const pitch = 1400 + random() * 1200;
      const pan = random() * 2 - 1;
      const drop = buffer(0.2);
      voice(drop, 0, 0.03, {
        frequency: glide(pitch, pitch * 1.8, 0.03),
        env: { a: 0.001, d: 0.03, s: 0, r: 0.03 },
        gain: 0.12,
      });
      const wet = echo(drop, 0.23, 0.3);
      add(channels[0], wet, at, 0.9 * ((1 - pan) / 2));
      add(channels[1], wet, at, 0.9 * ((1 + pan) / 2));
    }
    drums(channels, beat, ["k", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""], chords.length, {
      kick: 0.15,
      snare: 0,
      hat: 0,
    });
  });
}

// Walka: ta sama tonacja co zwiedzanie (płynne przejście) — 132 BPM, a-moll (a–F–G–E, a–F–d–E), pizzicato (krótka
// piła z filtrem), bas ósemkami, bębenki.
const fightTheme = () =>
  stageTheme({
    bpm: 132,
    chords: [
      ["A2", "A3", "C4", "E4"],
      ["F2", "F3", "A3", "C4"],
      ["G2", "G3", "B3", "D4"],
      ["E2", "E3", "G#3", "B3"],
      ["A2", "A3", "C4", "E4"],
      ["F2", "F3", "A3", "C4"],
      ["D2", "D3", "F3", "A3"],
      ["E2", "E3", "G#3", "B3"],
    ],
    bars: [
      [
        ["A4", 0.5],
        ["C5", 0.5],
        ["E5", 0.5],
        ["A5", 0.5],
        ["G5", 0.5],
        ["E5", 0.5],
        ["C5", 1],
      ],
      [
        ["F5", 0.5],
        ["A5", 0.5],
        ["C6", 0.5],
        ["A5", 0.5],
        ["F5", 1],
        ["-", 1],
      ],
      [
        ["G5", 0.5],
        ["B5", 0.5],
        ["D6", 0.5],
        ["B5", 0.5],
        ["G5", 0.5],
        ["D5", 0.5],
        ["B4", 1],
      ],
      [
        ["E5", 0.5],
        ["G#5", 0.5],
        ["B5", 1],
        ["G#5", 0.5],
        ["E5", 0.5],
        ["B4", 1],
      ],
      [
        ["A5", 0.5],
        ["E5", 0.5],
        ["A5", 0.5],
        ["C6", 0.5],
        ["B5", 0.5],
        ["A5", 0.5],
        ["E5", 1],
      ],
      [
        ["F5", 0.5],
        ["C5", 0.5],
        ["F5", 0.5],
        ["A5", 0.5],
        ["G5", 0.5],
        ["F5", 0.5],
        ["C5", 1],
      ],
      [
        ["D5", 0.5],
        ["F5", 0.5],
        ["A5", 0.5],
        ["D6", 0.5],
        ["C6", 0.5],
        ["A5", 0.5],
        ["F5", 1],
      ],
      [
        ["E5", 1],
        ["G#5", 0.5],
        ["B5", 0.5],
        ["E6", 1],
        ["-", 1],
      ],
    ],
    lead: "saw",
    leadGain: 0.16,
    lowpass: 2200,
    bass: "eighths",
    pluck: true,
    drums: {
      pattern: ["k", "", "", "k", "s", "", "", "", "k", "", "k", "", "s", "", "", "s"],
      gains: { kick: 0.4, snare: 0.16, hat: 0.06 },
    },
  });

// Boss: wielki, ale wesoły — 120 BPM, d-moll (d–B–C–A, d–B–g–A), organy-zabawki (alikwoty 1–4), bas ósemkami,
// marszowy bęben i chór „hu-hu” (po dwa sinusy rozstrojone o ±0,6% z lekkim zjazdem w dół, szeroko w stereo).
const bossTheme = () =>
  stageTheme({
    bpm: 120,
    chords: [
      ["D3", "D4", "F4", "A4"],
      ["Bb2", "Bb3", "D4", "F4"],
      ["C3", "C4", "E4", "G4"],
      ["A2", "A3", "C#4", "E4"],
      ["D3", "D4", "F4", "A4"],
      ["Bb2", "Bb3", "D4", "F4"],
      ["G2", "G3", "Bb3", "D4"],
      ["A2", "A3", "C#4", "E4"],
    ],
    bars: [
      [
        ["D5", 1],
        ["A4", 0.5],
        ["D5", 0.5],
        ["F5", 1],
        ["A5", 1],
      ],
      [
        ["Bb5", 1.5],
        ["A5", 0.5],
        ["F5", 1],
        ["D5", 1],
      ],
      [
        ["E5", 1],
        ["G5", 0.5],
        ["E5", 0.5],
        ["C5", 1],
        ["E5", 1],
      ],
      [
        ["A5", 2],
        ["C#5", 1],
        ["E5", 1],
      ],
      [
        ["F5", 0.5],
        ["E5", 0.5],
        ["D5", 1],
        ["A5", 1],
        ["D6", 1],
      ],
      [
        ["D6", 1],
        ["Bb5", 0.5],
        ["A5", 0.5],
        ["F5", 2],
      ],
      [
        ["G5", 1],
        ["Bb5", 1],
        ["D6", 0.5],
        ["C6", 0.5],
        ["Bb5", 1],
      ],
      [
        ["A5", 1.5],
        ["G5", 0.5],
        ["E5", 1],
        ["C#5", 1],
      ],
    ],
    lead: "square",
    leadGain: 0.09,
    lowpass: 3000,
    bass: "eighths",
    harmonics: [
      [1, 1],
      [2, 0.5],
      [3, 0.3],
      [4, 0.15],
    ],
    drums: {
      pattern: ["k", "", "", "", "s", "", "", "k", "k", "", "", "", "s", "", "s", ""],
      gains: { kick: 0.45, snare: 0.18, hat: 0.05 },
    },
    after(channels, beat) {
      for (const [bar, at, name] of [
        [1, 2, "F4"],
        [1, 3, "D4"],
        [3, 2, "E4"],
        [3, 3, "A3"],
        [5, 2, "F4"],
        [5, 3, "D4"],
        [7, 0.5, "E4"],
        [7, 1.5, "A3"],
      ])
        for (const side of [-1, 1])
          voice(channels, (bar * 4 + at) * beat, beat * 0.7, {
            frequency: glide(note(name) * 1.06 * (1 + side * 0.006), note(name) * (1 + side * 0.006), beat * 0.3),
            env: { a: 0.04, d: 0.2, s: 0.7, r: 0.15 },
            gain: 0.07,
            harmonics: [
              [1, 1],
              [2, 0.15],
              [3, 0.05],
            ],
            vibrato: { rate: 5.5, depth: 0.012 },
            pan: side * 0.6,
          });
    },
  });

// Sowi Pupil (Analiza 17): pokoik — 76 BPM, G-dur (G–e–C–D ×2), pozytywka: cichy trójkąt z filtrem, bas półnutami,
// bez perkusji. Długie nuty i dużo przerw, żeby melodia nie męczyła przy codziennych wizytach.
const petTheme = () =>
  stageTheme({
    bpm: 76,
    chords: [
      ["G2", "G3", "B3", "D4"],
      ["E2", "E3", "G3", "B3"],
      ["C3", "C4", "E4", "G4"],
      ["D3", "D4", "F#4", "A4"],
      ["G2", "G3", "B3", "D4"],
      ["E2", "E3", "G3", "B3"],
      ["C3", "C4", "E4", "G4"],
      ["D3", "D4", "F#4", "A4"],
    ],
    bars: [
      [
        ["D5", 1],
        ["B4", 1],
        ["G4", 2],
      ],
      [
        ["E5", 1],
        ["D5", 0.5],
        ["B4", 0.5],
        ["E5", 2],
      ],
      [
        ["G5", 1],
        ["E5", 1],
        ["C5", 1],
        ["E5", 1],
      ],
      [
        ["D5", 2],
        ["A4", 2],
      ],
      [
        ["B4", 0.5],
        ["D5", 0.5],
        ["G5", 1],
        ["D5", 2],
      ],
      [
        ["E5", 1],
        ["G5", 1],
        ["B4", 2],
      ],
      [
        ["C5", 1],
        ["E5", 1],
        ["D5", 0.5],
        ["C5", 0.5],
        ["B4", 1],
      ],
      [
        ["A4", 1.5],
        ["F#4", 0.5],
        ["D5", 2],
      ],
    ],
    lead: "triangle",
    leadGain: 0.13,
    lowpass: 1800,
    bass: "half",
    drums: {
      pattern: ["", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
      gains: { kick: 0, snare: 0, hat: 0 },
    },
  });

// Muzyka: [nazwa, synteza, opis, kb/s] — motyw biegu 80 kb/s i pieśń humbaka 64 kb/s (lżejsze: Sowia Ucieczka
// ma budżet < 800 KB razem z rejsem na humbaku).
for (const [name, render, meta, kbps] of [
  ["menu", menuTheme, { label: "Motyw menu", bpm: 112, volume: 0.55 }, 96],
  ["humbak", whaleTheme, { label: "Pieśń humbaka (bonus)", bpm: 72, volume: 0.6 }, 64],
  ["ucieczka", runTheme, { label: "Sowia Ucieczka — bieg", bpm: 125, volume: 0.5 }, 80],
  // Sowie Tory: motyw na każdą planszę, 48 kb/s (4 motywy + pieśń humbaka + efekty mieszczą się w 800 KB).
  ["tory-biedronka", shopTheme, { label: "Sowie Tory — sklep Biedronka", bpm: 118, volume: 0.5 }, 48],
  ["tory-festiwal", festivalTheme, { label: "Sowie Tory — festiwal roślin", bpm: 104, volume: 0.5 }, 48],
  ["tory-prl", prlTheme, { label: "Sowie Tory — blokowisko PRL", bpm: 132, volume: 0.5 }, 48],
  ["tory-amic", stationTheme, { label: "Sowie Tory — stacja Amic", bpm: 126, volume: 0.5 }, 48],
  // Sowa w Chmurach: motyw lotu, 48 kb/s (z efektami i pieśnią humbaka w budżecie 800 KB).
  ["chmury", cloudTheme, { label: "Sowa w Chmurach — lot", bpm: 100, volume: 0.5 }, 48],
  // Sowie Ogrody: motyw ogrodu, 48 kb/s (z efektami i pieśnią humbaka w budżecie 800 KB).
  ["ogrod", gardenTheme, { label: "Sowie Ogrody — ogród", bpm: 84, volume: 0.45 }, 48],
  // Łącz i Hoduj: motyw szklarni, 48 kb/s (z efektami w budżecie 800 KB).
  ["szklarnia", greenhouseTheme, { label: "Łącz i Hoduj — szklarnia", bpm: 76, volume: 0.4 }, 48],
  // Sowia Farma: dzień na farmie, wieczór w domu i ulica Sowiogrodu, 48 kb/s (z efektami w budżecie 800 KB).
  ["farma", farmTheme, { label: "Sowia Farma — dzień na farmie", bpm: 92, volume: 0.42 }, 48],
  ["farma-dom", homeTheme, { label: "Sowia Farma — dom", bpm: 70, volume: 0.38 }, 48],
  ["farma-miasteczko", townTheme, { label: "Sowia Farma — Sowiogród", bpm: 112, volume: 0.42 }, 48],
  // Sowia Farma — Pralnia pod Bąbelkiem (etap 4, PR3), 48 kb/s (w budżecie farmy < 800 KB).
  ["farma-pralnia", laundryTheme, { label: "Sowia Farma — Pralnia pod Bąbelkiem", bpm: 104, volume: 0.4 }, 48],
  // Sowia Farma — kopalnia (K7): Przedsionek, zwiedzanie, walka i boss, 48 kb/s (własny budżet kopalni < 800 KB).
  ["farma-przedsionek", lobbyTheme, { label: "Sowia Farma — Przedsionek kopalni", bpm: 76, volume: 0.38 }, 48],
  ["farma-kopalnia", caveTheme, { label: "Sowia Farma — kopalnia (zwiedzanie)", bpm: 80, volume: 0.4 }, 48],
  ["farma-walka", fightTheme, { label: "Sowia Farma — walka", bpm: 132, volume: 0.42 }, 48],
  ["farma-boss", bossTheme, { label: "Sowia Farma — boss", bpm: 120, volume: 0.5 }, 48],
  // Sowi Pupil: spokojna pozytywka w pokoiku, 40 kb/s (miękkie dźwięki, a wszystkie nagrania mają się zmieścić w 3 MB).
  ["pupil", petTheme, { label: "Sowi Pupil — pokoik", bpm: 76, volume: 0.38 }, 40],
]) {
  random = mulberry32(name.length * 104729);
  const channels = render();
  const peak = Math.max(
    ...channels.map((channel) => channel.reduce((max, value) => Math.max(max, Math.abs(value)), 0)),
  );
  for (const channel of channels)
    for (let index = 0; index < channel.length; index += 1)
      channel[index] = Math.tanh((channel[index] / peak) * 0.8 * 1.2) / Math.tanh(1.2);
  manifest.music[name] = write("music", name, channels, kbps, { ...meta, loop: true });
}

writeFileSync(join(OUT, "audio.json"), `${JSON.stringify(manifest, null, 2)}\n`);
const total = [...Object.values(manifest.sfx), ...Object.values(manifest.music)].reduce(
  (sum, item) => sum + item.bytes,
  0,
);
console.log(
  `efekty: ${Object.keys(manifest.sfx).length}, muzyka: ${Object.keys(manifest.music).length}, razem ${(total / 1024).toFixed(0)} KB`,
);
