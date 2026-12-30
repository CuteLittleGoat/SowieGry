// Event „Pogotowie Duszkowe” — fabuła: zgłoszenie, zdania przy łapaniu na strychu, Buurmistrz, zakończenie i napisy
// w Dziupli. Używa jej tylko Sowia Dziupla; gry mają krótkie teksty z event.js. `scena` to nazwa rysunku z grafiki.js,
// `kto` — kto mówi. Duszki są z mgły, kurzu i niedokończonych drzemek i nikogo nie straszą: same boją się ciemności.

const DUSZKOLAP = "Sowa Duszkołap";
const BUURMISTRZ = "Buurmistrz";

export const FABULA = Object.freeze({
  slowa: Object.freeze({
    arkusz: "duszki",
    nowa: "Coś buczy na strychu!",
    czeka: "czeka przy oknie",
    postepKarty: "Duszki",
    komplet: Object.freeze(["Wszystkie duszki w słoikach!", "Ale na strychu ktoś jeszcze tupie"]),
    rozwiazane: "Strych świeci",
    znaczek: "Tu ukrywa się duszek",
    postep: "Złapane duszki",
    zamknij: "Dobranoc, duszki!",
    finalJeszczeRaz: "Zakończenie jeszcze raz",
    lowy: "Złap!",
    czekaNaLowy: "Wrócił na strych i czeka. Trochę się boi, trochę chichocze.",
  }),

  dymek: "Hu-hu! Na strychu ktoś buczy. A przy oknie ktoś trzyma odkurzacz…",
  dymekPrzyjeta: "Hu-hu! Nie boimy się duszków!",

  zlecenie: Object.freeze([
    { scena: "drzwi", kto: DUSZKOLAP, tekst: "Kto tu zahukał po pomoc? Pogotowie Duszkowe! Dzień dobry. Albo buu." },
    {
      scena: "strych",
      kto: DUSZKOLAP,
      tekst: "Na Twoim strychu zgasła lampka. Mieszkało przy niej osiem duszków. A duszki boją się ciemności.",
    },
    {
      scena: "ucieczka",
      kto: DUSZKOLAP,
      tekst: "Uciekły tam, gdzie jasno: do gier. Teraz dzwonią, kichają i całują, kogo popadnie. Trzeba je wytropić.",
    },
    {
      scena: "sprzet",
      kto: DUSZKOLAP,
      tekst:
        "Sprzęt jest zawodowy: odkurzacz babci. Zasada numer jeden: nigdy nie krzyżujemy rur. Babcia zabroniła. Pomożesz?",
    },
  ]),
  powrot: Object.freeze({
    scena: "drzwi",
    kto: DUSZKOLAP,
    tekst: "To znowu my. Ktoś przetarł lampkę z kurzu. Połowa duszków była z kurzu.",
  }),
  przyjmij: "Łapmy duszki!",
  pozniej: "Może później",
  poPrzyjeciu: "Wytrop duszka w grze, a potem złap go tutaj, na strychu.",

  // Łapanie na strychu (strych.js): zdanie na start, gdy duszek coś robi, i po złapaniu.
  strych: Object.freeze({
    zadanie: "Przesuwaj palcem światło i trzymaj duszka w kręgu, aż uśnie.",
    klawisze: "Strych. Światło prowadzisz palcem albo strzałkami.",
    pomoz: "Pomóż mi",
    pomozBardziej: "Pomóż mi bardziej",
    pomoc: "Większe światło. A duszkowi puszczam kołysankę.",
    prowadzi: "Daj, potrzymam rurę. Ty trzymaj kciuki.",
    wroc: "Odstaw słoik na półkę",
    doSloika: "Hop, do słoika! Wieczko ma dziurki, a w środku jest kocyk.",
    duszki: Object.freeze({
      budzik: Object.freeze({
        start: "Zadzwoni i przeskoczy gdzie indziej. Czekaj, aż usiądzie.",
        znak: "Dryń! Zaraz przeskoczy!",
      }),
      busola: Object.freeze({
        start: "Strzałka pokazuje drogę. Leć w drugą stronę.",
        znak: "",
      }),
      burza: Object.freeze({
        start: "Jak zagrzmi, sama się przestraszy i odskoczy.",
        znak: "Bum! Ojej, kto to był?",
      }),
      burak: Object.freeze({
        start: "Schował się w skrzynkach. Czasem wygląda, czy już go nie szukasz.",
        znak: "A kuku! Ja tu tylko rosnę.",
      }),
      bukiet: Object.freeze({
        start: "Kichnięcie go odrzuca. Bądź blisko z chusteczką i ze światłem.",
        znak: "A… a… apsik!",
      }),
      buleczki: Object.freeze({
        start: "Są trzy i kręcą się w kółko. Łap po jednej, reszta zwolni.",
        znak: "",
      }),
      buty: Object.freeze({
        start: "Lewy idzie w prawo, prawy w lewo. Złap oba.",
        znak: "",
      }),
      buziak: Object.freeze({
        start: "Tego nie trzeba łapać. Zaświeć i nie uciekaj.",
        znak: "Cmok!",
      }),
    }),
  }),

  // Finał: Buurmistrz jest za duży na jeden słoik i na jedną rurę (final.js).
  buurmistrz: Object.freeze({
    wstep: "Osiem słoików, komplet! Tylko… kto w takim razie tupie na strychu? I dlaczego w kapeluszu?",
    wejdz: "Kto tam?",
    rozmowa: Object.freeze([
      {
        scena: "burmistrz",
        kto: BUURMISTRZ,
        tekst: "Buu! Jestem Buurmistrz strychu. Kto wydał zgodę na odkurzanie? Gdzie pieczątka?",
      },
      {
        scena: "burmistrz",
        kto: DUSZKOLAP,
        tekst: "Za duży na jedną rurę. Trudno. Babciu, wybacz… KRZYŻUJEMY RURY!",
      },
    ]),
    zacznij: "Krzyżujemy rury!",
    zadanie: "Trzymaj swoje światło na świetle Sowy Duszkołap. Tam, gdzie się spotkają, robi się miło.",
    // Zdania Buurmistrza według postępu (0–1).
    zdania: Object.freeze([
      [0, "Jestem urzędem. Urzędów się nie wciąga!"],
      [0.18, "Proszę wziąć numerek. Następny wolny termin: za sto lat."],
      [0.4, "Składam zażalenie. Do siebie. Rozpatruję je odmownie."],
      [0.62, "Czy tu zawsze było tak… cieplutko?"],
      [0.84, "No dobrze. Ale robię to służbowo."],
    ]),
    po: "Bzzz… pyk! I wszędzie zrobiło się jasno.",
  }),

  final: Object.freeze([
    {
      scena: "lampka",
      kto: BUURMISTRZ,
      tekst: "Ojej. Światło. Ja też się bałem ciemności, tylko urzędowo. Czy możemy zostać razem?",
    },
    {
      scena: "lampka",
      kto: DUSZKOLAP,
      tekst:
        "Osiem duszków świeci jaśniej niż żarówka i nie trzeba za nie płacić. Będą Twoją nową lampką. Same chciały!",
    },
    {
      scena: "prezent",
      kto: DUSZKOLAP,
      tekst: "A to kombinezon Pogotowia, dla Ciebie. Odkurzacz oddaj babci do niedzieli. Będzie sprzątać.",
    },
  ]),

  nagroda: "Dostajesz strój Sowy Duszkołap i lampkę z duszkami do Dziupli. Zostają z Tobą na zawsze!",
  nagrodaPowtorka: "Kombinezon już masz, a duszki znowu świecą.",
  zaloz: "Załóż strój",
  zalozony: "Sówka nosi strój Sowy Duszkołap.",
  postaw: "Zawieś lampkę z duszkami",
});
