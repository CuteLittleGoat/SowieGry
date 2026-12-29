// Testy jednostkowe dźwięku: manifest i pliki MP3, funkcje pomocnicze silnika audio, silnik na atrapie Web Audio.
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  alignByFingerprint,
  createAudio,
  decodeFingerprint,
  DEFAULT_VOLUMES,
  findOnset,
  loopPoints,
  MAX_VOICES,
  trimToLoop,
  variedRate,
  volumesFromSettings,
  volumeToGain,
} from "../../shared/engine/audio.js";
import { GAME_SOUNDS as CHMURY_SOUNDS } from "../../SowaWChmurach/config.js";
import { BAY_MUSIC, GAME_SOUNDS as OGRODY_SOUNDS, GARDEN_MUSIC } from "../../SowieOgrody/ogrod/config.js";
import { GAME_SOUNDS as LACZ_SOUNDS, GREENHOUSE_MUSIC, POOL_MUSIC } from "../../LaczIHoduj/config.js";
import { GAME_SOUNDS as TORY_SOUNDS } from "../../SowieTory/config.js";
import { STAGES as TORY_STAGES } from "../../SowieTory/stages.js";
import {
  GAME_SOUNDS as FARMA_SOUNDS,
  MINE_MUSIC,
  MINE_SOUNDS,
  SCENE_MUSIC as FARMA_MUSIC,
} from "../../SowiaFarma/config.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const audioRoot = join(root, "assets/audio");
const manifest = JSON.parse(readFileSync(join(audioRoot, "audio.json"), "utf8"));

test("manifest dźwięków: ok. 25 efektów, muzyka menu i humbaka, pliki MP3, razem poniżej 3 MB", () => {
  const sfx = Object.entries(manifest.sfx);
  assert.ok(sfx.length >= 25, `efekty: ${sfx.length}`);
  for (const name of [
    "skok",
    "lisc",
    "trafienie-pracu",
    "trafienie-amic",
    "koza-meee",
    "humbak-plusk",
    "rekord",
    "koniec-gry",
    "odliczanie",
    "klik",
    "polaczenie",
    "zakup",
  ]) {
    assert.ok(manifest.sfx[name], name);
  }
  assert.deepEqual(Object.keys(manifest.music).sort(), [
    "chmury",
    "farma",
    "farma-boss",
    "farma-dom",
    "farma-kopalnia",
    "farma-miasteczko",
    "farma-pralnia",
    "farma-przedsionek",
    "farma-walka",
    "humbak",
    "menu",
    "ogrod",
    "pupil",
    "szklarnia",
    "tory-amic",
    "tory-biedronka",
    "tory-festiwal",
    "tory-prl",
    "ucieczka",
  ]);
  let total = 0;
  for (const [name, item] of [...sfx, ...Object.entries(manifest.music)]) {
    const path = join(audioRoot, item.file);
    assert.ok(existsSync(path), item.file);
    const data = readFileSync(path);
    assert.equal(data.length, item.bytes, `${name}: rozmiar`);
    // Nagłówek ramki MPEG (synchronizacja 11 bitów) albo znacznik ID3.
    assert.ok(
      (data[0] === 0xff && (data[1] & 0xe0) === 0xe0) || data.toString("latin1", 0, 3) === "ID3",
      `${name}: to nie MP3`,
    );
    assert.ok(item.duration > 0 && Math.abs(item.samples / manifest.sampleRate - item.duration) < 0.001, name);
    assert.ok(item.volume > 0 && item.volume <= 1, name);
    assert.match(item.label, /\S/, name);
    if (item.loop) assert.equal(decodeFingerprint(item.fingerprint).length, 4096, `${name}: odcisk pętli`);
    total += statSync(path).size;
  }
  assert.ok(manifest.music.menu.loop && manifest.music.humbak.loop && manifest.sfx.szybowanie.loop);
  // Motyw Sowiej Ucieczki: 125 BPM, 8 taktów (ok. 15 s), lekki (budżet gry < 800 KB).
  assert.ok(manifest.music.ucieczka.loop && manifest.music.ucieczka.bpm === 125);
  assert.ok(Math.abs(manifest.music.ucieczka.duration - (8 * 4 * 60) / 125) < 0.01);
  assert.ok(manifest.music.ucieczka.bytes < 200 * 1024);
  assert.ok(total < 3 * 1024 * 1024, `razem ${total} B`);
  assert.match(readFileSync(join(audioRoot, "LICENSES.md"), "utf8"), /CC0/);
});

