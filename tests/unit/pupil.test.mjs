// Sowi Pupil — zasady bez strony: potrzeby, 72 godziny, dorastanie, opieka, zapis i symulacja graczy (Analiza 17,
// rozdz. 3–5, 8, 11.3, 12 i 15).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ADULT,
  BUTTONS,
  CARE,
  CHARACTERS,
  DAY,
  ENERGY,
  HOUR,
  MAX_AWAY,
  MINUTE,
  NEEDS,
  NEED_IDS,
  POSTCARDS,
  SPECIES,
  SPECIES_IDS,
  STAGES,
  TRICK_TRIES,
  dayKey,
} from "../../SowiPupil/config.js";
import { characterFor, grow, growthShare, isCaredFor, markCaredDay, readyToGrow } from "../../SowiPupil/dorastanie.js";
import { clean, feed, heal, newGameDay, play, practise, stroke, wash } from "../../SowiPupil/opieka.js";
import { comeBack, decay, isAtGranny, messCount, passTime, removeMess, rest } from "../../SowiPupil/potrzeby.js";
import {
  NAME_LIMIT,
  activePet,
  addSticker,
  adopt,
  afterCare,
  basketWaiting,
  cleanName,
  createPet,
  defaultState,
  finishBigDay,
  loadState,
  mergeStates,
  openHome,
  spend,
  summaryOf,
  switchPet,
} from "../../SowiPupil/state.js";
import { createRng } from "../../shared/engine/rng.js";
import { PLAYERS, START, simulate } from "./pupil-symulator.mjs";

const T0 = START;
const zero = () => 0;
const never = () => 0.999;
const full = (pet) => ({ ...pet, potrzeby: { brzuszek: 100, humor: 100, czystosc: 100, energia: 100, at: T0 } });
const petOf = (species, extra = {}) => ({ ...createPet({ gatunek: species }, T0, zero), ...extra });
const home = (species = "koza", extra = {}) => {
  const { state, id } = adopt(defaultState(), { gatunek: species }, T0, zero);
  return { ...state, zwierzaki: { [id]: { ...state.zwierzaki[id], ...extra } } };
};
const near = (a, b, text) => assert.ok(Math.abs(a - b) < 1e-6, `${text}: ${a} ≠ ${b}`);

// ---------- Dane ----------

test("każdy gatunek ma 6 rodzajów karmy, 3 zabawy, 3 sztuczki, 3 miejsca, 3 umaszczenia i 3 dolegliwości", () => {
  assert.deepEqual(SPECIES_IDS, ["koza", "sowa", "humbak"]);
  for (const species of Object.values(SPECIES)) {
    assert.equal(species.karma.length, 6, species.nazwa);
    assert.equal(species.karma.filter(({ cena }) => cena === 0).length, 3, `${species.nazwa}: darmowa karma`);
    for (const { cena } of species.karma) assert.ok(cena === 0 || (cena >= 3 && cena <= 5));
    assert.deepEqual(
      species.zabawy.map(({ etap }) => etap),
      [0, 1, 2],
    );
    assert.deepEqual(
      species.sztuczki.map(({ etap }) => etap),
      [1, 2, 3],
    );
    for (const list of [species.miejsca, species.umaszczenia, species.dolegliwosci]) assert.equal(list.length, 3);
    for (const list of [species.karma, species.zabawy, species.sztuczki, species.miejsca, species.dolegliwosci])
      assert.equal(new Set(list.map(({ id }) => id)).size, list.length, `${species.nazwa}: powtórzone id`);
    for (const { kroki } of species.dolegliwosci) assert.ok(kroki.length >= 2 && kroki.length <= 3);
    assert.ok(species.imiona.every((name) => [...name].length <= NAME_LIMIT));
  }
  assert.equal(POSTCARDS.length, 8);
});

test("teksty: kozy mają raciczki, żadnych emoji i żadnego zgadywania płci gracza", () => {
  const text = JSON.stringify([SPECIES, POSTCARDS]);
  assert.doesNotMatch(text, /kopyt/i);
  assert.doesNotMatch(text, /\p{Extended_Pictographic}/u);
  assert.doesNotMatch(text, /(zrobił|przyszł|wrócił|był|miał)[ea]ś/i);
  assert.doesNotMatch(text, /tamagotchi/i);
});

