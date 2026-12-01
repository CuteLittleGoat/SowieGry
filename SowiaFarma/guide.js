// Sowia Farma — instrukcja „Jak grać?” w podglądzie (Analiza 8, rozdz. 15.2: Cel, Sterowanie, Dzień i sen, Pogoda,
// Gołębie i dziki, Miasteczko, Ulepszenia; od F6 — Plecak i skrzynia). Format jak w shared/meta/guides-data.js (karty z obrazkiem z atlasu i pokazem
// gestu). Po włączeniu gry do SowieGry (etap F9) instrukcja przejdzie do guides-data.js pod kluczem `farma`.
export const GUIDE = Object.freeze({
  id: "farma",
  title: "Sowia Farma",
  summary:
    "Farma Wujka Romana (humbaka, który płynie dookoła świata) jest teraz Twoja! Siej, podlewaj i zbieraj, sprzedawaj plony w Sowiogrodzie i rozbudowuj farmę. Nie ma zegara ani zmęczenia — dzień kończysz, kiedy chcesz.",
  cards: [
    {
      id: "cel",
      title: "Cel",
      text: "Przekop trawę, posiej nasiona, podlej je i połóż się spać. Rośliny rosną nocą. Plony sprzedasz w porcie, a za Dziupaki kupisz nasiona, lepsze narzędzia i większe pole. Na początku Wujek Roman daje zadania krok po kroku — za każde jest mała nagroda.",
      sprite: "sowa-stoi",
    },
    {
      id: "stukniecie",
      title: "Stuknij i zrób",
      text: "Stuknij kafelek — Sówka podleci i sama wybierze narzędzie: trawa → motyka, pusta grządka → nasiona z paska, sucha → konewka, dojrzała → sierp.",
      sprite: "sowa-szybuje",
      gesture: "tap",
    },
    {
      id: "przeciaganie",
      title: "Przeciągnij po grządkach",
      text: "Przeciągnij palcem po kilku grządkach — Sówka poleci za palcem i zrobi to samo na każdej (posieje, podleje albo zbierze). Przytrzymaj kafelek, żeby zobaczyć, co na nim jest (i wykopać roślinę). Motyka wybrana na pasku też wykopuje roślinę po stuknięciu.",
      sprite: "sowa-szybuje",
      gesture: "drag",
      tip: "Na komputerze: WASD — chodzenie, Spacja — czynność, 1–6 — pasek, I — plecak, M — mapa.",
    },
    {
      id: "sen",
      title: "Dzień i sen",
      text: "Nie ma zegara ani zmęczenia. Gdy skończysz, wejdź do domu (drzwi), stuknij łóżko i wybierz „Śpij”. Niepodlana roślina nie usycha — po prostu tej nocy nie urośnie.",
      sprite: "sowa-mruga",
    },
    {
      id: "dom",
      title: "Dom i szklarnia",
      text: "Drzwi prowadzą do środka. W domu: doniczki na parapecie (podlewasz co 2–3 dni), skrzynia, miejsce do spania, a po rozbudowie telewizor z prognozą. W szklarni stoły działają jak grządki — przez cały rok. Drzwi na dole — z powrotem na farmę.",
      sprite: "sowa-stoi",
      gesture: "tap",
    },
    {
      id: "plecak",
      title: "Plecak i skrzynia",
      text: "Plecak ma 12 miejsc, a rzeczy są w grupach. Gdy jest pełny, Sówka nie zbiera nowych plonów — sprzedaj je na targu albo odłóż do skrzyni w domu („Odłóż wszystkie plony”). Zraszacz i strach weź z plecaka i stuknij grządkę: niebieskie pola już podlewa zraszacz, fioletowych pilnuje strach.",
      sprite: "sowa-stoi",
      gesture: "tap",
    },
    {
      id: "pogoda",
      title: "Pogoda",
      text: "Deszcz podlewa pole i ogród (szklarni i domu nie — tam jest dach). Telewizor w większym domu pokazuje prognozę na jutro.",
      sprite: "sowa-radosc",
    },
    {
      id: "szkodniki",
      title: "Gołębie i dziki",
      text: "Gołębie lubią świeże nasiona, a dziki — warzywa korzeniowe. Stuknij je — Sówka zrobi „Hu-hu!” i uciekną. Strach-sowa i lepszy płot chronią farmę. W Trybie Przytulnym szkodników nie ma.",
      sprite: "sowa-skok",
      gesture: "tap",
    },
    {
      id: "miasteczko",
      title: "Sowiogród i ulepszenia",
      text: "Drogowskaz na dole farmy (albo „Mapa”) prowadzi na ulicę Sowiogrodu: stuknij sklep — Kozi Sklepik, Warsztat Pójdźki, Stolarnia Puchacza — albo tablicę z zamówieniami, a na końcu ulicy targ u humbaka Henia. Ulepszenia są gotowe następnego ranka. Raz na porę roku, 10. dnia, jest festyn — stragan w porcie zamienia się w stoisko festynu z nagrodą.",
      sprite: "humbak",
    },
  ],
});
