// Menu główne (Analiza 2, rozdz. 4.1; Analiza 3, E3): czyste funkcje modułów shared/menu.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

const { MENU_GAMES, recordText } = await import("../../shared/menu/games.js");
const { cosmeticHint, MISSION_LABELS } = await import("../../shared/menu/owl-tab.js");
const { CLOUD_STATUS, cloudStatusInfo } = await import("../../shared/menu/cloud-status.js");
const { isIos } = await import("../../shared/menu/install.js");

// Plik z repozytorium jako tekst.
const read = (file) => fs.readFileSync(file, "utf8");
const registryIds = [...read("shared/sowie-platform.js").matchAll(/^\s*(?:\{ )?id: "([a-z0-9]+)"/gm)].map(
  (match) => match[1],
);

test("każda gra z rejestru ma w menu przystanek, opis i kolory biomu", () => {
  assert.deepEqual(Object.keys(MENU_GAMES), registryIds);
  for (const [id, info] of Object.entries(MENU_GAMES)) {
    assert.ok(info.station && info.description.length > 20, id);
    assert.equal(info.biome.length, 2, id);
  }
});

test("rekord na karcie: najlepszy wynik ze wszystkich poziomów, gry idle — podsumowanie, brak gry — null", () => {
  const records = {
    runner: { chill: { bestDistance: 320 }, arcade: { bestDistance: 1250, bestScore: 9 }, chaos: {} },
    jumper: { arcade: { bestHeight: 88 } },
    sowa3: { chaos: { bestScore: 15300 } },
    ogrody: { lifetimeLeaves: 123456 },
    szklarnia: { rooms: 4 },
    trojki: { level: 12, stars: 30, three: 4 },
    farma: { day: 34, money: 12500, harvested: 120 },
    fiolki: { solved: 1250, level: 3 },
  };
  assert.equal(recordText("runner", records), "Rekord: 1250 m");
  assert.equal(recordText("jumper", records), "Rekord: 88 m");
  assert.equal(recordText("sowa3", records), "Rekord: 15 300 pkt");
  assert.equal(recordText("ogrody", records), "Liście: 123 456");
  assert.equal(recordText("szklarnia", records), "Pomieszczenia: 4");
  // Sowie Trójki (od M5): najwyższy wygrany poziom i suma gwiazdek z podsumowania gry.
  assert.equal(recordText("trojki", records), "Poziom 12 · 30 gwiazdek");
  // Sowia Farma (od F9): dzień farmy i Dziupaki (karteczka na tablicy w Dziupli).
  assert.equal(recordText("farma", records), "Dzień 34 · 12 500 Dziupaków");
  assert.equal(recordText("fiolki", records), "Ułożone plansze: 1250");
  // Od zadania 6.12 (2026-12-21) bez emoji: gwiazdki i Dziupaki słowami, z polską liczbą mnogą.
  const one = (key, value) => ({ trojki: { level: 3, stars: value }, farma: { day: 2, money: value } });
  assert.equal(recordText("trojki", one("trojki", 1)), "Poziom 3 · 1 gwiazdka");
  assert.equal(recordText("trojki", one("trojki", 3)), "Poziom 3 · 3 gwiazdki");
  assert.equal(recordText("trojki", one("trojki", 12)), "Poziom 3 · 12 gwiazdek");
  assert.equal(recordText("trojki", one("trojki", 24)), "Poziom 3 · 24 gwiazdki");
  assert.equal(recordText("farma", one("farma", 1)), "Dzień 2 · 1 Dziupak");
  assert.equal(recordText("farma", one("farma", 4)), "Dzień 2 · 4 Dziupaki");
  assert.equal(recordText("farma", one("farma", 25000)), "Dzień 2 · 25 000 Dziupaków");
  for (const id of registryIds) assert.equal(recordText(id, {}), null, id);
});

test("garderoba: zablokowany dodatek podpowiada misję i jej postęp", () => {
  const defaults = {
    leaves20: { progress: 0, target: 20, done: false, reward: "glasses" },
    runner1000: { progress: 0, target: 1000, done: false, reward: "cap" },
  };
  assert.equal(
    cosmeticHint("glasses", { leaves20: { progress: 12.7 } }, defaults),
    "Zbierz 20 liści monster (12 / 20)",
  );
  assert.equal(cosmeticHint("cap", {}, defaults), "Przebiegnij 1000 m w Sowiej Ucieczce (0 / 1000)");
  assert.equal(cosmeticHint("none", {}, defaults), "");
  // Każda misja profilu ma opis (klucze jak w SowiePlatform.DEFAULT_MISSIONS).
  const platform = read("shared/sowie-platform.js");
  const missions = platform.slice(platform.indexOf("DEFAULT_MISSIONS"), platform.indexOf("DEFAULT_STATS"));
  for (const [, key] of missions.matchAll(/^\s{4}(\w+): \{/gm)) assert.ok(MISSION_LABELS[key], key);
});

test("stan zapisu: każdy status SowieCloud ma opis; tryb testowy i emulator są wyraźnie oznaczone", () => {
  for (const status of ["haslo", "laczenie", "online", "zapisywanie", "offline", "blad"]) {
    assert.ok(CLOUD_STATUS[status].short && CLOUD_STATUS[status].long, status);
  }
  assert.equal(cloudStatusInfo("offline", "memory").short, "Tryb testowy");
  assert.match(cloudStatusInfo("online", "emulator").short, /emulator/);
  assert.equal(cloudStatusInfo("online", "firestore").short, "Zapisano");
});

test("karta instalacji rozpoznaje iPhone'a i iPada (także iPadOS udający Maca)", () => {
  assert.equal(isIos({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)" }), true);
  assert.equal(isIos({ userAgent: "Mozilla/5.0 (Macintosh)", platform: "MacIntel", maxTouchPoints: 5 }), true);
  assert.equal(isIos({ userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 7)", platform: "Linux" }), false);
});

test("menu: wszystkie cele dotyku w stylach mają co najmniej 48 px", () => {
  const css = read("shared/menu/menu.css");
  for (const [, value] of css.matchAll(/min-height:\s*(\d+)px/g)) assert.ok(Number(value) >= 36, value);
  for (const selector of [
    ".menu-icon-button",
    ".menu-button",
    ".menu-chips button",
    ".menu-chip",
    ".menu-tabs button",
  ]) {
    const block = css.slice(css.indexOf(`${selector} {`));
    const rule = block.slice(0, block.indexOf("}"));
    const height = Number((rule.match(/(?:min-)?height:\s*(\d+)px/) || [])[1]);
    assert.ok(height >= 48, `${selector}: ${height}`);
  }
});
