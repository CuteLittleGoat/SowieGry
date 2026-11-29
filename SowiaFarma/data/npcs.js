// Sowia Farma — miasteczko Sowiogród i jego mieszkańcy (Analiza 8, rozdz. 11; imiona — decyzja 7: „zdaję się na
// Ciebie”). Mieszkańcy bez nowych rysunków: kozy z atlasu (kozki/), humbak i sowy w kolorach gatunków z Sowiego
// Butiku (shared/world/species.js). `rank` — od której Rangi Miasteczka sklep jest otwarty. Sklepy są zawsze
// otwarte (nie ma zegara). Dymki: krótkie (1–2 zdania), zależne od pogody i pory roku.

export const TOWN_NAME = "Sowiogród";
export const AUNT = "Ciocia Ula";

export const SHOPS = Object.freeze({
  kozy: {
    name: "Kozi Sklepik",
    npc: "Klementyna",
    species: "koza",
    rank: 0,
    text: "Nasiona na tę porę roku i nawozy. Towar odnawia się rano.",
    greetings: Object.freeze(["Dzień dobry, Sówko! Coś na grządki?", "Świeże nasiona, prosto z wozu!"]),
  },
  targ: {
    name: "Targ w porcie",
    npc: "Henio",
    species: "humbak",
    rank: 0,
    text: "Henio kupuje plony od razu. Hit dnia — o połowę drożej!",
    greetings: Object.freeze(["Plusk! Co dziś przywiozłaś?", "Mewy mówią, że dziś dobre ceny!"]),
  },
  warsztat: {
    name: "Warsztat Pójdźki",
    npc: "Pola",
    species: "pojdzka",
    rank: 0,
    text: "Lepsze narzędzia, zraszacze, strachy i płoty. Gotowe następnego ranka.",
    greetings: Object.freeze(["Stuk-puk! Co naprawiamy?", "Mam nowy strach-sowę — gołębie uciekają, aż miło!"]),
  },
  stolarnia: {
    name: "Stolarnia Puchacza",
    npc: "Bartek",
    species: "puchacz",
    rank: 0,
    text: "Większe pole, ogród, szklarnia i dom. Gotowe następnego ranka.",
    greetings: Object.freeze(["Hu! Trzeba coś dobudować?", "Deski już suche — możemy budować."]),
  },
  kwiaciarnia: {
    name: "Kwiaciarnia Płomykówki",
    npc: "Flora",
    species: "plomykowka",
    rank: 2,
    text: "Rośliny do domu. Flora kupuje też kwiaty i sadzonki (drożej niż w porcie).",
    greetings: Object.freeze(["Pachnie tu jak w lesie po deszczu, prawda?", "Mam nowe sadzonki!"]),
  },
  gniazdko: {
    name: "Przytulne Gniazdko",
    npc: "Ola",
    species: "uszatka",
    rank: 1,
    text: "Meble i ozdoby: gałąź do spania, hamak, tapety. Większy plecak i skrzynia.",
    greetings: Object.freeze(["Witaj, kuzynko! Mam coś miękkiego.", "Gałąź do spania? Najwygodniejsza na świecie!"]),
  },
  tablica: {
    name: "Tablica ogłoszeń",
    npc: null,
    species: null,
    rank: 0,
    text: "Zamówienia mieszkańców: Dziupaki i serduszka Rangi Miasteczka.",
    greetings: Object.freeze([]),
  },
});
export const SHOP_IDS = Object.freeze(Object.keys(SHOPS));

// Klientki i klienci zamówień: mieszkańcy i kózki znane z innych gier (Sprężynka, Tarcza, Magnes, Turbo, Podwajaczka).
export const CUSTOMERS = Object.freeze([
  { id: "sprezynka", name: "Kózka Sprężynka", reason: "na urodziny" },
  { id: "tarcza", name: "Kózka Tarcza", reason: "na piknik" },
  { id: "magnes", name: "Kózka Magnes", reason: "do zupy" },
  { id: "turbo", name: "Kózka Turbo", reason: "na wyścig" },
  { id: "podwajaczka", name: "Kózka Podwajaczka", reason: "dla bliźniaczek" },
  { id: "klementyna", name: "Klementyna", reason: "do sklepiku" },
  { id: "henio", name: "Humbak Henio", reason: "dla mew" },
  { id: "pola", name: "Pójdźka Pola", reason: "na podwieczorek" },
  { id: "bartek", name: "Puchacz Bartek", reason: "dla stolarzy" },
  { id: "flora", name: "Płomykówka Flora", reason: "do bukietów" },
  { id: "ola", name: "Uszatka Ola", reason: "na przyjęcie" },
]);

/** Dymek mieszkańca zależny od pogody (rozdz. 11.2). */
export function weatherQuip(weather) {
  return (
    {
      deszcz: "Deszcz! Moje kopytka lubią kałuże!",
      burza: "Grzmi! Dziś nikt nie wychodzi na pole — nawet dziki.",
      mgla: "Mgła jak mleko… dziki lubią taką pogodę.",
      wiatr: "Wiatr przywiał na farmę dzikie nasiona!",
      upal: "Upał! Pomidory i słoneczniki to uwielbiają.",
      tecza: "Tęcza! W porcie dziś lepsze ceny.",
      snieg: "Śnieg! Może ulepisz bałwana-sowę?",
      pochmurno: "Pochmurno, ale przytulnie.",
    }[weather] || "Piękny dzień na farmie!"
  );
}
