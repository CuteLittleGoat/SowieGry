// Atlas grafik (Uzyte_Grafiki/Atlas_Grafik.html): każdy wpis ma unikatowy klucz i stały numer ID z zakresu swojego
// działu (Uzyte_Grafiki/atlas-id.js — `node scripts/atlas-id.mjs`), prosty opis (co to, kiedy, w jakiej grze)
// i funkcję rysującą. Działy idą po kolei, a ich zakresy numerów się nie nakładają.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PLANTS } from "../../SowiaFarma/data/plants.js";
import { ATLAS_IDS } from "../../Uzyte_Grafiki/atlas-id.js";
import { SECTIONS } from "../../Uzyte_Grafiki/sekcje/index.js";

const entries = SECTIONS.flatMap((section) =>
  section.groups.flatMap((group) => group.items.map((entry) => ({ section, group, entry }))),
);

test("atlas ma działy z tytułem, zakresem numerów i grupami", () => {
  assert.ok(SECTIONS.length >= 17);
  const ids = new Set();
  let previous = 0;
  for (const section of SECTIONS) {
    assert.match(section.id, /^[a-z-]+$/, section.id);
    assert.ok(!ids.has(section.id), `powtórzony dział ${section.id}`);
    ids.add(section.id);
    assert.ok(section.title?.length > 3, section.id);
    const [start, end] = section.range;
    assert.ok(start > previous && end > start, `zakres działu ${section.id} nakłada się albo jest nie po kolei`);
    previous = end;
    assert.ok(section.groups.length > 0, section.id);
    for (const group of section.groups) {
      assert.ok(group.title?.length > 2, `${section.id}: grupa bez tytułu`);
      assert.ok(group.items.length > 0, `${section.id} / ${group.title}: pusta grupa`);
    }
  }
});

test("każda grafika ma unikatowy klucz, opis i funkcję rysującą", () => {
  assert.ok(entries.length > 1400, `za mało grafik: ${entries.length}`);
  const keys = new Set();
  for (const { section, entry } of entries) {
    assert.ok(!keys.has(entry.key), `powtórzony klucz ${entry.key}`);
    keys.add(entry.key);
    for (const field of ["name", "what", "when"])
      assert.ok(typeof entry[field] === "string" && entry[field].trim().length > 1, `${entry.key}: brak „${field}”`);
    assert.ok(Array.isArray(entry.games) && entry.games.length > 0, `${entry.key}: brak gier`);
    assert.equal(typeof entry.draw, "function", `${entry.key}: brak rysowania`);
    if (entry.size)
      assert.ok(
        entry.size.every((value) => value > 20 && value < 1200),
        `${entry.key}: rozmiar`,
      );
    assert.ok(!/undefined|NaN|\[object/.test(`${entry.name} ${entry.what} ${entry.when}`), `${entry.key}: zły tekst`);
    assert.ok(section.range[0] <= ATLAS_IDS[entry.key], `${entry.key}: brak numeru ID`);
  }
});

test("numery ID są stałe, unikatowe i z zakresu działu", () => {
  const numbers = Object.values(ATLAS_IDS);
  assert.equal(new Set(numbers).size, numbers.length, "dwa klucze mają ten sam numer ID");
  for (const { section, entry } of entries) {
    const id = ATLAS_IDS[entry.key];
    assert.ok(Number.isInteger(id), `${entry.key}: brak numeru ID (uruchom node scripts/atlas-id.mjs)`);
    assert.ok(id >= section.range[0] && id <= section.range[1], `${entry.key}: ID ${id} poza działem ${section.id}`);
  }
});

test("kozie odmiany roślin (niespodzianki) są w atlasie oznaczone jako niespodzianka", () => {
  const surprises = PLANTS.filter((plant) => plant.from);
  assert.ok(surprises.length > 0);
  for (const plant of surprises) {
    const own = entries.filter(({ entry }) => entry.key.split(":").includes(plant.id));
    assert.ok(own.length > 0, plant.id);
    for (const { entry } of own) assert.match(entry.what, /Niespodzianka/, entry.key);
  }
});