test("Sowie Tory: motyw każdej planszy (8 taktów, pętla, 48 kb/s) i budżet dźwięku gry poniżej 800 KB", () => {
  const themes = TORY_STAGES.map((stage) => `tory-${stage.id}`);
  assert.deepEqual(themes, ["tory-biedronka", "tory-festiwal", "tory-prl", "tory-amic"]);
  const licenses = readFileSync(join(audioRoot, "LICENSES.md"), "utf8");
  for (const name of themes) {
    const item = manifest.music[name];
    assert.ok(item?.loop && item.bpm > 0, name);
    assert.ok(Math.abs(item.duration - (8 * 4 * 60) / item.bpm) < 0.01, `${name}: 8 taktów`);
    assert.ok(item.bytes < 120 * 1024, `${name}: ${item.bytes} B`);
    assert.ok(licenses.includes(item.file), `${name}: licencja`);
  }
  for (const name of TORY_SOUNDS) assert.ok(manifest.sfx[name], name);
  const total =
    TORY_SOUNDS.reduce((sum, name) => sum + manifest.sfx[name].bytes, 0) +
    [...themes, "humbak"].reduce((sum, name) => sum + manifest.music[name].bytes, 0);
  assert.ok(total < 800 * 1024, `Sowie Tory: ${total} B`);
});

test("Sowa w Chmurach: motyw lotu (8 taktów, pętla, 48 kb/s), efekty w manifeście i budżet dźwięku poniżej 800 KB", () => {
  const theme = manifest.music.chmury;
  assert.ok(theme?.loop && theme.bpm === 100);
  assert.ok(Math.abs(theme.duration - (8 * 4 * 60) / theme.bpm) < 0.01, "8 taktów");
  assert.ok(theme.bytes < 120 * 1024, `${theme.bytes} B`);
  assert.ok(readFileSync(join(audioRoot, "LICENSES.md"), "utf8").includes(theme.file), "licencja");
  for (const name of CHMURY_SOUNDS) assert.ok(manifest.sfx[name], name);
  assert.ok(CHMURY_SOUNDS.includes("humbak-plusk") && CHMURY_SOUNDS.includes("humbak-piesn"));
  const total =
    CHMURY_SOUNDS.reduce((sum, name) => sum + manifest.sfx[name].bytes, 0) + manifest.music.humbak.bytes + theme.bytes;
  assert.ok(total < 800 * 1024, `Sowa w Chmurach: ${total} B`);
});

test("Sowie Ogrody (nowa odsłona): motyw ogrodu (8 taktów, pętla, 48 kb/s), efekty w manifeście i budżet poniżej 800 KB", () => {
  const theme = manifest.music[GARDEN_MUSIC];
  assert.equal(GARDEN_MUSIC, "ogrod");
  assert.ok(theme?.loop && theme.bpm === 84);
  assert.ok(Math.abs(theme.duration - (8 * 4 * 60) / theme.bpm) < 0.01, "8 taktów");
  assert.ok(theme.bytes < 150 * 1024, `${theme.bytes} B`);
  assert.ok(readFileSync(join(audioRoot, "LICENSES.md"), "utf8").includes(theme.file), "licencja");
  assert.ok(manifest.music[BAY_MUSIC], "pieśń humbaka w Zatoce");
  for (const name of OGRODY_SOUNDS) assert.ok(manifest.sfx[name], name);
  assert.equal(new Set(OGRODY_SOUNDS).size, OGRODY_SOUNDS.length);
  const total =
    OGRODY_SOUNDS.reduce((sum, name) => sum + manifest.sfx[name].bytes, 0) +
    manifest.music[BAY_MUSIC].bytes +
    theme.bytes;
  assert.ok(total < 800 * 1024, `Sowie Ogrody: ${total} B`);
});

