// Event „Krytyczne Hu-hu” — zasady kostek siedmiu gier (czyste funkcje, bez strony). Każda gra rzuca inaczej, jak w prawdziwych
// podręcznikach: Neurosowa — trzy k20 pod próg i punkty wprawy, Wypad 2½ — szansa w procentach i dwa punkty akcji, Młotek
// Fantasy — k100 z dwóch k10, które można zamienić miejscami, Młotek 40 000 — garść k6 w dwóch rzutach, Lochy i Smoczki —
// lepsza z dwóch k20 z premią i bard z k6, Zew Kapciulhu — k100 z dwiema kostkami dziesiątek i powtórką na siłę, Sowampir —
// garść k10, sukces od szóstki i siła woli. Wspólne jest liźnięcie: Koza Kamerdyner liże nieudane kostki i turlają się jeszcze
// raz. Przegrać się nie da: nieudany rzut też prowadzi dalej.
// Progi są dobrane tak, żeby postać było czuć: cecha 1 to około 30% szans, 3 — około 65%, a 5 — około 90%. Silny bohater łatwo
// radzi sobie siłą, a trudno mu coś wyprosić, i odwrotnie.

export const CECHY = Object.freeze([
  Object.freeze({ id: "s", nazwa: "Siła" }),
  Object.freeze({ id: "o", nazwa: "Odwaga" }),
  Object.freeze({ id: "w", nazwa: "Wdzięk" }),
  Object.freeze({ id: "a", nazwa: "Apetyt" }),
]);

/** Ile razy w jednej przygodzie (cztery sceny) Koza Kamerdyner może polizać kostki. */
export const LIZNIECIA = 3;

/** Najwyższa cecha w rzucie: 5 bohatera i 1 za dobrą odpowiedź w rozmowie. */
export const NAJWYZSZA = 6;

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
  prog: (cecha) => 4 + 2 * cecha,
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
  prog: (cecha) => Math.min(95, 14 + 15 * cecha),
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
  prog: (cecha) => 3 + 14 * cecha,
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
  // Trzy kostki za każdy punkt cechy, najmniej cztery i najwyżej szesnaście (tyle mieści taca).
  pula: (cecha) => Math.min(16, Math.max(4, 3 * cecha)),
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

// Lochy i Smoczki: lepsza z dwóch k20 i premia (trzy razy cecha) mają dać co najmniej 24. Bard raz na rzut dorzuca k6.
const lochy = {
  trudnosc: 24,
  premia: (cecha) => 3 * cecha,
  prog: (cecha) => lochy.trudnosc - lochy.premia(cecha),
  // Wszystkie układy dwóch k20 i k6 barda.
  szansa(cecha) {
    const prog = lochy.prog(cecha);
    let dobre = 0;
    for (let a = 1; a <= 20; a += 1)
      for (let b = 1; b <= 20; b += 1) for (let c = 1; c <= 6; c += 1) if (Math.max(a, b) + c >= prog) dobre += 1;
    // Bard śpiewa dopiero, gdy brakuje, a suma z k6 obejmuje też rzuty udane bez niego.
    return dobre / 2400;
  },
  przygotuj(stan) {
    stan.kostki = nowe(2, "k20", ["koral", "blekit"]);
    // Kostka barda leży obok tacy, dopóki bard nie zagra.
    stan.kostki.push({ rodzaj: "k6", kolor: "zloto", wartosc: 0, dobra: false, polizana: false, odlozona: true });
    stan.premia = lochy.premia(stan.cecha);
    stan.trudnosc = lochy.trudnosc;
    stan.bard = 1;
  },
  rzuc(stan, los, ktore) {
    for (const index of ktore) stan.kostki[index].wartosc = kostka(stan.kostki[index].rodzaj === "k6" ? 6 : 20, los);
  },
  ocen(stan) {
    const [a, b, bard] = stan.kostki;
    const lepsza = Math.max(a.wartosc, b.wartosc);
    stan.suma = lepsza + stan.premia + (bard.odlozona ? 0 : bard.wartosc);
    stan.udany = stan.suma >= lochy.trudnosc;
    stan.krytyk = stan.udany && lepsza === 20;
    stan.ile = Number(stan.udany);
    stan.brakuje = Math.max(0, lochy.trudnosc - stan.suma);
    // Podpowiedź: k6 barda może jeszcze wystarczyć.
    stan.warto = !stan.udany && stan.bard > 0 && stan.brakuje <= 6;
    a.dobra = stan.udany && a.wartosc === lepsza;
    b.dobra = stan.udany && b.wartosc === lepsza;
    bard.dobra = stan.udany && !bard.odlozona;
  },
  // Liźnięcie: gorsza k20, bo liczy się lepsza.
  doPolizania: ({ kostki: [a, b] }) => [a.wartosc <= b.wartosc ? 0 : 1],
};