// ---------- 72 godziny ----------

test("tabela z analizy: ile zostaje z pełnych potrzeb po przerwie", () => {
  const rows = { 6: [78, 82, 88], 24: [46, 51, 64], 48: [33, 36, 48], 72: [31, 32, 41] };
  for (const [hours, expected] of Object.entries(rows)) {
    const { pet, granny } = comeBack(full(petOf("koza")), T0 + hours * HOUR);
    assert.deepEqual(
      NEED_IDS.map((id) => Math.round(pet.potrzeby[id])),
      expected,
      `${hours} h`,
    );
    assert.equal(pet.potrzeby.energia, 100, "zamknięta gra to sen");
    assert.equal(granny, false);
  }
});

test("żadna przerwa — od minuty do dziesięciu lat — niczego nie zabiera (każdy gatunek i etap)", () => {
  const gaps = [
    MINUTE,
    HOUR,
    DAY,
    71 * HOUR,
    MAX_AWAY,
    MAX_AWAY + 1,
    73 * HOUR,
    7 * DAY,
    30 * DAY,
    365 * DAY,
    3650 * DAY,
  ];
  for (const species of SPECIES_IDS)
    for (const [etap, stage] of STAGES.entries())
      for (const start of [0, 30, 60, 100])
        for (const gap of gaps) {
          const before = home(species, {
            etap,
            dni: stage.od,
            wiez: 50,
            charakter: etap === ADULT ? "smakosz" : "",
            sztuczki: { [SPECIES[species].sztuczki[0].id]: { proby: 2, dzien: "2026-01-04" } },
            potrzeby: { brzuszek: start, humor: start, czystosc: start, energia: 20, at: T0 },
          });
          before.guziki = 77;
          before.kupione = ["szalik"];
          const { state } = openHome(before, T0 + gap, { random: never });
          const [old, pet] = [activePet(before), activePet(state)];
          const label = `${species}, etap ${etap}, start ${start}, przerwa ${gap / HOUR} h`;
          assert.ok(pet.dni >= old.dni && pet.dni <= old.dni + 3, `${label}: dni`);
          for (const key of ["etap", "wiez", "charakter", "sztuczki", "imie", "dolegliwosc"])
            assert.deepEqual(pet[key], old[key], `${label}: ${key}`);
          assert.equal(state.guziki, 77);
          assert.deepEqual(state.kupione, ["szalik"]);
          for (const id of NEED_IDS) assert.ok(pet.potrzeby[id] >= NEEDS[id].dno, `${label}: ${id}`);
          assert.ok(messCount(pet, T0 + gap) <= 3);
        }
});

test("72 godziny w domu, minuta dłużej — u Babci Uszatki: wraca najedzone, z pocztówką i bez bałaganu", () => {
  const before = home("sowa", { dni: 4, etap: 1, wiez: 9 });
  assert.equal(isAtGranny(activePet(before), T0 + MAX_AWAY), false);
  assert.equal(isAtGranny(activePet(before), T0 + MAX_AWAY + MINUTE), true);
  const later = T0 + 10 * DAY;
  const { state, granny, postcard } = openHome(before, later, { random: zero });
  const pet = activePet(state);
  assert.equal(granny, true);
  assert.deepEqual(
    [pet.potrzeby.brzuszek, pet.potrzeby.humor, pet.potrzeby.czystosc, pet.potrzeby.energia],
    [80, 80, 80, 100],
  );
  assert.equal(messCount(pet, later), 0);
  assert.equal(pet.dni, 7, "dorastanie dolicza 72 godziny i czeka");
  assert.equal(pet.dolegliwosc, null, "nigdy zaraz po powrocie od Babci");
  assert.equal(postcard.id, POSTCARDS[0].id);
  assert.deepEqual(state.album.pocztowki, ["nalesniki"]);
});

