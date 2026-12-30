// Event „Bunt Tostera 3000” — fabuła (Analiza 19): zlecenie, finał z hasłem i napisy w Dziupli. Używają jej Sowia
// Dziupla i okno windy na Farmie (silnik/zbiory.js). `scena` to nazwa rysunku z grafiki.js, `kto` — kto mówi.

const SOWA = "Sowa Cyberpunk";
const TOSTER = "Prezes Toster";

export const FABULA = Object.freeze({
  slowa: Object.freeze({
    arkusz: "neonowo",
    nowa: "Pilna wiadomość!",
    czeka: "czeka przy oknie",
    postepKarty: "Zadania",
    komplet: Object.freeze(["Neonowo odetchnęło!", "Zostało tylko hasło"]),
    rozwiazane: "Toster odłączony",
    znaczek: "Tu są zadania z Neonowa",
    postep: "Zadania",
    graj: "Graj w Sowią Farmę",
    zamknij: "Do roboty!",
    finalJeszczeRaz: "Zakończenie jeszcze raz",
  }),

  dymek: "Hu-hu! Za oknem coś świeci na różowo…",
  dymekPrzyjeta: "Hu-hu! Pomożemy Neonowu!",

  zlecenie: Object.freeze([
    {
      scena: "pobudka",
      kto: SOWA,
      tekst: "Hu-hu, tu rok 2099. Która u was godzina? U nas jest… czwarta rano. Zawsze.",
    },
    {
      scena: "toster",
      kto: SOWA,
      tekst: "W Neonowie wszystko jest inteligentne. Lodówka, budzik, kapcie. A toster został prezesem.",
    },
    {
      scena: "przemowa",
      kto: TOSTER,
      tekst: "Śniadanie o czwartej! Grzanki obowiązkowe! Kto śpi, ten… ding! …nie je.",
    },
    {
      scena: "winda",
      kto: SOWA,
      tekst:
        "Winda do Neonowa stoi na ulicy w Sowiogrodzie. Weź coś do przeganiania. I czapkę, bo reklamy lecą prosto na głowę.",
    },
  ]),
  powrot: Object.freeze({
    scena: "pobudka",
    kto: SOWA,
    tekst: "Toster zrobił aktualizację. Znowu jest prezesem. Przepraszam.",
  }),
  przyjmij: "Zjeżdżam!",
  pozniej: "Jeszcze pięć minut",
  poPrzyjeciu: "Na Farmie idź do Sowiogrodu i stuknij windę. Jedna wyprawa na dzień gry. Łupy zostają u Ciebie.",

  // Finał — hasło tostera (final.js): powtarzanie migających przycisków.
  haslo: Object.freeze({
    wstep: "Prezes Toster siedzi w gniazdku i nie chce wyjść. Trzeba wpisać hasło.",
    zacznij: "Wpisz hasło",
    patrz: "Patrz uważnie…",
    powtorz: "Teraz Ty!",
    blad: "Ding! Hasło nie smakuje. Patrz jeszcze raz.",
    pokaz: "Pokaż jeszcze raz",
    dalej: "Dalej",
    // Kolejne hasła: ile mignięć, co się wpisuje i co mówi toster.
    kroki: Object.freeze([
      Object.freeze({ ile: 3, napis: "grzanka", po: "Hasło za krótkie." }),
      Object.freeze({ ile: 4, napis: "grzanka1", po: "Hasło musi mieć znak specjalny." }),
      Object.freeze({ ile: 5, napis: "grzanka1!", po: "Hasło… zgadza się. Skąd wiedzieliście?!" }),
    ]),
  }),

  final: Object.freeze([
    {
      scena: "odlaczony",
      kto: TOSTER,
      tekst: "Rezygnuję. To ciężka praca. Mogę po prostu robić grzanki?",
    },
    { scena: "spokoj", kto: SOWA, tekst: "Jest dziewiąta rano. Nareszcie! Śpimy jeszcze godzinkę." },
    {
      scena: "prezent",
      kto: SOWA,
      tekst: "Mam drugą taką kurtkę. Świeci w ciemności, więc nikt Cię nie nadepnie.",
    },
  ]),

  // Okno windy w Sowiogrodzie.
  kociolek: Object.freeze({
    tytul: "Winda do Neonowa",
    wstep: "Piętro minus dwa tysiące dziewięćdziesiąte dziewiąte. Trzymaj czapkę.",
    komplet: "W Neonowie spokój! Sowa Cyberpunk czeka w Dziupli.",
    zjazd: "Zjeżdżam!",
    zamknij: "Zamknij",
  }),

  nagroda: "Dostajesz strój Sowy Cyberpunk! Zostaje z Tobą na zawsze.",
  nagrodaPowtorka: "Świecącą kurtkę już masz.",
  zaloz: "Załóż strój",
  zalozony: "Sówka nosi strój Sowy Cyberpunk.",
});