// Zew Kapciulhu: k100 z dwiema kostkami dziesiątek; liczy się mniejszy wynik. Raz na rzut można powtórzyć wszystko na siłę.
const kapciulhu = {
  prog: (cecha) => 9 * cecha,
  // Jeden rzut: wszystkie układy dwóch dziesiątek i jedności; powtórka to drugi, niezależny rzut.
  szansa(cecha) {
    const prog = kapciulhu.prog(cecha);
    let dobre = 0;
    for (let a = 0; a < 10; a += 1)
      for (let b = 0; b < 10; b += 1)
        for (let c = 0; c < 10; c += 1) if (Math.min(setka(a, c), setka(b, c)) <= prog) dobre += 1;
    return 1 - (1 - dobre / 1000) ** 2;
  },
  przygotuj(stan) {
    stan.kostki = nowe(3, "k10", ["glebina", "mul", "blekit"]);
    stan.sila = 1;
  },
  rzuc: mlotek.rzuc,
  ocen(stan) {
    const [a, b, c] = stan.kostki;
    const [pierwszy, drugi] = [setka(a.wartosc, c.wartosc), setka(b.wartosc, c.wartosc)];
    stan.liczba = Math.min(pierwszy, drugi);
    stan.udany = stan.liczba <= stan.prog;
    stan.krytyk = stan.udany && stan.liczba <= 5;
    stan.ile = Number(stan.udany);
    a.dobra = stan.udany && pierwszy === stan.liczba;
    b.dobra = stan.udany && drugi === stan.liczba;
    c.dobra = stan.udany;
  },
  // Liźnięcie: ta kostka dziesiątek, która dała gorszy wynik.
  doPolizania: ({ kostki: [a, b, c] }) => [setka(a.wartosc, c.wartosc) >= setka(b.wartosc, c.wartosc) ? 0 : 1],
};

const dwumian = (n, k) => {
  let wynik = 1;
  for (let i = 0; i < k; i += 1) wynik = (wynik * (n - i)) / (i + 1);
  return wynik;
};

// Sowampir: garść k10, sukces od szóstki, potrzebne cztery. Raz na rzut siła woli przerzuca do trzech słabych kostek. Dwie
// czerwone kostki są głodne: jedynka na nich to tylko żart (`glod`).
const sowampir = {
  prog: () => 4,
  pula: (cecha) => 3 + cecha,
  // Szóstka i więcej wypada na połowie ścianek: rozkład dwumianowy pierwszego rzutu i trzech przerzuconych kostek.
  szansa(cecha) {
    const n = sowampir.pula(cecha);
    let suma = 0;
    for (let k = 0; k <= n; k += 1) {
      const pierwszy = dwumian(n, k) / 2 ** n;
      const drugi = Math.min(3, n - k);
      for (let j = 0; j <= drugi; j += 1)
        if (k + j >= sowampir.prog()) suma += (pierwszy * dwumian(drugi, j)) / 2 ** drugi;
    }
    return suma;
  },
  przygotuj(stan) {
    stan.kostki = nowe(sowampir.pula(stan.cecha), "k10", ["noc"]);
    for (const entry of stan.kostki.slice(0, 2)) entry.kolor = "barszcz";
    stan.wola = 1;
  },
  rzuc(stan, los, ktore) {
    for (const index of ktore) stan.kostki[index].wartosc = kostka(10, los);
  },
  ocen(stan) {
    for (const entry of stan.kostki) entry.dobra = entry.wartosc >= 6;
    stan.ile = stan.kostki.filter((entry) => entry.dobra).length;
    stan.udany = stan.ile >= stan.prog;
    stan.krytyk = stan.udany && stan.kostki.filter((entry) => entry.wartosc === 10).length >= 2;
    stan.glod = !stan.udany && stan.kostki.some((entry) => entry.kolor === "barszcz" && entry.wartosc === 1);
    stan.warto = !stan.udany && stan.wola > 0;
  },
  // Siła woli: do trzech kostek bez sukcesu, od najsłabszej.
  slabe: (stan) =>
    sowampir
      .doPolizania(stan)
      .sort((a, b) => stan.kostki[a].wartosc - stan.kostki[b].wartosc)
      .slice(0, 3),
  // Liźnięcie hurtowe: wszystkie kostki bez sukcesu.
  doPolizania: (stan) => stan.kostki.map((entry, index) => (entry.dobra ? -1 : index)).filter((index) => index >= 0),
};

