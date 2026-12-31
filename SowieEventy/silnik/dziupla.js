// Sowie Eventy — strona Sowiej Dziupli (Analiza 15, rozdz. 7.6): gość na parapecie, karta sprawy na tablicy korkowej,
// znaczki na kartach gier z nieskończonym zadaniem i arkusz eventu (Teczka sprawy, Księga receptur): zlecenie, zadania,
// finał, nagrody. Napisy bierze z `fabula.slowa`, a finał (wybór winnego, sortowanie fiolek) podaje event — sceny.js.
// Dziupla (shared/dziupla/main.js) wczytuje ten moduł dopiero, gdy admin włączy event.
import { openSheet } from "../../shared/dziupla/sheet.js";
import { decorById } from "../../shared/dziupla/items.js";
import { normalizeDziupla, placeDecor } from "../../shared/dziupla/state.js";
import { lookState, selectLook } from "../../shared/meta/shop.js";
import { scenyEventu } from "../sceny.js";
import {
  brakujaceDodatku,
  brakujaceNagrody,
  czasNagrody,
  czyPowtorka,
  dopiszDodatku,
  dopiszNagrode,
  dopiszWskazowke,
  dopiszWynik,
  dzialajacyEvent,
  ileRozwiazanych,
  liczone,
  postepEdycji,
  postepZbioru,
  przyjmij,
  rozwiaz,
  stanSprawy,
  stolSesji,
  zapiszStol,
  zastosujPodglad,
} from "./stan.js";
import { STYLE, dolaczStyle, zbiorHtml } from "./zbiory.js";

/**
 * createGosc({ cloud, platform, academy, sound, bubble, onNagroda, now }) → { odswiez(), otworz(trigger), stan(), adres() }.
 * `sound(nazwa)` — dźwięk Dziupli, `bubble(tekst)` — dymek Sówki, `academy()` — Sowia Akademia (piórka za powtórkę),
 * `onNagroda()` — po dopisaniu nagród eventu (np. karta nowej gry) i po postawieniu nagrody w pokoju.
 */
