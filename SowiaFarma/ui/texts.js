// Sowia Farma — teksty interfejsu (Analiza 8, rozdz. 5.2, 6.4): karta „Poranek” ze zdarzeniami nocy, arkusz
// „Kończysz dzień?”, opis kafelka po przytrzymaniu i jednolinijkowa podpowiedź nad paskiem. Wszystko po polsku, prostym
// językiem, krótko (1–2 zdania). Czyste funkcje (testy jednostkowe).
import { AREAS, FESTIVALS, SEASON_NAMES, calendarOf, dziupaki, plural } from "../config.js";
import { FAMILY_LETTERS, FRIEND_LETTERS } from "../data/dialogues.js";
import { DECAY, FRIENDS, FRIEND_GENITIVE } from "../data/friends.js";
import { FROST } from "../data/frost.js";
import { DOCTOR_GENITIVE, PATIENT_DATIVE, caseById } from "../data/clinic.js";
import { LINE_LENGTHS, ROBOTS, ROBOT_IDS } from "../data/laundry.js";
import { FESTIVAL_TASKS } from "../data/npcs.js";
import { gladeById } from "../data/forest.js";
import { DECOR, DECOR_PLACES, SCARECROWS, itemInfo, sprinklerCells } from "../data/items.js";
import { letterById } from "../data/letters.js";
import { GEAR, POTIONS } from "../data/mine.js";
import { plantById, stageOf } from "../data/plants.js";
import { recipeById } from "../data/recipes.js";
import { UPGRADES, maxLevel } from "../data/upgrades.js";
import { isReady, isSleeping, readyCount, thirstyCount, waterLeft } from "../sim/actions.js";
import { tileAt, tilesOf } from "../sim/areas.js";
import { festivalToday, upgradeName } from "../sim/economy.js";
import { boarsFed, gladeOpen, lanternHung, pileGuards } from "../sim/forest.js";
import { countPlants, daysToWinter, freezes, frostOn, frostTonight } from "../sim/frost.js";
import { birthdayFriends, giftedToday, requestHave, upcomingBirthdays } from "../sim/friends.js";
import { currentCase } from "../sim/clinic.js";
import { activeCure } from "../sim/cures.js";
import { dryerFree, lineDries, robotState } from "../sim/laundry.js";
import { upcomingFor, visitFor } from "../sim/visitors.js";
import { WEATHERS } from "../sim/weather.js";

const PLANTS_FORMS = ["roślina", "rośliny", "roślin"];
const DAYS_FORMS = ["dzień", "dni", "dni"];

/** Mrozy (Analiza 14): „Pomidor × 2, Dalia” — rośliny z licznikami `{ plantId: liczba }`. */
export const plantList = (counts) =>
  Object.entries(counts)
    .map(([id, count]) => `${plantById(id)?.name || id}${count > 1 ? ` × ${count}` : ""}`)
    .join(", ");

// Mrozy (Analiza 14): co zrobić z rośliną, która nie przetrwa zimy.
const SAVE_HINT = "zbierz, wykop (nasiono wróci do plecaka) albo przykryj słomianym kapturkiem";

/** „3 rośliny na polu i w ogrodzie go nie przetrwają: …” albo „Twoje rośliny … są na niego gotowe.” */
const frostRiskText = (count) =>
  count
    ? `${count} ${plural(count, PLANTS_FORMS)} na polu i w ogrodzie go ${plural(count, ["nie przetrwa", "nie przetrwają", "nie przetrwa"])}: ${SAVE_HINT}.`
    : "Twoje rośliny na polu i w ogrodzie są na niego gotowe.";
// Gospodynie festynów (Wielkie pranie, PR7) — „przyniosła”; gospodarze — „przyniósł”.
const FRIEND_SHE = new Set(["flora", "klementyna"]);
const TILES_FORMS = ["grządka", "grządki", "grządek"];
const PIGEON_FORMS = ["gołąb", "gołębie", "gołębi"];

/** Pralnia pod Bąbelkiem przed odnowieniem (etap 4, PR2) — stuknięcie budynku na ulicy. */
export const LAUNDRY_SOON = "Pralnia pod Bąbelkiem — wkrótce otwarcie! Okna i drzwi są jeszcze zabite deskami.";

/**
 * Stuknięcie zamkniętej pralni (PR3): przed listem Wujka — „wkrótce otwarcie”; po liście — gdzie ją odnowić; zamówione
 * odnowienie — „gotowa jutro rano”.
 */
export function laundrySoonText(state) {
  if ((state.pending || []).some((entry) => entry.id === "pralnia"))
    return "Puchacz Bartek odnawia Pralnię pod Bąbelkiem — będzie gotowa jutro rano.";
  if ((state.tutorial?.letters || []).includes(UPGRADES.pralnia.letter))
    return "Pralnię pod Bąbelkiem odnowi Puchacz Bartek — zamów odnowienie w Stolarni (4000 Dziupaków i 20 kwiatów).";
  return LAUNDRY_SOON;
}

/** Przychodnia „Anty-Bul” przed listem Wujka (2026-12-23) — stuknięcie budynku na ulicy. Błąd w nazwie jest celowy. */
export const CLINIC_SOON =
  "Przychodnia „Anty-Bul” — wkrótce otwarcie! Lekarze jeszcze szukają stetoskopu. Wujek Roman napisze, kiedy można wejść.";

/**
 * Co teraz zrobić ze sprawą pacjenta (rejestracja, podpowiedź, karta „Poranek”): do którego lekarza iść albo komu
 * zanieść lekarstwo. Pusty, gdy nie ma sprawy.
 */
export function caseStepText(state) {
  const entry = currentCase(state);
  if (!entry) return "";
  if (entry.stage === "lek") return `Zanieś lekarstwo „${entry.medicine}” ${PATIENT_DATIVE[entry.who]}.`;
  if (entry.stage === "opinia") return `Poproś o drugą opinię Niekcieja — bez niej ${entry.medicine} nie ruszy.`;
  return `Zajrzyj do ${DOCTOR_GENITIVE[entry.doctor]} — powie, czego potrzebuje na lekarstwo.`;
}

/** „Dzień 12 · Wiosna” (od drugiego roku z numerem roku). */
export function dayLabel(day) {
  const calendar = calendarOf(day);
  const year = calendar.year > 1 ? ` · rok ${calendar.year}` : "";
  return `Dzień ${day} · ${SEASON_NAMES[calendar.season]}${year}`;
}

/** Pory roku w dopełniaczu („7. dzień lata”). */
export const SEASON_GENITIVE = Object.freeze({ wiosna: "wiosny", lato: "lata", jesien: "jesieni", zima: "zimy" });