test("pocztówki: nowa najwyżej raz na tydzień, każda inna, a po ośmiu Babcia już tylko macha", () => {
  let state = home("koza");
  let now = T0;
  const step = (days) => {
    now += days * DAY;
    const result = openHome(state, now, { random: never });
    state = result.state;
    return result.postcard?.id ?? null;
  };
  assert.equal(step(4), "nalesniki");
  assert.equal(step(4), null, "drugi wyjazd w tym samym tygodniu");
  assert.equal(step(4), "sweterek");
  for (let index = 2; index < 8; index += 1) assert.equal(step(8), POSTCARDS[index].id);
  assert.equal(step(8), null);
  assert.equal(state.album.pocztowki.length, 8);
});

test("ta sama przerwa w jednym i w wielu kawałkach daje ten sam wynik", () => {
  const start = petOf("humbak", { potrzeby: { brzuszek: 93, humor: 71, czystosc: 88, energia: 40, at: T0 } });
  for (const pieces of [2, 7, 720]) {
    let split = start;
    for (let index = 1; index <= pieces; index += 1) split = passTime(split, T0 + (index * 72 * HOUR) / pieces);
    const whole = passTime(start, T0 + 72 * HOUR);
    for (const id of NEED_IDS) near(split.potrzeby[id], whole.potrzeby[id], `${id} w ${pieces} kawałkach`);
    near(split.dni, whole.dni, "dni");
    assert.equal(split.potrzeby.energia, 40, "bez snu energia stoi");
    assert.equal(messCount(split, T0 + 72 * HOUR), messCount(whole, T0 + 72 * HOUR));
  }
});

test("zegar telefonu: cofnięty nic nie zabiera i niczego nie blokuje, przestawiony do przodu to najwyżej Babcia", () => {
  const back = openHome(home("koza", { wiez: 5 }), T0 - 400 * DAY, { random: never });
  const pet = activePet(back.state);
  assert.equal(back.away, 0);
  assert.equal(pet.potrzeby.brzuszek, 60);
  assert.equal(pet.potrzeby.at, T0 - 400 * DAY, "potrzeby liczą się dalej od nowego czasu");
  assert.equal(messCount(pet, T0 - 400 * DAY + 8 * HOUR), 1, "bałagan też");
  const ahead = openHome(home("koza", { wiez: 5 }), T0 + 4000 * DAY, { random: never });
  assert.equal(ahead.granny, true);
  // Powrót do prawdziwej daty po skoku w przyszłość: pocztówki i zadbane dni działają dalej.
  const now = T0 + 5 * DAY;
  const again = openHome(ahead.state, now, { random: never }).state;
  const day = markCaredDay(full(activePet(again)), dayKey(now));
  assert.equal(day.first, true);
  assert.equal(openHome(again, now + 4 * DAY, { random: never }).postcard?.id, "sweterek");
});

test("spadek potrzeb: im wyżej, tym szybciej; poniżej dna nie schodzi, a dawna zerowa wartość wraca do dna", () => {
  assert.ok(100 - decay("brzuszek", 100, 1) > 50 - decay("brzuszek", 50, 1));
  assert.equal(decay("humor", 0, 0), NEEDS.humor.dno);
  assert.equal(decay("czystosc", 100, 0), 100);
  assert.ok(decay("brzuszek", 100, 1e6) >= NEEDS.brzuszek.dno);
});

test("sen: od dna do pełnej energii w 15 minut", () => {
  assert.equal(rest(ENERGY.dno, ENERGY.sen), 100);
  assert.equal(rest(ENERGY.dno, ENERGY.sen / 2), 60);
  assert.equal(rest(90, DAY), 100);
  assert.equal(
    passTime(petOf("sowa", { potrzeby: { ...full(petOf("sowa")).potrzeby, energia: 20 } }), T0 + 15 * MINUTE, {
      resting: true,
    }).potrzeby.energia,
    100,
  );
});

test("bałagan: sztuka na 7 godzin, najwyżej trzy; sprzątnięcie jednej nie przyspiesza następnej", () => {
  const pet = petOf("koza");
  assert.deepEqual(
    [0, 6.9, 7, 14, 21, 500].map((h) => messCount(pet, T0 + h * HOUR)),
    [0, 0, 1, 2, 3, 3],
  );
  const now = T0 + 500 * HOUR;
  const one = removeMess(pet, now);
  assert.equal(messCount(one, now), 2);
  assert.equal(messCount(one, now + 6.9 * HOUR), 2);
  assert.equal(messCount(one, now + 7 * HOUR), 3);
  assert.equal(messCount(removeMess(removeMess(one, now), now), now), 0);
  assert.equal(removeMess(pet, T0), pet, "czysto — nic się nie dzieje");
});

