// Sowia Farma — wygląd w kopalni z Sowiego Butiku (etap K8, Analiza 9 rozdz. 7.3): Lampa-humbak, hełm-czajniczek,
// kapelusz-galaktyka, kapelusz poszukiwaczki z piórem humbaka i Wagonik-rakieta. Tylko wygląd — jednorazowe rzeczy
// z dziennika `kupione`, odbierane do `mine.looks`, zakładane i zdejmowane w Przedsionku; czapki tylko dla swoich klas.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CLASS_IDS, LOOKS, LOOK_BUTIK, LOOK_IDS, ROCKET_RIDE } from "../../SowiaFarma/data/mine.js";
import { drawOutfit, paintGearIcon, paintOutfit } from "../../SowiaFarma/render/art/outfits.js";
import { activeLook, claimButikLooks, lookOn, mineOf, normalizeMine, toggleLook } from "../../SowiaFarma/sim/mine.js";
import { defaultState } from "../../SowiaFarma/state.js";
import { CATALOG, isReady, isRepeatable, itemById } from "../../shared/meta/wypluffki.js";
import { shopTiles } from "../../shared/dziupla/butik.js";

/** Płótno na niby: każda metoda to nic nierobiąca funkcja, liczy wypełnienia i wartości nieskończone. */
function fakeContext() {
  const calls = { fill: 0, bad: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const gradient = { addColorStop: check };
  const target = { calls, globalAlpha: 1 };
  return new Proxy(target, {
    get(object, key) {
      if (key in object) return object[key];
      if (key === "fill") return () => (calls.fill += 1);
      if (key === "createLinearGradient" || key === "createRadialGradient")
        return (...values) => (check(...values), gradient);
      return (...values) => check(...values);
    },
    set(object, key, value) {
      object[key] = value;
      return true;
    },
  });
}

// Świeża farma z otwartą kopalnią.
const fresh = () => {
  const state = defaultState("f-wyglad");
  state.adventure = { mine: normalizeMine({ unlocked: true }) };
  return state;
};

test("dane: pięć rzeczy „tylko wygląd”, każda z rzeczą w Sowim Butiku, czapki tylko dla swoich klas", () => {
  assert.deepEqual(LOOK_IDS, [
    "wyglad:lampa-humbak",
    "wyglad:helm-czajniczek",
    "wyglad:kapelusz-galaktyka",
    "wyglad:kapelusz-humbak",
    "wyglad:wagonik-rakieta",
  ]);
  const tiles = shopTiles({ games: ["farma"], wallet: { saldo: 0, kupione: {} } });
  const hats = LOOK_IDS.filter((id) => LOOKS[id].kind === "czapka");
  assert.deepEqual(
    hats.map((id) => LOOKS[id].classes),
    [["wojowniczka"], ["czarodziejka"], ["poszukiwaczka"]],
  );
  for (const id of LOOK_IDS) {
    const look = LOOKS[id];
    assert.equal(look.id, id);
    assert.ok(["lampa", "czapka", "zjazd"].includes(look.kind), id);
    assert.ok(look.classes === null || look.classes.every((cls) => CLASS_IDS.includes(cls)), id);
    assert.match(look.note, /^Tylko wygląd/, id);
    assert.equal(LOOK_BUTIK[look.butik], id, `${id}: odwrotny słownik Butiku`);
    // Rzecz w katalogu Wypluffek: gotowa, jednorazowa, tylko z Farmą, w dziale „kopalnia”, z ikoną w Butiku.
    const entry = itemById(look.butik);
    assert.ok(entry, look.butik);
    assert.equal(entry.label, look.name, `${id}: ta sama nazwa w Butiku i w Przedsionku`);
    assert.equal(isReady(entry), true, look.butik);
    assert.equal(isRepeatable(entry), false, `${look.butik}: kupuje się raz`);
    assert.equal(entry.requires, "farma", look.butik);
    assert.equal(entry.section, "kopalnia", look.butik);
    assert.match(entry.text, /Tylko wygląd/, look.butik);
    const tile = tiles.find((item) => item.id === look.butik);
    assert.ok(tile && tile.section === "kopalnia" && tile.ready, `${look.butik}: kafelek w Butiku`);
    assert.notEqual(tile.icon, "✨", `${look.butik}: własna ikona w Butiku`);
  }
  assert.equal(CATALOG.filter((entry) => LOOK_BUTIK[entry.id]).length, LOOK_IDS.length);
  assert.ok(ROCKET_RIDE.seconds > 0 && ROCKET_RIDE.land > 0 && ROCKET_RIDE.land < 1 && ROCKET_RIDE.height > 0);
});

test("odbiór z Butiku: dopisuje raz (założone), nieznane id pomija; normalizacja wyrzuca obce klucze", () => {
  const state = fresh();
  const mine = mineOf(state);
  assert.deepEqual(mine.looks, []);
  assert.deepEqual(activeLook(mine, "wojowniczka"), { hat: null, lamp: false, rocket: false });
  const added = claimButikLooks(state, ["farma:lampa-humbak", "farma:helm-czajniczek", "farma:kapec", "skorka:zlota"]);
  assert.deepEqual(added, ["wyglad:lampa-humbak", "wyglad:helm-czajniczek"]);
  assert.deepEqual(
    claimButikLooks(state, ["farma:lampa-humbak"]),
    [],
    "dziennik „na zawsze” — drugi odbiór nic nie dodaje",
  );
  assert.equal(lookOn(mine, "wyglad:lampa-humbak"), true, "od razu założone");
  const clean = normalizeMine({ ...mine, looks: [...mine.looks, "wyglad:nie-ma", 7], looksOff: ["wyglad:nie-ma"] });
  assert.deepEqual(clean.looks, ["wyglad:lampa-humbak", "wyglad:helm-czajniczek"]);
  assert.deepEqual(clean.looksOff, []);
  assert.deepEqual(normalizeMine({}).looks, []);
});

test("Przedsionek: zakładanie i zdejmowanie, czapka tylko dla swojej klasy, lampa i wagonik dla każdej", () => {
  const state = fresh();
  claimButikLooks(state, [
    "farma:lampa-humbak",
    "farma:helm-czajniczek",
    "farma:kapelusz-galaktyka",
    "farma:kapelusz-humbak",
    "farma:wagonik-rakieta",
  ]);
  const mine = mineOf(state);
  assert.deepEqual(activeLook(mine, "wojowniczka"), { hat: "wyglad:helm-czajniczek", lamp: true, rocket: true });
  assert.equal(activeLook(mine, "czarodziejka").hat, "wyglad:kapelusz-galaktyka");
  assert.equal(activeLook(mine, "poszukiwaczka").hat, "wyglad:kapelusz-humbak");
  for (const cls of ["astronautka", "piratka", "ogrodniczka"]) {
    assert.deepEqual(activeLook(mine, cls), { hat: null, lamp: true, rocket: true }, `${cls}: własny strój premium`);
  }
  assert.deepEqual(toggleLook(state, "wyglad:helm-czajniczek"), { ok: true, id: "wyglad:helm-czajniczek", on: false });
  assert.equal(activeLook(mine, "wojowniczka").hat, null, "zdjęty — znów hełm-garnek");
  assert.deepEqual(toggleLook(state, "wyglad:helm-czajniczek"), { ok: true, id: "wyglad:helm-czajniczek", on: true });
  assert.equal(activeLook(mine, "wojowniczka").hat, "wyglad:helm-czajniczek");
  toggleLook(state, "wyglad:wagonik-rakieta");
  assert.equal(activeLook(mine, "wojowniczka").rocket, false);
  // Bez zakupu albo nieznane — nic się nie zmienia.
  const other = fresh();
  assert.equal(toggleLook(other, "wyglad:lampa-humbak").reason, "brak-przedmiotu");
  assert.equal(toggleLook(other, "bron:patyk").reason, "brak-przedmiotu");
  assert.deepEqual(mineOf(other).looksOff, []);
  // Stary zapis bez pól wyglądu (sprzed K8) też działa.
  const old = fresh();
  delete mineOf(old).looks;
  delete mineOf(old).looksOff;
  assert.equal(toggleLook(old, "wyglad:lampa-humbak").reason, "brak-przedmiotu");
  assert.deepEqual(claimButikLooks(old, ["farma:lampa-humbak"]), ["wyglad:lampa-humbak"]);
  assert.equal(activeLook(mineOf(old), "piratka").lamp, true);
});

test("rysunki: ikony pięciu rzeczy i Sówka w każdej klasie z wyglądem rysują się bez błędów", () => {
  const context = fakeContext();
  for (const id of LOOK_IDS) {
    const before = context.calls.fill;
    assert.equal(paintGearIcon(context, id), true, id);
    assert.ok(context.calls.fill > before + 3, id);
  }
  const allHats = LOOK_IDS.filter((id) => LOOKS[id].kind === "czapka");
  for (const cls of CLASS_IDS) {
    for (const hat of [null, ...allHats]) {
      for (const look of [
        { hat, lamp: false, ride: null },
        { hat, lamp: true, ride: { fade: 1 } },
        { hat, lamp: true, ride: { fade: 0.3 } },
      ]) {
        for (const time of [0, 1.3]) {
          paintOutfit(context, cls, "behind", {}, look, time);
          paintOutfit(context, cls, "front", {}, look, time);
        }
      }
    }
    drawOutfit(context, 2, 3, { cls, layer: "front", look: { hat: null, lamp: true, ride: { fade: 1 } }, time: 2 });
  }
  assert.equal(context.calls.bad, 0);
});