/** Dzień urodzin osoby: „7. dzień lata”. */
export const birthdayDate = (id) =>
  FRIENDS[id] ? `${FRIENDS[id].birthday.day}. dzień ${SEASON_GENITIVE[FRIENDS[id].birthday.season]}` : "";

/**
 * Urodziny w karcie „Poranek” (etap 3, P3): dziś — z balonikiem (prezent liczy się podwójnie), jutro — z prezentem
 * („przygotuj prezent”); tylko osoby, które Sówka już zna. → [{ id, icon: "balloon" | "gift", text }].
 */
export function birthdayLines(state) {
  const today = birthdayFriends(state, state.day).map((id) => ({
    id,
    icon: "balloon",
    text: `Dziś urodziny ma ${FRIENDS[id].name} (${FRIENDS[id].place}) — prezent liczy się podwójnie!`,
  }));
  const tomorrow = birthdayFriends(state, state.day + 1).map((id) => ({
    id,
    icon: "gift",
    text: `Jutro urodziny ma ${FRIENDS[id].name} — przygotuj prezent!`,
  }));
  return [...today, ...tomorrow];
}

/** Nazwa rzeczy: z plecaka (data/items.js) albo mikstura ze Skrzyni górniczej (Herbatka z rumianku). */
const thingName = (key) => POTIONS[key]?.name || GEAR[key]?.name || itemInfo(key).name;

/** „5 × Sałata, 2 × Herbatka z rumianku”. */
export const countsText = (items) =>
  Object.entries(items || {})
    .map(([key, amount]) => `${amount} × ${thingName(key)}`)
    .join(", ");

const LETTER_PLACE = Object.freeze({
  plecak: "",
  skrzynia: " — w skrzyni w domu (plecak był pełny)",
  gornicza: " — czeka w Skrzyni górniczej",
});

/** „Stara latarnia górnicza — w domu! Zmienisz to w Przytulnym Gniazdku.” (ozdoba z listu bez własnego `gain`). */
function decorGain(key) {
  const decor = DECOR[key];
  if (!decor) return "";
  return `${decor.name} — ${(DECOR_PLACES[decor.place || "dom"] || "").toLowerCase()}! Zmienisz to w Przytulnym Gniazdku.`;
}

// Dopisek listu przyjaciela o listku (Analiza 9, rozdz. 10.6).
export const LETTER_LEAF = "Za naszą przyjaźń — listek do Twojego Sowiego Drzewka! (Drzewko stoi w chatce.)";

/**
 * Listy od przyjaciół w karcie „Poranek” (etap 3, P4a) ze zdarzeń `friendLetter` (od Z3 także `familyRecipe` —
 * rodzinny przepis kózki, bez listka): tytuł „List od Klementyny”, treść
 * (data/dialogues.js, `FRIEND_LETTERS`), podpis, „W kopercie: …” (gdzie leży), co od dziś działa (`gain`) i listek
 * do Sowiego Drzewka (`leaf` — każdy list przychodzi za próg przyjaźni, a każdy próg to listek; etap P8).
 * → [{ id, who, title, text, sign, gift, gain, leaf }].
 */
export function friendLetterCards(events) {
  const cards = [];
  for (const event of events || []) {
    // Etap 4 (Z3): rodzinny przepis kózki — list bez listka (listek przyszedł z nagrodą za 4 kwiatki).
    if (event.type === "familyRecipe" && FRIENDS[event.who] && recipeById(event.id)) {
      const name = recipeById(event.id).name;
      cards.push({
        id: `przepis:${event.id}`,
        who: event.who,
        title: `List od ${FRIEND_GENITIVE[event.who] || FRIENDS[event.who].short}`,
        postcard: false,
        text: FAMILY_LETTERS[event.who] || `Sówko! Mam dla Ciebie nasz rodzinny przepis: ${name}.`,
        sign: `— ${FRIENDS[event.who].short}`,
        gift: `W kopercie: rodzinny przepis — ${name} (już w Książce kucharskiej).`,
        gain: `To ulubione danie ${FRIEND_GENITIVE[event.who] || FRIENDS[event.who].short} — ugotujesz je przy kuchence w domu.`,
        leaf: "",
      });
      continue;
    }
    if (event.type !== "friendLetter" || !FRIENDS[event.who]) continue;
    const letter = FRIEND_LETTERS[event.who]?.[event.threshold];
    const gift = countsText(event.items);
    cards.push({
      id: event.id,
      who: event.who,
      // Pocztówka Henia z rejsu (P4b-2c) ma własny tytuł i wygląd.
      title: letter?.title || `List od ${FRIEND_GENITIVE[event.who] || FRIENDS[event.who].short}`,
      postcard: Boolean(letter?.postcard),
      text: letter?.text || "Dziękuję za naszą przyjaźń!",
      sign: `— ${FRIENDS[event.who].short}`,
      gift: gift ? `W kopercie: ${gift}${LETTER_PLACE[event.where] || ""}` : "",
      // Ozdoba odłożona przez gościa (P5c-1) — co i gdzie stoi.
      gain: letter?.gain || decorGain(event.decor),
      leaf: LETTER_LEAF,
    });
  }
  return cards;
}

/** Prośba z tablicy jednym zdaniem: „Klementyna prosi o 3 × Cukinia (masz 1) — do 47. dnia (jeszcze 5 dni).” */
export function requestText(state, request = state.town.request) {
  if (!request || !FRIENDS[request.who]) return "";
  const left = request.until - state.day;
  const when = left <= 0 ? "ostatni dzień!" : left === 1 ? "jeszcze jutro." : `jeszcze ${left} dni.`;
  return `${FRIENDS[request.who].short} prosi o ${request.count} × ${itemInfo(request.item).name} (masz ${requestHave(state, request)}) — ${when}`;
}

/** Linijka Poranka o nowej prośbie (zdarzenie `request`): „Na tablicy ogłoszeń prośba od Klementyny: 3 × Cukinia.” */
export function requestMorningText(state, event) {
  const request = state.town.request;
  if (!request || request.id !== event.id || !FRIENDS[request.who]) return "";
  return `Na tablicy ogłoszeń w Sowiogrodzie prośba od ${FRIEND_GENITIVE[request.who]}: ${request.count} × ${itemInfo(request.item).name}.`;
}

/**
 * Linijka Poranka o spadku przyjaźni (zdarzenie `friendDecay`, etap P4c): „Dawno bez prezentu: Klementyna, Bartek —
 * po 1 płatku mniej.” (jedna osoba — „… — 1 płatek przyjaźni mniej.”). Pusty bez osób z katalogu.
 */