// ---------- Opieka ----------

test("karmienie: pełny brzuszek odsuwa miseczkę, nielubiany smak karmi tak samo, ulubiony cieszy", () => {
  for (const species of SPECIES_IDS) {
    const base = petOf(species, { potrzeby: { brzuszek: 40, humor: 40, czystosc: 90, energia: 90, at: T0 } });
    for (const food of SPECIES[species].karma) {
      const result = feed(base, food.id);
      assert.equal(result.ok, true);
      assert.equal(result.nowy, true);
      assert.ok(result.pet.potrzeby.brzuszek >= 65, food.nazwa);
      assert.ok(result.pet.potrzeby.humor >= 40);
      assert.deepEqual(result.pet.odkryte, [food.id]);
    }
    assert.equal(feed(base, base.ulubione.smak).smak, "ulubiony");
    assert.equal(feed(base, base.ulubione.nielubiany).smak, "mina");
    assert.notEqual(base.ulubione.smak, base.ulubione.nielubiany);
    const stuffed = { ...base, potrzeby: { ...base.potrzeby, brzuszek: 96 } };
    assert.deepEqual(feed(stuffed, SPECIES[species].karma[0].id), { ok: false, reason: "pelny", pet: stuffed });
  }
  assert.equal(feed(petOf("koza"), "kakao").reason, "nieznana", "kakao pije Sówka");
});

test("trzy smakołyki z rzędu — czkawka; zwykła karma po drodze zeruje licznik", () => {
  const hungry = (pet) => ({ ...pet, potrzeby: { ...pet.potrzeby, brzuszek: 40 } });
  const eat = (pet, id) => feed(hungry(pet), id);
  let result = eat(petOf("koza"), "karton");
  result = eat(result.pet, "mlecze");
  assert.equal(result.czkawka, false);
  assert.equal(eat(result.pet, "karton").czkawka, true);
  assert.equal(eat(eat(result.pet, "sianko").pet, "karton").czkawka, false);
});

test("głaskanie: zawsze działa, Humor podnosi do 85, a wyższego nie psuje; ulubione miejsce do odkrycia", () => {
  let pet = petOf("sowa");
  for (let index = 0; index < 50; index += 1) pet = stroke(pet, "brzuszek").pet;
  assert.equal(pet.potrzeby.humor, CARE.glaskanie.limit);
  assert.equal(pet.wiez, 50);
  assert.equal(stroke(full(pet), "brzuszek").pet.potrzeby.humor, 100);
  const place = pet.ulubione.miejsce;
  const first = stroke(petOf("sowa"), place);
  assert.deepEqual([first.ulubione, first.odkryte], [true, true]);
  assert.equal(stroke(first.pet, place).odkryte, false);
  assert.equal(stroke(petOf("sowa"), "ogon").ulubione, false);
});

test("zabawa: Guziki zawsze, zmęczone zwierzątko daje połowę; zabawy i sztuczki otwierają się z etapami", () => {
  for (const species of SPECIES_IDS) {
    SPECIES[species].zabawy.forEach((game, index) => {
      assert.equal(play(petOf(species, { etap: index }), game.id).ok, true);
      if (index) assert.equal(play(petOf(species, { etap: index - 1 }), game.id).ok, false);
    });
    SPECIES[species].sztuczki.forEach((trick, index) => {
      assert.equal(practise(petOf(species, { etap: index }), trick.id, "a").ok, false);
      assert.equal(practise(petOf(species, { etap: index + 1 }), trick.id, "a").ok, true);
    });
  }
  let result = play(petOf("koza"), "siano");
  assert.equal(result.guziki, BUTTONS.zabawa);
  for (let index = 0; index < 10; index += 1) result = play(result.pet, "siano");
  assert.equal(result.pet.potrzeby.energia, ENERGY.dno);
  assert.deepEqual([result.ok, result.zmeczone, result.guziki], [true, true, BUTTONS.zabawaZmeczone]);
});

