// Sowie Eventy — stan eventu (Analiza 15, rozdz. 7.2–7.3). Czyste funkcje: bez strony, zegara i bazy.
// Sterowanie (który event działa i która to edycja) pisze admin w sowiegry/meta — shared/sowie-cloud.js, `cloud.eventy`.
// Postęp gracza jest w profilu:
//   profil.eventy.postep.<event>.e<edycja> = { start, wskazowki: { <id>: czas }, liczniki: { <id>: { baza, zrobione } },
//                                              proby: { <id>: liczba }, wyniki: { <id>: liczba },
//                                              stoly: { <sesja>: { poznane: { <scena>: czas }, gra: tekst } }, final }
//   profil.eventy.nagrody = { "skorka:noir": czas, "gra:fiolki": czas } — na zawsze, poza edycjami.
// „Powtórz od nowa” zwiększa numer edycji, więc postęp zaczyna się od zera, a stare edycje i nagrody zostają.
import { eventById } from "../rejestr.js";

// Czy to zwykły obiekt (nie tablica, nie null).
const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const obiekt = (value) => (isObject(value) ? value : {});
// Czas zapisu (ms) albo 0.
const czas = (value) => Math.max(0, Number(value) || 0);
const calkowita = (value) => Math.floor(Number(value) || 0);

/** Klucz edycji w zapisie: 2 → „e2” (same cyfry baza mogłaby pomylić z tablicą). */
export const kluczEdycji = (edycja) => `e${edycja}`;

/** Zapisany postęp edycji z wartościami domyślnymi: { start, wskazowki, liczniki, proby, wyniki, stoly, final }. */
export function postepEdycji(profil, id, edycja) {
  const raw = obiekt(obiekt(obiekt(obiekt(profil?.eventy).postep)[id])[kluczEdycji(edycja)]);
  return {
    start: czas(raw.start),
    wskazowki: { ...obiekt(raw.wskazowki) },
    liczniki: { ...obiekt(raw.liczniki) },
    proby: { ...obiekt(raw.proby) },
    wyniki: { ...obiekt(raw.wyniki) },
    stoly: { ...obiekt(raw.stoly) },
    final: czas(raw.final),
  };
}

// Gałąź edycji w profilu do zmiany (tworzy brakujące obiekty) — tylko wewnątrz `cloud.updateProfile`.
function galaz(profil, id, edycja) {
  const kroki = ["eventy", "postep", id, kluczEdycji(edycja)];
  return kroki.reduce((wezel, krok) => {
    if (!isObject(wezel[krok])) wezel[krok] = {};
    return wezel[krok];
  }, profil);
}

// Zapis wartości w podobiekcie gałęzi (np. wskazowki.papierek).
function wpisz(wezel, pole, klucz, wartosc) {
  if (!isObject(wezel[pole])) wezel[pole] = {};
  wezel[pole][klucz] = wartosc;
}

/** Czy zadanie jest już otwarte: zrobione wszystkie zadania z jego pola `po` (bez pola — od razu). */
export const czyOtwarte = (zadanie, postep) => (zadanie.po || []).every((id) => czas(postep.wskazowki[id]));

/**
 * Zadania, które widać w postępie („3 z 8”). Zadanie z polem `krok` tylko prowadzi do następnego (np. duszek wytropiony
 * w grze, a jeszcze niezłapany na strychu), więc się nie liczy. Zadanie z polem `dodatek` jest dla chętnych: ma własny
 * postęp, nie zatrzymuje finału i można je zrobić także po nim.
 */
export const liczone = (wskazowki) => wskazowki.filter((wskazowka) => !wskazowka.krok && !wskazowka.dodatek);

/** Zadania dodatku: { ile, wszystkie, komplet } — `komplet` tylko wtedy, gdy event ma dodatek. */
function postepDodatku(event, znalezione) {
  const wszystkie = event.wskazowki.filter((wskazowka) => wskazowka.dodatek).length;
  const ile = znalezione.filter((wskazowka) => wskazowka.dodatek).length;
  return { ile, wszystkie, komplet: wszystkie > 0 && ile === wszystkie };
}

