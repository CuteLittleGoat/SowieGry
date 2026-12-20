// Sowia Farma — rośliny niezwykłe i fantazyjne (Analiza 12, etap R6): katalog z polem `magic`, sprawdzanie katalogu,
// Chmurkowiec w deszcz (większa szansa na ★★), siła świecenia, iskierki i nasionka-sówki (render/magic.js),
// rysunki wszystkich etapów (Sowie oczka i Kozirożek mrugają).
import assert from "node:assert/strict";
import { test } from "node:test";
import { MAGIC_KINDS, PLANTS, plantById, validatePlants } from "../../SowiaFarma/data/plants.js";
import { paintFarmPlant, paintProduce } from "../../SowiaFarma/render/art/plants.js";
import { GLOW_WEATHER, createMagicLayer, glowStrength, sparkleSpots } from "../../SowiaFarma/render/magic.js";
import { qualityChances } from "../../SowiaFarma/sim/actions.js";
import { refreshUnlocks } from "../../SowiaFarma/sim/economy.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";

const R6 = [
  "swietlikowyDzwonek",
  "gwiezdnaFasola",
  "sowiPuchowiec",
  "teczowaMarchew",
  "ksiezycowaDynia",
  "szronowaRoza",
  "chmurkowiec",
  "lampionowiec",
  "kozirozek",
  "sowieOczka",
  "humbaczaTykwa",
  "liliaHumbaczka",
];

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
function fakeContext() {
  const calls = { fill: 0, stroke: 0, image: 0, bad: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const gradient = { addColorStop() {} };
  return new Proxy(
    {
      calls,
      globalAlpha: 1,
      fill: () => (calls.fill += 1),
      stroke: () => (calls.stroke += 1),
      drawImage: (...values) => {
        check(...values.slice(1));
        calls.image += 1;
      },
      createLinearGradient: () => gradient,
      createRadialGradient: () => gradient,
      measureText: () => ({ width: 10 }),
    },
    { get: (target, key) => (key in target ? target[key] : (...values) => check(...values)) },
  );
}

test("R6: 12 roślin niezwykłych i fantazyjnych na końcu katalogu — ceny, miejsca, odblokowanie i `magic`", () => {
  assert.deepEqual(validatePlants(), []);
  assert.deepEqual(
    PLANTS.slice(84, 96).map((entry) => entry.id),
    R6,
  );
  assert.deepEqual(
    R6.map((id) => {
      const entry = plantById(id);
      return [
        id,
        entry.place,
        entry.days,
        entry.regrow,
        entry.seed,
        entry.sell,
        entry.unlock,
        entry.magic?.kind ?? null,
      ];
    }),
    [
      ["swietlikowyDzwonek", "ogrod", 8, null, 70, 260, { rank: 3 }, "glow"],
      ["gwiezdnaFasola", "pole", 8, 3, 110, 80, { rank: 3 }, "glow"],
      ["sowiPuchowiec", "ogrod", 6, null, 50, 190, { rank: 3 }, "puch"],
      ["teczowaMarchew", "pole", 6, null, 60, 200, { rank: 4 }, "sparkle"],
      ["ksiezycowaDynia", "pole", 12, null, 120, 520, { rank: 4 }, "glow"],
      ["szronowaRoza", "ogrod", 9, null, 80, 330, { rank: 4 }, "sparkle"],
      ["chmurkowiec", "szklarnia", 10, 4, 180, 105, { greenhouse: 5 }, "deszcz"],
      ["lampionowiec", "szklarnia", 12, 4, 220, 120, { greenhouse: 6 }, "glow"],
      ["kozirozek", "pole", 9, 3, 100, 75, { rank: 3 }, null],
      ["sowieOczka", "ogrod", 7, null, 60, 225, { rank: 3 }, "glow"],
      ["humbaczaTykwa", "pole", 11, null, 100, 420, { rank: 4 }, null],
      ["liliaHumbaczka", "staw", 12, 5, 260, 140, { pond: true }, "glow"],
    ],
  );
  assert.ok(plantById("sowieOczka").look.owl, "Sowie oczka mrugają jak rośliny „sowie”");
  assert.ok(plantById("kozirozek").look.owl, "kózka na Kozirożku też mruga");
  for (const id of R6) {
    const entry = plantById(id);
    assert.ok(!entry.unlock.premium && !entry.unlock.friend && !entry.from, `${id}: zwykła roślina ze sklepu`);
    if (entry.magic) assert.ok(MAGIC_KINDS.includes(entry.magic.kind), id);
  }
  // Rośliny bez niezwykłości mają `magic: null`.
  assert.equal(plantById("rzodkiewka").magic, null);
  // Sprawdzanie katalogu łapie złą niezwykłość.
  const bad = { ...plantById("gwiezdnaFasola"), id: "zla", magic: { kind: "glow", colors: [] } };
  assert.deepEqual(validatePlants([bad]), ["zla: niezwykłość bez koloru albo szansy"]);
  const unknown = { ...plantById("gwiezdnaFasola"), id: "obca", magic: { kind: "lata", colors: ["#fff"] } };
  assert.deepEqual(validatePlants([unknown]), ["obca: nieznana niezwykłość lata"]);
});

test("R6: rośliny niezwykłe odblokowuje Ranga, poziom szklarni i akwarium — rano w `town.unlocked`", () => {
  const state = loadState(defaultState("r6"));
  state.town.hearts = 40;
  state.levels.szklarnia = 6;
  state.levels.akwarium = 1;
  const fresh = refreshUnlocks(state);
  for (const id of R6) assert.ok(fresh.includes(id), id);
});

test("R6: Chmurkowiec w deszczowy dzień — szansa na ★★ większa o 0,3; inne rośliny bez zmian", () => {
  const state = loadState(defaultState("r6-deszcz"));
  const tile = { t: "stol", plant: "chmurkowiec", age: 10 };
  state.weather.today = "slonce";
  const sunny = qualityChances(state, "szklarnia", tile);
  state.weather.today = "deszcz";
  const rainy = qualityChances(state, "szklarnia", tile);
  assert.equal(Math.round((rainy.silver - sunny.silver) * 100), 30);
  assert.equal(rainy.gold, sunny.gold);
  state.weather.today = "burza";
  assert.equal(qualityChances(state, "szklarnia", tile).silver, rainy.silver);
  const other = { t: "stol", plant: "ananas", age: 12 };
  assert.deepEqual(
    qualityChances(state, "szklarnia", other),
    (() => {
      state.weather.today = "slonce";
      return qualityChances(state, "szklarnia", other);
    })(),
  );
});

test("R6: siła świecenia — wieczór, deszcz i burza (0,7), szklarnia (0,6); w dzień na farmie nie świecą", () => {
  assert.deepEqual([...GLOW_WEATHER], ["deszcz", "burza"]);
  assert.equal(glowStrength({ evening: 0, weather: "slonce" }), 0);
  assert.equal(glowStrength({ evening: 0.4, weather: "slonce" }), 0.4);
  assert.equal(glowStrength({ evening: 0.2, weather: "deszcz" }), 0.7);
  assert.equal(glowStrength({ evening: 0, weather: "burza" }), 0.7);
  assert.equal(glowStrength({ evening: 0, weather: "snieg" }), 0);
  assert.equal(glowStrength({ indoor: true }), 0.6);
  assert.equal(glowStrength({ evening: 1, indoor: true }), 1);
  // Iskierki zawsze w tych samych miejscach nad kafelkiem.
  assert.deepEqual(sparkleSpots(4, 7), sparkleSpots(4, 7));
  for (const spot of sparkleSpots(4, 7)) {
    assert.ok(spot.x >= 4.18 && spot.x <= 4.82, "nad kafelkiem");
    assert.ok(spot.y >= 6.75 && spot.y <= 7.5);
  }
});

test("R6: warstwa świecenia — „glow” tylko przy sile > 0, „sparkle” zawsze, inne rodzaje bez efektu; nasionka-sówki", () => {
  const layer = createMagicLayer({ createCanvas: () => ({ getContext: () => fakeContext() }), random: () => 0.5 });
  const items = ["lampionowiec", "teczowaMarchew", "chmurkowiec", "sowiPuchowiec"].map((id, index) => ({
    x: index,
    y: 3,
    entry: plantById(id),
  }));
  const day = fakeContext();
  assert.equal(layer.draw(day, items, { strength: 0, time: 1 }), 1, "w dzień migocze tylko Tęczowa marchew");
  assert.equal(day.calls.image, 0);
  const night = fakeContext();
  assert.equal(layer.draw(night, items, { strength: 1, time: 1 }), 2, "wieczorem także Lampionowiec");
  assert.equal(night.calls.image, 1, "poświata z pamięci");
  assert.ok(night.calls.fill >= 12, "iskierki");
  assert.equal(night.calls.bad, 0);
  assert.equal(night.globalAlpha, 1);
  // „Mniej ruchu”: iskierki stoją — dwa razy ten sam obraz.
  const still = [fakeContext(), fakeContext()];
  layer.draw(still[0], items, { strength: 1, time: 1, reduced: true });
  layer.draw(still[1], items, { strength: 1, time: 5, reduced: true });
  assert.deepEqual(still[0].calls, still[1].calls);
  // Nasionka-sówki: 5 (przy „Mniej ruchu” 2), lecą w górę i znikają.
  assert.equal(layer.active(), false);
  layer.puff(2, 5);
  assert.equal(layer.fluffCount(), 5);
  layer.update(0.5);
  const flying = fakeContext();
  layer.drawFluffs(flying);
  assert.ok(flying.calls.fill > 0);
  assert.equal(flying.calls.bad, 0);
  for (let step = 0; step < 40; step += 1) layer.update(0.1);
  assert.equal(layer.active(), false);
  layer.puff(2, 5, true);
  assert.equal(layer.fluffCount(), 2);
});

test("R6: rysunki 12 roślin na etapach 0–4 (z mrugnięciem i bez) i plony bez błędów", () => {
  for (const id of R6) {
    const plant = plantById(id);
    for (let stage = 0; stage <= 4; stage += 1)
      for (const blink of [false, true]) {
        const context = fakeContext();
        assert.equal(paintFarmPlant(context, plant, stage, 50, 100, 64, blink), true, `${id}: etap ${stage}`);
        assert.ok(context.calls.fill + context.calls.stroke >= 2);
        assert.equal(context.calls.bad, 0, `${id}: etap ${stage}`);
      }
    const context = fakeContext();
    assert.equal(paintProduce(context, id, 40, 40, 80), true);
    assert.equal(context.calls.bad, 0, `${id}: plon`);
  }
  // Sowie oczka i Kozirożek mrugają: obraz z mrugnięciem inny niż bez.
  for (const id of ["sowieOczka", "kozirozek"]) {
    const [open, closed] = [fakeContext(), fakeContext()];
    paintFarmPlant(open, plantById(id), 4, 50, 100, 64, false);
    paintFarmPlant(closed, plantById(id), 4, 50, 100, 64, true);
    assert.notDeepEqual(open.calls, closed.calls, id);
  }
});