test("Łącz i Hoduj: motyw szklarni (8 taktów, pętla, 76 BPM), motyw basenu, efekty w manifeście i budżet poniżej 800 KB", () => {
  const theme = manifest.music[GREENHOUSE_MUSIC];
  assert.equal(GREENHOUSE_MUSIC, "szklarnia");
  assert.ok(theme?.loop && theme.bpm === 76);
  assert.ok(Math.abs(theme.duration - (8 * 4 * 60) / theme.bpm) < 0.01, "8 taktów");
  assert.ok(theme.bytes < 160 * 1024, `${theme.bytes} B`);
  assert.ok(readFileSync(join(audioRoot, "LICENSES.md"), "utf8").includes(theme.file), "licencja");
  for (const name of LACZ_SOUNDS) assert.ok(manifest.sfx[name], name);
  assert.equal(new Set(LACZ_SOUNDS).size, LACZ_SOUNDS.length);
  // Basen Humbaka gra wspólny motyw humbaka.
  assert.equal(POOL_MUSIC, "humbak");
  assert.ok(manifest.music[POOL_MUSIC]?.loop);
  const total =
    LACZ_SOUNDS.reduce((sum, name) => sum + manifest.sfx[name].bytes, 0) +
    theme.bytes +
    manifest.music[POOL_MUSIC].bytes;
  assert.ok(total < 800 * 1024, `Łącz i Hoduj: ${total} B`);
});

test("Sowia Farma (F8, PR3): cztery motywy (farma, dom, Sowiogród, Pralnia pod Bąbelkiem — 8 taktów, pętla), odgłosy farmy w manifeście i budżet poniżej 800 KB", () => {
  assert.deepEqual(
    [...new Set(Object.values(FARMA_MUSIC))],
    ["farma", "farma-dom", "farma-miasteczko", "farma-pralnia"],
  );
  const licenses = readFileSync(join(audioRoot, "LICENSES.md"), "utf8");
  for (const name of new Set(Object.values(FARMA_MUSIC))) {
    const item = manifest.music[name];
    assert.ok(item?.loop && item.bpm > 0, name);
    assert.ok(Math.abs(item.duration - (8 * 4 * 60) / item.bpm) < 0.01, `${name}: 8 taktów`);
    assert.ok(item.bytes < 170 * 1024, `${name}: ${item.bytes} B`);
    assert.ok(licenses.includes(item.file), `${name}: licencja`);
  }
  for (const name of ["gruchanie", "chrumkanie", "deszcz", "ziewniecie", "przekop", "siew", "zbior", "kolysanka"])
    assert.ok(FARMA_SOUNDS.includes(name), name);
  assert.equal(manifest.sfx.deszcz.loop, true, "deszcz — pętla");
  for (const name of FARMA_SOUNDS) assert.ok(manifest.sfx[name], name);
  assert.equal(new Set(FARMA_SOUNDS).size, FARMA_SOUNDS.length);
  const total =
    FARMA_SOUNDS.reduce((sum, name) => sum + manifest.sfx[name].bytes, 0) +
    [...new Set(Object.values(FARMA_MUSIC))].reduce((sum, name) => sum + manifest.music[name].bytes, 0);
  assert.ok(total < 800 * 1024, `Sowia Farma: ${total} B`);
});

