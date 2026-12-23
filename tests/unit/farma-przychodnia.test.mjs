// Sowia Farma — Przychodnia „Anty-Bul” (prośba właściciela z 2026-12-23): katalog lekarzy, zabiegów i spraw, budynek
// zamknięty do listu Wujka Romana, stare zapisy, cała droga pacjenta (składniki → druga opinia → lekarstwo), pieczątki
// i dyplom, zabieg dnia (co daje i kiedy mija), wnętrze, znaczki pacjenta oraz rysunki w każdej pozie.
import assert from "node:assert/strict";
import test from "node:test";
import { guideFor } from "../../shared/meta/guides-data.js";
import { SCENE_MUSIC, reasonText } from "../../SowiaFarma/config.js";
import {
  CASES,
  CASE_PAUSE,
  CASE_PETALS,
  CLINIC_LETTER,
  CURES,
  CURE_IDS,
  CURE_PRICE,
  DIPLOMA,
  DOCTORS,
  DOCTOR_GENITIVE,
  DOCTOR_IDS,
  NEED_NAMES,
  NIEKCIEJ_LINE,
  NIEKCIEJ_MOODS,
  PATIENT_DATIVE,
  caseById,
} from "../../SowiaFarma/data/clinic.js";
import { FRIENDS } from "../../SowiaFarma/data/friends.js";
import { LETTERS } from "../../SowiaFarma/data/letters.js";
import { sceneFor } from "../../SowiaFarma/data/scenes.js";
import { CLINIC, PLAZA, TOWN, clinicBuilding, laundryBuilding } from "../../SowiaFarma/data/town.js";
import {
  drawClinic,
  drawClinicSign,
  drawDiploma,
  drawDoctor,
  drawDoctorCall,
  drawPlaster,
  drawReception,
  drawSnooze,
  drawStation,
  drawWaitingBench,
  plasterMark,
} from "../../SowiaFarma/render/art/clinic.js";
import { STILL, residentPose } from "../../SowiaFarma/render/art/pose.js";
import { qualityChances } from "../../SowiaFarma/sim/actions.js";
import {
  askOpinion,
  caseDoctor,
  clinicMorning,
  clinicOf,
  clinicOpen,
  cureCheck,
  currentCase,
  doctorLine,
  emptyClinic,
  giveMedicine,
  giveNeeds,
  haveNeed,
  medicineFor,
  needsOf,
  normalizeClinic,
  openClinic,
  planNeeds,
  takeCure,
} from "../../SowiaFarma/sim/clinic.js";
import { CURE_BOOSTS, activeCure, cureBoosts, todayBoosts } from "../../SowiaFarma/sim/cures.js";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import { sellPrice } from "../../SowiaFarma/sim/economy.js";
import { friendState, streetMarks } from "../../SowiaFarma/sim/friends.js";
import { heroStats, mineOf } from "../../SowiaFarma/sim/mine.js";
import { findPath, spotAt, standTile, walkable } from "../../SowiaFarma/world/tilemap.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { CLINIC_SOON, caseStepText, hintFor, morningLines } from "../../SowiaFarma/ui/texts.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const WHO = ["klementyna", "pola", "bartek", "flora", "ola", "bogna", "henio"];

/** Farma w dniu `day` z otwartą przychodnią; `caseId` — od razu z pacjentem. */
function clinicFarm(seed = "f-klin", { day = 12, caseId = null, stage = "nowa", money = 1000 } = {}) {
  const state = defaultState(seed);
  state.day = day;
  state.money = money;
  openClinic(state);
  if (caseId) clinicOf(state).case = { id: caseId, stage };
  return state;
}

/** Składniki sprawy w plecaku: rzodkiewki, tulipany i szyszki z Lasu. */
const KEYS = { "kategoria:warzywo": "plon:rzodkiewka:1", "kategoria:kwiat": "plon:tulipan:1", runo: "las:szyszka" };
function giveAll(state, entry) {
  for (const [selector, count] of Object.entries(entry.needs)) state.bag[KEYS[selector]] = count;
}