export function decayMorningText(event) {
  const names = (event?.who || []).filter((id) => FRIENDS[id]).map((id) => FRIENDS[id].short);
  if (!names.length) return "";
  const petals = event.petals || DECAY.petals;
  const less =
    names.length > 1
      ? `po ${petals} ${plural(petals, ["płatku", "płatki", "płatków"])} mniej`
      : `${petals} ${plural(petals, ["płatek", "płatki", "płatków"])} przyjaźni mniej`;
  return `Dawno bez prezentu: ${names.join(", ")} — ${less}. Prezent zatrzyma spadek.`;
}

/**
 * Linijka Poranka o odwiedzinach przyjaciela na farmie (etap P4b, zdarzenie `visit`): co gość zrobił. Gość (poza
 * Heniem-mewą) stoi przy ścieżce — „porozmawiaj!”. Pusty dla osoby spoza katalogu.
 */
export function visitMorningText(event) {
  const friend = FRIENDS[event?.who];
  if (!friend) return "";
  const name = friend.short;
  const n = event.count || 0;
  const items = countsText(event.items);
  const place = LETTER_PLACE[event.where] || "";
  const did = {
    nasiona: items ? `przyniosła ${items}${place}` : "zajrzała na pole",
    golebie: n ? `przegoniła gołębie z pola (${n})` : "pilnuje pola — gołębie dziś nie przylecą",
    plot: event.boars ? "naprawił płot — dziki poszły do lasu" : "naprawił płot — dziki przyjdą później",
    ogrod: n
      ? `podlała ogród kwiatowy (${n} ${plural(n, ["grządka", "grządki", "grządek"])})`
      : "zajrzała do ogrodu — wszystko podlane",
    doniczki: n ? `podlała doniczki w domu (${n})` : "zajrzała do domu — doniczki podlane",
    herbatka: `przyniosła ${items}${place}`,
    trawa: n
      ? `wyskubała trawę — ${n} ${plural(n, ["nowa grządka", "nowe grządki", "nowych grządek"])} na polu`
      : "skubie trawę przy ścieżce — na polu już same grządki",
  }[event.help];
  if (event.help === "mewa") return `Mewa od Henia: dziś w porcie ${event.percent || 10}% więcej za plony!`;
  if (!did) return "";
  return `Odwiedziny: ${name} ${did}. Czeka przy ścieżce — porozmawiaj!`;
}

/**
 * Linijka Poranka o kózce-pomocnicy (zdarzenie `helperGoat`, etap P4b-2): „Kózka-pomocnica zebrała plony z 3 grządek:
 * 4 × Sałata, 2 × Marchew — leżą w skrzyni w domu.” Pusty bez zebranych plonów.
 */
export function helperGoatMorningText(event) {
  const items = countsText(event?.items);
  if (!event?.beds || !items) return "";
  const beds = `${event.beds} ${plural(event.beds, ["grządki", "grządek", "grządek"])}`;
  return `Kózka-pomocnica zebrała plony z ${beds}: ${items} — leżą w skrzyni w domu.`;
}

/**
 * Linijka Poranka o Kozie Kamerdyner (zdarzenie `lodger`, sim/lodger.js): co dziś rano zrobiła — także wtedy, gdy nie było
 * nic do zrobienia.
 */
export function lodgerMorningText(event) {
  if (event?.help === "podlewanie") {
    const n = event.count || 0;
    return n
      ? `Koza Kamerdyner podlała ${n} ${plural(n, ["grządkę", "grządki", "grządek"])} na polu. Konewką!`
      : "Koza Kamerdyner wyszła z konewką, ale na polu wszystko mokre. Wytarła konewkę.";
  }
  if (event?.help === "znaczki") return `Koza Kamerdyner nakleiła znaczki na pocztę: ${dziupaki(event.money || 0)}.`;
  if (event?.help !== "taca") return "";
  const items = countsText(event.items);
  return items
    ? `Koza Kamerdyner przyniosła na tacy ${items}${LETTER_PLACE[event.where] || ""}.`
    : "Koza Kamerdyner przyniosła pustą tacę. Za to jak wypolerowaną!";
}

/** „Najbliższe urodziny: …” pod kalendarzem w chatce (etap P3) — dwie najbliższe; pusty, gdy Sówka nikogo nie zna. */
export function nextBirthdaysText(state) {
  const next = upcomingBirthdays(state, state.day, 2);
  if (!next.length) return "";
  const when = (days) => (days === 0 ? "dziś!" : days === 1 ? "jutro" : `za ${days} dni`);
  return `Najbliższe urodziny: ${next
    .map(({ id, days }) => `${FRIENDS[id].name} — ${when(days)} (${birthdayDate(id)})`)
    .join("; ")}.`;
}

/**
 * Wędrowni goście w karcie „Poranek” (etap P5a): dziś przyjechał gość, dziś jego ostatni dzień albo jutro ktoś
 * przyjeżdża; od P5c-1 gość „na dodatek” (8 kwiatków — `extra`, jeden dzień). → [{ id, when: "przyjazd" | "ostatni" |
 * "jutro" | "dodatek", text }].
 */
export function wandererLines(state) {
  const lines = [];
  const today = visitFor(state, state.day);
  if (today) {
    const name = FRIENDS[today.who]?.name || "";
    lines.push(
      today.extra
        ? {
            id: today.who,
            when: "dodatek",
            text: `Na Placu wędrowców jest ${name} — tylko dziś, specjalnie dla Ciebie! Porozmawiaj i zajrzyj na kram.`,
          }
        : today.from === state.day
          ? {
              id: today.who,
              when: "przyjazd",
              text: `Na Placu wędrowców jest ${name} — zostaje do jutra. Porozmawiaj i daj prezent!`,
            }
          : {
              id: today.who,
              when: "ostatni",
              text: `${name} jest dziś na Placu wędrowców ostatni dzień — jutro wyjeżdża.`,
            },
    );
  }
  const tomorrow = visitFor(state, state.day + 1);
  if (tomorrow && tomorrow.from === state.day + 1)
    lines.push({
      id: tomorrow.who,
      when: "jutro",
      text: `Jutro na Plac wędrowców przyjeżdża ${FRIENDS[tomorrow.who]?.name || ""}${
        tomorrow.extra ? " — na jeden dzień, specjalnie dla Ciebie" : ""
      }.`,
    });
  return lines;
}