test("Sowia Farma (K7): cztery motywy kopalni (przedsionek, zwiedzanie, walka, boss — 8 taktów, pętla), odgłosy kopalni i budżet poniżej 800 KB", () => {
  assert.deepEqual(Object.values(MINE_MUSIC), ["farma-przedsionek", "farma-kopalnia", "farma-walka", "farma-boss"]);
  const licenses = readFileSync(join(audioRoot, "LICENSES.md"), "utf8");
  for (const name of Object.values(MINE_MUSIC)) {
    const item = manifest.music[name];
    assert.ok(item?.loop && item.bpm > 0, name);
    assert.ok(Math.abs(item.duration - (8 * 4 * 60) / item.bpm) < 0.01, `${name}: 8 taktów`);
    assert.ok(item.bytes < 170 * 1024, `${name}: ${item.bytes} B`);
    assert.ok(licenses.includes(item.file), `${name}: licencja`);
  }
  // Walka szybsza od zwiedzania, boss pomiędzy — zmiana nastroju słyszalna od razu.
  assert.ok(manifest.music["farma-walka"].bpm > manifest.music["farma-boss"].bpm);
  assert.ok(manifest.music["farma-boss"].bpm > manifest.music["farma-kopalnia"].bpm);
  for (const name of MINE_SOUNDS) assert.ok(manifest.sfx[name], name);
  assert.equal(new Set(MINE_SOUNDS).size, MINE_SOUNDS.length);
  for (const name of ["kilof", "machniecie", "au", "lyk", "boss-wygrana", "omdlenie"])
    assert.ok(MINE_SOUNDS.includes(name), name);
  const total =
    MINE_SOUNDS.reduce((sum, name) => sum + manifest.sfx[name].bytes, 0) +
    Object.values(MINE_MUSIC).reduce((sum, name) => sum + manifest.music[name].bytes, 0);
  assert.ok(total < 800 * 1024, `kopalnia: ${total} B`);
});

test("głośność: suwak 0–100 → wzmocnienie, ustawienia profilu i stare przełączniki", () => {
  assert.equal(volumeToGain(0), 0);
  assert.equal(volumeToGain(100), 1);
  assert.equal(volumeToGain(50), 0.25);
  assert.equal(volumeToGain(150), 1);
  assert.equal(volumeToGain(-5), 0);
  assert.deepEqual(volumesFromSettings({}), DEFAULT_VOLUMES);
  assert.deepEqual(volumesFromSettings({ volumeMaster: 30, volumeMusic: 40, volumeSfx: 101 }), {
    master: 30,
    music: 40,
    sfx: 100,
  });
  assert.deepEqual(volumesFromSettings({ music: false, sfx: false, volumeMusic: 90 }), {
    master: 80,
    music: 0,
    sfx: 0,
  });
});

test("pomocnicy: początek dźwięku, punkty pętli, wariacja wysokości ±5%", () => {
  const data = new Float32Array(100);
  data[37] = 0.5;
  assert.equal(findOnset(data, 0.02), 37);
  assert.equal(findOnset(new Float32Array(10), 0.02), 0);
  const points = loopPoints({ decodedOnset: 0.03, onset: 0.005, duration: 2, bufferDuration: 2.1 });
  assert.ok(Math.abs(points.offset - 0.025) < 1e-9 && points.loopStart === points.offset);
  assert.ok(Math.abs(points.loopEnd - 2.025) < 1e-9);
  assert.equal(loopPoints({ decodedOnset: 0.03, onset: 0, duration: 2, bufferDuration: 1.5 }).loopEnd, 1.5);
  assert.equal(loopPoints({ decodedOnset: 0, onset: 0.01, duration: 1 }).offset, 0);
  assert.equal(loopPoints({ decodedOnset: 5, onset: 0, duration: 1 }).offset, 0.2);
  // Jedno okrążenie pętli jako osobny bufor (bez opóźnienia dekodera na początku i ciszy na końcu).
  const channels = [
    Float32Array.from({ length: 10 }, (_, index) => index),
    Float32Array.from({ length: 10 }, (_, index) => -index),
  ];
  const decoded = {
    length: 10,
    numberOfChannels: 2,
    sampleRate: 48000,
    getChannelData: (channel) => channels[channel],
  };
  const created = [];
  const createBuffer = (count, length, rate) => {
    const data = Array.from({ length: count }, () => new Float32Array(length));
    created.push([count, length, rate]);
    return { length, numberOfChannels: count, sampleRate: rate, getChannelData: (channel) => data[channel] };
  };
  const lap = trimToLoop(decoded, 2.4, 5.6, createBuffer);
  assert.deepEqual(created, [[2, 6, 48000]]);
  assert.deepEqual([...lap.getChannelData(0)], [2, 3, 4, 5, 6, 7]);
  assert.deepEqual([...lap.getChannelData(1)], [-2, -3, -4, -5, -6, -7]);
  assert.equal(trimToLoop(decoded, 8, 5, createBuffer).length, 2, "koniec bufora ogranicza okrążenie");
  assert.equal(trimToLoop(decoded, 0, 10, createBuffer), decoded, "nic do przycięcia — oryginał");
  assert.equal(trimToLoop(decoded, 0, 12, createBuffer), decoded);
  assert.equal(trimToLoop(decoded, 9.6, 3, createBuffer), decoded, "za krótkie okrążenie — oryginał");
  assert.equal(
    variedRate(1, () => 0),
    0.95,
  );
  assert.equal(
    variedRate(1, () => 1),
    1.05,
  );
  assert.equal(
    variedRate(2, () => 0.5),
    2,
  );
});