test("sztuczka: trzy próby w trzy różne dni, potem umiana na zawsze", () => {
  let pet = petOf("koza", { etap: 1 });
  const tries = ["d1", "d1", "d2", "d3", "d4"].map((day) => {
    const result = practise(pet, "raciczka", day);
    pet = result.pet;
    return [result.liczySie, result.umie];
  });
  assert.deepEqual(tries, [
    [true, false],
    [false, false],
    [true, false],
    [true, true],
    [false, true],
  ]);
  assert.equal(pet.sztuczki.raciczka.proby, TRICK_TRIES);
});

test("mycie i sprzątanie", () => {
  const dirty = petOf("humbak", { potrzeby: { brzuszek: 80, humor: 80, czystosc: 40, energia: 80, at: T0 } });
  assert.equal(wash(dirty).potrzeby.czystosc, 100);
  const now = T0 + 15 * HOUR;
  const cleaned = clean(dirty, now);
  assert.equal(messCount(cleaned, now), 1);
  assert.equal(cleaned.potrzeby.czystosc, 45);
  assert.equal(clean(petOf("humbak"), T0).wiez, 0, "czysto — bez darmowej więzi");
});

test("Apteczka: nie wcześniej niż trzeciego dnia gry, nie częściej niż co 5 dni, nie u Maluszka; zawsze do wyleczenia", () => {
  for (const species of SPECIES_IDS) {
    let pet = petOf(species, { etap: 1 });
    const days = [];
    for (let day = 2; day <= 40; day += 1) {
      pet = newGameDay(pet, `dzień ${day}`, { random: zero });
      assert.equal(newGameDay(pet, `dzień ${day}`, { random: zero }), pet, "raz na dzień");
      if (pet.dolegliwosc) {
        days.push(day);
        const { pet: healthy, dolegliwosc } = heal(pet);
        assert.ok(SPECIES[species].dolegliwosci.includes(dolegliwosc));
        assert.equal(healthy.dolegliwosc, null);
        pet = healthy;
      }
    }
    assert.equal(days[0], 3);
    for (let index = 1; index < days.length; index += 1) assert.ok(days[index] - days[index - 1] >= 5);
  }
  assert.equal(
    newGameDay(petOf("koza", { dniGry: 30 }), "x", { random: zero }).dolegliwosc,
    null,
    "Maluszek nie choruje",
  );
  assert.equal(
    newGameDay(petOf("koza", { etap: 2, dniGry: 30 }), "x", { granny: true, random: zero }).dolegliwosc,
    null,
  );
  assert.equal(heal(petOf("koza")).dolegliwosc, null, "zdrowe — nie ma czego leczyć");
});

test("dolegliwość czeka cierpliwie: po roku jest ta sama i niczego nie pogarsza", () => {
  const { state } = openHome(home("koza", { etap: 2, dni: 7, dolegliwosc: "raciczka" }), T0 + 365 * DAY, {
    random: zero,
  });
  const pet = activePet(state);
  assert.equal(pet.dolegliwosc, "raciczka");
  assert.equal(pet.potrzeby.brzuszek, 80);
});

// ---------- Dorastanie ----------

test("etapy po kolei, najwyżej jeden naraz, nigdy wstecz; dorosły dostaje charakter i już nie rośnie", () => {
  let pet = petOf("koza", { dni: 500, liczniki: { glaskanie: 0, zabawa: 50, smaki: 0, elegancja: 0 } });
  for (const etap of [1, 2, 3]) {
    assert.equal(readyToGrow(pet), true);
    pet = grow(pet);
    assert.equal(pet.etap, etap);
  }
  assert.equal(pet.charakter, "lobuziak");
  assert.equal(readyToGrow(pet), false);
  assert.equal(grow(pet), pet);
  const young = petOf("koza", { dni: 0.99 });
  assert.equal(grow(young), young);
  near(growthShare(petOf("koza", { etap: 1, dni: 3.5 })), 0.5, "połowa drogi do Podlotka");
  assert.equal(growthShare(petOf("koza")), 0);
  assert.equal(growthShare(pet), 1);
});

