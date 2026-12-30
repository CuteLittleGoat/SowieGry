// Sowia Farma — namiot „Anty-Bul” z Sowiego Eventu „Noc Żywych Warzyw” na płótnie i w sterowaniu: namiot z Sową Zombie, doktorem
// i Kozą Kamerdyner, zaspane warzywa spacerujące po ścieżce (tylko ozdoba: niczego nie psują i nie przeszkadzają w stukaniu)
// i okno, w którym dzieje się cały event (SowieEventy/zombie/namiot.js). Miejsca i spacer: world/event-namiot.js. Rysunki
// i napisy wczytuje z eventu (`event.swiat()`) dopiero, gdy event trwa. Te same nazwy co ui/event-portal.js — wybiera między
// nimi ui/event-place.js.
import { createRysunki } from "../../SowieEventy/silnik/rysunki.js";
import { hasLodger } from "../sim/lodger.js";
import { NAMIOT, SPACER, onNamiot, spacerAt } from "../world/event-namiot.js";
import { PORTAL_FROM_DAY } from "../world/event-portal.js";

const INK = "#3b2f4a";
// Od którego zrobionego zadania Koza Kamerdyner stoi przy namiocie (mikroskop wydał, czyj to zarazek).
const KOZA_OD = "mikroskop";

/** createEventNamiot(host) — `host` jak w `createEventPortal`. */
export function createEventNamiot(host) {
  const { tropy, owl, toast, play, markDirty } = host;
  const rysunki = createRysunki({ gotowe: markDirty });
  // { event, edycja, sprawa } działającego eventu z namiotem albo null; `swiat` — jego rysunki i napisy.
  let namiot = null;
  let swiat = null;
  let gosc = "";
  let koza = "";
  let wczytywany = "";
  let zapowiedz = false;

  const widac = () => Boolean(namiot && swiat) && (namiot.sprawa.start > 0 || host.state().day >= PORTAL_FROM_DAY);
  const naFarmie = () => widac() && host.scene().kind === "farma";
  const zdrowi = () => namiot.sprawa.komplet;

  // Czy lekarze mają coś do zrobienia już teraz (wykrzyknik): nie trzeba czekać na noc ani iść do Fiolek.
  const wola = () => {
    const { start, komplet, dostepne } = namiot.sprawa;
    if (!start || komplet) return true;
    const [{ id, typ }] = dostepne;
    return typ === "badanie" || (typ === "warta" && tropy.pora(id));
  };

  /** Po każdej zmianie eventu, sceny albo licznika: czy namiot stoi i rysunki eventu. */
  function odswiez() {
    const teraz = tropy.portal();
    namiot = teraz?.event.portal === "namiot" ? teraz : null;
    if (!namiot) {
      swiat = null;
      gosc = "";
      koza = "";
      wczytywany = "";
      zapowiedz = false;
      return;
    }
    if (wczytywany !== namiot.event.id) {
      const { id } = namiot.event;
      wczytywany = id;
      Promise.resolve(namiot.event.swiat?.())
        .then((modul) => {
          if (!modul || wczytywany !== id) return;
          swiat = modul.SWIAT;
          odswiez();
          markDirty();
        })
        .catch(() => {
          // Bez sieci rysunki dojdą przy następnym wejściu na Farmę.
        });
    }
    gosc = swiat ? swiat.gosc(namiot.sprawa) : "";
    // Przy powtórce eventu Koza Kamerdyner już mieszka w domu (sim/lodger.js) — nie stoi w dwóch miejscach naraz.
    koza = swiat && kozaStoi() && !hasLodger() ? swiat.koza(namiot.sprawa) : "";
  }

  // Okno w namiocie — wczytywane po stuknięciu.
  function okno() {
    if (!namiot) return;
    play("ziewniecie", { volume: 0.5, pitch: 0.9 });
    const { event } = namiot;
    import("../../SowieEventy/silnik/zbiory.js")
      .then(({ pokazOkno }) => pokazOkno(event, { show: host.show, tropy, play, przejdz: host.przejdz }))
      .catch(() => toast(swiat?.napisy.blad || "", { priority: 2 }));
  }

  return Object.freeze({
    odswiez,
    // Ten event nie ma rzeczy do podnoszenia ani tropu.
    wez: () => false,
    rysujeRzeczy: () => false,
    krok: () => 0,

    /** Stuknięcie kafelka: namiot albo ktoś przy nim. → true, gdy Sówka już leci. */
    stuknij(x, y) {
      if (!widac() || !onNamiot(host.scene(), x, y)) return false;
      const [sx, sy] = NAMIOT.stand;
      host.setTarget({ x, y });
      owl.flyTo(sx, sy, () => {
        host.setTarget(null);
        okno();
      });
      return true;
    },

    /** Czynność na kafelku (Spacja przed Sówką): namiot. → czy tu był. */
    akcja(x, y) {
      if (!widac() || !onNamiot(host.scene(), x, y)) return false;
      okno();
      return true;
    },

    animowany: naFarmie,
    gra: () => false,

    /** Raz na otwarcie strony napis, że przyjechał namiot (dopóki dyżur nie jest przyjęty). */
    krokCzasu() {
      if (!namiot || !swiat || zapowiedz || namiot.sprawa.start || !naFarmie() || host.sheetOpen()) return;
      zapowiedz = true;
      toast(swiat.napisy.przyszli);
    },

    /** Namiot z gośćmi i spacerujące warzywa — nad ziemią, pod Sówką. */
    rysuj(context, { time = 0, inView = () => true } = {}) {
      if (!naFarmie()) return;
      const czas = host.reducedMotion() ? 0 : time;
      rysujSpacer(context, czas, inView);
      if (inView(NAMIOT.plotno.x, NAMIOT.plotno.y)) rysujNamiot(context, czas);
    },

    nakladka() {},

    /** Stan do testów w przeglądarce. */
    stan: () => ({
      widac: widac(),
      gotowy: Boolean(swiat),
      rysunki: rysunki.ile(),
      wykrzyknik: widac() && wola(),
      zdrowi: widac() && zdrowi(),
      koza: widac() && Boolean(koza),
    }),
    pominScene() {},
  });

  function kozaStoi() {
    return namiot.sprawa.znalezione.some((entry) => entry.id === KOZA_OD);
  }

  function rysujNamiot(context, czas) {
    const { plotno, lekarz } = NAMIOT;
    const wysokosc = plotno.w * 0.875;
    cien(context, plotno.x, plotno.y + wysokosc / 2 - 0.08, plotno.w * 0.46, 0.2);
    rysunki.rysuj(context, swiat.namiot, plotno.x, plotno.y, plotno.w, wysokosc);
    const oddech = (faza) => 1 + Math.sin(czas * 2 + faza) * 0.02;
    postac(context, swiat.lekarz, lekarz, oddech(0.8));
    postac(context, gosc, NAMIOT.gosc, oddech(0), zdrowi() ? 0 : Math.sin(czas * 1.3) * 0.05);
    if (koza) postac(context, koza, NAMIOT.koza, oddech(2));
    if (wola()) wykrzyknik(context, plotno.x + 0.1, plotno.y - wysokosc / 2 - 0.2 + Math.sin(czas * 4) * 0.06);
  }

  function postac(context, svg, { x, y, w }, oddech, obrot = 0) {
    cien(context, x, y + w * 0.46, w * 0.3, 0.1);
    rysunki.rysuj(context, svg, x, y - (w * (oddech - 1)) / 2, w, w * oddech, { obrot });
  }

  function rysujSpacer(context, czas, inView) {
    const zdrowy = zdrowi();
    const obrazki = zdrowy ? swiat.zdrowe : swiat.zombie;
    const slowa = zdrowy ? swiat.napisy.zdrowe : swiat.napisy.zombie;
    SPACER.spacerowicze.forEach((_, numer) => {
      const { x, y, obrot, podskok, slowo } = spacerAt(numer, czas, { zdrowy });
      if (!inView(x, y)) return;
      cien(context, x, y + SPACER.w * 0.42, SPACER.w * 0.3, 0.09);
      rysunki.rysuj(context, obrazki[numer], x, y - podskok * 0.25, SPACER.w, SPACER.w, { obrot });
      if (slowo >= 0) dymek(context, slowa[slowo % slowa.length], x, y - SPACER.w * 0.72 - podskok * 0.25);
    });
  }

  function cien(context, x, y, rx, ry) {
    context.fillStyle = "rgba(59, 47, 74, 0.18)";
    context.beginPath();
    context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    context.fill();
  }

  // Dymek z krótkim słowem nad głową.
  function dymek(context, tekst, x, y) {
    context.save();
    context.translate(x, y);
    // Napis rysuje się w dużej skali: czcionki poniżej 1 px przeglądarki zaokrąglają.
    context.scale(1 / 40, 1 / 40);
    context.font = "600 14px Fredoka, system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    const w = context.measureText(tekst).width + 16;
    context.lineWidth = 2;
    context.strokeStyle = INK;
    context.fillStyle = "#ffffff";
    context.beginPath();
    context.roundRect(-w / 2, -12, w, 24, 11);
    context.fill();
    context.stroke();
    context.fillStyle = INK;
    context.fillText(tekst, 0, 1);
    context.restore();
  }

  function wykrzyknik(context, x, y) {
    context.save();
    context.translate(x, y);
    context.lineWidth = 0.07;
    context.strokeStyle = INK;
    context.fillStyle = "#ffd23f";
    context.beginPath();
    context.arc(0, 0, 0.27, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.fillStyle = INK;
    context.beginPath();
    context.roundRect(-0.045, -0.16, 0.09, 0.2, 0.04);
    context.arc(0, 0.12, 0.05, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
}