export const ZASADY = Object.freeze({ neurosowa, wypad, mlotek, mlotek40, lochy, kapciulhu, sowampir });

/**
 * Szansa, że bohater z tą cechą przekona kogoś w rozmowie: od 30% przy cesze 1 do 90% przy 5. Własna kwestia bohatera udaje się
 * zawsze (stol.js).
 */
export const szansaRozmowy = (cecha) => Math.min(95, 15 + 15 * cecha) / 100;

/** Szansa (0–1) na przycisk: { procent, slowo, stopien } — `stopien` od 0 (szaleństwo) do 3 (pewniak) wybiera kolor. */
export function opisSzansy(szansa) {
  const stopien = szansa >= 0.85 ? 3 : szansa >= 0.62 ? 2 : szansa >= 0.44 ? 1 : 0;
  return {
    procent: `${Math.round(szansa * 100)}%`,
    slowo: ["szaleństwo", "pół na pół", "duża szansa", "pewniak"][stopien],
    stopien,
  };
}

/**
 * createRzut({ gra, cecha, los, czerwone }) — jeden rzut na pomysł. `stan`: { kostki: [{ rodzaj, kolor, wartosc, dobra,
 * polizana, odlozona? }], prog, faza: "przed" | "po", udany, krytyk, ile, wprawa?, starczy?, zamiana?, warto?, liczba?, etap?,
 * premia?, trudnosc?, bard?, suma?, brakuje?, sila?, wola?, glod? }.
 * Funkcje zwracają numery kostek, które mają się potoczyć (albo pustą listę, gdy ruch jest niemożliwy).
 */
export function createRzut({ gra, cecha, los = Math.random, czerwone = false }) {
  const zasada = ZASADY[gra];
  const stan = { gra, cecha, czerwone, prog: zasada.prog(cecha), faza: "przed", udany: false, krytyk: false, ile: 0 };
  zasada.przygotuj(stan);
  const wGrze = () => stan.kostki.map((entry, index) => (entry.odlozona ? -1 : index)).filter((index) => index >= 0);
  // Jeszcze jeden rzut kostkami `ktore` w tym samym pomyśle.
  const powtorz = (ktore) => {
    zasada.rzuc(stan, los, ktore);
    zasada.ocen(stan);
    return ktore;
  };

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
    /** Lochy i Smoczki: bard gra i dorzuca k6 — raz na rzut. */
    bard() {
      if (stan.faza !== "po" || stan.udany || !stan.bard) return [];
      const index = stan.kostki.findIndex((entry) => entry.odlozona);
      stan.kostki[index].odlozona = false;
      stan.bard = 0;
      return powtorz([index]);
    },
    /** Zew Kapciulhu: powtórka na siłę, wszystkie kostki — raz na rzut. */
    naSile() {
      if (stan.faza !== "po" || stan.udany || !stan.sila) return [];
      stan.sila = 0;
      return powtorz(wGrze());
    },
    /** Sowampir: siła woli przerzuca do trzech słabych kostek — raz na rzut. */
    silaWoli() {
      if (stan.faza !== "po" || stan.udany || !stan.wola) return [];
      stan.wola = 0;
      return powtorz(zasada.slabe(stan));
    },
    /** Czy jest co lizać: nieudany rzut z choć jedną złą kostką. */
    moznaPolizac: () => stan.faza === "po" && !stan.udany && zasada.doPolizania(stan).length > 0,
    /** Liźnięcie: złe kostki turlają się jeszcze raz (i już trochę się kleją). */
    poliz() {
      if (!this.moznaPolizac()) return [];
      const ktore = zasada.doPolizania(stan);
      for (const index of ktore) stan.kostki[index].polizana = true;
      return powtorz(ktore);
    },
  });
}
