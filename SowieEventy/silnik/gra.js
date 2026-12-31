// Sowie Eventy — strona gry (Analiza 15, rozdz. 7.5). Gra woła tylko `createTropy()` i pyta, czy ma pokazać wskazówkę.
// Gdy event nie działa, sprawa nie jest przyjęta albo wskazówka jest już znaleziona, odpowiedzi to `null` i `false`,
// więc gra wygląda i działa jak zwykle.
import {
  czyOtwarte,
  dopiszProbe,
  dopiszWskazowke,
  dzialajacyEvent,
  postepEdycji,
  postepZbioru,
  postepPrania,
  progBiegu,
  przelicz,
  przyjmij,
  stanSprawy,
  zapiszLicznik,
  zastosujPodglad,
} from "./stan.js";

// Rodzaje zadań, które gracz kończy sam w oknie albo w innej grze (`zrobione`).
const SAMODZIELNE = new Set(["eliksir", "zasadzka", "badanie", "warta"]);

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

  // Działający i przyjęty event z zadaniami tej gry: { event, edycja, postep, zadania } albo null. Po rozwiązaniu sprawy
  // zostają tylko zadania dodatku.
  function sprawa() {
    if (!cloud?.isReady?.()) return null;
    const dzialajacy = dzialajacyEvent(cloud);
    if (!dzialajacy) return null;
    const { event, edycja } = dzialajacy;
    const postep = postepEdycji(cloud.profile(), event.id, edycja);
    if (!postep.start) return null;
    const zadania = event.wskazowki.filter((entry) => entry.gra === gameId && (entry.dodatek || !postep.final));
    return zadania.length ? { event, edycja, postep, zadania } : null;
  }

  // Pierwsza nieznaleziona wskazówka tej gry (rodzaju `typ`, gdy podany): { event, edycja, postep, wskazowka } albo null.
  function trop(typ = "") {
    const current = sprawa();
    const wskazowka = current?.zadania.find(
      (entry) =>
        !current.postep.wskazowki[entry.id] && (!typ || entry.typ === typ) && czyOtwarte(entry, current.postep),
    );
    return wskazowka ? { ...current, wskazowka } : null;
  }

  // Powiadamia grę: coś się zmieniło (włączenie eventu, licznik, znalezienie).
  function zmiana() {
    for (const listener of listeners) listener();
  }

  // Zapis wskazówki, dźwięk i krótki napis. → { tytul, tresc, dalej, tekst, komplet } do ekranu wyników (`dalej` — zdanie
  // po skończeniu części eventu albo pusty tekst).
  function zapisz({ event, edycja, wskazowka }, { pelny, powiadom = true }) {
    cloud.updateProfile((profil) => dopiszWskazowke(profil, event.id, edycja, wskazowka.id, now()), { delayMs: 0 });
    // Komplet ogłasza ostatnie zadanie eventu, nie rzecz z dodatku.
    const komplet = !wskazowka.dodatek && stanSprawy(event, cloud.profile(), edycja).komplet;
    // Koniec części eventu (`etapy`): zdanie, co dalej.
    const { wskazowki } = postepEdycji(cloud.profile(), event.id, edycja);
    const etap = event.etapy?.find(({ po }) => po.includes(wskazowka.id) && po.every((id) => wskazowki[id]));
    const koniec = komplet ? ` To już wszystkie! ${event.gosc} czeka w Dziupli.` : etap ? ` ${etap.tekst}` : "";
    const okrzyk = wskazowka.okrzyk || event.znajdzka.nazwa;
    const tekst = `${okrzyk} ${wskazowka.tytul}. ${wskazowka.tresc}${koniec}`;
    toasts?.show?.(pelny ? tekst : okrzyk, {
      kind: "reward",
      // Komplet („… czeka w Dziupli”) pokazuje się przed innymi napisami z kolejki.
      priority: koniec ? 3 : 2,
      duration: pelny ? 6500 : 1800,
    });
    play("rekord");
    if (powiadom) zmiana();
    const { id, tytul, tresc } = wskazowka;
    return { id, tytul, tresc, dalej: koniec.trim(), tekst, komplet };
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
        // Zadanie następnej części eventu: jego licznik rusza dopiero, gdy zadanie się otworzy.
        if (!czyOtwarte(zadanie, postep)) continue;
        // Pranie robi gracz, a z licznika gry bierze się tylko dodatkowe mydło (zapis pod nazwą licznika).
        const licznikId = zadanie.pranie ? zadanie.mydlo : zadanie.id;
        const nazwa = zadanie.pranie ? zadanie.mydlo : zadanie.licznik;
        const liczba = wartosc && typeof wartosc === "object" ? wartosc[nazwa] : wartosc;
        if (liczba === undefined) continue;
        const przed = postep.liczniki[licznikId];
        const po = przelicz(przed, liczba);
        if (przed?.baza !== po.baza || przed?.zrobione !== po.zrobione)
          zmienione.push({ zadanie, licznikId, przed, po });
        if (zadanie.typ === "zbior" && !zadanie.pranie && po.zrobione >= zadanie.cel) gotowe.push(zadanie);
      }
      if (zmienione.length) {
        // Zbiór liczy się z liczników samej gry, więc jego postęp nie musi iść do bazy po każdej marchewce.
        const wazne = zmienione.some(({ zadanie, przed }) => zadanie.typ !== "zbior" || !przed);
        cloud.updateProfile(
          (profil) => {
            for (const { licznikId, po } of zmienione) zapiszLicznik(profil, event.id, edycja, licznikId, po);
          },
          wazne ? { delayMs: 1000 } : undefined,
        );
      }
      for (const { zadanie, przed, po } of zmienione) {
        const polowa = Math.ceil(zadanie.cel / 2);
        if (zadanie.typ !== "zbior" || zadanie.pranie || !przed || po.zrobione >= zadanie.cel) continue;
        if (przed.zrobione < polowa && po.zrobione >= polowa)
          toasts?.show?.(`${event.znajdzka.polowa} ${zadanie.tytul}: ${po.zrobione} z ${zadanie.cel}.`, {
            kind: "reward",
            priority: 1,
            duration: 3200,
          });
      }
      // Nowe skrzynki, ślady albo następna warta po nocy: jeden napis, nawet gdy przybyło ich kilka.
      for (const [typ, napis] of [
        ["skrzynka", event.znajdzka.nowa],
        ["slad", event.znajdzka.nowySlad],
        ["warta", event.znajdzka.nowaWarta],
      ]) {
        const nowe = zmienione.some(
          ({ zadanie, przed, po }) =>
            zadanie.typ === typ && przed && przed.zrobione < zadanie.cel && po.zrobione >= zadanie.cel,
        );
        if (nowe) toasts?.show?.(napis, { kind: "reward", priority: 1, duration: 4200 });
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

    /**
     * Skrzynki, które już leżą w świecie gry i czekają na podniesienie: [{ id, miejsce, kafelek, tytul }]. Rzecz z własnym
     * rysunkiem ma też `svg`, a ślad ze śledztwa — `slad: true`.
     */
    skrzynki() {
      const current = sprawa();
      if (!current) return [];
      return current.zadania
        .filter(
          (entry) =>
            (entry.typ === "skrzynka" || entry.typ === "slad") &&
            !current.postep.wskazowki[entry.id] &&
            czyOtwarte(entry, current.postep) &&
            current.postep.liczniki[entry.id]?.zrobione >= entry.cel,
        )
        .map(({ id, typ, miejsce, kafelek, tytul, svg }) => ({
          id,
          miejsce,
          kafelek,
          tytul,
          ...(svg ? { svg } : {}),
          ...(typ === "slad" ? { slad: true } : {}),
        }));
    },

    /** Podniesienie skrzynki `id`, jeśli już leży w grze. → jej treść albo null. */
    znajdz(id) {
      if (!this.skrzynki().some((entry) => entry.id === id)) return null;
      const current = sprawa();
      return zapisz({ ...current, wskazowka: current.zadania.find((entry) => entry.id === id) }, { pelny: true });
    },

    /**
     * Zadania rodzaju `typ` w tej grze, także te jeszcze zamknięte: [{ …zadanie, gotowe, otwarte }] albo null (np. eliksiry
     * dla Sowich Fiolek).
     */
    zadania(typ) {
      const current = sprawa();
      const zadania = current?.zadania.filter((entry) => entry.typ === typ) || [];
      if (!zadania.length) return null;
      return zadania.map((entry) => ({
        ...entry,
        gotowe: Boolean(current.postep.wskazowki[entry.id]),
        otwarte: czyOtwarte(entry, current.postep),
      }));
    },

    /** Event, który ma teraz zadania w tej grze (po finale — tylko z dodatku), albo null. */
    event: () => sprawa()?.event || null,

    /** Czy na zadanie rodzaju `warta` przyszła już pora: jest otwarte, a licznik (przespane noce) doszedł do celu. */
    pora(id) {
      const current = sprawa();
      const warta = current?.zadania.find((entry) => entry.id === id);
      return (
        Boolean(warta) &&
        czyOtwarte(warta, current.postep) &&
        (current.postep.liczniki[id]?.zrobione || 0) >= (warta.cel || 0)
      );
    },

    /**
     * Zadanie, które gracz robi sam (`eliksir`, `zasadzka`, `badanie`, `warta`): zapis zrobionego, jeśli jest już otwarte
     * (a na wartę przyszła pora). → treść albo null.
     */
    zrobione(id, { pelny = true } = {}) {
      const current = sprawa();
      const wskazowka = current?.zadania.find((entry) => entry.id === id && SAMODZIELNE.has(entry.typ));
      if (!wskazowka || current.postep.wskazowki[id] || !czyOtwarte(wskazowka, current.postep)) return null;
      if (wskazowka.typ === "warta" && !this.pora(id)) return null;
      return zapisz({ ...current, wskazowka }, { pelny });
    },

    /**
     * Portal eventu w świecie gry: stoi od włączenia eventu, także przed przyjęciem zlecenia, aż do finału. →
     * { event, edycja, sprawa (stanSprawy) } albo null (event bez portalu, wyłączony albo rozwiązany).
     */
    portal() {
      const dzialajacy = cloud?.isReady?.() ? dzialajacyEvent(cloud) : null;
      if (!dzialajacy?.event.portal) return null;
      const stan = stanSprawy(dzialajacy.event, cloud.profile(), dzialajacy.edycja);
      return stan.final ? null : { ...dzialajacy, sprawa: stan };
    },

    /** Przyjęcie zlecenia w grze (przy portalu). */
    przyjmij() {
      const portal = this.portal();
      if (!portal || portal.sprawa.start) return false;
      cloud.updateProfile((profil) => przyjmij(profil, portal.event.id, portal.edycja, now()), { delayMs: 0 });
      zmiana();
      return true;
    },

    /** Zadanie `pranie`: { mydlo, uprane, cel, gotowe } (ile kostek mydła i ile czystych ubrań) albo null. */
    pranie() {
      const current = sprawa();
      return current ? postepPrania(current.event, current.postep) : null;
    },

    /** Uprane jedno ubranie: zużywa mydło i zapisuje od razu. Bez mydła albo po komplecie nic nie robi. → postęp albo null. */
    wypierz() {
      const current = sprawa();
      const przed = current && postepPrania(current.event, current.postep);
      if (!przed?.mydlo || przed.gotowe) return null;
      const { event, edycja, zadania } = current;
      const wskazowka = zadania.find((entry) => entry.pranie);
      const zrobione = przed.uprane + 1;
      cloud.updateProfile((profil) => zapiszLicznik(profil, event.id, edycja, wskazowka.id, { baza: 0, zrobione }), {
        delayMs: 0,
      });
      if (zrobione >= przed.cel) zapisz({ event, edycja, wskazowka }, { pelny: true });
      else zmiana();
      return { ...przed, uprane: zrobione, mydlo: przed.mydlo - 1, gotowe: zrobione >= przed.cel };
    },

    /** Rzecz eventu w świecie gry, dopóki trwa zbieranie: { nazwa, svg } (np. kociołek albo wanna w Sowiogrodzie) albo null. */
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