test("każdy charakter da się dostać, bez opieki — Przytulak", () => {
  assert.equal(characterFor(), "przytulak");
  for (const { id, licznik, zwykle } of CHARACTERS) {
    const usual = Object.fromEntries(CHARACTERS.map((entry) => [entry.licznik, entry.zwykle * 13]));
    assert.equal(characterFor({ ...usual, [licznik]: zwykle * 13 * 1.4 }), id);
  }
});

test("zadbany dzień: raz na dzień kalendarza, pół dnia dorastania i Guziki", () => {
  const state = home("koza", { potrzeby: { brzuszek: 90, humor: 90, czystosc: 90, energia: 90, at: T0 } });
  assert.equal(isCaredFor(activePet(state)), true);
  const first = afterCare(state, activePet(state), T0, { guziki: 10 });
  assert.deepEqual([first.zadbany, first.state.guziki, activePet(first.state).dni], [true, 20, 0.5]);
  const second = afterCare(first.state, activePet(first.state), T0 + HOUR, { guziki: 10 });
  assert.deepEqual([second.zadbany, second.state.guziki, activePet(second.state).dni], [false, 30, 0.5]);
  const poor = home("koza");
  assert.equal(afterCare(poor, activePet(poor), T0).zadbany, false, "najpierw trzeba się zająć zwierzątkiem");
});

test("Wielki dzień: zdjęcie w Albumie, a dorosłe zwierzątko także na liście dorosłych", () => {
  let state = home("sowa", { dni: 30 });
  for (let etap = 1; etap <= ADULT; etap += 1) state = finishBigDay(state, T0 + etap);
  assert.deepEqual(
    state.album.zdjecia.map(({ etap }) => etap),
    [1, 2, 3],
  );
  assert.deepEqual(state.album.dorosle, ["sowa:przytulak"]);
  assert.equal(finishBigDay(state, T0 + 9), state);
});

// ---------- Symulacja graczy ----------

test("pięciu graczy z analizy: każdy wychowa dorosłe zwierzątko w obiecanym czasie", () => {
  const expected = { "3 razy dziennie": 13, codziennie: 13, "co 2 dni": 16, "co 3 dni": 18, "raz w tygodniu": 42 };
  const floor = { "3 razy dziennie": 55, codziennie: 44, "co 2 dni": 32, "co 3 dni": 30, "raz w tygodniu": 80 };
  for (const [player, hoursOf] of Object.entries(PLAYERS))
    for (const species of SPECIES_IDS) {
      const result = simulate(species, hoursOf);
      const days = Object.values(result.stages);
      assert.deepEqual(
        Object.keys(result.stages),
        STAGES.map(({ id }) => id),
        `${player}, ${species}`,
      );
      assert.ok(
        days.every((day, index) => index === 0 || day > days[index - 1]),
        "najwyżej jeden etap na wizytę",
      );
      assert.ok(
        Math.abs(result.stages.dorosly - expected[player]) <= 1.5,
        `${player}, ${species}: dorosły ${result.stages.dorosly}`,
      );
      assert.ok(result.lowest >= floor[player], `${player}, ${species}: zastaje ${result.lowest}`);
      assert.ok(result.actions >= 1.5 && result.actions <= 9, `${player}: ${result.actions} czynności na wizytę`);
      assert.equal(result.granny > 0, player === "raz w tygodniu", `${player}: Babcia ${result.granny} razy`);
      assert.ok(result.ill <= 60 / 5 + 1);
    }
});

test("Guziki: codzienny gracz zbiera na Kramik w miesiącach, nie w latach", () => {
  const daily = simulate("koza", PLAYERS.codziennie).perWeek;
  const often = simulate("koza", PLAYERS["3 razy dziennie"]).perWeek;
  assert.ok(daily >= 110 && daily <= 220, `codziennie ${daily}`);
  assert.ok(often > daily && often <= 420, `3 razy dziennie ${often}`);
});

// ---------- Zwierzątka i zapis ----------

