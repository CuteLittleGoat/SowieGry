// Sowie Eventy — strona gry (Analiza 15, rozdz. 7.5). Gra woła tylko `createTropy()` i pyta, czy ma pokazać wskazówkę.
// Gdy event nie działa, sprawa nie jest przyjęta albo wskazówka jest już znaleziona, odpowiedzi to `null` i `false`,
// więc gra wygląda i działa jak zwykle.
import {
  dopiszProbe,
  dopiszWskazowke,
  dzialajacyEvent,
  postepEdycji,
  progBiegu,
  przelicz,
  stanSprawy,
  zapiszLicznik,
  zastosujPodglad,
} from "./stan.js";

/**
 * createTropy({ gameId, cloud, toasts, play, now }) — `toasts` z shared/ui/toasts.js, `play(nazwa)` — dźwięk gry.
 * Wskazówka zapisuje się od razu, w edycji, w której zaczął się bieg.
 */
export function createTropy({
  gameId,
  cloud = globalThis.SowieCloud,
  toasts = null,
  play = () => {},
  now = () => Date.now(),
}) {
  const listeners = new Set();
  let bieg = null;

  // Nieznaleziona wskazówka tej gry w działającym i przyjętym śledztwie: { event, edycja, postep, wskazowka } albo null.
  function trop() {
    if (!cloud?.isReady?.()) return null;
    const dzialajacy = dzialajacyEvent(cloud);
    if (!dzialajacy) return null;
    const { event, edycja } = dzialajacy;
    const postep = postepEdycji(cloud.profile(), event.id, edycja);
    if (!postep.start || postep.final) return null;
    const wskazowka = event.wskazowki.find((entry) => entry.gra === gameId && !postep.wskazowki[entry.id]);
    return wskazowka ? { event, edycja, postep, wskazowka } : null;
  }

  // Trop danego rodzaju („bieg” albo „licznik”).
  const tropTypu = (typ) => {
    const current = trop();
    return current?.wskazowka.typ === typ ? current : null;
  };

  // Powiadamia grę: coś się zmieniło (włączenie eventu, licznik, znalezienie).
  function zmiana() {
    for (const listener of listeners) listener();
  }

  // Zapis wskazówki, dźwięk i krótki napis. → { tytul, tresc, tekst, komplet } do ekranu wyników.
  function zapisz({ event, edycja, wskazowka }, { pelny }) {
    cloud.updateProfile((profil) => dopiszWskazowke(profil, event.id, edycja, wskazowka.id, now()), { delayMs: 0 });
    const { komplet } = stanSprawy(event, cloud.profile(), edycja);
    const koniec = komplet ? ` To już wszystkie! ${event.gosc} czeka w Dziupli.` : "";
    const tekst = `${event.znajdzka.nazwa} ${wskazowka.tytul}. ${wskazowka.tresc}${koniec}`;
    toasts?.show?.(pelny ? tekst : event.znajdzka.nazwa, {
      kind: "reward",
      priority: 2,
      duration: pelny ? 6500 : 1800,
    });
    play("rekord");
    zmiana();
    return { id: wskazowka.id, tytul: wskazowka.tytul, tresc: wskazowka.tresc, tekst, komplet };
  }

  cloud?.ready?.then(() => {
    zastosujPodglad(cloud, now());
    zmiana();
  });
  cloud?.eventy?.onZmiana?.(zmiana);
  cloud?.onProfileReload?.(zmiana);

  return Object.freeze({
    /** Początek biegu: { od, co } — od ilu metrów i co ile metrów jest wskazówka — albo null (także w samouczku). */
    nowyBieg({ samouczek = false } = {}) {
      const current = samouczek ? null : tropTypu("bieg");
      bieg = current ? { ...current, wynik: null } : null;
      if (!bieg) return null;
      return {
        od: progBiegu(current.wskazowka, current.postep.proby[current.wskazowka.id]),
        co: current.wskazowka.co,
      };
    },

    /** Wskazówka złapana w biegu: zapis od razu. Drugi raz w tym samym biegu nic nie robi. */
    zlapana() {
      if (!bieg || bieg.wynik) return null;
      bieg.wynik = zapisz(bieg, { pelny: false });
      return bieg.wynik;
    },

    /** Koniec biegu z wynikiem w metrach: treść znalezionej wskazówki (napis na ekran wyników) albo null i ulga. */
    koniecBiegu(wynik) {
      const current = bieg;
      bieg = null;
      if (!current) return null;
      if (current.wynik) return current.wynik.tekst;
      const { event, edycja, wskazowka } = current;
      if (wskazowka.ulga && Number(wynik) >= wskazowka.ulga.odWyniku)
        cloud.updateProfile((profil) => dopiszProbe(profil, event.id, edycja, wskazowka.id));
      return null;
    },

    /** Stan licznika gry (np. wszystkie wygrane) — przy wejściu i po każdej zmianie. → czy wskazówka już czeka. */
    licznik(wartosc) {
      const current = tropTypu("licznik");
      if (!current) return false;
      const { event, edycja, postep, wskazowka } = current;
      const przed = postep.liczniki[wskazowka.id];
      const po = przelicz(przed, wartosc);
      if (przed?.baza !== po.baza || przed?.zrobione !== po.zrobione) {
        cloud.updateProfile((profil) => zapiszLicznik(profil, event.id, edycja, wskazowka.id, po), { delayMs: 1000 });
        zmiana();
      }
      return po.zrobione >= wskazowka.cel;
    },

    /** Czy wskazówka rodzaju `licznik` czeka w grze na podniesienie. */
    czeka() {
      const current = tropTypu("licznik");
      return Boolean(current) && current.postep.liczniki[current.wskazowka.id]?.zrobione >= current.wskazowka.cel;
    },

    /** Podniesienie czekającej wskazówki (rodzaj `licznik`). → jej treść albo null. */
    podnies() {
      return this.czeka() ? zapisz(tropTypu("licznik"), { pelny: true }) : null;
    },

    /** Rysunek znajdźki działającego eventu (tekst SVG) albo null. */
    rysunek: () => dzialajacyEvent(cloud)?.event.znajdzka.svg || null,

    /** Linijka na ekran startowy gry zręcznościowej („Śledztwo: …”) albo pusty tekst. */
    przypomnienie: () => trop()?.wskazowka.przypomnienie || "",

    /** Odbiorca zmian (event, licznik, znalezienie). → funkcja odłączenia. */
    onZmiana(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  });
}
