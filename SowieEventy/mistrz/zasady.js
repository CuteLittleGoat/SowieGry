// Event „Krytyczne Hu-hu” — zasady kostek czterech gier (czyste funkcje, bez strony). Każda gra rzuca inaczej, jak w prawdziwych
// podręcznikach: Neurosowa — trzy k20 pod próg i punkty wprawy, Wypad 2½ — szansa w procentach i dwa punkty akcji, Młotek
// Fantasy — k100 z dwóch k10, które można zamienić miejscami, Młotek 40 000 — garść k6 w dwóch rzutach. Wspólne jest liźnięcie:
// Koza Kamerdyner liże nieudane kostki i turlają się jeszcze raz. Przegrać się nie da: nieudany rzut też prowadzi dalej.

export const CECHY = Object.freeze([
  Object.freeze({ id: "s", nazwa: "Siła" }),
  Object.freeze({ id: "o", nazwa: "Odwaga" }),
  Object.freeze({ id: "w", nazwa: "Wdzięk" }),
  Object.freeze({ id: "a", nazwa: "Apetyt" }),
]);

/** Ile razy w jednej przygodzie Koza Kamerdyner może polizać kostki. */
export const LIZNIECIA = 2;

/** Kostka o `scianki` ściankach: 1–scianki. `los()` — liczba od 0 do 1 (Math.random albo stały ciąg w teście). */
export const kostka = (scianki, los) => 1 + Math.min(scianki - 1, Math.floor(los() * scianki));

const nowe = (ile, rodzaj, kolory) =>
  Array.from({ length: ile }, (_, index) => ({
    rodzaj,
    kolor: kolory[index % kolory.length],
    wartosc: 0,
    dobra: false,
    polizana: false,
  }));

// Neurosowa: dwie z trzech k20 mają być nie wyższe niż próg; punkt wprawy obniża kostkę o 1.
const neurosowa = {
  prog: (cecha) => 6 + 2 * cecha,
  // Wszystkie 8000 układów: dwie najlepsze kostki muszą zejść do progu za punkty wprawy, które ma bohater.
  szansa(cecha) {
    const brak = (wartosc) => Math.max(0, wartosc - neurosowa.prog(cecha));
    let dobre = 0;
    for (let a = 1; a <= 20; a += 1)
      for (let b = 1; b <= 20; b += 1)
        for (let c = 1; c <= 20; c += 1) if (brak(a) + brak(b) + brak(c) - brak(Math.max(a, b, c)) <= cecha) dobre += 1;
    return dobre / 8000;
  },
  przygotuj(stan) {
    stan.kostki = nowe(3, "k20", ["fiolet", "koral", "morska"]);
    stan.wprawa = stan.cecha;
  },
  rzuc(stan, los, ktore) {
    for (const index of ktore) stan.kostki[index].wartosc = kostka(20, los);
  },
  ocen(stan) {
    for (const entry of stan.kostki) entry.dobra = entry.wartosc <= stan.prog;
    stan.ile = stan.kostki.filter((entry) => entry.dobra).length;
    stan.udany = stan.ile >= 2;
    stan.krytyk = stan.udany && stan.kostki.some((entry) => entry.wartosc === 1);
    // Podpowiedź: czy punkty wprawy wystarczą, żeby najbliższe progu kostki stały się dobre.
    const braki = stan.kostki.filter((entry) => !entry.dobra).map((entry) => entry.wartosc - stan.prog);
    const potrzeba = braki.sort((a, b) => a - b).slice(0, Math.max(0, 2 - stan.ile));
    stan.starczy = !stan.udany && potrzeba.reduce((suma, brak) => suma + brak, 0) <= stan.wprawa;
  },
  // Liźnięcie: najgorsza kostka.
  doPolizania(stan) {
    const zle = stan.kostki.map((entry, index) => ({ ...entry, index })).filter((entry) => !entry.dobra);
    return zle.length ? [zle.sort((a, b) => a.wartosc - b.wartosc)[zle.length - 1].index] : [];
  },
};

