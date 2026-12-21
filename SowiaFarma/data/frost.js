// Sowia Farma — mrozy (Analiza 14, rozdz. 3; zgoda właściciela z 2026-12-15: „rośliny za Wypluffki mają być
// całoroczne”). Pierwszej zimowej nocy na polu i w ogrodzie marzną rośliny poza swoją porą roku, bez cechy `zimuje`
// i bez Słomianego kapturka — ale dopiero w zimie, przed którą Wujek Roman napisał list z ostrzeżeniem (co najmniej
// `lead` dni wcześniej). Tryb Przytulny mrozy wyłącza. Logika — sim/frost.js.

export const FROST = Object.freeze({
  // List Wujka „Idą mrozy” — rano tego dnia jesieni (albo później, jeśli gracz ma ten dzień już za sobą).
  letterDay: 24,
  // Mróz działa w zimie, która zaczyna się co najmniej tyle dni po liście.
  lead: 3,
  // Przypomnienie na karcie „Poranek” od tego dnia jesieni (i 1. dnia zimy: „Dziś w nocy pierwszy mróz!”).
  remindFrom: 26,
  // Dopisek „Pierwszy mróz: za N dni” w prognozie pogody od tego dnia jesieni.
  forecastFrom: 22,
  // Resztki jednej zmarzniętej rośliny w kompostowniku (gdy stoi).
  compost: 1,
});

// Słomiany kapturek (Analiza 14, rozdz. 3.3): okrycie rośliny na zimę — w Kozim Sklepiku jesienią i zimą (od listu),
// 2 sztuki w liście Wujka. Roślina pod kapturkiem nie marznie; kapturek spada rano 1. dnia wiosny.
export const COVER = Object.freeze({
  key: "okrycie:kapturek",
  name: "Słomiany kapturek",
  price: 15,
  gift: 2,
  seasons: Object.freeze(["jesien", "zima"]),
});

/** Treść listu Wujka „Idą mrozy” (data/letters.js). */
export const FROST_LETTER = Object.freeze({
  id: "list-mroz",
  title: "Idą mrozy",
  text: "Kochana Sówko! Na dalekiej północy już szczypie w płetwy, więc za kilka dni zima zajrzy i na Twoją farmę. Pierwszej zimowej nocy przyjdzie mróz: na polu i w ogrodzie przetrwają go tylko rośliny zimujące (przy ich nasionach jest płatek śniegu). Resztę zbierz, wykop (nasiono wróci do plecaka) i posadź w szklarni albo przykryj słomianym kapturkiem — dwa wkładam do koperty, więcej ma Klementyna. W szklarni i w domu mróz nie straszny. Ściskam płetwą — Wujek Roman",
});