/** Najbliżsi wędrowni goście do kalendarza (P5a): „Wędrowni goście: Kret Wiesław — dziś i jutro; … — za 5 dni (dzień 33).” */
export function nextVisitorsText(state) {
  const next = upcomingFor(state, state.day, 2);
  if (!next.length) return "";
  const when = (visit) => {
    if (visit.from <= state.day)
      return visit.extra ? "tylko dziś" : visit.to > state.day ? "dziś i jutro" : "dziś, jutro wyjeżdża";
    const left = visit.from - state.day;
    const days = visit.to > visit.from ? `dzień ${visit.from}–${visit.to}` : `dzień ${visit.from}`;
    return `${left === 1 ? "jutro" : `za ${left} dni`} (${days})`;
  };
  return `Wędrowni goście: ${next.map((visit) => `${FRIENDS[visit.who]?.name} — ${when(visit)}`).join("; ")}.`;
}

/**
 * Linijki karty „Poranek” ze zdarzeń nocy. → [{ icon, text, letter?, weather?, season? }]. `icon` — klucz rysowanej
 * ikonki z ui/svg-icons.js (`MORNING_ICONS`; etap P9 — bez emoji); `"weather"` — rysunek pogody `weather` z płótna,
 * `"season"` — ikonka pory roku `season`.
 */