/**
 * Postęp śledztwa do pokazania: { start, final, znalezione (wskazówki w kolejności eventu), brakuje, dostepne (te
 * z brakujących, które są już otwarte), ile, wszystkie (oba z `liczone`), komplet (wszystko poza dodatkiem), dodatek:
 * { ile, wszystkie, komplet } }. Nieznane identyfikatory (np. z nowszej wersji) nie są liczone.
 */
export function stanSprawy(event, profil, edycja) {
  const postep = postepEdycji(profil, event.id, edycja);
  const znalezione = event.wskazowki.filter((wskazowka) => czas(postep.wskazowki[wskazowka.id]));
  const brakuje = event.wskazowki.filter((wskazowka) => !czas(postep.wskazowki[wskazowka.id]));
  return {
    start: postep.start,
    final: postep.final,
    znalezione,
    brakuje,
    dostepne: brakuje.filter((wskazowka) => czyOtwarte(wskazowka, postep)),
    ile: liczone(znalezione).length,
    wszystkie: liczone(event.wskazowki).length,
    komplet: brakuje.every((wskazowka) => wskazowka.dodatek),
    dodatek: postepDodatku(event, znalezione),
  };
}

/** Postęp zadania rodzaju `zbior`: { zrobione, cel, gotowe } (`zrobione` nigdy nie przekracza celu). */
export function postepZbioru(zadanie, postep) {
  const { cel } = zadanie;
  if (czas(postep.wskazowki[zadanie.id])) return { zrobione: cel, cel, gotowe: true };
  const zrobione = Math.max(0, calkowita(obiekt(postep.liczniki[zadanie.id]).zrobione));
  return { zrobione: Math.min(cel, zrobione), cel, gotowe: false };
}

/**
 * Pranie (event Sowa Postapo): { mydlo, uprane, cel, gotowe } albo null, gdy event go nie ma. Kostka mydła jest w każdej
 * znalezionej skrzynce i za każdą sztukę licznika `mydlo` (wydany kosz w pralni); jedno uprane ubranie zużywa jedną.
 */
export function postepPrania(event, postep) {
  const zadanie = event.wskazowki.find((entry) => entry.pranie);
  if (!zadanie) return null;
  const { zrobione: uprane, cel, gotowe } = postepZbioru(zadanie, postep);
  const skrzynki = event.wskazowki.filter((entry) => entry.typ === "skrzynka" && czas(postep.wskazowki[entry.id]));
  const dodatkowe = Math.max(0, calkowita(obiekt(postep.liczniki[zadanie.mydlo]).zrobione));
  return { mydlo: Math.max(0, skrzynki.length + dodatkowe - uprane), uprane, cel, gotowe };
}

/** Ile edycji eventu gracz rozwiązał. */
export function ileRozwiazanych(profil, id) {
  const edycje = obiekt(obiekt(obiekt(profil?.eventy).postep)[id]);
  return Object.values(edycje).filter((edycja) => czas(edycja?.final)).length;
}

/** Czas zdobycia nagrody eventu (0 — gracz jej nie ma). */
export const czasNagrody = (profil, nagroda) => czas(obiekt(obiekt(profil?.eventy).nagrody)[nagroda]);

/** „Przyjmuję sprawę”: od teraz gry pokazują wskazówki. */
export function przyjmij(profil, id, edycja, teraz) {
  const wezel = galaz(profil, id, edycja);
  if (!czas(wezel.start)) wezel.start = teraz;
}

/** Zapisuje znalezioną wskazówkę (pierwszy czas zostaje). */
export function dopiszWskazowke(profil, id, edycja, wskazowka, teraz) {
  const wezel = galaz(profil, id, edycja);
  if (!czas(obiekt(wezel.wskazowki)[wskazowka])) wpisz(wezel, "wskazowki", wskazowka, teraz);
}