// Wypad 2½: jedna liczba od 1 do 100 na ekranie, trafienie do `prog` procent. Scena ma dwa punkty akcji (dwie próby).
const wypad = {
  prog: (cecha) => Math.min(95, 23 + 13 * cecha),
  szansa: (cecha) => wypad.prog(cecha) / 100,
  przygotuj(stan) {
    stan.kostki = nowe(1, "ekran", ["ekran"]);
  },
  rzuc(stan, los) {
    stan.kostki[0].wartosc = kostka(100, los);
  },
  ocen(stan) {
    const [ekran] = stan.kostki;
    ekran.dobra = ekran.wartosc <= stan.prog;
    stan.ile = Number(ekran.dobra);
    stan.udany = ekran.dobra;
    stan.krytyk = stan.udany && ekran.wartosc <= 5;
  },
  doPolizania: () => [0],
};

/** k100 z dwóch k10: dziesiątki i jedności, a 00 to 100. */
export const setka = (dziesiatki, jednosci) => dziesiatki * 10 + jednosci || 100;

// Młotek Fantasy: k100 z dwóch k10 (cyfry 0–9); raz na rzut można zamienić cyfry. Dublet to Furia Miednicy.
const mlotek = {
  prog: (cecha) => 20 + 10 * cecha,
  szansa(cecha) {
    let dobre = 0;
    for (let a = 0; a < 10; a += 1)
      for (let b = 0; b < 10; b += 1) if (Math.min(setka(a, b), setka(b, a)) <= mlotek.prog(cecha)) dobre += 1;
    return dobre / 100;
  },
  przygotuj(stan) {
    stan.kostki = nowe(2, "k10", ["roz", "blekit"]);
    stan.zamiana = 1;
  },
  rzuc(stan, los, ktore) {
    for (const index of ktore) stan.kostki[index].wartosc = kostka(10, los) - 1;
  },
  ocen(stan) {
    const [a, b] = stan.kostki.map((entry) => entry.wartosc);
    stan.liczba = setka(a, b);
    stan.udany = stan.liczba <= stan.prog;
    stan.krytyk = stan.udany && a === b;
    stan.ile = Number(stan.udany);
    // Podpowiedź: zamiana cyfr by pomogła.
    stan.warto = !stan.udany && stan.zamiana > 0 && setka(b, a) <= stan.prog;
    for (const entry of stan.kostki) entry.dobra = stan.udany;
  },
  // Liźnięcie: dziesiątki, bo to one psują wynik.
  doPolizania: () => [0],
};

// Młotek 40 000: garść k6. Pierwszy rzut: zostają kostki 4–6; drugi rzut tymi, które zostały. Dwie na końcu wystarczą.
const mlotek40 = {
  prog: () => 4,
  pula: (cecha) => 4 + 2 * cecha,
  szansa(cecha) {
    const n = mlotek40.pula(cecha);
    return 1 - 0.75 ** n - n * 0.25 * 0.75 ** (n - 1);
  },
  przygotuj(stan) {
    stan.kostki = nowe(mlotek40.pula(stan.cecha), "k6", stan.czerwone ? ["czerwony"] : ["bialy"]);
    stan.etap = 1;
  },
  rzuc(stan, los, ktore) {
    for (const index of ktore) stan.kostki[index].wartosc = kostka(6, los);
  },
  ocen(stan) {
    // „Czerwone jest szybsze”: czerwona kostka zostaje już przy 3.
    for (const entry of stan.kostki)
      if (!entry.odlozona) entry.dobra = entry.wartosc >= stan.prog - (entry.kolor === "czerwony" ? 1 : 0);
    stan.ile = stan.kostki.filter((entry) => entry.dobra && !entry.odlozona).length;
    stan.udany = stan.ile >= 2;
    stan.krytyk = stan.etap === 2 && stan.ile >= 5;
  },
  // Liźnięcie hurtowe: wszystkie kostki, które w tym rzucie odpadły.
  doPolizania: (stan) =>
    stan.kostki.map((entry, index) => (entry.dobra || entry.odlozona ? -1 : index)).filter((index) => index >= 0),
};