export function morningLines(events) {
  const lines = [];
  for (const event of events) {
    if (event.type === "growth") {
      if (event.grew) {
        const verb = plural(event.grew, ["Urosła", "Urosły", "Urosło"]);
        const ready = event.ready
          ? `, ${event.ready} ${plural(event.ready, ["gotowa", "gotowe", "gotowych"])} do zbioru`
          : "";
        lines.push({ icon: "sprout", text: `${verb} ${event.grew} ${plural(event.grew, PLANTS_FORMS)}${ready}.` });
      }
      if (event.slept) {
        const verb = plural(event.slept, ["śpi", "śpią", "śpi"]);
        lines.push({
          icon: "sleep",
          text: `${event.slept} ${plural(event.slept, PLANTS_FORMS)} ${verb} — to nie ich pora roku (można je wykopać albo przenieść do szklarni).`,
        });
      }
    } else if (event.type === "weather") {
      const weather = WEATHERS[event.weather];
      lines.push({
        icon: "weather",
        weather: WEATHERS[event.weather] ? event.weather : "slonce",
        text: `Dziś: ${weather?.name.toLowerCase() || event.weather}. ${weather?.text || ""}`.trim(),
      });
    } else if (event.type === "festival") {
      const task = FESTIVAL_TASKS[event.season];
      lines.push({
        icon: "tent",
        text: `Dziś ${FESTIVALS[event.season]} w Sowiogrodzie! ${task?.host || "Mieszkańcy"} czeka przy straganie w porcie.`,
      });
    } else if (event.type === "season") {
      lines.push({
        icon: "season",
        season: event.season,
        text: `Zaczyna się ${SEASON_NAMES[event.season].toLowerCase()}! W Kozim Sklepiku są nowe nasiona.`,
      });
    } else if (event.type === "frost") {
      // Mrozy (Analiza 14, M1): co zmarzło w nocy na polu i w ogrodzie.
      const verb = plural(event.count, ["zmarzła", "zmarzły", "zmarzło"]);
      lines.push({
        icon: "frozen",
        text: `Mróz w nocy: ${verb} ${event.count} ${plural(event.count, PLANTS_FORMS)} (${plantList(event.plants)}).${event.compost ? " Resztki trafiły do kompostownika." : ""}`,
      });
    } else if (event.type === "frostSoon") {
      const when = event.days === 1 ? "Jutro zima" : `Za ${event.days} ${plural(event.days, DAYS_FORMS)} zima`;
      lines.push({
        icon: "season",
        season: "zima",
        text: `${when}, a w noc po jej pierwszym dniu przyjdzie mróz. ${frostRiskText(event.count)}`,
      });
    } else if (event.type === "frostTonight") {
      lines.push({ icon: "season", season: "zima", text: `Dziś w nocy pierwszy mróz! ${frostRiskText(event.count)}` });
    } else if (event.type === "coversOff") {
      lines.push({
        icon: "cover",
        text:
          event.count === 1
            ? "Wiosna! Słomiany kapturek spadł z rośliny — przespała pod nim zimę."
            : `Wiosna! Słomiane kapturki spadły z ${event.count} roślin — przespały pod nimi zimę.`,
      });
    } else if (event.type === "pigeonsAte") {
      lines.push({
        icon: "pigeon",
        text: `Gołębie wydziobały nasiona z ${event.count} ${plural(event.count, ["grządki", "grządek", "grządek"])}.`,
      });
    } else if (event.type === "pigeons") {
      const stayed = event.came - event.scared;
      if (event.scared)
        lines.push({
          icon: "scarecrow",
          text: `Strach-sowa przegonił ${event.scared} ${plural(event.scared, PIGEON_FORMS)}.`,
        });
      if (stayed > 0) {
        const who = stayed === 1 ? "siedzi gołąb" : `siedzą ${stayed} ${plural(stayed, PIGEON_FORMS)}`;
        lines.push({ icon: "pigeon", text: `Na świeżych nasionach ${who} — stuknij, żeby przepędzić.` });
      }
    } else if (event.type === "boars") {
      lines.push({
        icon: "boar",
        text: "Pod płotem drzemie rodzinka dzików z warchlakami — przepędź je, zanim zaryją grządki.",
      });
    } else if (event.type === "boarsDug") {
      lines.push({
        icon: "boar",
        text: `Dziki zaryły ${event.count} ${plural(event.count, TILES_FORMS)} — rośliny trochę się cofnęły, ale rosną dalej.`,
      });
    } else if (event.type === "shipped") {
      lines.push({ icon: "crate", text: `Skrzynka sprzedaży: +${dziupaki(event.money)}.` });
    } else if (event.type === "upgrade") {
      lines.push({ icon: "hammer", text: `Gotowe: ${upgradeName(event.id, event.level)}.` });
      // Etap 4 (Z2): po zbudowaniu Zagrody — gdzie kupić sadzonki roślinek-zwierzątek.
      if (event.id === "zagroda" && event.level === 1)
        lines.push({
          icon: "hammer",
          text: "Sadzonki roślinek-zwierzątek kupisz u Klementyny w Kozim Sklepiku (grupa „Do Zagrody”).",
        });
      // Etap 4 (PR3): odnowiona pralnia — jak do niej wejść.
      if (event.id === "pralnia")
        lines.push({
          icon: "laundry",
          text: "Pralnia pod Bąbelkiem otwarta! Wejdziesz drzwiami z ulicy Sowiogrodu albo z mapy.",
        });
      // Etap 4 (PR5): maszyna do szycia i szyld z bąbelkiem — co dają.
      if (event.id === "maszyna")
        lines.push({
          icon: "laundry",
          text: "Maszyna do szycia stoi w pralni — klienci poproszą czasem o cerowanie. Potrzebna szpulka nici (Przytulne Gniazdko) albo kłębek wełny.",
        });
      // Etap 4 (PR6): sowa-robot czeka w pralni — rano trzeba ją nakręcić.
      if (Object.hasOwn(ROBOTS, event.id)) {
        const robot = ROBOTS[event.id];
        lines.push({
          icon: "laundry",
          text: `${robot.name} czeka w pralni — co rano stuknij ${robot.she ? "ją" : "go"}, żeby ${robot.she ? "ją" : "go"} nakręcić. Do wieczora ${robot.task}.`,
        });
      }
      if (event.id === "szyld")
        lines.push({
          icon: "laundry",
          text: "Szyld z bąbelkiem wisi nad drzwiami pralni — rano przyjdzie o 1 kosz więcej.",
        });
      // 2026-12-15: Dłuższy sznurek — więcej miejsc na podwórku pralni.
      if (event.id === "sznurek")
        lines.push({
          icon: "laundry",
          text: `Bartek przesunął słupek na podwórku pralni — na sznurku zmieści się ${lineText(LINE_LENGTHS[event.level] || LINE_LENGTHS.at(-1))}.`,
        });
    } else if (event.type === "compost") {
      lines.push({ icon: "compost", text: `Kompostownik: ${event.count} worki kompostu do odebrania.` });
    } else if (event.type === "unlocked") {
      const names = event.plants.map((id) => plantById(id)?.name).filter(Boolean);
      lines.push({ icon: "sparkle", text: `Nowe rośliny: ${names.join(", ")}.` });
    } else if (event.type === "orders") {
      lines.push({ icon: "pin", text: `Nowe zamówienia na tablicy w Sowiogrodzie: ${event.count}.` });
    } else if (event.type === "forage") {
      lines.push({ icon: "wind", text: "Wiatr przywiał na skraj farmy dzikie nasiona kwiatów — zbierz je!" });
    } else if (event.type === "gift") {
      lines.push({
        icon: "goat",
        text: `Klementyna: „Na koszt firmy, Sówko!” — ${event.count} × ${itemInfo(event.key).name}.`,
      });
    } else if (event.type === "clinicCase") {
      // Przychodnia „Anty-Bul” (2026-12-23): nowy pacjent.
      const entry = caseById(event.id);
      if (entry)
        lines.push({
          icon: "clinic",
          text: `Przychodnia „Anty-Bul”: ${FRIENDS[event.who]?.short || "ktoś"} ma bul — „${entry.bul}”. Zajrzyj do ${DOCTOR_GENITIVE[entry.doctor]}.`,
        });
    } else if (event.type === "laundry") {
      // Etap 4 (PR3): nowe kosze na ladzie Pralni pod Bąbelkiem.
      const names = event.who.map((id) => FRIENDS[id]?.name.split(" ").pop() || id);
      lines.push({
        icon: "laundry",
        text: `Pralnia pod Bąbelkiem: ${event.count} ${plural(event.count, ["nowy kosz", "nowe kosze", "nowych koszy"])} z praniem (${names.join(", ")}).`,
      });
    } else if (event.type === "laundryBig") {
      // Etap 4 (PR7): Wielkie pranie dzień po festynie — kosz obrusów od gospodarza festynu.
      lines.push({
        icon: "laundry",
        text: `Wielkie pranie! ${FRIENDS[event.who]?.short || "Gospodarz"} po festynie ${FRIEND_SHE.has(event.who) ? "przyniosła" : "przyniósł"} do pralni 8 obrusów — termin 2 dni, zapłata podwójna.`,
      });
    } else if (event.type === "laundryNight") {
      lines.push({
        icon: "laundry",
        text: `W nocy wyschło pranie z ${event.count} ${plural(event.count, ["kosza", "koszy", "koszy"])} — czeka na ladzie w pralni.`,
      });
    } else if (event.type === "laundryLine") {
      // 2026-12-15: pranie, które w deszcz albo śnieg zostało na sznurku na noc.
      const baskets = `${event.count} ${plural(event.count, ["kosz", "kosze", "koszy"])}`;
      lines.push({
        icon: "laundry",
        text: event.dries
          ? `Przestało padać — mokre pranie na sznurku w pralni (${baskets}) schnie od rana.`
          : `Mokre pranie na sznurku w pralni (${baskets}) — ${fallText(event.weather)}, więc nie schnie. Suszarka wysuszy je w każdą pogodę.`,
      });
    } else if (event.type === "forest") {
      // Las za farmą (Analiza 13, L2–L3): runo na dziś, chochliki Pracu Pracu i stos maili na ścieżce.
      const imps = event.imps
        ? `, ${event.imps} ${plural(event.imps, ["chochlik", "chochliki", "chochlików"])} Pracu Pracu`
        : "";
      const pile = event.pile ? ` Stos zaległych maili zastawia ścieżkę: ${gladeById(event.pile)?.name}.` : "";
      lines.push({
        icon: "forest",
        text: `W Lesie za farmą: ${event.spots} ${plural(event.spots, ["rzecz", "rzeczy", "rzeczy"])} w runie${imps}.${pile}`,
      });
    } else if (event.type === "gladeOpened") {
      lines.push({
        icon: "forest",
        text: `${gladeById(event.glade)?.name}: mgiełka opadła — polana w Lesie znowu jest Twoja.`,
      });
    } else if (event.type === "forestBoars") {
      // Dziczy zakątek (L4): po karmieniu dziki nie przyszły na farmę, czasem zostawiły truflę.
      lines.push({
        icon: "boar",
        text: event.truffle
          ? "Dziki zjadły w nocy żołędzie z korytka i zostawiły truflę — leży przy legowisku w Lesie!"
          : "Dziki zjadły w nocy żołędzie z korytka i nie przyszły ryć na farmie. Chrrr…",
      });
    } else if (event.type === "moths") {
      // Ćmia latarenka (L5): ćmy z nocy z latarenką — rysunki w bloku pod linijkami (ui/forest-sheets.js).
      const count = event.list.length;
      const fresh = event.fresh.length;
      const news = fresh ? ` — ${fresh} ${plural(fresh, ["nowa", "nowe", "nowych"])} w Albumie ciem` : "";
      lines.push({
        icon: "moth",
        text: `Do latarenki w Lesie ${plural(count, ["przyleciała", "przyleciały", "przyleciało"])} w nocy ${count} ${plural(count, ["ćma", "ćmy", "ciem"])}${news}.`,
      });
    } else if (event.type === "lostGoat") {
      const name = FRIENDS[event.goat]?.short || "Kózka";
      lines.push({
        icon: "goat",
        text: `Klementyna: „${name} znowu poszła na grzyby i nie wróciła!” W Lesie słychać dzwoneczek — sprawdź krzaki.`,
      });
    } else if (event.type === "goatBack") {
      const name = FRIENDS[event.goat]?.short || "Kózka";
      lines.push({
        icon: "goat",
        text: `${name} wróciła wczoraj wieczorem sama — znalazła drogę po zapachu kalafiora.`,
      });
    } else if (event.type === "letter") {
      const letter = letterById(event.id);
      if (letter) lines.push({ icon: "letter", text: `Poczta: ${letter.title}`, letter });
    }
  }
  return lines;
}

