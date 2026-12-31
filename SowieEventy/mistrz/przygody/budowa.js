// Event „Krytyczne Hu-hu” — cegiełki tekstów przygody (przygody/*.js). Każda przygoda to jeden plik: kto siedzi obok Niekcieja,
// zasada, wstęp, powitanie z odpowiedziami, sześciu bohaterów z talentami, sześć scen i cztery zakończenia.
//
// Scena pierwsza otwiera przygodę, ostatnia ją kończy, a z czterech środkowych gracz przechodzi dwie: wybiera je na rozdrożu
// (`zajawka` to zdanie na karcie rozdroża). Każda scena ma cztery pomysły, po jednym na cechę z S.O.W.A., rozmowę do
// zagadania (trzy odpowiedzi, każda dodaje 1 do swojej cechy w tej scenie) i głos kogoś przy stole.
// Wszystko opowiada Koza Kamerdyner w czasie teraźniejszym i na „Ty”, więc teksty pasują do każdego gracza. Nieudany rzut też
// prowadzi dalej, więc oba wyniki pomysłu kończą się przejściem do następnej sceny.
// Nawiązania do znanych gier fabularnych są w pomysłach i żartach; nazwy i teksty są własne.

const zamroz = (wartosc) => {
  if (wartosc && typeof wartosc === "object") {
    Object.values(wartosc).forEach(zamroz);
    Object.freeze(wartosc);
  }
  return wartosc;
};

/** Cała przygoda, zamrożona do samego dna. */
export const przygoda = (dane) => zamroz(dane);

/** Pomysł na scenę: cecha, napis na przycisku, wynik udany i nieudany. */
export const pomysl = (cecha, tekst, udany, nieudany) => ({ cecha, tekst, udany, nieudany });

/** Bohater: cechy S, O, W, A (1–5, razem 12) i talent — raz w przygodzie pokonuje scenę bez rzutu. */
export const bohater = (id, imie, opis, [s, o, w, a], [nazwa, tekst], dodatek = {}) => ({
  id,
  imie,
  opis,
  cechy: { s, o, w, a },
  talent: { nazwa, tekst },
  ...dodatek,
});

/** Rozmowa w scenie: kto mówi, co mówi i odpowiedzi gracza. */
export const rozmowa = (kto, tekst, ...odpowiedzi) => ({ kto, tekst, odpowiedzi });

/** Odpowiedź gracza: cecha, napis na przycisku i reakcja. */
export const odpowiedz = (cecha, tekst, reakcja) => ({ cecha, tekst, reakcja });

/** Odpowiedź na powitanie: bez cechy, tylko dla żartu. */
export const zart = (tekst, reakcja) => ({ tekst, reakcja });

/** Głos kogoś przy stole po scenie. */
export const glos = (kto, tekst) => ({ kto, tekst });

/** Niekciej zawsze mówi to samo; `dopisek` to, co zapisuje Mistrz Gry. */
export const niekciej = (dopisek) => ({ kto: "Niekciej", tekst: "Nie kce mi się.", dopisek: `Zapisuję: ${dopisek}` });

/**
 * Kwestie bohaterów jednej przygody (kwestie/*.js), scena po scenie: `gafa` — co się dzieje po nieudanej odpowiedzi w rozmowie,
 * a pod identyfikatorem bohatera jego własny pomysł i własna odpowiedź.
 */
export const kwestie = (dane) => zamroz(dane);

/** Własny pomysł bohatera (zamiast wspólnego na tę samą cechę) i jego własna odpowiedź w rozmowie, która zawsze się udaje. */
export const wlasne = (cecha, tekst, udany, nieudany, cechaKwestii, kwestia, reakcja) => ({
  pomysl: pomysl(cecha, tekst, udany, nieudany),
  odpowiedz: odpowiedz(cechaKwestii, kwestia, reakcja),
});