/** Bieg bez wskazówki: jedna próba więcej (ulga obniża próg). */
export function dopiszProbe(profil, id, edycja, wskazowka) {
  const wezel = galaz(profil, id, edycja);
  wpisz(wezel, "proby", wskazowka, calkowita(obiekt(wezel.proby)[wskazowka]) + 1);
}

/** Wynik zadania, które można powtarzać (rodzaj `sesja`): zostaje najlepszy. */
export function dopiszWynik(profil, id, edycja, wskazowka, wynik) {
  const wezel = galaz(profil, id, edycja);
  wpisz(wezel, "wyniki", wskazowka, Math.max(calkowita(obiekt(wezel.wyniki)[wskazowka]), calkowita(wynik)));
}

/**
 * Zapis w połowie sesji: { poznane: { <scena>: czas }, gra }. `gra` to stan przygody jako jeden tekst (JSON), żeby zapisy
 * z dwóch telefonów nie zmieszały się w połowie; pusty tekst — nie ma czego kończyć. Popsuty zapis = pusty stół.
 */
export function stolSesji(postep, sesja) {
  const raw = obiekt(postep.stoly[sesja]);
  let gra = null;
  try {
    gra = raw.gra ? JSON.parse(raw.gra) : null;
  } catch {
    gra = null;
  }
  return { poznane: Object.keys(obiekt(raw.poznane)), gra: isObject(gra) ? gra : null };
}

/** Zapisuje stan przygody w połowie (`gra` albo null, gdy się skończyła) i poznane sceny (raz poznana zostaje). */
export function zapiszStol(profil, id, edycja, sesja, { gra = null, poznane = [] }, teraz) {
  const wezel = galaz(profil, id, edycja);
  if (!isObject(wezel.stoly)) wezel.stoly = {};
  if (!isObject(wezel.stoly[sesja])) wezel.stoly[sesja] = {};
  const stol = wezel.stoly[sesja];
  stol.gra = gra ? JSON.stringify(gra) : "";
  for (const scena of poznane) if (!czas(obiekt(stol.poznane)[scena])) wpisz(stol, "poznane", scena, teraz);
}

/** Próg wskazówki rodzaju `bieg` po uldze za nieudane próby. */
export function progBiegu(wskazowka, proby = 0) {
  const { ulga } = wskazowka;
  if (!ulga) return wskazowka.od;
  return Math.max(ulga.min, wskazowka.od - ulga.o * Math.max(0, calkowita(proby)));
}

/**
 * Licznik „od startu edycji”: zapisana para { baza, zrobione } (albo brak) i obecna wartość z gry → nowa para. Pierwszy
 * raz `baza` to obecna wartość. Gdy wartość się cofnęła („Zacznij od nowa” na Farmie), przesuwa się baza, a `zrobione`
 * zostaje, więc postęp eventu nigdy nie maleje.
 */
export function przelicz(licznik, wartosc) {
  const teraz = calkowita(wartosc);
  if (!isObject(licznik)) return { baza: teraz, zrobione: 0 };
  const baza = calkowita(licznik.baza);
  const zrobione = Math.max(0, calkowita(licznik.zrobione));
  if (teraz - baza < zrobione) return { baza: teraz - zrobione, zrobione };
  return { baza, zrobione: teraz - baza };
}

/** Zapisuje licznik wskazówki. */
export function zapiszLicznik(profil, id, edycja, wskazowka, licznik) {
  wpisz(galaz(profil, id, edycja), "liczniki", wskazowka, { ...licznik });
}

// Nagrody z listy, których gracz jeszcze nie ma.
const brakujace = (profil, nagrody) => nagrody.filter((nagroda) => !czasNagrody(profil, nagroda));

