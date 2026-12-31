// Sowia Dziupla — „rzut dnia” Złotą k20 (ozdoba `zabawka:zlota-k20`, nagroda za Sowi Event „Krytyczne Hu-hu”). Raz dziennie
// stuknięta kostka turla się i mówi, co Cię dziś czeka. Wynik dnia jest w profilu (`dziupla.rzut` = { dzien, wynik }, jedno
// pole nadpisywane codziennie), więc na drugim telefonie jest taki sam. 20 daje 5 piórek, a 1 — jedno na pocieszenie.
// Czyste funkcje i teksty; kostkę rysuje art.js (`toySvg`), a stuknięcie obsługuje main.js.

/** Wróżby: numer na kostce to miejsce na liście (od 1). */
export const WROZBY = Object.freeze([
  "Jedynka! Krytyczna wpadka. Dziś lepiej nie przypalaj wody. Masz piórko na pocieszenie.",
  "Dwójka. Ktoś poprosi Cię o przysługę. To będzie kózka i chodzi o kapustę.",
  "Trójka. Zginą dziś trzy skarpetki. Każda z innej pary.",
  "Czwórka. Patrz pod nogi. Ktoś zostawił na podłodze k4.",
  "Piątka! Nie szkolna, ale i tak miło.",
  "Szóstka. Każda drzemka liczy się dziś podwójnie.",
  "Siódemka. Szczęście siedzi za szafą. Samo wyjdzie, nie strasz go.",
  "Ósemka. Położona na boku to nieskończoność. Ty też się połóż.",
  "Dziewiątka. Ktoś powie dziś „hu-hu” i będzie miał rację.",
  "Dziesiątka. Idealna równowaga: tyle samo herbaty co ciastek.",
  "Jedenaście. Test na wstawanie z łóżka zdany. Ledwo.",
  "Dwanaście. Test wytrzymałości zdany. Można już usiąść.",
  "Trzynastka. Wcale nie jest pechowa. Jest nieśmiała.",
  "Czternaście. Koza Kamerdyner polizałaby tę kostkę z uznaniem.",
  "Piętnaście. Kanapka spadnie dziś masłem do góry.",
  "Szesnaście. Smok Cię ominie. Ma dziś dentystę.",
  "Siedemnaście. Wróżę pluszowy dzień i ciepłe kapcie.",
  "Osiemnaście. Ktoś chce Ci powiedzieć coś miłego. To ja: świetnie Ci idzie!",
  "Dziewiętnaście. Prawie ideał. Ideały i tak są nudne.",
  "DWADZIEŚCIA! Krytyczne hu-hu! Dziś wychodzi wszystko. Łap 5 piórek!",
]);

/** Piórka za wynik (0 — bez nagrody). */
export const piorkaZaRzut = (wynik) => (wynik === 20 ? 5 : wynik === 1 ? 1 : 0);

/** Wynik z dnia `dzien` (RRRR-MM-DD) zapisany w profilu albo 0 — dziś jeszcze nikt nie rzucał. */
export function wynikDnia(profil, dzien) {
  const rzut = profil?.dziupla?.rzut;
  const wynik = rzut?.dzien === dzien ? Math.floor(Number(rzut.wynik) || 0) : 0;
  return wynik >= 1 && wynik <= WROZBY.length ? wynik : 0;
}

/**
 * Rzut dnia: { wynik, nowy, tekst }. Drugi rzut tego samego dnia nic nie zmienia, tylko przypomina wróżbę. `academy` —
 * Sowia Akademia (piórka, każdy dzień najwyżej raz), `los()` — liczba 0–1.
 */
export function rzucDzis({ cloud, academy, dzien, los = Math.random }) {
  const jest = wynikDnia(cloud?.profile?.(), dzien);
  if (jest) return { wynik: jest, nowy: false, tekst: `Dziś było: ${WROZBY[jest - 1]}` };
  const wynik = 1 + Math.min(WROZBY.length - 1, Math.floor(los() * WROZBY.length));
  cloud?.updateProfile?.(
    (profil) => {
      profil.dziupla = { ...profil.dziupla, rzut: { dzien, wynik } };
    },
    { delayMs: 300 },
  );
  const piorka = piorkaZaRzut(wynik);
  if (piorka) academy?.award?.(`feature:rzut:${dzien}`, 0, piorka, "Złota k20", `Wypadło ${wynik}`);
  return { wynik, nowy: true, tekst: WROZBY[wynik - 1] };
}