test("koszyki: pierwszy od razu, drugi przy Podlotku, trzeci przy dorosłym, następne gdy wszystkie dorosną", () => {
  const with_ = (...stages) => ({
    ...defaultState(),
    zwierzaki: Object.fromEntries(stages.map((etap, i) => [`z${i}`, { etap }])),
  });
  const cases = [
    [[], true],
    [[0], false],
    [[1], false],
    [[2], true],
    [[2, 2], false],
    [[3, 0], true],
    [[3, 3, 2], false],
    [[3, 3, 3], true],
    [[3, 3, 3, 0], false],
  ];
  for (const [stages, expected] of cases) assert.equal(basketWaiting(with_(...stages)), expected, String(stages));
  assert.equal(adopt(home("koza"), { gatunek: "sowa" }, T0).ok, false);
});

test("zwierzątko na wakacjach: czas stoi, a zamiana niczego nie zabiera", () => {
  const first = home("koza", { etap: 2, dni: 8, wiez: 40 });
  const goat = first.aktywny;
  const two = adopt(first, { gatunek: "humbak", imie: "Falek" }, T0 + DAY, zero);
  assert.equal(two.ok, true);
  assert.equal(two.state.zwierzaki[goat].dni, 9);
  const later = T0 + 200 * DAY;
  const back = switchPet(two.state, goat, later);
  const pet = back.zwierzaki[goat];
  assert.equal(back.aktywny, goat);
  assert.deepEqual([pet.dni, pet.etap, pet.wiez, pet.odstawiony], [9, 2, 40, 0]);
  assert.ok(NEED_IDS.every((id) => pet.potrzeby[id] >= 80));
  assert.equal(back.zwierzaki[two.id].odstawiony, later);
  assert.equal(openHome(back, later, { random: never }).granny, false, "po zamianie nie ma drugiego powrotu");
  assert.equal(switchPet(back, goat, later), back);
  assert.equal(switchPet(back, "nieznane", later), back);
  // Ten sam moment przygarnięcia nie nadpisuje zwierzątka.
  const adults = { ...first, zwierzaki: { [goat]: { ...first.zwierzaki[goat], etap: 3 } } };
  assert.equal(Object.keys(adopt(adults, { gatunek: "sowa" }, T0, zero).state.zwierzaki).length, 2);
});

test("imię: najwyżej 12 znaków, bez zbędnych odstępów, puste → propozycja gatunku", () => {
  assert.equal(cleanName("  Beza  ", "koza"), "Beza");
  assert.equal(cleanName("", "sowa"), SPECIES.sowa.imiona[0]);
  assert.equal(cleanName("   ", "humbak"), SPECIES.humbak.imiona[0]);
  assert.equal(cleanName("Najjaśniejsza Gwiazda Podwórka", "koza"), "Najjaśniejsz");
  assert.equal(cleanName(null, "???"), "Pupil");
});

test("zapis: uszkodzony, pusty i z nieznanymi polami", () => {
  for (const broken of [
    null,
    undefined,
    "",
    "{",
    7,
    [],
    "null",
    { zwierzaki: [] },
    { zwierzaki: { a: null }, album: 3 },
  ]) {
    const state = loadState(broken);
    assert.deepEqual(state.zwierzaki, {});
    assert.equal(state.aktywny, "");
    assert.equal(state.guziki, 0);
  }
  const good = home("koza", { wiez: 12, etap: 1, dni: 3 });
  const loaded = loadState(
    JSON.stringify({ ...good, nowePole: 1, zwierzaki: { ...good.zwierzaki, z9: { gatunek: "dzik", etap: 2 } } }),
  );
  assert.equal(loaded.nowePole, 1);
  assert.equal(activePet(loaded).wiez, 12);
  assert.deepEqual(
    loaded.odlozone,
    { z9: { gatunek: "dzik", etap: 2 } },
    "nieznany gatunek czeka na nowszą wersję gry",
  );
  assert.deepEqual(loadState(loaded), loaded);
  const messy = loadState({
    guziki: -5,
    zwierzaki: {
      a: {
        gatunek: "sowa",
        etap: 99,
        dni: "x",
        potrzeby: { brzuszek: 900, energia: -4 },
        sztuczki: { uklon: { proby: 50 }, x: 1 },
        dolegliwosc: "raciczka",
        charakter: "zły",
      },
    },
  });
  const pet = activePet(messy);
  assert.deepEqual([pet.etap, pet.dni, pet.potrzeby.brzuszek, pet.potrzeby.energia], [3, 20, 100, 20]);
  assert.deepEqual(
    [pet.sztuczki, pet.dolegliwosc, pet.charakter, messy.guziki],
    [{ uklon: { proby: 3 } }, null, "", 0],
  );
  assert.equal(loadState(home("koza")).tutorial.done, false);
});