/** Nagrody eventu, których gracz jeszcze nie ma. */
export const brakujaceNagrody = (profil, event) => brakujace(profil, event.nagrody);

/** Nagrody za dodatek (`nagrodyDodatku`), których gracz jeszcze nie ma. Event bez dodatku — pusta lista. */
export const brakujaceDodatku = (profil, event) => brakujace(profil, event.nagrodyDodatku || []);

/** Rozwiązanie sprawy: koniec edycji i nagrody na zawsze (pierwszy czas zostaje). */
export function rozwiaz(profil, event, edycja, teraz) {
  const wezel = galaz(profil, event.id, edycja);
  if (!czas(wezel.final)) wezel.final = teraz;
  dopiszNagrode(profil, event, teraz);
}

// Wpisuje nagrody z listy na zawsze, poza edycjami.
function wpiszNagrody(profil, nagrody, teraz) {
  if (nagrody.length && !isObject(profil.eventy)) profil.eventy = {};
  for (const nagroda of nagrody) wpisz(profil.eventy, "nagrody", nagroda, teraz);
}

/** Dopisuje nagrody eventu, których gracz jeszcze nie ma. */
export const dopiszNagrode = (profil, event, teraz) => wpiszNagrody(profil, brakujaceNagrody(profil, event), teraz);

/** Dopisuje nagrody za dodatek, których gracz jeszcze nie ma. */
export const dopiszDodatku = (profil, event, teraz) => wpiszNagrody(profil, brakujaceDodatku(profil, event), teraz);

/** Czy edycja rozwiązana w chwili `final` to powtórka — gracz miał już wszystkie nagrody wcześniej. */
export const czyPowtorka = (profil, event, final) =>
  event.nagrody.every((nagroda) => {
    const zdobyta = czasNagrody(profil, nagroda);
    return zdobyta && zdobyta < final;
  });

/**
 * Działający event: { event, edycja } albo null (wyłączony, nieznany tej wersji strony albo jeszcze niegotowy).
 * Niegotowy event działa tylko poza prawdziwą bazą (`?cloud=memory`, emulator) — do testów i podglądu.
 */
export function dzialajacyEvent(cloud) {
  const aktywny = cloud?.eventy?.aktywny?.();
  const event = aktywny ? eventById(aktywny.id) : null;
  if (!event || !moznaWlaczyc(event, cloud)) return null;
  return { event, edycja: aktywny.edycja };
}

/** Czy event wolno włączyć: gotowy albo strona nie używa prawdziwej bazy. */
export const moznaWlaczyc = (event, cloud) => Boolean(event.gotowy) || cloud?.mode?.() !== "firestore";

/**
 * Podgląd bez bazy: `?cloud=memory&event=noir&wskazowki=3` — sprawa przyjęta i pierwsze 3 wskazówki znalezione (zapis
 * tylko w pamięci strony), razem z krokami, które do nich prowadzą; po wszystkich liczonych idą zadania dodatku. Bez
 * `wskazowki` śledztwo zaczyna się od rozmowy w Dziupli.
 */
export function zastosujPodglad(cloud, teraz = Date.now()) {
  const podglad = cloud?.eventy?.podglad?.();
  const dzialajacy = podglad ? dzialajacyEvent(cloud) : null;
  if (!dzialajacy || !Number.isInteger(podglad.wskazowki)) return;
  const { event, edycja } = dzialajacy;
  if (postepEdycji(cloud.profile(), event.id, edycja).start) return;
  const kolejne = [...liczone(event.wskazowki), ...event.wskazowki.filter((wskazowka) => wskazowka.dodatek)];
  cloud.updateProfile((profil) => {
    przyjmij(profil, event.id, edycja, teraz);
    for (const { id, po = [] } of kolejne.slice(0, podglad.wskazowki))
      for (const zadanie of [...po, id]) dopiszWskazowke(profil, event.id, edycja, zadanie, teraz);
  });
}