export function createGosc({
  cloud,
  platform,
  academy = () => globalThis.SowieAcademy,
  sound = () => {},
  bubble = () => {},
  onNagroda = () => {},
  now = () => Date.now(),
}) {
  dolaczStyle(STYLE);
  const okno = document.createElement("button");
  okno.type = "button";
  okno.className = "se-okno";
  okno.dataset.eventOkno = "";
  const karta = document.createElement("button");
  karta.type = "button";
  karta.className = "se-karta";
  karta.dataset.eventKarta = "";
  okno.addEventListener("click", () => otworz(okno));
  karta.addEventListener("click", () => otworz(karta));

  let arkusz = null;
  let widok = "";
  let pokazany = "";
  let przywitany = "";
  let rysowane = "";
  // Sprzątanie po widoku arkusza (np. stojak z fiolkami w finale).
  let sprzatanie = null;

  function posprzataj() {
    const akcja = sprzatanie;
    sprzatanie = null;
    akcja?.();
  }

  // Wszystko o działającym evencie: { event, edycja, sprawa, postep, fabula, grafiki, final } albo null.
  function dane() {
    const dzialajacy = cloud?.isReady?.() ? dzialajacyEvent(cloud) : null;
    const sceny = dzialajacy && scenyEventu(dzialajacy.event.id);
    if (!sceny) return null;
    const { event, edycja } = dzialajacy;
    return {
      ...dzialajacy,
      ...sceny,
      sprawa: stanSprawy(event, cloud.profile(), edycja),
      postep: postepEdycji(cloud.profile(), event.id, edycja),
    };
  }

  const gra = (id) => platform?.GAME_REGISTRY?.find((entry) => entry.id === id);

  // Skończony dodatek: nagroda od razu, nawet gdy finał eventu jeszcze przed graczem.
  function rozliczDodatek({ event, sprawa }) {
    if (!sprawa.dodatek.komplet || !brakujaceDodatku(cloud.profile(), event).length) return;
    cloud.updateProfile((profil) => dopiszDodatku(profil, event, now()), { delayMs: 0 });
    onNagroda();
  }

  // Rozwiązana sprawa bez nagrody (np. zapis przerwany w połowie) — dopisuje ją, a za powtórkę piórka (raz na edycję).
  function rozliczNagrode({ event, edycja, sprawa, fabula }) {
    if (!sprawa.final) return;
    if (brakujaceNagrody(cloud.profile(), event).length) {
      cloud.updateProfile((profil) => dopiszNagrode(profil, event, sprawa.final), { delayMs: 0 });
      onNagroda();
    }
    if (czyPowtorka(cloud.profile(), event, sprawa.final))
      academy()?.award?.(
        `event:${event.id}:e${edycja}`,
        0,
        event.piorkaZaPowtorke,
        event.nazwa,
        fabula.slowa.rozwiazane,
      );
  }

  // ---------- Pokój ----------

  // Napis na karcie sprawy zależnie od postępu.
  function opisKarty({ event, sprawa, fabula: { slowa } }) {
    if (!sprawa.start) return [slowa.nowa, `${event.gosc} ${slowa.czeka}`];
    const { dodatek } = sprawa;
    // Dodatek, którego gracz jeszcze nie ruszył, jest nowością; po finale widać jego postęp.
    const nowosc = dodatek.wszystkie && !dodatek.ile ? slowa.nowosc : "";
    if (sprawa.final) {
      const wDodatku =
        dodatek.wszystkie && !dodatek.komplet ? `${slowa.dodatek}: ${dodatek.ile} z ${dodatek.wszystkie}` : "";
      return [slowa.rozwiazane, nowosc || wDodatku || event.nazwa];
    }
    if (sprawa.komplet) return slowa.komplet;
    return [`${slowa.postepKarty}: ${sprawa.ile} z ${sprawa.wszystkie}`, nowosc || event.nazwa];
  }

  // Znaczki (lupy) na kartach gier, w których czeka nieskończone zadanie.
  function oznaczGry(brakuje, svg = "", opis = "") {
    for (const card of document.querySelectorAll("[data-dz-cards] .game-card")) {
      card.querySelector(".se-znaczek")?.remove();
      const id = card.querySelector("[data-play]")?.dataset.play;
      if (!brakuje.some((wskazowka) => wskazowka.gra === id)) continue;
      const znaczek = document.createElement("span");
      znaczek.className = "se-znaczek";
      znaczek.innerHTML = `${svg}<span class="dz-visually-hidden">${opis}</span>`;
      card.append(znaczek);
    }
  }

  /** Rysuje gościa, kartę i znaczki według zapisu; bez eventu wszystko znika. */
  function odswiez() {
    const teraz = dane();
    if (!teraz) {
      okno.remove();
      karta.remove();
      oznaczGry([]);
      arkusz?.close();
      return;
    }
    const { event, edycja, sprawa, fabula, grafiki } = teraz;
    if (teraz.style) dolaczStyle(teraz.style);
    rozliczDodatek(teraz);
    rozliczNagrode(teraz);
    // Gość rysuje się raz; event, w którym gość się zmienia (np. odzyskuje ekwipunek), podaje `stanOkna`.
    const stanOkna = `${event.id}:${grafiki.stanOkna?.(sprawa) ?? ""}`;
    if (rysowane !== stanOkna) {
      okno.innerHTML = grafiki.oknoGoscia(sprawa);
      okno.dataset.eventOkno = event.id;
      rysowane = stanOkna;
    }
    okno.classList.toggle("is-nowa", !sprawa.start);
    okno.setAttribute("aria-label", `${event.gosc} — ${event.nazwa}`);
    if (!okno.isConnected) document.querySelector(".dz-wall")?.append(okno);
    const [tytul, opis] = opisKarty(teraz);
    karta.dataset.eventKarta = event.id;
    karta.innerHTML = `<span class="se-karta-lupa">${event.znajdzka.svg}</span><span><strong></strong><small></small></span>`;
    karta.querySelector("strong").textContent = tytul;
    karta.querySelector("small").textContent = opis;
    if (!karta.isConnected) document.querySelector("[data-dz-tasks]")?.after(karta);
    // Po finale zostają tylko zadania dodatku.
    const doZrobienia = sprawa.start ? sprawa.dostepne.filter((entry) => entry.dodatek || !sprawa.final) : [];
    oznaczGry(doZrobienia, event.znajdzka.svg, fabula.slowa.znaczek);
    if (!sprawa.start && przywitany !== `${event.id}:${edycja}`) {
      przywitany = `${event.id}:${edycja}`;
      bubble(fabula.dymek);
    }
    // Otwarta Teczka: nowa wskazówka z drugiego telefonu albo nowa edycja z panelu admina.
    if (arkusz && widok === "teczka" && pokazany !== klucz(teraz)) teczka();
  }

  // Co pokazuje arkusz: edycja, liczba zadań, finał i postęp zbiorów.
  const klucz = ({ event, edycja, sprawa, postep }) =>
    [
      edycja,
      sprawa.start,
      sprawa.ile,
      sprawa.dodatek.ile,
      sprawa.final,
      ...event.wskazowki.filter((entry) => entry.typ === "zbior").map((entry) => postepZbioru(entry, postep).zrobione),
    ].join("|");

  // ---------- Teczka sprawy (Księga receptur) ----------

  // Nowa treść arkusza: { scena (SVG), html, przyciski: [{ tekst, glowny, dane, klik }] }; fokus na głównym przycisku.
  function pokaz(nazwa, { html, przyciski = [] }) {
    posprzataj();
    widok = nazwa;
    arkusz.root.dataset.widok = nazwa;
    arkusz.body.innerHTML = `${html}<div class="se-przyciski"></div>`;
    const pasek = arkusz.body.querySelector(".se-przyciski");
    pasek.hidden = !przyciski.length;
    for (const { tekst, glowny = false, akcja, klik } of przyciski) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `se-przycisk${glowny ? " is-glowny" : ""}`;
      button.dataset.eventAkcja = akcja;
      button.textContent = tekst;
      button.addEventListener("click", klik);
      pasek.append(button);
    }
    arkusz.root.scrollTop = 0;
    (pasek.querySelector(".is-glowny") || arkusz.root.querySelector("[data-sheet-close]")).focus({
      preventScroll: true,
    });
  }

  // Rozmowa krok po kroku; po ostatniej kwestii pokazuje `koniec` (przyciski).
  function rozmowa(kwestie, koniec, numer = 0) {
    const { grafiki } = dane() || {};
    if (!grafiki) return;
    const { scena, kto, tekst } = kwestie[numer];
    const ostatnia = numer === kwestie.length - 1;
    pokaz("rozmowa", {
      html: `<div class="se-scena">${grafiki.scena(scena)}</div><p class="se-kwestia" role="status"><strong></strong><span></span></p>`,
      przyciski: ostatnia
        ? koniec
        : [{ tekst: "Dalej", glowny: true, akcja: "dalej", klik: () => rozmowa(kwestie, koniec, numer + 1) }],
    });
    arkusz.body.querySelector(".se-kwestia strong").textContent = kto;
    arkusz.body.querySelector(".se-kwestia span").textContent = tekst;
  }

  // Zlecenie: od drugiej edycji zaczyna się od „Myślałam, że to koniec”.
  function zlecenie({ event, edycja, fabula }) {
    const kwestie = edycja > 1 ? [fabula.powrot, ...fabula.zlecenie.slice(1)] : fabula.zlecenie;
    rozmowa(kwestie, [
      {
        tekst: fabula.przyjmij,
        glowny: true,
        akcja: "przyjmij",
        klik() {
          cloud.updateProfile((profil) => przyjmij(profil, event.id, edycja, now()), { delayMs: 0 });
          sound("hu-hu");
          bubble(fabula.dymekPrzyjeta);
          teczka();
          odswiez();
        },
      },
      { tekst: fabula.pozniej, akcja: "pozniej", klik: () => arkusz.close() },
    ]);
  }

  // Jeden dowód: znaleziony z rysunkiem i treścią albo puste miejsce z podpowiedzią i przyciskiem „Graj”. Event z listami
  // (`fabula.listy`) od początku pokazuje adresata i nazwę gry, a po doręczeniu — przycisk „Czytaj”.
  function dowodHtml(wskazowka, teraz) {
    const { grafiki, sprawa, postep, fabula } = teraz;
    const zbior = wskazowka.typ === "zbior" ? postepZbioru(wskazowka, postep) : null;
    // Wszystkie zadania w jednej grze: wiersz jak w jej oknie, a „Graj” jest jedno pod listą.
    if (zbior && fabula.slowa.graj) return zbiorHtml(wskazowka, zbior, grafiki);
    const { id, tytul, tresc, podpowiedz } = wskazowka;
    // Eliksir: „Graj” prowadzi do Sowich Fiolek, gdy gracz ma już przepis; wcześniej podpowiedź mówi, gdzie go szukać.
    if (wskazowka.typ === "eliksir" && !sprawa.znalezione.includes(wskazowka)) {
      const otwarty = sprawa.dostepne.includes(wskazowka);
      const fiolki = gra(wskazowka.gra);
      return `<li class="se-dowod" data-wskazowka="${id}"><span class="se-dowod-obraz" aria-hidden="true">${otwarty ? grafiki.DOWODY[id] : "?"}</span>
          <span class="se-dowod-opis"><strong>${tytul}</strong><span>${otwarty ? podpowiedz : wskazowka.najpierw}</span></span>${
            otwarty
              ? `<a class="se-graj" href="${fiolki?.path || "./"}" aria-label="Graj — ${fiolki?.name || ""}">Graj</a>`
              : ""
          }</li>`;
    }
    // Zadanie do zrobienia w Dziupli (`lowy`): najpierw wiersz gry, w której trzeba je znaleźć, potem przycisk do łowów.
    if (wskazowka.typ === "lowy" && !sprawa.znalezione.includes(wskazowka)) {
      if (!sprawa.dostepne.includes(wskazowka))
        return dowodHtml(
          teraz.event.wskazowki.find((entry) => entry.id === wskazowka.po[0]),
          teraz,
        );
      return `<li class="se-dowod is-lowy" data-wskazowka="${id}"><span class="se-dowod-obraz" aria-hidden="true">${grafiki.DOWODY[id]}</span>
          <span class="se-dowod-opis"><strong>${tytul}</strong><span>${fabula.slowa.czekaNaLowy}</span></span>
          <button type="button" class="se-graj" data-event-lowy="${id}" aria-label="${fabula.slowa.lowy} — ${tytul}">${fabula.slowa.lowy}</button></li>`;
    }
    // Przygoda przy stole w Dziupli (`sesja`): zamknięta mówi, czego jeszcze brakuje, rozegraną można powtórzyć, a zaczętą —
    // dokończyć od miejsca, w którym gracz wstał od stołu.
    if (wskazowka.typ === "sesja") {
      const rozegrana = sprawa.znalezione.includes(wskazowka);
      const otwarta = rozegrana || sprawa.dostepne.includes(wskazowka);
      const stol = stolSesji(postep, id);
      const przycisk = stol.gra
        ? fabula.slowa.sesjaDalej
        : rozegrana
          ? fabula.slowa.sesjaJeszczeRaz
          : fabula.slowa.sesja;
      return `<li class="se-dowod is-sesja${rozegrana ? " is-znaleziony" : otwarta ? " is-otwarta" : ""}" data-wskazowka="${id}"><span class="se-dowod-obraz" aria-hidden="true">${otwarta ? grafiki.DOWODY[id] : "?"}</span>
          <span class="se-dowod-opis"><strong>${tytul}</strong>${rozegrana ? grafiki.wynikSesji(postep.wyniki[id], { wskazowka, poznane: stol.poznane }) : ""}<span>${rozegrana ? tresc : otwarta ? fabula.slowa.czekaSesja : podpowiedz}</span></span>${
            otwarta
              ? `<button type="button" class="se-graj" data-event-sesja="${id}" aria-label="${przycisk} — ${tytul}">${przycisk}</button>`
              : ""
          }</li>`;
    }
    // Ślad albo zasadzka: co to było, wiadomo dopiero po zbadaniu.
    if ((wskazowka.typ === "slad" || wskazowka.typ === "zasadzka") && !sprawa.znalezione.includes(wskazowka))
      return `<li class="se-dowod" data-wskazowka="${id}"><span class="se-dowod-obraz" aria-hidden="true">?</span>
          <span class="se-dowod-opis"><strong>${fabula.slowa[wskazowka.typ]}</strong><span>${podpowiedz}</span></span></li>`;
    // Nocna warta albo badanie: wszystko dzieje się w jednym miejscu, więc „Graj” jest jedno pod listą. Zadanie, na które
    // jeszcze nie pora, ma znak zapytania.
    if ((wskazowka.typ === "warta" || wskazowka.typ === "badanie") && !sprawa.znalezione.includes(wskazowka)) {
      const otwarte = sprawa.dostepne.includes(wskazowka);
      return `<li class="se-dowod" data-wskazowka="${id}"><span class="se-dowod-obraz" aria-hidden="true">${otwarte ? grafiki.DOWODY[id] : "?"}</span>
          <span class="se-dowod-opis"><strong>${tytul}</strong><span>${otwarte ? podpowiedz : fabula.slowa.potem}</span></span></li>`;
    }
    // Skrzynka, której gracz jeszcze nie znalazł: zawartość jest niespodzianką.
    if (wskazowka.typ === "skrzynka" && !sprawa.znalezione.includes(wskazowka))
      return `<li class="se-dowod" data-wskazowka="${id}"><span class="se-dowod-obraz">${teraz.event.znajdzka.svg}</span>
          <span class="se-dowod-opis"><strong>${fabula.slowa.skrzynka}</strong><span>${podpowiedz}</span></span></li>`;
    const game = gra(wskazowka.gra);
    const { listy } = fabula;
    if (sprawa.znalezione.includes(wskazowka))
      return `<li class="se-dowod is-znaleziony" data-wskazowka="${id}"><span class="se-dowod-obraz">${grafiki.DOWODY[id] || ""}</span>
          <span class="se-dowod-opis"><strong>${tytul}</strong><span>${tresc}</span></span>${
            listy?.[id]
              ? `<button type="button" class="se-graj" data-event-list="${id}" aria-label="${fabula.slowa.czytaj} — ${tytul}">${fabula.slowa.czytaj}</button>`
              : ""
          }</li>`;
    const ile = zbior?.zrobione ? ` <strong class="se-ile">${zbior.zrobione} z ${zbior.cel}</strong>` : "";
    return `<li class="se-dowod" data-wskazowka="${id}"><span class="se-dowod-obraz" aria-hidden="true">${listy ? grafiki.DOWODY[id] : "?"}</span>
          <span class="se-dowod-opis"><strong>${listy ? tytul : game?.name || ""}</strong>${listy ? `<small>${game?.name || ""}</small>` : ""}<span>${podpowiedz}${ile}</span></span>
          <a class="se-graj" href="${game?.path || "./"}" aria-label="Graj — ${game?.name || ""}">Graj</a></li>`;
  }

  // Doręczony list na papierze: nagłówek, treść, podpis i odpowiedź adresata.
  function przeczytaj(id) {
    const { event, fabula, grafiki } = dane() || {};
    const wskazowka = event?.wskazowki.find((entry) => entry.id === id);
    const list = fabula?.listy?.[id];
    if (!wskazowka || !list) return;
    sound("szelest");
    pokaz("list", {
      html: `<article class="se-list" data-event-czytany="${id}"><h3>${list.do}</h3><p>${list.tekst}</p><p class="se-list-podpis">${list.od}</p></article>
        <section class="se-list-odpowiedz"><span class="se-dowod-obraz">${grafiki.DOWODY[id]}</span><p><strong>${wskazowka.tytul}</strong><span>${wskazowka.tresc}</span></p></section>`,
      przyciski: [{ tekst: fabula.slowa.wroc, glowny: true, akcja: "wroc", klik: () => teczka(id) }],
    });
  }

  // Po pokazaniu listy zadań: przyciski „Czytaj” i fokus na liście, z którego gracz wrócił.
  function podlaczListy(wrocony = "") {
    for (const button of arkusz.body.querySelectorAll("[data-event-lowy]"))
      button.addEventListener("click", () => lowy(button.dataset.eventLowy));
    for (const button of arkusz.body.querySelectorAll("[data-event-sesja]"))
      button.addEventListener("click", () => sesja(button.dataset.eventSesja));
    for (const button of arkusz.body.querySelectorAll("[data-event-list]"))
      button.addEventListener("click", () => przeczytaj(button.dataset.eventList));
    if (wrocony) arkusz.body.querySelector(`[data-event-list="${wrocony}"], [data-event-sesja="${wrocony}"]`)?.focus();
  }

  // Zadanie rodzaju `lowy`: robi się je w arkuszu, a okno podaje event (sceny.js, pole `lowy`). `zlapane()` zapisuje od razu.
  function lowy(id) {
    const teraz = dane();
    const wskazowka = teraz?.sprawa.dostepne.find((entry) => entry.id === id);
    if (!wskazowka) return;
    teraz.lowy(arkusz.body, teraz, wskazowka, {
      sound,
      pokaz,
      zlapane() {
        cloud.updateProfile((profil) => dopiszWskazowke(profil, teraz.event.id, teraz.edycja, id, now()), {
          delayMs: 0,
        });
        odswiez();
      },
      wroc: () => teczka(),
      poWidoku(akcja) {
        sprzatanie = akcja;
      },
    });
  }

  // Zadanie rodzaju `sesja`: okno podaje event (sceny.js, pole `sesja`). `koniec(wynik)` zapisuje od razu, także powtórkę.
  // `stol` — zaczęta przygoda i poznane sceny, a `zapamietaj({ gra, poznane })` zapisuje je po każdej scenie.
  function sesja(id) {
    const teraz = dane();
    const wskazowka = teraz && [...teraz.sprawa.dostepne, ...teraz.sprawa.znalezione].find((entry) => entry.id === id);
    if (wskazowka?.typ !== "sesja") return;
    const { event, edycja } = teraz;
    teraz.sesja(arkusz.body, teraz, wskazowka, {
      sound,
      pokaz,
      rozegrana: teraz.sprawa.znalezione.includes(wskazowka),
      stol: stolSesji(teraz.postep, id),
      zapamietaj(stol) {
        cloud.updateProfile((profil) => zapiszStol(profil, event.id, edycja, id, stol, now()), { delayMs: 300 });
      },
      koniec(wynik) {
        cloud.updateProfile(
          (profil) => {
            dopiszWskazowke(profil, event.id, edycja, id, now());
            dopiszWynik(profil, event.id, edycja, id, wynik);
            zapiszStol(profil, event.id, edycja, id, {}, now());
          },
          { delayMs: 0 },
        );
        odswiez();
      },
      wroc: () => teczka(id),
      poWidoku(akcja) {
        sprzatanie = akcja;
      },
    });
  }

  // Lista zadań; event z częściami (`fabula.rozdzialy`) pokazuje je pod nagłówkami, a część jeszcze zamkniętą — jednym zdaniem.
  // `opis` części to zdanie pod nagłówkiem (np. że to dodatek).
  function listaHtml(teraz) {
    const { event, sprawa, fabula } = teraz;
    const lista = (wskazowki) =>
      `<ul class="se-dowody">${wskazowki.map((wskazowka) => dowodHtml(wskazowka, teraz)).join("")}</ul>`;
    if (!fabula.rozdzialy) return lista(liczone(event.wskazowki));
    return fabula.rozdzialy
      .map(({ tytul, zadania, czeka, opis = "" }) => {
        const wskazowki = event.wskazowki.filter((entry) => zadania.includes(entry.id));
        const otwarty = wskazowki.some((entry) => sprawa.znalezione.includes(entry) || sprawa.dostepne.includes(entry));
        return `<section class="se-rozdzial" data-rozdzial="${zadania[0]}"><h3>${tytul}</h3>${opis ? `<p>${opis}</p>` : ""}${otwarty ? lista(wskazowki) : `<p>${czeka}</p>`}</section>`;
      })
      .join("");
  }

  // Nagroda za skończony dodatek nad listą: { html, przyciski } — rysunek, zdanie i przycisk, który stawia ozdobę w pokoju.
  function nagrodaDodatku({ event, sprawa, fabula, grafiki }) {
    const nagroda = event.nagrodyDodatku?.find((entry) => entry.startsWith("ozdoba:"));
    if (!sprawa.dodatek.komplet || !nagroda || !czasNagrody(cloud.profile(), nagroda))
      return { html: "", przyciski: [] };
    const ozdoba = decorById(nagroda.slice(7));
    return {
      html: `<section class="se-nagroda" data-event-dodatek><span class="se-nagroda-obraz">${grafiki.nagrodaDodatku()}</span><p>${fabula.nagrodaDodatku}</p></section>`,
      przyciski: postaw(ozdoba, fabula.postawDodatek, "postaw-dodatek"),
    };
  }

  // Przycisk, który stawia ozdobę z nagrody w pokoju; pusta lista, gdy już tam stoi.
  function postaw(ozdoba, tekst, akcja) {
    if (!ozdoba || normalizeDziupla(cloud.profile().dziupla).placed[ozdoba.slot] === ozdoba.id) return [];
    return [
      {
        tekst,
        akcja,
        klik() {
          cloud.updateProfile((profil) => placeDecor(profil, ozdoba.slot, ozdoba.id), { delayMs: 0 });
          sound("zakup");
          onNagroda();
          teczka();
        },
      },
    ];
  }

  // Lista zadań: postęp, przy komplecie finał eventu, po rozwiązaniu pieczątka i nagroda. `wrocony` — zadanie, z którego
  // listu gracz właśnie wrócił.
  function teczka(wrocony = "") {
    const teraz = dane();
    if (!teraz || !arkusz) return;
    const { sprawa, fabula, final } = teraz;
    pokazany = klucz(teraz);
    if (sprawa.final) {
      rozwiazana(teraz);
      podlaczListy(wrocony);
      return;
    }
    const gora = sprawa.komplet
      ? final.wybor(teraz)
      : `<p class="se-postep">${fabula.slowa.postep}: <strong>${sprawa.ile} z ${sprawa.wszystkie}</strong><span>${sprawa.ile ? "" : fabula.poPrzyjeciu}</span></p>`;
    // Gdy wszystkie zadania są w jednej grze — jeden przycisk „Graj” pod listą.
    // (eliksir ma własne „Graj” w swoim wierszu).
    const nastepne = sprawa.dostepne.find((entry) => entry.typ !== "eliksir");
    const cel = fabula.slowa.graj && nastepne ? gra(nastepne.gra) : null;
    const dodatek = nagrodaDodatku(teraz);
    pokaz("teczka", {
      html: `${gora}${dodatek.html}${teraz.grafiki.nadLista?.(teraz) || ""}${listaHtml(teraz)}`,
      przyciski: cel
        ? [{ tekst: fabula.slowa.graj, glowny: true, akcja: "graj", klik: () => location.assign(cel.path) }]
        : dodatek.przyciski,
    });
    if (dodatek.przyciski.length)
      arkusz.body.querySelector("[data-event-dodatek]").after(arkusz.body.querySelector(".se-przyciski"));
    if (sprawa.komplet)
      final.podlacz(arkusz.body, teraz, {
        sound,
        rozmowa,
        pokaz,
        zakoncz: () => zakoncz(teraz),
        // Funkcja wołana, gdy arkusz pokaże coś innego albo się zamknie.
        poWidoku(akcja) {
          sprzatanie = akcja;
        },
      });
    podlaczListy(wrocony);
  }

  // Finał udany: najpierw zapis rozwiązania z nagrodami, potem ostatnia rozmowa.
  function zakoncz({ event, edycja, fabula }) {
    cloud.updateProfile((profil) => rozwiaz(profil, event, edycja, now()), { delayMs: 0 });
    onNagroda();
    sound("rekord");
    odswiez();
    finalSprawy(fabula);
  }

  const finalSprawy = (fabula) =>
    rozmowa(fabula.final, [{ tekst: fabula.slowa.zamknij, glowny: true, akcja: "koniec", klik: () => teczka() }]);

  // Rozwiązana sprawa: pieczątka, nagrody (nowa gra, strój do założenia), dowody i finał do obejrzenia jeszcze raz.
  function rozwiazana(teraz) {
    const { event, sprawa, fabula, grafiki } = teraz;
    const powtorka = czyPowtorka(cloud.profile(), event, sprawa.final);
    const stroj = event.nagrody.find((nagroda) => nagroda.startsWith("skorka:"));
    const zalozony = lookState(cloud.profile()).skorka === stroj;
    const nowaGra = gra(event.nagrody.find((nagroda) => nagroda.startsWith("gra:"))?.slice(4));
    // Nowa ozdoba do pokoju (`ozdoba:<id>`): przycisk stawia ją od razu, a potem można ją zmieniać w Dekoratorze.
    const ozdoba = decorById(event.nagrody.find((nagroda) => nagroda.startsWith("ozdoba:"))?.slice(7));
    const dodatek = nagrodaDodatku(teraz);
    // Nowa postać na wyprawy (`klasa:…`), nowy strach na wróble (`strach:…`) albo lokator (`lokator:…`) — czekają na Farmie.
    const farma = event.nagrody.some((nagroda) => /^(klasa|strach|lokator):/.test(nagroda)) ? gra("farma") : null;
    pokaz("teczka", {
      html: `<div class="se-pieczatka" role="img" aria-label="${fabula.slowa.rozwiazane}">${grafiki.pieczatka(ileRozwiazanych(cloud.profile(), event.id))}</div>
        <section class="se-nagroda"><span class="se-nagroda-obraz">${grafiki.portret("zadowolona")}</span>
          <p><span>${powtorka ? `${fabula.nagrodaPowtorka} Do tego ${event.piorkaZaPowtorke} piórek.` : fabula.nagroda}</span>
          <strong data-event-stroj role="status">${zalozony ? fabula.zalozony : ""}</strong></p></section>
        ${dodatek.html}${listaHtml(teraz)}`,
      przyciski: [
        ...(nowaGra
          ? [{ tekst: fabula.zagraj, glowny: true, akcja: "zagraj", klik: () => location.assign(nowaGra.path) }]
          : []),
        ...(zalozony
          ? []
          : [
              {
                tekst: fabula.zaloz,
                glowny: !nowaGra,
                akcja: "zaloz",
                klik() {
                  selectLook("skorka", stroj, { cloud });
                  sound("zakup");
                  teczka();
                },
              },
            ]),
        ...postaw(ozdoba, fabula.postaw, "postaw"),
        ...dodatek.przyciski,
        ...(farma ? [{ tekst: fabula.naWyprawe, akcja: "wyprawa", klik: () => location.assign(farma.path) }] : []),
        { tekst: fabula.slowa.finalJeszczeRaz, akcja: "final", klik: () => finalSprawy(fabula) },
      ],
    });
    // Przyciski nad listą zadań, żeby „Załóż teraz” i „Zagraj teraz” było widać bez przewijania.
    arkusz.body.querySelector(".se-nagroda").after(arkusz.body.querySelector(".se-przyciski"));
  }

  /** Otwiera arkusz eventu: zlecenie (sprawa nieprzyjęta) albo lista zadań. */
  function otworz(trigger = null) {
    const teraz = dane();
    if (!teraz || arkusz) return;
    arkusz = openSheet({
      title: teraz.event.nazwa,
      name: teraz.fabula.slowa.arkusz,
      className: `se-arkusz se-${teraz.event.id}`,
      trigger,
      onClose() {
        posprzataj();
        arkusz = null;
        widok = "";
      },
    });
    if (teraz.sprawa.start) teczka();
    else zlecenie(teraz);
  }

  zastosujPodglad(cloud, now());
  odswiez();
  cloud?.eventy?.onZmiana?.(odswiez);
  cloud?.onProfileReload?.(odswiez);
  return Object.freeze({
    odswiez,
    otworz,
    stan: () => dane()?.sprawa || null,
    // Nazwa arkusza w adresie Dziupli (`index.html#sledztwo`, `index.html#receptury`).
    adres: () => dane()?.fabula.slowa.arkusz || "",
  });
}