/** Podsumowanie przed snem („Kończysz dzień?”): co niepodlane, co gotowe, kto został na polu. → [tekst…]. */
export function sleepSummary(state, { cozy = false } = {}) {
  const lines = [];
  // Mrozy (Analiza 14, M1): przed mroźną nocą — co zmarznie.
  const risk = frostTonight(state, { cozy });
  if (risk.length)
    lines.push(
      `Tej nocy mróz: ${risk.length} ${plural(risk.length, PLANTS_FORMS)} ${plural(risk.length, ["nie przetrwa", "nie przetrwają", "nie przetrwa"])} (${plantList(countPlants(risk))}) — ${SAVE_HINT}.`,
    );
  const thirsty = thirstyCount(state);
  if (thirsty)
    lines.push(`Niepodlane: ${thirsty} ${plural(thirsty, PLANTS_FORMS)} (nie uschną, tylko jutro nie urosną).`);
  const ready = readyCount(state);
  if (ready) lines.push(`Do zbioru: ${ready} ${plural(ready, PLANTS_FORMS)} (poczekają na Ciebie).`);
  const pigeons = state.pests.pigeons.length;
  if (pigeons)
    lines.push(
      `Na polu ${pigeons === 1 ? "siedzi" : "siedzą"} ${pigeons} ${plural(pigeons, PIGEON_FORMS)} — w nocy wydziobią nasiona.`,
    );
  if (state.pests.boars) lines.push("Pod płotem drzemią dziki — w nocy mogą zaryć grządki z warzywami korzeniowymi.");
  if (!lines.length) lines.push("Wszystko zrobione. Słodkich snów, Sówko!");
  return lines;
}

/**
 * Mrozy (Analiza 14, M1): linijka opisu rośliny jesienią i zimą na polu i w ogrodzie — pod kapturkiem, nie przetrwa
 * zimy albo przetrwa (tylko gdy mrozy obowiązują; kapturek — zawsze). → tekst albo "".
 */
export function frostLine(state, areaId, tile, entry, { cozy = false } = {}) {
  if (!AREAS[areaId]?.seasonal) return "";
  if (tile.cover) return "Pod słomianym kapturkiem — przetrwa zimę.";
  const season = calendarOf(state.day).season;
  if ((season !== "jesien" && season !== "zima") || !frostOn(state, { cozy })) return "";
  if (freezes(areaId, tile, entry))
    return `Nie przetrwa zimy ${areaId === "ogrod" ? "w ogrodzie" : "na polu"} — ${SAVE_HINT}.`;
  return entry.seasons.includes("zima") ? "" : "Przetrwa zimę.";
}

/**
 * Mrozy (Analiza 14, M1): dopisek prognozy w ostatnim tygodniu jesieni i 1. dnia zimy (gdy mrozy obowiązują). → tekst
 * albo "".
 */
export function frostForecast(state, { cozy = false } = {}) {
  if (!frostOn(state, { cozy })) return "";
  const calendar = calendarOf(state.day);
  const days = daysToWinter(state.day);
  if (days !== null && calendar.seasonDay >= FROST.forecastFrom)
    return `Pierwszy mróz: zima ${days === 1 ? "jutro" : `za ${days} ${plural(days, DAYS_FORMS)}`}, a mróz przyjdzie w noc po jej pierwszym dniu.`;
  if (calendar.season === "zima" && calendar.seasonDay === 1) return "Pierwszy mróz: dziś w nocy!";
  return "";
}

/** Prognoza: dziś zawsze, jutro z telewizorem (dom — duży pokój), 3 dni z anteną. → [{ label, weather }]. */
export function forecastDays(state) {
  const days = [{ label: "Dziś", weather: state.weather.today }];
  const reach = state.levels.antena ? 3 : (state.levels.dom || 0) >= 1 ? 1 : 0;
  const labels = ["Jutro", "Pojutrze", "Za 3 dni"];
  for (let at = 0; at < reach; at += 1) days.push({ label: labels[at], weather: state.weather.upcoming[at] });
  return days;
}

/** Opis kafelka po przytrzymaniu (rozdz. 6.2): „Marchew — jutro gotowa”, „Sucha ziemia”, „Zraszacz: podlewa 4 pola”. */
/**
 * Roślina, którą gracz widzi na grządce: niespodzianka (Kozi kalafior — `from`) do etapu 2 wygląda i nazywa się jak
 * roślina, z której nasion wyrosła (Kalafior); od etapu 3 widać już kózkę.
 */
export const shownPlant = (entry, age = 0) =>
  entry?.from && stageOf(entry, age || 0) < 3 ? plantById(entry.from) || entry : entry;

