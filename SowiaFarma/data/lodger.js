// Sowia Farma — lokator w domu Sówki: Koza Kamerdyner, nagroda eventu „Noc Żywych Warzyw” (SowieEventy/zombie/event.js, K37).
// Same dane, bez logiki (sim/lodger.js) i okna (ui/lodger.js). Mówi w rodzaju żeńskim i jest jedyną czarno-białą postacią.
// Identyfikatory pomocy są w zapisie (`state.lokator.pomoc`) — nie zmieniamy ich.

export const LODGER = Object.freeze({
  id: "kamerdyner",
  // Klucz w `profil.eventy.nagrody` — nagroda zostaje na zawsze, także po „Zacznij od nowa” na Farmie.
  reward: "lokator:kamerdyner",
  name: "Koza Kamerdyner",
  about: "Pokój przy drzewku, dwa znaczki tygodniowo",
  welcome: "Dzień dobry. Zajęłam kącik przy drzewku. Nie potrzebuję dużo miejsca, tylko trochę na rogi.",
});

/** Poranna pomoc: jedna naraz, gracz wybiera ją w rozmowie. Pierwsza jest domyślna. */
export const LODGER_HELP = Object.freeze({
  podlewanie: Object.freeze({
    name: "Podlewanie",
    text: "Podlewa rano 3 suche grządki na polu. Konewką, nie językiem.",
    chosen: "Będę podlewać. Konewka już wypolerowana.",
    beds: 3,
  }),
  znaczki: Object.freeze({
    name: "Znaczki",
    text: "Nakleja rano znaczki na pocztę Sowiogrodu i przynosi 60 Dziupaków.",
    chosen: "Znaczki! Wreszcie zawód zgodny z powołaniem.",
    money: 60,
  }),
  taca: Object.freeze({
    name: "Taca",
    text: "Przynosi rano na tacy 2 nasiona na pole, na tę porę roku.",
    chosen: "Nasiona, na tacy, z serwetką. Oczywiście.",
    seeds: 2,
  }),
});
export const LODGER_HELP_IDS = Object.freeze(Object.keys(LODGER_HELP));

/** Dymek dnia (co dzień następny). */
export const LODGER_LINES = Object.freeze([
  "Śniadanie podano. Zniknęła tylko sałata. Prowadzę w tej sprawie śledztwo.",
  "Polizałam dziś tylko dwanaście znaczków. Służbowo.",
  "Srebra wypolerowane. Proszę nie pytać, czym.",
  "Mam w umowie: kwiaty tylko wąchać. Wąchałam. Z bardzo bliska.",
  "Przyszedł list od Niekcieja. Pusty. Nie kciało mu się.",
  "Łóżko zaścielone, skrzynia odkurzona, monstera przeproszona.",
  "Ktoś zostawił na stole cukierek. Patrzymy na siebie od godziny.",
  "Sadzonki na polu rosną prosto. Ukłoniły się pierwsze.",
  "Wytarłam raciczki. Cztery razy, bo cztery.",
  "Pisał Sowiedźmin. Pyta, czy jeszcze coś liżę. Odpisałam. Znaczek nakleiłam osobiście.",
  "Noc była spokojna. Żadne warzywo nie chodziło. Sprawdziłam w kapciach.",
  "Drzewko mówi, że ładnie dziś wyglądam. Tak szumi, ale ja wiem swoje.",
]);