test("wczytanie poprawnego zapisu niczego nie zmienia (300 losowych gier)", () => {
  const random = createRng(17).next;
  for (let index = 0; index < 300; index += 1) {
    const species = SPECIES_IDS[index % 3];
    const { state } = simulate(species, PLAYERS.codziennie, { days: index % 25, seed: Math.floor(random() * 1e9) });
    assert.deepEqual(loadState(JSON.stringify(state)), state);
  }
});

test("dwa telefony: nikt nie młodnieje, nic nie znika, Guziki z nowszego zapisu", () => {
  const base = { ...home("koza"), savedAt: 10 };
  const id = base.aktywny;
  const older = {
    ...base,
    guziki: 500,
    kupione: ["szalik"],
    album: { ...base.album, naklejki: ["koza:raciczka"], zdjecia: [{ z: id, etap: 1, at: 1 }] },
    zwierzaki: {
      [id]: {
        ...base.zwierzaki[id],
        etap: 2,
        dni: 9,
        wiez: 80,
        odkryte: ["karton"],
        sztuczki: { raciczka: { proby: 3, dzien: "a" } },
      },
    },
  };
  const other = adopt({ ...defaultState(), savedAt: 0 }, { gatunek: "sowa" }, T0 + 5, zero);
  const newer = {
    ...base,
    savedAt: 20,
    guziki: 30,
    kupione: ["pilka"],
    zwierzaki: {
      [id]: {
        ...base.zwierzaki[id],
        etap: 1,
        dni: 4,
        wiez: 90,
        odkryte: ["sianko"],
        sztuczki: { raciczka: { proby: 1, dzien: "b" } },
      },
      [other.id]: other.state.zwierzaki[other.id],
    },
  };
  for (const merged of [mergeStates(older, newer), mergeStates(newer, older)]) {
    const pet = merged.zwierzaki[id];
    assert.deepEqual([pet.etap, pet.dni, pet.wiez, pet.sztuczki.raciczka.proby], [2, 9, 90, 3]);
    assert.deepEqual(pet.odkryte.toSorted(), ["karton", "sianko"]);
    assert.deepEqual(merged.kupione.toSorted(), ["pilka", "szalik"]);
    assert.equal(merged.guziki, 30);
    assert.equal(Object.keys(merged.zwierzaki).length, 2);
    assert.deepEqual([merged.album.naklejki.length, merged.album.zdjecia.length], [1, 1]);
    assert.deepEqual(loadState(merged), merged);
  }
  assert.equal(mergeStates(older, null).guziki, 500);
});

test("Guziki nigdy nie schodzą poniżej zera, naklejki i podsumowanie", () => {
  const state = { ...home("koza", { etap: 1, sztuczki: { raciczka: { proby: 3, dzien: "" } } }), guziki: 4 };
  assert.equal(spend(state, 5).ok, false);
  assert.equal(spend(state, 5).state, state);
  assert.equal(spend(state, 4).state.guziki, 0);
  const sticker = addSticker(addSticker(state, "koza", "raciczka"), "koza", "raciczka");
  assert.deepEqual(summaryOf(sticker), {
    pets: 1,
    species: 1,
    stage: 2,
    stageName: "Brzdąc",
    tricks: 1,
    stickers: 1,
    tastes: 0,
    plays: 0,
    cared: 0,
  });
  assert.deepEqual(summaryOf(defaultState()), {
    pets: 0,
    species: 0,
    stage: 0,
    stageName: "—",
    tricks: 0,
    stickers: 0,
    tastes: 0,
    plays: 0,
    cared: 0,
  });
});