// Tekst dymka kafelka: roślina i jej etap, woda, nawóz, urządzenie, szkodnik albo rodzaj podłoża.
export function tileInfo(state, areaId, index, { cozy = false } = {}) {
  const tile = tileAt(state, areaId, index);
  if (!tile) return null;
  const parts = [];
  const entry = plantById(tile.plant);
  if (tile.plant && !entry) parts.push("Nieznana roślina (z nowszej wersji gry) — poczeka na grządce.");
  if (entry) {
    const left = entry.days - (tile.age || 0);
    let status =
      left <= 0
        ? "gotowa do zbioru!"
        : left === 1
          ? "jutro gotowa (jeśli podlana)"
          : `jeszcze ${left} ${plural(left, ["dzień", "dni", "dni"])} wzrostu`;
    if (isSleeping(state, areaId, tile))
      status = AREAS[areaId]?.pen ? "śpi — zimą rośnie tylko pod ciepłą wiatą" : "śpi — to nie jej pora roku";
    parts.push(`${shownPlant(entry, tile.age).name} — ${status}.`);
    // Mrozy (Analiza 14, M1): jesienią i zimą na polu i w ogrodzie — czy roślina przetrwa zimę.
    const winterText = frostLine(state, areaId, tile, entry, { cozy });
    if (winterText) parts.push(winterText);
    if (entry.regrow && tile.harvests)
      parts.push(
        `Zebrana już ${tile.harvests} ${plural(tile.harvests, ["raz", "razy", "razy"])}; ${entry.category === "zagroda" ? "daje składnik" : "owocuje"} co ${entry.regrow} dni.`,
      );
    // Roślinka-zwierzątko (etap 4, Z2): pogłaskanie raz dziennie.
    if (entry.category === "zagroda")
      parts.push(tile.pet === state.day ? "Pogłaskana dziś." : "Stuknij ją, żeby pogłaskać — lepszy składnik.");
  } else if (tile.t === "trawa") parts.push(AREAS[areaId]?.hoe ? "Trawa — stuknij, żeby przekopać." : "Trawa.");
  else if (tile.t === "kamien") parts.push("Kamień — motyka go usunie.");
  else if (tile.t === "pien") parts.push("Pieniek — motyka go usunie.");
  else parts.push("Pusta grządka — gotowa do siewu.");
  if (["grzadka", "stol", "slot"].includes(tile.t)) {
    if (AREAS[areaId]?.alwaysWet) parts.push("W wodzie — nie trzeba podlewać.");
    else parts.push((tile.wet || 0) > 0 ? "Mokra ziemia." : "Sucha ziemia.");
  }
  if (tile.fert) parts.push(`Nawóz: ${itemInfo(`nawoz:${tile.fert}`).name}.`);
  if (tile.obj) parts.push(`${itemInfo(tile.obj).name} — stuknij go, żeby przestawić albo zabrać do plecaka.`);
  return parts.join(" ");
}

/**
 * Co robi urządzenie `key` (okno urządzenia po stuknięciu): zraszacz — ile pól podlewa rano, strach — jak daleko
 * pilnuje przed gołębiami (`avoid` < 1 — gołębie omijają te pola tylko czasem).
 */
export function deviceText(key) {
  const [kind, level] = String(key).split(":");
  if (kind === "zraszacz") {
    const cells = sprinklerCells(Number(level), 0, 0).length;
    return `Co rano podlewa ${cells} ${plural(cells, ["pole", "pola", "pól"])} dookoła siebie.`;
  }
  const info = SCARECROWS[level];
  if (kind === "strach" && info)
    return `Pilnuje pól do ${info.radius} ${plural(info.radius, ["kafelka", "kafelków", "kafelków"])} dookoła — gołębie ${info.avoid >= 1 ? "je omijają" : "często je omijają"}.`;
  return itemInfo(key).name;
}

/** „4 kosze”, „5 koszy” — miejsca na sznurku. */
const lineText = (count) => `${count} ${plural(count, ["kosz", "kosze", "koszy"])}`;

/** Opad dnia dla pralni (2026-12-15): „pada deszcz”, „jest burza”, „sypie śnieg”. */
export const fallText = (weather) =>
  weather === "snieg" ? "sypie śnieg" : weather === "burza" ? "jest burza" : "pada deszcz";