export const ZASADY = Object.freeze({ neurosowa, wypad, mlotek, mlotek40 });

/** Szansa powodzenia pomysłu słowem na przycisk (bez liźnięć); Wypad pokazuje dokładny procent. */
export function szansaSlowem(gra, cecha) {
  if (gra === "wypad") return `${wypad.prog(cecha)}%`;
  const szansa = ZASADY[gra].szansa(cecha);
  return szansa >= 0.85 ? "pewniak" : szansa >= 0.6 ? "duża szansa" : szansa >= 0.45 ? "pół na pół" : "szaleństwo";
}

/**
 * createRzut({ gra, cecha, los, czerwone }) — jeden rzut na pomysł. `stan`: { kostki: [{ rodzaj, kolor, wartosc, dobra,
 * polizana, odlozona? }], prog, faza: "przed" | "po", udany, krytyk, ile, wprawa?, starczy?, zamiana?, warto?, liczba?, etap? }.
 * Funkcje zwracają numery kostek, które mają się potoczyć (albo pustą listę, gdy ruch jest niemożliwy).
 */
export function createRzut({ gra, cecha, los = Math.random, czerwone = false }) {
  const zasada = ZASADY[gra];
  const stan = { gra, cecha, czerwone, prog: zasada.prog(cecha), faza: "przed", udany: false, krytyk: false, ile: 0 };
  zasada.przygotuj(stan);
  const wGrze = () => stan.kostki.map((entry, index) => (entry.odlozona ? -1 : index)).filter((index) => index >= 0);

  return Object.freeze({
    stan,
    /** Rzut kostkami; w Młotku 40 000 także drugi rzut tymi, które zostały (`dalej`). */
    rzuc() {
      if (stan.faza !== "przed") return [];
      const ktore = wGrze();
      zasada.rzuc(stan, los, ktore);
      zasada.ocen(stan);
      stan.faza = "po";
      return ktore;
    },
    /** Młotek 40 000: czy po pierwszym rzucie jest czym rzucić drugi raz. */
    maDrugiRzut: () => stan.etap === 1 && stan.faza === "po" && stan.udany,
    /** Młotek 40 000: odpadłe kostki wracają do wiadra, a reszta czeka na drugi rzut. */
    dalej() {
      if (!this.maDrugiRzut()) return false;
      for (const entry of stan.kostki) {
        if (entry.dobra) entry.dobra = false;
        else entry.odlozona = true;
      }
      Object.assign(stan, { etap: 2, faza: "przed", udany: false, ile: 0 });
      return true;
    },
    /** Neurosowa: punkt wprawy obniża kostkę `index` o 1. */
    obniz(index) {
      const entry = stan.kostki[index];
      if (stan.faza !== "po" || stan.udany || !stan.wprawa || !entry || entry.dobra) return false;
      entry.wartosc -= 1;
      stan.wprawa -= 1;
      zasada.ocen(stan);
      return true;
    },
    /** Młotek Fantasy: zamiana cyfr, raz na rzut. */
    zamien() {
      if (stan.faza !== "po" || !stan.zamiana) return false;
      const [a, b] = stan.kostki;
      [a.wartosc, b.wartosc] = [b.wartosc, a.wartosc];
      stan.zamiana = 0;
      zasada.ocen(stan);
      return true;
    },
    /** Czy jest co lizać: nieudany rzut z choć jedną złą kostką. */
    moznaPolizac: () => stan.faza === "po" && !stan.udany && zasada.doPolizania(stan).length > 0,
    /** Liźnięcie: złe kostki turlają się jeszcze raz (i już trochę się kleją). */
    poliz() {
      if (!this.moznaPolizac()) return [];
      const ktore = zasada.doPolizania(stan);
      zasada.rzuc(stan, los, ktore);
      for (const index of ktore) stan.kostki[index].polizana = true;
      zasada.ocen(stan);
      return ktore;
    },
  });
}
