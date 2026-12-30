// Sowia Farma — portal Sowiego Eventu „Sowiedźmin i Potwór z Grządek” (Analiza 21) na płótnie i w sterowaniu: pierwsza scena,
// kręcący się portal, Sowiedźmin, rzeczy z własnymi rysunkami (także na dachu), trop raciczek, Leszy pod płotem, oblizane
// grządki i przycisk amuletu. Miejsca i obliczenia: world/event-portal.js i world/event-crates.js. Rysunki i napisy wczytuje
// z eventu (`event.swiat()`) dopiero, gdy event trwa; bez eventu ten moduł nic nie robi.
import { createRysunki } from "../../SowieEventy/silnik/rysunki.js";
import { TRAIL_TILES, cratePlace, roofCrateAt } from "../world/event-crates.js";
import {
  BAIT_SPOT,
  HICCUPS,
  LESZY_SPOT,
  PORTAL,
  PORTAL_FROM_DAY,
  amuletPower,
  hiccup,
  introAt,
  lickedTiles,
  nearestClue,
  onPortal,
} from "../world/event-portal.js";
import { areaTileWorld } from "../world/tilemap.js";

/** Ile sekund amulet pokazuje ślady na złoto. */
export const AMULET_TIME = 6;
const CLUE_SIZE = 0.95;
const INK = "#3b2f4a";
// Odpowiedź na stuknięcie wyprzedza napisy, które czekają w kolejce.
const OD_RAZU = Object.freeze({ priority: 2 });

/**
 * createEventPortal(host): `tropy` — `createTropy()` gry, `scene()`, `state()`, `owl` — sterowanie Sówką, `crates()` — rzeczy na
 * scenie (`cratesOn`), `skrzynki()` — wszystkie leżące rzeczy, `forestOpen()`, `stage` — ramka z płótnem (tu jest
 * przycisk amuletu), `show` — okno Farmy, `sheetOpen()`, `play`, `toast`, `burst(kind, x, y)`, `joy()`, `setTarget(kafelek | null)`,
 * `przejdz(id)` — do Dziupli albo innej gry, `refresh()`, `markDirty()`, `reducedMotion()`.
 */