/** Jednolinijkowa podpowiedź nad paskiem (samouczek „w locie” — pełny samouczek w listach wujka, etap F8). */
export function hintFor(state, { seed = null, place = "farma" } = {}) {
  // Wnętrza (etap F4): podpowiedź o tym, co się tu robi.
  if (place === "dom") {
    const thirsty = tilesOf(state.areas.dom).some((tile) => tile.plant && !(tile.wet > 0));
    if (thirsty) return "Doniczka sucha — stuknij ją, żeby podlać (starczy na 3 noce).";
    return "Stuknij doniczkę, skrzynię albo miejsce do spania. Drzwi na dole prowadzą na farmę.";
  }
  // Przychodnia „Anty-Bul” (2026-12-23): najpierw sprawa pacjenta, potem zabieg dnia.
  if (place === "przychodnia") {
    const step = caseStepText(state);
    if (step) return step;
    if (!activeCure(state)) return "Stuknij lekarza — porozmawiasz i weźmiesz zabieg dnia (jeden dziennie).";
    return "Zabieg już działa. Nowy pacjent przyjdzie za kilka dni. Drzwi na dole — ulica.";
  }
  // Pralnia pod Bąbelkiem (etap 4, PR3): co się tu robi — zależnie od koszy na ladzie.
  if (place === "pralnia") {
    const baskets = state.pralnia?.baskets || [];
    // PR4: porwana skarpetka na podwórku — najpierw ją złapać.
    if (state.pralnia?.sock) return "Wiatr porwał skarpetkę! Stuknij ją na podwórku — wróci do kosza.";
    // PR6: sowy-roboty — zacięty (iskierka) albo jeszcze nienakręcony.
    const jammed = ROBOT_IDS.find((id) => robotState(state, id) === "zaciety");
    if (jammed) {
      const robot = ROBOTS[jammed];
      return `${robot.name} się ${robot.she ? "zacięła" : "zaciął"} — stuknij ${robot.she ? "ją" : "go"} (iskierka nad głową), a znowu ruszy.`;
    }
    const asleep = ROBOT_IDS.find((id) => robotState(state, id) === "spi");
    if (asleep) {
      const robot = ROBOTS[asleep];
      return `${robot.name} śpi z kluczykiem w plecach — stuknij ${robot.she ? "ją" : "go"}, żeby ${robot.she ? "ją" : "go"} nakręcić na cały dzień.`;
    }
    if (baskets.some((basket) => basket.stage === "gotowe"))
      return "Kosz gotowy! Stuknij ladę i „Dalej: Wydaj” — klient zapłaci od razu.";
    // 2026-12-15: w deszcz i śnieg pranie na sznurku nie schnie.
    const onLine = (state.pralnia?.machines?.sznurek || []).some(Boolean);
    if (onLine && !lineDries(state))
      return dryerFree(state)
        ? `Na dworze ${fallText(state.weather?.today)} — pranie na sznurku nie schnie. Stuknij ladę i „Dalej: Do suszarki”.`
        : `Na dworze ${fallText(state.weather?.today)} — pranie na sznurku nie schnie, poczeka, aż przestanie padać.`;
    if (baskets.some((basket) => basket.stage === "mokre"))
      return "Pranie uprane — stuknij ladę i powieś je na sznurku na podwórku.";
    if (!baskets.length) return "Lada pusta — mieszkańcy przyniosą kosze z praniem jutro rano. Drzwi na dole — ulica.";
    return `Stuknij ladę, ${state.levels?.pralka ? "pralkę" : "balię"} albo sznurek — przy każdym koszu jest przycisk „Dalej”. Drzwi na dole — ulica.`;
  }
  // Las za farmą (Analiza 13, L2–L5): kózka w krzaku, chochliki, stos maili, trufla, runo, korytko, latarenka.
  if (place === "las") {
    const las = state.las || {};
    if (las.lostGoat?.day === state.day)
      return "Słychać dzwoneczek! Któryś krzak się trzęsie — stuknij go, tam siedzi zabłąkana kózka.";
    if ((las.imps || []).some((imp) => imp.spot !== null))
      return "Chochlik przykleił kartkę do runa — stuknij go, Sówka zrobi „Hu-hu!”.";
    if (las.pile && pileGuards(state).length)
      return "Stosu maili pilnują chochliki — przegoń je, potem 3 razy huknij w stos.";
    if (las.pile) return "Stos maili bez strażników — stuknij go 3 razy, a polana za nim wróci.";
    if (las.truffles > 0) return "Przy legowisku dzików leży trufla — stuknij, żeby ją zebrać.";
    if ((las.spots || []).length)
      return "Stuknij runo albo przeciągnij palcem po ściółce, żeby zebrać. Furtka na dole — na farmę.";
    if (gladeOpen(state, "zakatek") && !boarsFed(state))
      return "Korytko w Dziczym zakątku: 3 żołędzie — tej nocy dziki nie przyjdą na farmę.";
    // L5: gałąź na latarenkę na Ćmiej polance.
    if (gladeOpen(state, "polanka") && !lanternHung(state))
      return "Na Ćmiej polance (na górze) jest gałąź — stuknij ją i zawieś latarenkę. Rano policzysz ćmy.";
    return "Runo zebrane — nowe wyrośnie jutro rano. Wejście do kopalni z lewej, furtka na dole — na farmę.";
  }
  if (place === "miasto") {
    const festival = festivalToday(state);
    if (festival && !festival.done)
      return `Dziś ${festival.name}! Stuknij stragan w porcie — ${festival.host} na Ciebie czeka.`;
    // Etap 3 (P3): urodziny znanej osoby, która nie dostała jeszcze prezentu.
    const birthday = birthdayFriends(state).find((id) => !giftedToday(state, id));
    if (birthday) return `Dziś urodziny ma ${FRIENDS[birthday].name}! Daj prezent — w urodziny liczy się podwójnie.`;
    // Etap 3 (P2): mieszkańcy stoją przed sklepami — stuknięcie postaci to rozmowa (+1 płatek przyjaźni dziennie).
    return "Stuknij sklep — zakupy, stuknij mieszkańca — rozmowa. Na końcu ulicy port i targ, z lewej drogowskaz na farmę.";
  }
  if (place === "szklarnia") {
    const tables = tilesOf(state.areas.szklarnia);
    if (tables.some((tile) => tile.plant && isReady(tile)))
      return "Coś dojrzało! Przeciągnij palcem po stołach, żeby zebrać.";
    if (tables.some((tile) => !tile.plant && !tile.obj))
      return "Stoły jak grządki: posiej tu dowolne nasiona — bez pór roku i bez deszczu.";
    // Analiza 12, R2: wszystkie stoły zajęte (i podlane), a w ręku nasiona — tabliczka „Powiększ” przy drzwiach.
    const bigger =
      (state.levels.szklarnia || 0) < maxLevel("szklarnia") && !state.pending.some((entry) => entry.id === "szklarnia");
    const dry = !state.levels.kroplowka && tables.some((tile) => tile.plant && !(tile.wet > 0));
    if (seed && state.bag[`nasiona:${seed}`] > 0 && bigger && !dry)
      return "Brak miejsca? Tabliczka „Powiększ” przy drzwiach — Bartek powiększy szklarnię.";
    return "Przeciągnij palcem po stołach, żeby podlać. Drzwi na dole prowadzą na farmę.";
  }
  const pole = tilesOf(state.areas.pole);
  if (state.pests.pigeons.length) return "Gołąb na grządce! Stuknij go — Sówka zrobi „Hu-hu!”.";
  if (state.pests.boars) return "Dziki drzemią pod płotem — stuknij je, żeby wróciły do lasu.";
  if (readyCount(state)) return "Coś dojrzało! Stuknij albo przeciągnij palcem po roślinach, żeby zebrać.";
  if (waterLeft(state) <= 0 && thirstyCount(state)) return "Konewka pusta — stuknij studnię, żeby ją napełnić.";
  if (!pole.some((tile) => tile.t === "grzadka")) return "Stuknij trawę na polu — Sówka przekopie ją motyką.";
  const empty = pole.some((tile) => tile.t === "grzadka" && !tile.plant && !tile.obj);
  const seeds = seed && state.bag[`nasiona:${seed}`] > 0;
  if (empty && seeds && AREAS.pole.accepts.includes(plantById(seed)?.place))
    return `Przeciągnij palcem po grządkach, żeby posiać (${plantById(seed).name}).`;
  if (thirstyCount(state)) return "Przeciągnij palcem po suchych grządkach, żeby je podlać.";
  if (state.forage.length) return "Na skraju farmy leżą dzikie nasiona — stuknij, żeby zebrać.";
  // Analiza 12, R1: całe pole zajęte, a w ręku nasiona na pole — tabliczka „Powiększ” (dopóki jest dokąd rosnąć).
  const roomless = pole.every((tile) => tile.plant || tile.obj);
  const growing = (state.levels.pole || 0) < maxLevel("pole") && !state.pending.some((entry) => entry.id === "pole");
  if (seeds && roomless && growing && AREAS.pole.accepts.includes(plantById(seed)?.place))
    return "Brak miejsca? Tabliczka „Powiększ” przy polu — Bartek powiększy pole.";
  if (!Object.keys(state.bag).some((key) => key.startsWith("nasiona:")) && pole.every((tile) => !tile.plant)) {
    return "Brak nasion? Drogowskaz na dole prowadzi do Sowiogrodu — Kozi Sklepik ma nasiona.";
  }
  return "Gotowe na dziś? Stuknij drzwi domu i połóż się spać.";
}

/**
 * Napis licznika Przytulności w Przytulnym Gniazdku (z `cozyProgress`): „Przytulność domu: 18 punktów · poziom 1 z 4
 * (następny od 25)”, na najwyższym poziomie — „… · poziom 4 z 4 — przytulniej się nie da!”.
 */
export function cozyLine({ points, level, max, next }) {
  const head = `Przytulność domu: ${points} ${plural(points, ["punkt", "punkty", "punktów"])} · poziom ${level} z ${max}`;
  return next === null ? `${head} — przytulniej się nie da!` : `${head} (następny od ${next})`;
}