test("odcisk pętli: dokładne przesunięcie dekodera także przy 48 kHz", () => {
  let seed = 1;
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const original = Float32Array.from({ length: 6000 }, (_, index) => Math.sin(index * 0.05) * 0.5 + noise() * 0.3);
  const fingerprint = Int8Array.from(original.slice(0, 4096), (value) => Math.round(value * 127));
  const base64 = Buffer.from(fingerprint.buffer).toString("base64");
  assert.deepEqual([...decodeFingerprint(base64)], [...fingerprint]);
  for (const delay of [0, 529, 1105, 1524]) {
    const decoded = new Float32Array(delay + original.length);
    decoded.set(original, delay);
    const lag = alignByFingerprint(decoded, 44100, fingerprint, 44100);
    assert.equal(Math.round(lag * 44100), delay);
  }
  // Kontekst 48 kHz: bufor przepróbkowany liniowo.
  const delay = 1105;
  const resampled = new Float32Array(Math.round(((delay + original.length) * 48000) / 44100));
  for (let index = 0; index < resampled.length; index += 1) {
    const position = (index * 44100) / 48000 - delay;
    const left = Math.floor(position);
    const fraction = position - left;
    resampled[index] = left < 0 ? 0 : (original[left] ?? 0) * (1 - fraction) + (original[left + 1] ?? 0) * fraction;
  }
  const lag = alignByFingerprint(resampled, 48000, fingerprint, 44100);
  assert.ok(Math.abs(lag * 44100 - delay) <= 2, `przesunięcie ${lag * 44100}`);
});

// ---------- atrapa Web Audio ----------

// Atrapa AudioParam: wartość i zapisane zmiany w czasie.
function fakeParam(value = 1) {
  return {
    value,
    ramps: [],
    cancelScheduledValues() {},
    setValueAtTime(next) {
      this.value = next;
    },
    linearRampToValueAtTime(next, time) {
      this.ramps.push([next, time]);
      this.value = next;
    },
  };
}

