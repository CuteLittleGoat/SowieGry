// Sowie Eventy — strona gry (Analiza 15, rozdz. 7.5). Gra woła tylko `createTropy()` i pyta, czy ma pokazać wskazówkę.
// Gdy event nie działa, sprawa nie jest przyjęta albo wskazówka jest już znaleziona, odpowiedzi to `null` i `false`,
// więc gra wygląda i działa jak zwykle.
import {
  dopiszProbe,
  dopiszWskazowke,
  dzialajacyEvent,
  postepEdycji,
  postepZbioru,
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

  // Działający i przyjęty event z zadaniami tej gry: { event, edycja, postep, zadania } albo null.
  function sprawa() {
    if (!cloud?.isReady?.()) return null;
    const dzialajacy = dzialajacyEvent(cloud);
    if (!dzialajacy) return null;
    const { event, edycja } = dzialajacy;
    const postep = postepEdycji(cloud.profile(), event.id, edycja);
    if (!postep.start || postep.final) return null;
    const zadania = event.wskazowki.filter((entry) => entry.gra === gameId);
    return zadania.length ? { event, edycja, postep, zadania } : null;
  }

  // Pierwsza nieznaleziona wskazówka tej gry (rodzaju `typ`, gdy podany): { event, edycja, postep, wskazowka } albo null.
  function trop(typ = "") {
    const current = sprawa();
    const wskazowka = current?.zadania.find(
      (entry) => !current.postep.wskazowki[entry.id] && (!typ || entry.typ === typ),
    );
    return wskazowka ? { ...current, wskazowka } : null;
  }

  // Powiadamia grę: coś się zmieniło (włączenie eventu, licznik, znalezienie).
  function zmiana() {
    for (const listener of listeners) listener();
  }

  // Zapis wskazówki, dźwięk i krótki napis. → { tytul, tresc, tekst, komplet } do ekranu wyników.
  function zapisz({ event, edycja, wskazowka }, { pelny, powiadom = true }) {
    cloud.updateProfile((profil) => dopiszWskazowke(profil, event.id, edycja, wskazowka.id, now()), { delayMs: 0 });
    const { komplet } = stanSprawy(event, cloud.profile(), edycja);
    const koniec = komplet ? ` To już wszystkie! ${event.gosc} czeka w Dziupli.` : "";
    const tekst = `${event.znajdzka.nazwa} ${wskazowka.tytul}. ${wskazowka.tresc}${koniec}`;
    toasts?.show?.(pelny ? tekst : event.znajdzka.nazwa, {
      kind: "reward",
      // Komplet („… czeka w Dziupli”) pokazuje się przed innymi napisami z kolejki.
      priority: komplet ? 3 : 2,
      duration: pelny ? 6500 : 1800,
    });
    play("rekord");
    if (powiadom) zmiana();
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
      const current = samouczek ? null : trop("bieg");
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

    /**
     * Stan licznika gry (np. wszystkie wygrane) — przy wejściu i po każdej zmianie. Gra z kilkoma licznikami podaje
     * obiekt `{ noce, plony, … }`, a zadanie wybiera swój polem `licznik`. Zadanie rodzaju `zbior` zapisuje się samo po
     * osiągnięciu celu. → czy wskazówka rodzaju `licznik` już czeka na podniesienie.
     */
    licznik(wartosc) {
      const current = sprawa();
      if (!current) return false;
      const { event, edycja, postep, zadania } = current;
      const zmienione = [];
      const gotowe = [];
      for (const zadanie of zadania) {
        if (zadanie.typ === "bieg" || postep.wskazowki[zadanie.id]) continue;
        const liczba = wartosc && typeof wartosc === "object" ? wartosc[zadanie.licznik] : wartosc;
        if (liczba === undefined) continue;
        const przed = postep.liczniki[zadanie.id];
        const po = przelicz(przed, liczba);
        if (przed?.baza !== po.baza || przed?.zrobione !== po.zrobione) zmienione.push({ zadanie, przed, po });
        if (zadanie.typ === "zbior" && po.zrobione >= zadanie.cel) gotowe.push(zadanie);
      }
      if (zmienione.length) {
        // Zbiór liczy się z liczników samej gry, więc jego postęp nie musi iść do bazy po każdej marchewce.
        const wazne = zmienione.some(({ zadanie, przed }) => zadanie.typ === "licznik" || !przed);
        cloud.updateProfile(
          (profil) => {
            for (const { zadanie, po } of zmienione) zapiszLicznik(profil, event.id, edycja, zadanie.id, po);
          },
          wazne ? { delayMs: 1000 } : undefined,
        );
      }
      for (const { zadanie, przed, po } of zmienione) {
        const polowa = Math.ceil(zadanie.cel / 2);
        if (zadanie.typ !== "zbior" || !przed || po.zrobione >= zadanie.cel) continue;
        if (przed.zrobione < polowa && po.zrobione >= polowa)
          toasts?.show?.(`${event.znajdzka.polowa} ${zadanie.tytul}: ${po.zrobione} z ${zadanie.cel}.`, {
            kind: "reward",
            priority: 1,
            duration: 3200,
          });
      }
      for (const wskazowka of gotowe) zapisz({ event, edycja, wskazowka }, { pelny: true, powiadom: false });
      if (zmienione.length || gotowe.length) zmiana();
      return this.czeka();
    },

    /** Czy wskazówka rodzaju `licznik` czeka w grze na podniesienie. */
    czeka() {
      const current = trop("licznik");
      return Boolean(current) && current.postep.liczniki[current.wskazowka.id]?.zrobione >= current.wskazowka.cel;
    },

    /** Zadania rodzaju `zbior` w tej grze: { event, zadania: [{ id, tytul, podpowiedz, zrobione, cel, gotowe }] } albo null. */
    zbiory() {
      const current = sprawa();
      const zadania = current?.zadania.filter((entry) => entry.typ === "zbior") || [];
      if (!zadania.length) return null;
      return {
        event: current.event,
        zadania: zadania.map((entry) => ({ ...entry, ...postepZbioru(entry, current.postep) })),
      };
    },

    /** Rzecz eventu w świecie gry, dopóki trwa zbieranie: { nazwa, svg } (np. kociołek w Sowiogrodzie) albo null. */
    przedmiot() {
      const current = sprawa();
      return current?.zadania.some((entry) => entry.typ === "zbior") ? current.event.przedmiot || null : null;
    },

    /** Podniesienie czekającej wskazówki (rodzaj `licznik`). → jej treść albo null. */
    podnies() {
      return this.czeka() ? zapisz(trop("licznik"), { pelny: true }) : null;
    },

    /** Rysunek do pokazania w grze (tekst SVG): własny rysunek zadania (`svg`) albo znajdźka działającego eventu; null. */
    rysunek() {
      const event = dzialajacyEvent(cloud)?.event;
      return event ? (bieg || trop())?.wskazowka.svg || event.znajdzka.svg : null;
    },

    /**
     * Napisy do rzeczy czekającej w grze: { nazwa, opis } — nazwa (np. skrzynki na ulicy Sowiogrodu) i zdanie dla czytnika
     * („Jest tu wskazówka!”); bez eventu null.
     */
    napisy() {
      const event = dzialajacyEvent(cloud)?.event;
      return event
        ? { nazwa: trop()?.wskazowka.wGrze || event.znajdzka.nazwa, opis: event.znajdzka.czeka || "" }
        : null;
    },

    /** Linijka na ekran startowy gry zręcznościowej („Śledztwo: …”) albo pusty tekst. */
    przypomnienie: () => trop()?.wskazowka.przypomnienie || "",

    /** Odbiorca zmian (event, licznik, znalezienie). → funkcja odłączenia. */
    onZmiana(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  });
}