// Kontekst 2D, który liczy wypełnienia i pilnuje liczb; `save` i `restore` w parze.
function fakeContext() {
  const calls = { fill: 0, bad: 0, depth: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  return new Proxy(
    { calls },
    {
      get(target, name) {
        if (name in target) return target[name];
        if (name === "measureText") return () => ({ width: 1 });
        if (/^create.*Gradient$/.test(String(name))) return (...values) => (check(...values), { addColorStop() {} });
        return (...values) => {
          check(...values);
          if (name === "fill") calls.fill += 1;
          if (name === "save") calls.depth += 1;
          if (name === "restore") calls.depth -= 1;
        };
      },
      set: (target, name, value) => ((target[name] = value), true),
    },
  );
}

test("przychodnia: sześciu lekarzy z prośby właściciela, zabiegi, sprawy i teksty bez emoji", () => {
  assert.deepEqual(
    DOCTOR_IDS.map((id) => DOCTORS[id].title),
    ["Bulolog ogólny", "Dzupolog", "Piórkolog", "Szponobul", "Oczolog", "Niekciej"],
  );
  assert.equal(DOCTORS.niekciej.name, "Nikt nie wie");
  assert.equal(NIEKCIEJ_LINE, "Nie kce mi się");
  // Każdy lekarz (poza Niekciejem) ma swój zabieg, a każdy zabieg — lekarza.
  assert.deepEqual(
    DOCTOR_IDS.map((id) => DOCTORS[id].cure)
      .filter(Boolean)
      .sort(),
    [...CURE_IDS].sort(),
  );
  assert.equal(DOCTORS.niekciej.cure, null);
  for (const id of CURE_IDS)
    for (const [key, value] of Object.entries(CURES[id].effect))
      assert.ok(key in CURE_BOOSTS && value > 0, `${id}.${key}`);
  for (const id of DOCTOR_IDS) assert.ok(DOCTOR_GENITIVE[id], id);
  assert.equal(new Set(CASES.map((entry) => entry.id)).size, CASES.length);
  for (const entry of CASES) {
    assert.equal(caseById(entry.id), entry);
    assert.ok(FRIENDS[entry.who] && PATIENT_DATIVE[entry.who], entry.id);
    assert.ok(DOCTORS[entry.doctor] && entry.doctor !== "niekciej", entry.id);
    assert.ok(entry.pay > 0 && Object.keys(entry.needs).length > 0, entry.id);
    for (const selector of Object.keys(entry.needs)) assert.equal(NEED_NAMES[selector]?.length, 3, selector);
    for (const key of ["bul", "complaint", "diagnosis", "medicine", "thanks"])
      assert.ok(entry[key]?.length > 2, `${entry.id}.${key}`);
  }
  // Każdy mieszkaniec z ulicy i Henio chorują po dwa razy, każdy lekarz (poza Niekciejem) ma pacjentów, a druga opinia
  // bywa, ale rzadziej niż zwykła sprawa.
  for (const who of WHO) assert.equal(CASES.filter((entry) => entry.who === who).length, 2, who);
  for (const id of DOCTOR_IDS.slice(0, 5))
    assert.ok(
      CASES.some((entry) => entry.doctor === id),
      id,
    );
  const opinions = CASES.filter((entry) => entry.opinion).length;
  assert.ok(opinions >= 3 && opinions < CASES.length / 2);
  const texts = JSON.stringify([DOCTORS, CURES, CASES, NIEKCIEJ_MOODS, CLINIC_SOON]);
  assert.ok(!EMOJI.test(texts));
  // „Klep” zamiast chleba — także u lekarzy.
  assert.ok(!/chleb/i.test(texts));
  // „Jak grać?”: 16. karta Farmy — wszyscy lekarze z nazwy.
  const card = guideFor("farma").cards.at(-1);
  assert.deepEqual([card.id, card.title, card.gesture], ["przychodnia", "Przychodnia „Anty-Bul”", "tap"]);
  for (const id of DOCTOR_IDS) assert.ok(card.text.includes(DOCTORS[id].title), id);
  assert.ok(!EMOJI.test(card.text + card.tip));
});

test("przychodnia: zamknięta do listu Wujka Romana — nic się nie zapisuje, a po liście otwiera się i przychodzi pacjent", () => {
  const letter = LETTERS.find((item) => item.id === CLINIC_LETTER.id);
  assert.equal(letter.clinic, true);
  assert.match(letter.text, /Anty-Bul/);
  let state = defaultState("f-klin-list");
  assert.deepEqual(state.przychodnia, emptyClinic());
  assert.equal(clinicOpen(state), false);
  // Dziewięć nocy bez Rangi: przychodnia stoi zamknięta i pusta.
  for (let night = 0; night < 9; night += 1) ({ state } = advanceDay(state));
  assert.deepEqual(state.przychodnia, emptyClinic());
  assert.deepEqual(cureCheck(state, "bulolog"), { ok: false, reason: "zamknieta" });
  assert.deepEqual(clinicMorning(state), []);
  // Ranga 1 (serduszka Sowiogrodu) i dzień 10+ — w końcu przychodzi list (jeden list dziennie).
  state.town.hearts = 30;
  state.stats.species = ["rzodkiewka", "tulipan"];
  let events = [];
  for (let night = 0; night < 20 && !clinicOpen(state); night += 1) ({ state, events } = advanceDay(state));
  assert.equal(clinicOpen(state), true);
  assert.ok(state.day >= CLINIC_LETTER.day);
  assert.ok(events.some((event) => event.type === "letter" && event.id === CLINIC_LETTER.id));
  // Tego samego ranka — pierwszy pacjent i linijka na karcie „Poranek”.
  const fresh = events.find((event) => event.type === "clinicCase");
  assert.ok(fresh && WHO.includes(fresh.who));
  assert.equal(currentCase(state).id, fresh.id);
  const line = morningLines(events).find((item) => item.icon === "clinic");
  assert.match(line.text, /Anty-Bul/);
  assert.ok(line.text.includes(FRIENDS[fresh.who].short));
});

test("przychodnia: stary zapis bez pola i zepsute pola są bezpieczne, a nieznane pola nie giną", () => {
  const old = JSON.parse(JSON.stringify(defaultState("f-klin-stary")));
  delete old.przychodnia;
  assert.deepEqual(loadState(old).przychodnia, emptyClinic());
  for (const bad of [
    null,
    5,
    "x",
    [],
    { open: "tak", stamps: -3, cured: NaN, case: 7, buff: "oklad", done: [1, "a", "a"] },
  ]) {
    const clinic = normalizeClinic(bad);
    assert.equal(clinic.open, false);
    assert.equal(clinic.case, null);
    assert.equal(clinic.buff, null);
    assert.ok(clinic.stamps >= 0 && clinic.cured >= 0 && Array.isArray(clinic.done));
  }
  // Zapis z nowszej wersji: nieznana sprawa i dodatkowe pola zostają, poranek ich nie nadpisuje.
  const state = clinicFarm("f-klin-nowszy");
  state.przychodnia = normalizeClinic({
    ...state.przychodnia,
    case: { id: "z-przyszlosci", stage: "nowa", x: 1 },
    nowe: { a: 1 },
  });
  assert.deepEqual(clinicMorning(state), []);
  assert.deepEqual(state.przychodnia.case, { id: "z-przyszlosci", stage: "nowa", x: 1 });
  assert.deepEqual(state.przychodnia.nowe, { a: 1 });
  assert.equal(currentCase(state), null);
  // Zapis i odczyt nic nie zmieniają.
  assert.deepEqual(loadState(JSON.parse(JSON.stringify(state))).przychodnia, state.przychodnia);
});

test("przychodnia: pacjent dnia zależy tylko od ziarna i dnia, a składniki są w zasięgu Sówki", () => {
  const make = () => {
    const state = clinicFarm("f-klin-los");
    state.town.hearts = 200;
    state.stats.species = ["rzodkiewka"];
    return state;
  };
  const [first, second] = [make(), make()];
  assert.deepEqual(clinicMorning(first), clinicMorning(second));
  // Bez Lasu i bez kwiatów — tylko sprawy na same warzywa.
  for (let day = 12; day < 60; day += 1) {
    const state = make();
    state.day = day;
    clinicMorning(state);
    assert.deepEqual(Object.keys(currentCase(state).needs), ["kategoria:warzywo"], `dzień ${day}`);
  }
  // Nic jeszcze nie zebrane — nikt nie przychodzi (sprawa nie do zrobienia nie blokuje przychodni).
  const empty = clinicFarm("f-klin-pusto");
  empty.stats.species = [];
  assert.deepEqual(clinicMorning(empty), []);
  assert.equal(empty.przychodnia.case, null);
});

test("przychodnia: droga pacjenta — składniki, lekarstwo, Dziupaki, płatki, pieczątka i przerwa do następnego", () => {
  const entry = CASES.find((item) => item.id === "bartek-drzazga");
  const state = clinicFarm("f-klin-droga", { caseId: entry.id });
  assert.equal(caseDoctor(state), "szponobul");
  assert.match(caseStepText(state), /Szponobula/);
  // Brak składników: nic nie znika, sprawa stoi.
  assert.equal(needsOf(state, entry).ok, false);
  assert.equal(planNeeds(state, entry), null);
  assert.deepEqual(giveNeeds(state, "szponobul"), { ok: false, reason: "brak-skladnikow" });
  // Zwykłe rzeczy idą pierwsze, cenne ★★★ zostają; plecak przed skrzynią.
  state.bag["plon:tulipan:3"] = 5;
  state.bag["plon:tulipan:1"] = 1;
  state.chest["plon:tulipan:1"] = 1;
  state.bag["las:szyszka"] = 3;
  assert.equal(haveNeed(state, "kategoria:kwiat"), 7);
  // Inny lekarz tej sprawy nie weźmie.
  assert.deepEqual(giveNeeds(state, "oczolog"), { ok: false, reason: "bez-sprawy" });
  const given = giveNeeds(state, "szponobul");
  assert.equal(given.ok, true);
  assert.equal(given.stage, "lek");
  assert.equal(state.bag["plon:tulipan:3"], 5);
  assert.ok(!state.bag["plon:tulipan:1"] && !state.chest["plon:tulipan:1"]);
  assert.equal(state.bag["las:szyszka"], 1);
  // Drugi raz się nie da.
  assert.equal(giveNeeds(state, "szponobul").ok, false);
  assert.equal(state.bag["las:szyszka"], 1);
  assert.equal(medicineFor(state, "ola"), null);
  assert.equal(medicineFor(state, "bartek").id, entry.id);
  assert.match(caseStepText(state), /Bartkowi/);
  assert.deepEqual(giveMedicine(state, "ola"), { ok: false, reason: "bez-sprawy" });
  const before = { money: state.money, petals: friendState(state, "bartek").petals };
  const cured = giveMedicine(state, "bartek");
  assert.equal(cured.ok, true);
  assert.equal(state.money, before.money + entry.pay);
  assert.equal(friendState(state, "bartek").petals, before.petals + CASE_PETALS);
  assert.deepEqual([state.przychodnia.stamps, state.przychodnia.cured, state.przychodnia.case], [1, 1, null]);
  const pause = state.przychodnia.next - state.day;
  assert.ok(pause >= CASE_PAUSE[0] && pause <= CASE_PAUSE[1]);
  // Drugie oddanie nie daje nagrody drugi raz.
  assert.equal(giveMedicine(state, "bartek").ok, false);
  assert.equal(state.money, before.money + entry.pay);
  assert.deepEqual(clinicMorning(state), []);
});

test("przychodnia: druga opinia Niekcieja — zawsze „Nie kce mi się” i to wystarcza", () => {
  const entry = CASES.find((item) => item.opinion);
  const state = clinicFarm("f-klin-opinia", { caseId: entry.id });
  assert.equal(askOpinion(state).ok, false);
  giveAll(state, entry);
  assert.equal(giveNeeds(state, entry.doctor).stage, "opinia");
  assert.equal(caseDoctor(state), "niekciej");
  assert.match(caseStepText(state), /Niekcieja/);
  assert.equal(medicineFor(state, entry.who), null);
  assert.deepEqual(askOpinion(state), { ok: true, stage: "lek" });
  assert.equal(giveMedicine(state, entry.who).ok, true);
  const moods = new Set();
  for (let day = 1; day <= 60; day += 1) {
    state.day = day;
    const line = doctorLine(state, "niekciej");
    assert.equal(line.text, "Nie kce mi się");
    moods.add(line.mood);
    for (const id of DOCTOR_IDS.slice(0, 5)) assert.ok(DOCTORS[id].lines.includes(doctorLine(state, id).text), id);
  }
  assert.equal(moods.size, NIEKCIEJ_MOODS.length);
});

test("przychodnia: sprawy nie powtarzają się, aż przejdą wszystkie; po szóstym pacjencie — dyplom raz na zawsze", () => {
  const state = clinicFarm("f-klin-kolejka", { money: 0 });
  state.town.hearts = 5000;
  state.las.open = true;
  state.stats.species = ["rzodkiewka", "tulipan"];
  const seen = [];
  let diplomas = 0;
  for (let at = 0; at < CASES.length * 2; at += 1) {
    state.day = Math.max(state.day + 1, state.przychodnia.next);
    clinicMorning(state);
    const entry = currentCase(state);
    seen.push(entry.id);
    giveAll(state, entry);
    assert.equal(giveNeeds(state, entry.doctor).ok, true, entry.id);
    if (entry.opinion) askOpinion(state);
    const money = state.money;
    const cured = giveMedicine(state, entry.who);
    if (cured.diploma) diplomas += 1;
    assert.equal(state.money - money, entry.pay + (cured.diploma ? DIPLOMA.money : 0));
    assert.equal(cured.diploma, state.przychodnia.cured === DIPLOMA.cured);
  }
  assert.equal(diplomas, 1);
  assert.equal(state.przychodnia.diploma, true);
  assert.equal(new Set(seen.slice(0, CASES.length)).size, CASES.length);
  assert.equal(new Set(seen.slice(CASES.length)).size, CASES.length);
  seen.forEach((id, at) => assert.notEqual(id, seen[at - 1]));
  assert.equal(state.przychodnia.stamps, CASES.length * 2);
});

test("zabieg dnia: jeden na dzień, za Dziupaki albo pieczątkę, mija po nocy", () => {
  let state = clinicFarm("f-klin-zabieg", { money: CURE_PRICE + 10 });
  assert.deepEqual(todayBoosts(state), { ...CURE_BOOSTS });
  assert.equal(takeCure(state, "niekciej").reason, "bez-zabiegu");
  assert.equal(takeCure(state, "bulolog", "pieczatka").reason, "bez-pieczatek");
  assert.equal(takeCure(state, "bulolog").ok, true);
  assert.equal(state.money, 10);
  assert.equal(activeCure(state), "oklad");
  assert.deepEqual(todayBoosts(state), cureBoosts("oklad"));
  clinicOf(state).stamps = 2;
  assert.equal(takeCure(state, "oczolog", "pieczatka").reason, "juz-dzis");
  assert.equal(state.przychodnia.stamps, 2);
  ({ state } = advanceDay(state));
  assert.equal(activeCure(state), null);
  state.money = 10;
  assert.equal(takeCure(state, "oczolog").reason, "za-malo-dziupakow");
  assert.equal(takeCure(state, "oczolog", "pieczatka").ok, true);
  assert.deepEqual([state.przychodnia.stamps, state.money, activeCure(state)], [1, 10, "kropelki"]);
  assert.equal(typeof reasonText("zamknieta"), "string");
});

test("zabieg dnia: ceny na targu i w Kwiaciarni, plony ★★ i bonusy na wyprawie", () => {
  const with_ = (id) => {
    const state = clinicFarm("f-klin-bonusy");
    if (id) state.przychodnia.buff = { id, day: state.day };
    return state;
  };
  const key = "plon:dynia:1";
  const plain = sellPrice(with_(null), key, "targ");
  assert.ok(plain > 40);
  assert.equal(sellPrice(with_("polerka"), key, "targ"), Math.round(plain * 1.05));
  // Skrzynka wysyłkowa (dziób Sówki nikogo tam nie olśni) — bez zmian; wczorajszy zabieg — też.
  assert.equal(sellPrice(with_("polerka"), key, "skrzynka"), sellPrice(with_(null), key, "skrzynka"));
  const old = with_("polerka");
  old.day += 1;
  const next = with_(null);
  next.day += 1;
  assert.equal(sellPrice(old, key, "targ"), sellPrice(next, key, "targ"));
  // Plony ★★.
  const tile = { entry: { fert: null } };
  const usual = qualityChances(with_(null), "pole", tile);
  const drops = qualityChances(with_("kropelki"), "pole", tile);
  assert.ok(drops.silver > usual.silver);
  assert.ok(drops.silver + drops.gold <= 1);
  assert.equal(drops.gold, usual.gold);
  // Wyprawa: zdrowie, siła, szybkość, światło i ruda.
  const mine = mineOf(with_(null));
  const stats = (cure) => heroStats(mine, "poszukiwaczka", undefined, [], [], null, cure);
  const base = stats(null);
  assert.equal(stats("oklad").maxHp, base.maxHp + 2);
  assert.ok(stats("pilowanie").damage > base.damage);
  assert.ok(stats("puszenie").speed > base.speed);
  assert.ok(stats("kropelki").light > base.light);
  assert.deepEqual(stats("nieznany"), base);
});

test("przychodnia na ulicy: między pralnią a Placem wędrowców, drzwi z drogą od wejścia; w środku sześciu lekarzy", () => {
  const state = clinicFarm();
  const building = clinicBuilding();
  assert.deepEqual([building.id, building.kind, building.x, building.w], ["przychodnia", "clinic", CLINIC.x, CLINIC.w]);
  assert.equal(building.x, laundryBuilding().x + laundryBuilding().w);
  assert.equal(PLAZA.x, building.x + building.w);
  assert.match(building.name, /Anty-Bul/);
  const [doorX, doorY] = building.door;
  assert.equal(spotAt(TOWN, state, doorX, doorY).kind, "door");
  const stand = standTile(TOWN, state, doorX, doorY);
  assert.ok(findPath(TOWN, state, TOWN.entry, stand));
  const room = sceneFor("przychodnia", state);
  assert.equal(room.kind, "przychodnia");
  assert.deepEqual(
    room.objects.filter((object) => object.kind === "doctor").map((object) => object.doctor),
    [...DOCTOR_IDS],
  );
  assert.ok(room.objects.some((object) => object.kind === "reception"));
  assert.ok(walkable(room, state, room.entry.x, room.entry.y));
  // Do każdego lekarza, rejestracji i ławki da się dojść.
  for (const object of room.objects) {
    const at = standTile(room, state, object.x, object.y + object.h - 1);
    assert.ok(at && findPath(room, state, room.entry, at), object.id);
  }
  assert.ok(SCENE_MUSIC.przychodnia);
  assert.match(hintFor(state, { place: "przychodnia" }), /lekarza/);
});

test("znaczki pacjenta na ulicy: gotowe lekarstwo ma pierwszeństwo, plasterek dopiero po prezencie", () => {
  const state = clinicFarm("f-klin-znaki", { caseId: "klementyna-cyka" });
  const markOf = () => streetMarks(state).find((item) => item.id === "klementyna")?.mark;
  assert.equal(markOf(), "gift");
  friendState(state, "klementyna").gift = state.day;
  assert.equal(markOf(), "plaster");
  clinicOf(state).case.stage = "lek";
  assert.equal(markOf(), "medicine");
  clinicOf(state).case = null;
  assert.equal(markOf(), undefined);
});

test("rysunki przychodni: lekarze w każdej pozie, budynek otwarty i zabity deskami, wnętrze — bez błędnych liczb", () => {
  for (const id of DOCTOR_IDS)
    for (let at = 0; at < 48; at += 1) {
      const context = fakeContext();
      drawDoctor(context, id, 4, 4.8, at ? residentPose(id, { time: at / 3, near: at % 7 === 0 }) : STILL);
      assert.ok(context.calls.fill > 5, id);
      assert.deepEqual([context.calls.bad, context.calls.depth], [0, 0], `${id}, chwila ${at}`);
    }
  const context = fakeContext();
  for (const open of [false, true]) assert.equal(drawClinic(context, 38, 5, 5, { open }).roof.length, 3);
  for (const id of DOCTOR_IDS) drawStation(context, id, 5);
  drawPlaster(context, 1, 1, 1, 0.4);
  drawClinicSign(context, 1, 1, 0.4);
  drawReception(context, 0, 3);
  drawWaitingBench(context, 5, 7, 3);
  drawWaitingBench(context, 11, 7, 3, 1);
  drawDiploma(context, 3, 2);
  drawSnooze(context, 14, 3, 1.7);
  drawDoctorCall(context, 5, 2);
  plasterMark(context, 5, 2);
  plasterMark(context, 5, 2, true);
  assert.deepEqual([context.calls.bad, context.calls.depth], [0, 0]);
});