// Atrapa AudioContext: węzły, czas, stan (wstrzymany / działa) i zapis tego, co zagrano.
function fakeContext() {
  const context = {
    state: "suspended",
    currentTime: 0,
    sampleRate: 44100,
    destination: { name: "destination" },
    started: [],
    suspended: 0,
    createGain: () => ({ gain: fakeParam(1), connect() {} }),
    createStereoPanner: () => ({ pan: fakeParam(0), connect() {} }),
    createBuffer: () => ({}),
    createBufferSource() {
      const source = {
        playbackRate: fakeParam(1),
        connect() {},
        start(time, offset) {
          source.startedAt = [time, offset];
          context.started.push(source);
        },
        stop() {
          source.stopped = true;
        },
      };
      return source;
    },
    decodeAudioData(_data, resolve) {
      const buffer = {
        duration: 1.2,
        length: 52920,
        numberOfChannels: 1,
        sampleRate: 44100,
        getChannelData: () => new Float32Array(52920),
      };
      resolve(buffer);
      return Promise.resolve(buffer);
    },
    resume() {
      context.state = "running";
      return Promise.resolve();
    },
    suspend() {
      context.suspended += 1;
      return Promise.resolve();
    },
  };
  return context;
}

// Silnik dźwięku z atrapami kontekstu, dokumentu i wibracji; zwraca też słuchaczy i wibracje.
function setup(extra = {}) {
  const context = fakeContext();
  const listeners = {};
  const doc = { visibilityState: "visible", addEventListener: (type, handler) => (listeners[type] = handler) };
  const vibrations = [];
  const nav = { vibrate: (pattern) => (vibrations.push(pattern), true), ...extra.nav };
  let fetches = 0;
  const audio = createAudio({
    manifest,
    baseUrl: "https://example.test/assets/audio/",
    createContext: () => context,
    fetchImpl: async () => {
      fetches += 1;
      return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) };
    },
    random: () => 0.5,
    doc,
    nav,
    ...extra.options,
  });
  return { audio, context, doc, listeners, vibrations, fetches: () => fetches };
}

test("silnik audio: odblokowanie, efekty z limitem głosów i odstępów, wariacja wysokości", async () => {
  const { audio, context } = setup();
  assert.equal(audio.play("skok"), null, "przed odblokowaniem cisza");
  assert.equal(audio.stats().skipped, 1);
  assert.equal(await audio.unlock(), true);
  await audio.preload();
  assert.equal(audio.state().loaded, Object.keys(manifest.sfx).length);
  const handle = audio.play("skok", { pitch: 1.5 });
  assert.ok(handle);
  assert.equal(handle.rate, 1.5);
  assert.equal(audio.play("skok"), null, "za krótki odstęp");
  context.currentTime = 1;
  assert.ok(audio.play("skok"));
  assert.throws(() => audio.play("nie-ma"), /Nieznany dźwięk/);

  // Limit głosów jednego dźwięku (lisc: 4) — najstarszy jest zatrzymywany.
  for (let index = 0; index < 6; index += 1) {
    context.currentTime += 0.1;
    audio.play("lisc");
  }
  assert.ok(audio.state().voices <= MAX_VOICES);
  assert.ok(context.started.filter((source) => source.stopped).length >= 2);
  assert.equal(audio.stats().played, 8);
});

test("silnik audio: muzyka w pętli z przenikaniem, ściszanie, suwaki, ustawienia, tło i wibracje", async () => {
  const { audio, context, doc, listeners, vibrations } = setup();
  await audio.unlock();
  assert.equal(await audio.playMusic("menu"), true);
  assert.equal(audio.currentMusic(), "menu");
  const menuSource = context.started.at(-1);
  // Bufor pętli to jedno okrążenie: gra w całości, bez punktów pętli i bez przesunięcia startu.
  assert.equal(menuSource.loop, true);
  assert.equal(menuSource.loopStart, undefined);
  assert.equal(menuSource.loopEnd, undefined);
  assert.deepEqual(menuSource.startedAt, [0, undefined]);
  await audio.playMusic("humbak");
  assert.equal(menuSource.stopped, true, "poprzedni utwór wygaszony");
  audio.duck(0.3);
  assert.equal(audio.state().ducked, true);
  audio.unduck();
  assert.equal(audio.state().ducked, false);
  audio.stopMusic();
  assert.equal(audio.currentMusic(), null);
  await assert.rejects(audio.playMusic("disco"), /Nieznana muzyka/);

  audio.setVolume("music", 35.4);
  assert.equal(audio.volume("music"), 35);
  assert.throws(() => audio.setVolume("bas", 1));
  audio.applySettings({ volumeMaster: 50, sfx: false, vibration: false });
  assert.deepEqual(audio.state().volumes, { master: 50, music: 60, sfx: 0 });
  assert.equal(audio.play("klik"), null, "efekty wyłączone");
  assert.equal(audio.vibrate(30), false);
  audio.setVibration(true);
  assert.equal(audio.vibrate(30), true);
  assert.deepEqual(vibrations, [30]);

  doc.visibilityState = "hidden";
  listeners.visibilitychange();
  assert.equal(context.suspended, 1);
});

