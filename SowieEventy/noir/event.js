// Event „Kto liże cukierki?” (Sowa Noir) — dane: 7 wskazówek, po jednej w każdej grze, progi i nagroda (Analiza 15,
// rozdz. 3–4). Tu zmienia się trudność eventu. Fabuła (dialogi, podejrzani) jest w fabula.js, rysunki w grafiki.js.
//
// Rodzaje wskazówek:
// - `bieg` — znajdźka w jednym biegu od `od` metrów. Przegapiona wraca co `co` metrów. Po każdym biegu bez wskazówki,
//   który doszedł co najmniej do `ulga.odWyniku`, próg spada o `ulga.o`, ale nie niżej niż do `ulga.min`.
// - `licznik` — po `cel` powtórzeniach czegoś od startu eventu (wygrane, zamówienia, kózki, noce) gra pokazuje wskazówkę.
//   Gdy gra podaje kilka liczników naraz (Sowia Farma), pole `licznik` mówi, który z nich.
//
// Pola tekstowe: `tytul` i `tresc` — dowód po znalezieniu, `podpowiedz` — puste miejsce w Teczce, `przypomnienie` —
// linijka na ekranie startowym gry zręcznościowej.

// Lupa w złotej obwódce (siatka 40 × 40) — znajdźka w grach, znaczek na kartach gier i na zamówieniach.
export const LUPA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40">
  <path d="M24.5 24.5 L34 34" fill="none" stroke="#3b2f4a" stroke-width="9" stroke-linecap="round"/>
  <path d="M25.5 25.5 L33.6 33.6" fill="none" stroke="#6f6b78" stroke-width="4.6" stroke-linecap="round"/>
  <circle cx="16.5" cy="16.5" r="12.5" fill="#f1eff4" stroke="#3b2f4a" stroke-width="7"/>
  <circle cx="16.5" cy="16.5" r="12.5" fill="none" stroke="#ffc933" stroke-width="3.6"/>
  <path d="M9.4 15.6 A7.6 7.6 0 0 1 15.4 9.2" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
  <path d="M16.5 11.5 V18.2" fill="none" stroke="#3b2f4a" stroke-width="3.4" stroke-linecap="round"/>
  <circle cx="16.5" cy="22.6" r="2" fill="#3b2f4a"/>
</svg>`;

export const NOIR = Object.freeze({
  id: "noir",
  nazwa: "Kto liże cukierki?",
  gosc: "Sowa Noir",
  // true — właściciel może go włączyć w panelu. false — event w przygotowaniu: na prawdziwej bazie panel admina go nie
  // włączy, a gry i Dziupla go nie pokażą.
  gotowy: true,
  // Skórka z katalogu shared/meta/wypluffki.js: zostaje na zawsze, także po wyłączeniu i powtórzeniu eventu.
  nagrody: Object.freeze(["skorka:noir"]),
  // Nagroda za rozwiązanie sprawy w kolejnej edycji, gdy strój już jest (piórka Sowiej Akademii).
  piorkaZaPowtorke: 15,
  znajdzka: Object.freeze({ nazwa: "Wskazówka!", czeka: "Jest tu wskazówka!", svg: LUPA_SVG }),
  // Zdania panelu admina o tym evencie.
  panel: Object.freeze({
    rozwiazal: "Gracz rozwiązał sprawę",
    czego: "wskazówek",
    nieprzyjal: "Gracz jeszcze nie przyjął sprawy.",
    zdobyte: "Strój już zdobyty.",
    wylaczenie: "Znalezione wskazówki zostaną zapisane",
    powtorka: "Gracz zacznie zbierać wskazówki od zera. Zdobyty strój zostaje. Na pewno?",
  }),
  wskazowki: Object.freeze([
    Object.freeze({
      id: "papierek",
      gra: "runner",
      typ: "bieg",
      od: 2100,
      co: 300,
      ulga: Object.freeze({ o: 250, min: 1100, odWyniku: 500 }),
      tytul: "Papierek po krówce",
      tresc: "Ktoś go zdjął, polizał krówkę i zawinął z powrotem. Na papierku jest odcisk raciczki.",
      podpowiedz: "Coś leży na Osiedlu PRL. Trzeba tam dobiec.",
      przypomnienie: "Śledztwo: coś leży na Osiedlu PRL",
    }),
    Object.freeze({
      id: "dziki",
      gra: "sowa3",
      typ: "bieg",
      od: 2800,
      co: 250,
      ulga: Object.freeze({ o: 600, min: 1600, odWyniku: 1200 }),
      tytul: "Zeznanie dzików",
      tresc: "„Chrum. My cukierki chrupiemy. Kto by je lizał?”",
      podpowiedz: "Dziki z Blokowiska PRL coś widziały. To trzecia plansza.",
      przypomnienie: "Śledztwo: dziki z Blokowiska coś widziały",
    }),
    Object.freeze({
      id: "rekawiczka",
      gra: "jumper",
      typ: "bieg",
      od: 450,
      co: 60,
      ulga: Object.freeze({ o: 75, min: 200, odWyniku: 100 }),
      tytul: "Biała rękawiczka",
      tresc: "Zaczepiła się o chmurę. Elegancka, wyprasowana i cała klei się od lukru.",
      podpowiedz: "Coś białego zaczepiło się o chmurę, wyżej niż 400 m.",
      przypomnienie: "Śledztwo: coś białego wisi na chmurach",
    }),
    Object.freeze({
      id: "siersc",
      gra: "ogrody",
      typ: "licznik",
      cel: 2,
      tytul: "Kłębek białej sierści",
      tresc: "Złota kózka mówi: „Meee, to nie moja. Moja jest złota.”",
      podpowiedz: "Złote kózki coś wiedzą. Złap ich kilka.",
    }),
    Object.freeze({
      id: "mlask",
      gra: "szklarnia",
      typ: "licznik",
      cel: 3,
      tytul: "Zeznanie sąsiadki",
      tresc: "„O północy słyszałam zza ściany: mlask, mlask… meee.”",
      podpowiedz: "Sąsiadki lubią plotki. Po kilku zamówieniach któraś się wygada.",
    }),
    Object.freeze({
      id: "truskawka",
      gra: "trojki",
      typ: "licznik",
      cel: 2,
      tytul: "Polizana truskawka",
      tresc: "Ślad języka jest długi i szorstki jak tarka. To nie był dziób.",
      podpowiedz: "Jedna truskawka jest podejrzanie mokra. Wygraj kilka plansz.",
    }),
    Object.freeze({
      id: "paragon",
      gra: "farma",
      typ: "licznik",
      // Farma podaje kilka liczników naraz — ten event liczy przespane noce.
      licznik: "noce",
      cel: 3,
      tytul: "Paragon z Koziego Sklepiku",
      tresc: "40 lizaków, zapłacono z góry. Podpis kupującego: „K.K.”",
      podpowiedz: "Za kilka nocy ktoś zgubi paragon na ulicy w Sowiogrodzie.",
    }),
  ]),
});