export function createEventPortal(host) {
  const { tropy, owl, stage, toast, play, markDirty } = host;
  const rysunki = createRysunki({ gotowe: markDirty });
  // { event, edycja, sprawa } działającego eventu z portalem albo null; `swiat` — jego rysunki i napisy.
  let portal = null;
  let swiat = null;
  // Sowiedźmin z tym, co gracz już znalazł (tekst SVG — liczony raz na zmianę, nie co klatkę).
  let gosc = "";
  let wczytywany = "";
  // Pierwsza scena: czas od początku albo null; `byla` — już pokazana w tym otwarciu strony.
  let scena = null;
  let byla = false;
  let zapowiedz = false;
  // Trop: ile odcisków gracz już obejrzał (nie zapisujemy — po wczytaniu strony trop zaczyna się od początku).
  let krok = 0;
  let swiatlo = 0;
  let moc = -1;

  const amulet = document.createElement("button");
  amulet.type = "button";
  amulet.className = "farma-amulet";
  amulet.dataset.amulet = "0";
  amulet.hidden = true;
  amulet.addEventListener("click", () => zaswiec());
  stage.append(amulet);

  const widac = () => Boolean(portal && swiat) && (portal.sprawa.start || host.state().day >= PORTAL_FROM_DAY);
  const naFarmie = () => widac() && host.scene().kind === "farma";
  const otwarte = (typ) => Boolean(portal?.sprawa.start) && portal.sprawa.dostepne.some((entry) => entry.typ === typ);
  const slady = () => host.crates().filter((crate) => crate.slad);
  const lezy = (id) => host.skrzynki().some((crate) => crate.id === id);
  const naTropie = () => otwarte("slad") && ["farma", "miasto", "las"].includes(host.scene().kind);

  // Czy Sowiedźmin ma coś nowego do powiedzenia (wykrzyknik nad głową).
  const wola = () => {
    const { start, komplet, dostepne, znalezione } = portal.sprawa;
    if (!start || komplet) return true;
    if (dostepne.some((entry) => entry.typ === "zasadzka")) return true;
    return otwarte("slad") && !znalezione.some((entry) => entry.typ === "slad");
  };

  /** Po każdej zmianie eventu, sceny albo licznika: czy portal stoi, rysunki eventu i przycisk amuletu. */
  function odswiez() {
    const teraz = tropy.portal();
    portal = teraz?.event.portal === true ? teraz : null;
    if (!portal) {
      swiat = null;
      wczytywany = "";
      scena = null;
      byla = false;
      zapowiedz = false;
      krok = 0;
      swiatlo = 0;
    } else if (wczytywany !== portal.event.id) {
      const { id } = portal.event;
      wczytywany = id;
      Promise.resolve(portal.event.swiat?.())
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
    if (portal?.sprawa.start) scena = null;
    gosc = portal && swiat ? swiat.gosc(portal.sprawa) : "";
    amulet.hidden = !swiat || !naTropie();
    if (!amulet.hidden && !amulet.firstChild) {
      amulet.innerHTML = portal.event.znajdzka.svg;
      amulet.setAttribute("aria-label", swiat.napisy.amulet);
    }
    moc = -1;
  }

  // Stuknięty amulet: ślady na scenie świecą na złoto, a napis mówi, w którą stronę lecieć.
  function zaswiec() {
    if (!swiat) return;
    const { napisy } = swiat;
    const blisko = nearestClue(owl.state(), slady());
    play("krysztal", { volume: 0.4, pitch: 0.8 });
    if (blisko) {
      swiatlo = AMULET_TIME;
      const strony = blisko.strony.map((strona) => napisy.strony[strona]);
      toast(strony.length ? `${napisy.daleko} ${strony.join(" i ")}.` : napisy.blisko, OD_RAZU);
    } else {
      const gdzie = host
        .skrzynki()
        .filter((crate) => crate.slad)
        .map((crate) => cratePlace(crate, { forest: host.forestOpen() }))[0];
      toast(napisy.gdzieIndziej[gdzie] || napisy.cisza, OD_RAZU);
    }
    markDirty();
  }

  // Okno przy portalu albo Księga Potworów z jednym śladem (`slad`) — wczytywane po stuknięciu.
  function okno(slad = null) {
    if (!portal) return;
    if (!slad) play("czkawka", { volume: 0.5, pitch: 0.7 });
    const { event } = portal;
    import("../../SowieEventy/silnik/zbiory.js")
      .then(({ pokazOkno }) =>
        pokazOkno(event, {
          show: host.show,
          tropy,
          play,
          slad,
          skrzynki: () =>
            host.skrzynki().map((crate) => ({ ...crate, miejsce: cratePlace(crate, { forest: host.forestOpen() }) })),
          przejdz: host.przejdz,
        }),
      )
      .catch(() => toast("Portal czka. Spróbuj jeszcze raz."));
  }

  // Podniesienie rzeczy: ekwipunek od razu do torby, ślad do Księgi, trop prowadzi odcisk po odcisku.
  function wez(crate, miejsce = crate) {
    if (crate.trop !== undefined && crate.trop < TRAIL_TILES.length - 1) {
      toast(swiat?.napisy.odcisk[crate.trop] || "", OD_RAZU);
      krok = crate.trop + 1;
      play("tupot", { volume: 0.5, pitch: 1.2 });
      host.burst("dig", crate.x, crate.y);
      markDirty();
      return true;
    }
    if (crate.slad) {
      play("gwiazdka", { volume: 0.4 });
      okno(crate.id);
      return true;
    }
    if (!tropy.znajdz(crate.id)) return false;
    if (crate.dach && swiat) toast(swiat.napisy.dach);
    host.burst("harvest", miejsce.x, miejsce.y);
    host.joy();
    host.refresh();
    return true;
  }

  return Object.freeze({
    odswiez,
    wez,
    /** Czy rzeczy eventu rysuje ten moduł (każda ma własny rysunek), a nie wspólna znajdźka. */
    rysujeRzeczy: () => Boolean(portal),
    /** Numer następnego odcisku tropu (opcja `krok` dla `cratesOn`). */
    krok: () => krok,

    /** Stuknięcie kafelka: portal, Sowiedźmin albo rzecz na dachu. → true, gdy Sówka już leci (reszta nic nie robi). */
    stuknij(x, y) {
      const scene = host.scene();
      if (widac() && onPortal(scene, x, y)) {
        const [sx, sy] = PORTAL.stand;
        host.setTarget({ x, y });
        owl.flyTo(sx, sy, () => {
          host.setTarget(null);
          okno();
        });
        return true;
      }
      const crate = portal && roofCrateAt(scene, host.skrzynki(), x, y, { forest: host.forestOpen(), krok });
      if (!crate) return false;
      const [dx, dy] = crate.dach;
      host.setTarget({ x: dx, y: dy });
      owl.flyTo(dx, dy, () => {
        host.setTarget(null);
        wez(crate, { x: dx, y: dy });
        owl.flyTo(crate.x, crate.y);
      });
      return true;
    },

    /** Czynność na kafelku (Spacja przed Sówką): portal. → czy tu był. */
    akcja(x, y) {
      if (!widac() || !onPortal(host.scene(), x, y)) return false;
      okno();
      return true;
    },

    /** Czy coś się tu rusza samo (portal, blask amuletu, machający Leszy). */
    animowany: () => naFarmie() || (swiatlo > 0 && slady().length > 0),
    /** Pierwsza scena trwa — pełna płynność. */
    gra: () => scena !== null,

    /** Krok czasu gry `dt`; `widoczny` — czy portal jest w kadrze i nie zasłania go okno. */
    krokCzasu(dt, { widoczny = false } = {}) {
      if (!portal || !swiat) return;
      if (swiatlo > 0) {
        swiatlo = Math.max(0, swiatlo - dt);
        markDirty();
      }
      if (!amulet.hidden) {
        const teraz = amuletPower(owl.state(), slady());
        if (teraz !== moc) {
          moc = teraz;
          amulet.dataset.amulet = String(teraz);
        }
      }
      if (portal.sprawa.start || !naFarmie()) return;
      if (!zapowiedz && !host.sheetOpen()) {
        zapowiedz = true;
        toast(swiat.napisy.czka);
      }
      if (byla) return;
      if (host.reducedMotion()) {
        byla = true;
        return;
      }
      if (scena === null) {
        if (widoczny) scena = 0;
        return;
      }
      const przed = scena;
      scena += dt;
      if (HICCUPS.some((od) => przed < od && scena >= od)) play("czkawka", { volume: 0.6, pitch: 0.7 });
      const klatka = introAt(scena);
      if (klatka.stoi && !introAt(przed).stoi) play("hu-hu", { volume: 0.5, pitch: 0.8 });
      if (klatka.koniec) {
        scena = null;
        byla = true;
        toast(swiat.napisy.wypadl);
      }
    },

    /** Rzeczy na ziemi, portal, Leszy i oblizane grządki — nad ziemią, pod Sówką. */
    rysuj(context, { time = 0, inView = () => true } = {}) {
      if (!portal || !swiat) return;
      const czas = host.reducedMotion() ? 0 : time;
      const scene = host.scene();
      const { rzeczy } = swiat;
      const maSlady = otwarte("slad");
      if (scene.kind === "farma" && maSlady) {
        rysujOblizane(context, czas);
        if (lezy("raciczka")) rysunki.rysuj(context, rzeczy.salata, BAIT_SPOT.x, BAIT_SPOT.y, BAIT_SPOT.w);
        if (lezy("trop")) {
          for (let numer = 0; numer < krok; numer += 1) {
            const [x, y] = TRAIL_TILES[numer];
            rysunki.rysuj(context, rzeczy.trop, x + 0.5, y + 0.5, 0.8, 0.8, { krycie: 0.45 });
          }
          const { x, y, w } = LESZY_SPOT;
          rysunki.rysuj(context, swiat.leszy, x, y, w, w, { obrot: Math.sin(czas * 2.4) * 0.05 });
        }
      }
      for (const crate of host.crates()) {
        const [x, y] = crate.dach || [crate.x, crate.y];
        if (!inView(x, y)) continue;
        // Ekwipunek błyszczy od razu; ślady widać słabiej, dopóki nie świeci amulet.
        const puls = 0.8 + Math.sin(czas * 3) * 0.2;
        const obraz = crate.trop !== undefined ? rzeczy.trop : rzeczy[crate.id];
        rysunki.rysuj(context, obraz, x + 0.5, y + 0.5, CLUE_SIZE, CLUE_SIZE, {
          poswiata: crate.slad ? 0.3 : puls,
          obrot: crate.dach ? Math.sin(czas * 3) * 0.12 : 0,
        });
      }
      if (naFarmie()) rysujPortal(context, czas);
    },

    /** Światło amuletu nad wszystkim: przygaszony świat i złote ślady. */
    nakladka(context, rect, { time = 0 } = {}) {
      if (!(swiatlo > 0) || !swiat) return;
      const sila = Math.min(1, swiatlo / 0.6, (AMULET_TIME - swiatlo) / 0.3 + 0.2);
      context.fillStyle = `rgba(62, 58, 84, ${0.42 * sila})`;
      context.fillRect(rect.x - 1, rect.y - 1, rect.w + 2, rect.h + 2);
      const puls = host.reducedMotion() ? 0 : Math.sin(time * 5) * 0.08;
      for (const crate of slady()) {
        const obraz = crate.trop !== undefined ? swiat.rzeczy.trop : swiat.rzeczy[crate.id];
        const bok = CLUE_SIZE * (1.25 + puls);
        rysunki.rysuj(context, obraz, crate.x + 0.5, crate.y + 0.5, bok, bok, { poswiata: sila });
      }
    },

    /** Stan do testów w przeglądarce. */
    stan: () => ({
      widac: widac(),
      gotowy: Boolean(swiat),
      scena,
      krok,
      swiatlo,
      moc,
      amulet: !amulet.hidden,
      rysunki: rysunki.ile(),
      wykrzyknik: widac() && wola(),
    }),
    /** Pomija pierwszą scenę (testy). */
    pominScene() {
      scena = null;
      byla = true;
      markDirty();
    },
  });

  function rysujPortal(context, czas) {
    const klatka = scena !== null ? introAt(scena) : null;
    const stoi = klatka ? klatka.stoi : byla || portal.sprawa.start || host.reducedMotion();
    const skala = klatka ? klatka.portal : stoi ? 1 : 0;
    if (!skala) return;
    const { x, y, w, h } = PORTAL.wir;
    // W spokoju portal czka co kilka sekund, jak w pierwszej scenie.
    const podskok = klatka ? hiccup(scena) : hiccup((czas % 9) + 0.6) * 0.5;
    context.fillStyle = "rgba(59, 47, 74, 0.18)";
    context.beginPath();
    context.ellipse(x, y + h / 2 + 0.05, (w / 2) * skala, 0.16, 0, 0, Math.PI * 2);
    context.fill();
    const wysokosc = h * skala * (1 + podskok * 0.18);
    rysunki.rysuj(context, swiat.wir, x, y, wysokosc, wysokosc, {
      obrot: czas * 1.4,
      sciesnij: (w / h) * (1 + podskok * 0.25),
    });
    for (const rzecz of klatka?.rzeczy || [])
      rysunki.rysuj(context, swiat.wypada[rzecz.id], rzecz.x, rzecz.y, rzecz.w, rzecz.w, { obrot: rzecz.obrot });
    if (!stoi) return;
    const miejsce = PORTAL.gosc;
    const oddech = Math.sin(czas * 2) * 0.02;
    rysunki.rysuj(context, gosc, miejsce.x, miejsce.y - oddech / 2, miejsce.w, miejsce.w * (1 + oddech));
    if (wola() && !klatka) rysujWykrzyknik(context, miejsce.x + 0.55, miejsce.y - 0.95 + Math.sin(czas * 4) * 0.06);
  }

  // Dymek z wykrzyknikiem: Sowiedźmin ma coś do powiedzenia.
  function rysujWykrzyknik(context, x, y) {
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

  // Oblizana grządka: połysk, kropla i dwa błyski nad rośliną.
  function rysujOblizane(context, czas) {
    const state = host.state();
    for (const index of lickedTiles(state)) {
      const tile = areaTileWorld(host.scene(), state, "pole", index);
      if (!tile) continue;
      const { x, y } = tile;
      const blysk = 0.55 + Math.sin(czas * 2 + index) * 0.25;
      context.save();
      context.lineCap = "round";
      context.lineWidth = 0.07;
      context.strokeStyle = `rgba(255, 255, 255, ${blysk})`;
      context.beginPath();
      context.arc(x + 0.5, y + 0.55, 0.36, Math.PI * 1.1, Math.PI * 1.55);
      context.stroke();
      context.fillStyle = "#8fd3ff";
      context.strokeStyle = INK;
      context.lineWidth = 0.035;
      context.beginPath();
      context.moveTo(x + 0.8, y + 0.42);
      context.quadraticCurveTo(x + 0.95, y + 0.64, x + 0.8, y + 0.68);
      context.quadraticCurveTo(x + 0.65, y + 0.64, x + 0.8, y + 0.42);
      context.fill();
      context.stroke();
      context.restore();
    }
  }
}