test("silnik audio: sesja „ambient” w Safari i brak Web Audio", async () => {
  const session = {};
  const { audio } = setup({ nav: { audioSession: session } });
  await audio.unlock();
  assert.equal(session.type, "ambient");
  assert.equal(audio.state().session, "ambient");
  const silent = createAudio({
    manifest,
    baseUrl: "https://example.test/",
    createContext: () => null,
    doc: null,
    nav: {},
  });
  assert.equal(await silent.unlock(), false);
  assert.equal(silent.canVibrate(), false);
});

test("silnik audio: palcem dźwięk rusza dopiero w geście zakończonym — nasłuch zostaje, aż kontekst gra (iPhone)", async () => {
  // Jak Safari na iPhonie: wznowienie działa tylko w trakcie gestu zakończonego (pointerup / touchend / click).
  const { audio, context } = setup();
  let activation = false;
  context.resume = () => {
    if (activation) context.state = "running";
    return Promise.resolve();
  };
  // Muzyka zamówiona przed pierwszym dotknięciem (jak w Ogrodach) — kontekst powstaje wcześniej, wstrzymany.
  await audio.playMusic("menu");
  assert.equal(context.state, "suspended");
  const target = new EventTarget();
  audio.bindUnlock(target);
  const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
  target.dispatchEvent(new Event("pointerdown"));
  await settle();
  assert.equal(context.state, "suspended", "pointerdown palcem nie wystarcza");
  activation = true;
  target.dispatchEvent(new Event("pointerup"));
  await settle();
  assert.equal(context.state, "running", "pointerup wznawia dźwięk");
  assert.equal(audio.currentMusic(), "menu");
  // Po wznowieniu nasłuch znika: kolejne gesty nie wołają już wznowienia.
  let resumes = 0;
  context.resume = () => {
    resumes += 1;
    return Promise.resolve();
  };
  target.dispatchEvent(new Event("click"));
  target.dispatchEvent(new Event("touchend"));
  await settle();
  assert.equal(resumes, 0);
});

test("silnik audio: odblokowanie pierwszym gestem z pominięciem wskazanych gestów i wybrane efekty", async () => {
  const { audio, fetches } = setup({ options: { preloadOnUnlock: ["klik", "hu-hu"] } });
  const target = new EventTarget();
  audio.bindUnlock(target, { ignore: (event) => event.naOdnosnik === true });
  const tap = (type, naOdnosnik) => {
    const event = new Event(type);
    event.naOdnosnik = naOdnosnik;
    target.dispatchEvent(event);
  };
  const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

  // Stuknięcie w odnośnik (strona zaraz się zmieni): bez odblokowania i bez pobierania.
  tap("pointerdown", true);
  await settle();
  assert.equal(audio.state().unlocked, false);
  assert.equal(fetches(), 0);

  // Zwykłe dotknięcie odblokowuje i wczytuje tylko wskazane efekty; kolejne gesty nic nie zmieniają.
  tap("pointerdown", false);
  await settle();
  await settle();
  assert.equal(audio.state().unlocked, true);
  assert.equal(fetches(), 2);
  assert.ok(audio.loaded("klik") && audio.loaded("hu-hu") && !audio.loaded("skok"));
  tap("keydown", false);
  await settle();
  assert.equal(fetches(), 2);
});
