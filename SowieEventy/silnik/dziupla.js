// Sowie Eventy — strona Sowiej Dziupli (Analiza 15, rozdz. 7.6): gość na parapecie, karta sprawy na tablicy korkowej,
// lupy na kartach gier z nieznalezioną wskazówką i Teczka sprawy (arkusz): zlecenie, dowody, wybór winnego, finał,
// nagroda. Dziupla (shared/dziupla/main.js) wczytuje ten moduł dopiero, gdy admin włączy event.
import { openSheet } from "../../shared/dziupla/sheet.js";
import { lookState, selectLook } from "../../shared/meta/shop.js";
import { scenyEventu } from "../sceny.js";
import {
  czasNagrody,
  dopiszNagrode,
  dzialajacyEvent,
  ileRozwiazanych,
  przyjmij,
  rozwiaz,
  stanSprawy,
  zastosujPodglad,
} from "./stan.js";

const STYLE = new URL("./eventy.css", import.meta.url).href;

// Arkusz stylów eventów — dołączany raz, razem z modułem.
function dolaczStyle() {
  if (document.querySelector(`link[href="${STYLE}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = STYLE;
  document.head.append(link);
}

/**
 * createGosc({ cloud, platform, academy, sound, bubble, now }) → { odswiez(), otworz(trigger), stan() }.
 * `sound(nazwa)` — dźwięk Dziupli, `bubble(tekst)` — dymek Sówki, `academy()` — Sowia Akademia (piórka za powtórkę).
 */
export function createGosc({
  cloud,
  platform,
  academy = () => globalThis.SowieAcademy,
  sound = () => {},
  bubble = () => {},
  now = () => Date.now(),
}) {
  dolaczStyle();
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

  // Wszystko o działającym evencie: { event, edycja, sprawa, fabula, grafiki } albo null.
  function dane() {
    const dzialajacy = cloud?.isReady?.() ? dzialajacyEvent(cloud) : null;
    const sceny = dzialajacy && scenyEventu(dzialajacy.event.id);
    if (!sceny) return null;
    return { ...dzialajacy, ...sceny, sprawa: stanSprawy(dzialajacy.event, cloud.profile(), dzialajacy.edycja) };
  }

  const gra = (id) => platform?.GAME_REGISTRY?.find((entry) => entry.id === id);

  // Rozwiązana sprawa bez nagrody (np. zapis przerwany w połowie) — dopisuje strój, a za powtórkę piórka (raz na edycję).
  function rozliczNagrode({ event, edycja, sprawa }) {
    if (!sprawa.final) return;
    if (!czasNagrody(cloud.profile(), event.nagroda))
      cloud.updateProfile((profil) => dopiszNagrode(profil, event, sprawa.final), { delayMs: 0 });
    if (czasNagrody(cloud.profile(), event.nagroda) < sprawa.final)
      academy()?.award?.(`event:${event.id}:e${edycja}`, 0, event.piorkaZaPowtorke, event.nazwa, "Sprawa rozwiązana");
  }

  // ---------- Pokój ----------

  // Napis na karcie sprawy zależnie od postępu.
  function opisKarty({ event, sprawa }) {
    if (!sprawa.start) return ["Nowa sprawa!", `${event.gosc} czeka przy oknie`];
    if (sprawa.final) return ["Sprawa rozwiązana", event.nazwa];
    if (sprawa.komplet) return ["Mamy wszystkie wskazówki!", "Wskaż winnego"];
    return [`Śledztwo: ${sprawa.ile} z ${sprawa.wszystkie}`, event.nazwa];
  }

  // Lupy na kartach gier, w których czeka nieznaleziona wskazówka.
  function oznaczGry(brakuje, svg) {
    for (const card of document.querySelectorAll("[data-dz-cards] .game-card")) {
      card.querySelector(".se-znaczek")?.remove();
      const id = card.querySelector("[data-play]")?.dataset.play;
      if (!brakuje.some((wskazowka) => wskazowka.gra === id)) continue;
      const znaczek = document.createElement("span");
      znaczek.className = "se-znaczek";
      znaczek.innerHTML = `${svg}<span class="dz-visually-hidden">Tu czeka wskazówka</span>`;
      card.append(znaczek);
    }
  }

  /** Rysuje gościa, kartę i lupy według zapisu; bez eventu wszystko znika. */
  function odswiez() {
    const teraz = dane();
    if (!teraz) {
      okno.remove();
      karta.remove();
      oznaczGry([], "");
      arkusz?.close();
      return;
    }
    const { event, edycja, sprawa, fabula, grafiki } = teraz;
    rozliczNagrode(teraz);
    if (okno.dataset.eventOkno !== event.id) {
      okno.innerHTML = grafiki.oknoGoscia();
      okno.dataset.eventOkno = event.id;
    }
    okno.classList.toggle("is-nowa", !sprawa.start);
    okno.setAttribute("aria-label", `${event.gosc} — ${event.nazwa}`);
    if (!okno.isConnected) document.querySelector(".dz-wall")?.append(okno);
    const [tytul, opis] = opisKarty(teraz);
    karta.innerHTML = `<span class="se-karta-lupa">${event.znajdzka.svg}</span><span><strong></strong><small></small></span>`;
    karta.querySelector("strong").textContent = tytul;
    karta.querySelector("small").textContent = opis;
    if (!karta.isConnected) document.querySelector("[data-dz-tasks]")?.after(karta);
    oznaczGry(sprawa.start && !sprawa.final ? sprawa.brakuje : [], event.znajdzka.svg);
    if (!sprawa.start && przywitany !== `${event.id}:${edycja}`) {
      przywitany = `${event.id}:${edycja}`;
      bubble(fabula.dymek);
    }
    // Otwarta Teczka: nowa wskazówka z drugiego telefonu albo nowa edycja z panelu admina.
    if (arkusz && widok === "teczka" && pokazany !== klucz(teraz)) teczka();
  }

  const klucz = ({ edycja, sprawa }) => `${edycja}|${sprawa.start}|${sprawa.ile}|${sprawa.final}`;

  // ---------- Teczka sprawy ----------

  // Nowa treść arkusza: { scena (SVG), html, przyciski: [{ tekst, glowny, dane, klik }] }; fokus na głównym przycisku.
  function pokaz(nazwa, { html, przyciski = [] }) {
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

  // Jeden dowód: znaleziony z rysunkiem i treścią albo puste miejsce z podpowiedzią i przyciskiem „Graj”.
  function dowodHtml(wskazowka, znaleziony, grafiki) {
    const game = gra(wskazowka.gra);
    return znaleziony
      ? `<li class="se-dowod is-znaleziony" data-wskazowka="${wskazowka.id}"><span class="se-dowod-obraz">${grafiki.DOWODY[wskazowka.id] || ""}</span>
          <span class="se-dowod-opis"><strong>${wskazowka.tytul}</strong><span>${wskazowka.tresc}</span></span></li>`
      : `<li class="se-dowod" data-wskazowka="${wskazowka.id}"><span class="se-dowod-obraz" aria-hidden="true">?</span>
          <span class="se-dowod-opis"><strong>${game?.name || ""}</strong><span>${wskazowka.podpowiedz}</span></span>
          <a class="se-graj" href="${game?.path || "./"}" aria-label="Graj — ${game?.name || ""}">Graj</a></li>`;
  }

  // Tablica dowodów: postęp, przy komplecie wybór winnego, po rozwiązaniu pieczątka i nagroda.
  function teczka() {
    const teraz = dane();
    if (!teraz || !arkusz) return;
    const { event, sprawa, fabula, grafiki } = teraz;
    pokazany = klucz(teraz);
    if (sprawa.final) {
      rozwiazana(teraz);
      return;
    }
    const wybor = sprawa.komplet
      ? `<section class="se-wybor"><h3>${fabula.pytanie}</h3><div class="se-podejrzani">${fabula.podejrzani
          .map(
            ({ id, nazwa }) =>
              `<button type="button" class="se-podejrzany" data-podejrzany="${id}">${grafiki.PODEJRZANI[id]}<span>${nazwa}</span></button>`,
          )
          .join("")}</div><p class="se-odpowiedz" data-event-odpowiedz role="status"></p></section>`
      : `<p class="se-postep">Wskazówki: <strong>${sprawa.ile} z ${sprawa.wszystkie}</strong><span>${sprawa.ile ? "" : fabula.poPrzyjeciu}</span></p>`;
    pokaz("teczka", {
      html: `${wybor}<ul class="se-dowody">${event.wskazowki
        .map((wskazowka) => dowodHtml(wskazowka, sprawa.znalezione.includes(wskazowka), grafiki))
        .join("")}</ul>`,
    });
    for (const button of arkusz.body.querySelectorAll("[data-podejrzany]"))
      button.addEventListener("click", () => wskaz(button, teraz));
  }

  // Wybór winnego: zły podejrzany odpowiada żartem, właściwy kończy sprawę (zapis przed sceną finału).
  function wskaz(button, { event, edycja, fabula }) {
    const podejrzany = fabula.podejrzani.find((entry) => entry.id === button.dataset.podejrzany);
    if (!podejrzany.winny) {
      button.classList.add("is-niewinny");
      arkusz.body.querySelector("[data-event-odpowiedz]").textContent =
        `${podejrzany.nazwa}: „${podejrzany.odpowiedz}”`;
      sound("hu-hu");
      return;
    }
    cloud.updateProfile((profil) => rozwiaz(profil, event, edycja, now()), { delayMs: 0 });
    sound("rekord");
    odswiez();
    finalSprawy(fabula);
  }

  const finalSprawy = (fabula) =>
    rozmowa(fabula.final, [{ tekst: "Zamknij sprawę", glowny: true, akcja: "koniec", klik: () => teczka() }]);

  // Rozwiązana sprawa: pieczątka, strój do założenia, dowody i finał do obejrzenia jeszcze raz.
  function rozwiazana({ event, sprawa, fabula, grafiki }) {
    const powtorka = czasNagrody(cloud.profile(), event.nagroda) < sprawa.final;
    const zalozony = lookState(cloud.profile()).skorka === event.nagroda;
    pokaz("teczka", {
      html: `<div class="se-pieczatka" role="img" aria-label="Sprawa rozwiązana">${grafiki.pieczatka(ileRozwiazanych(cloud.profile(), event.id))}</div>
        <section class="se-nagroda"><span class="se-nagroda-obraz">${grafiki.portret("zadowolona")}</span>
          <p><span>${powtorka ? `${fabula.nagrodaPowtorka} Do tego ${event.piorkaZaPowtorke} piórek.` : fabula.nagroda}</span>
          <strong data-event-stroj role="status">${zalozony ? fabula.zalozony : ""}</strong></p></section>
        <ul class="se-dowody">${event.wskazowki.map((wskazowka) => dowodHtml(wskazowka, sprawa.znalezione.includes(wskazowka), grafiki)).join("")}</ul>`,
      przyciski: [
        ...(zalozony
          ? []
          : [
              {
                tekst: fabula.zaloz,
                glowny: true,
                akcja: "zaloz",
                klik() {
                  selectLook("skorka", event.nagroda, { cloud });
                  sound("zakup");
                  teczka();
                },
              },
            ]),
        { tekst: "Finał jeszcze raz", akcja: "final", klik: () => finalSprawy(fabula) },
      ],
    });
    // Przyciski nad listą dowodów, żeby „Załóż teraz” było widać bez przewijania.
    arkusz.body.querySelector(".se-nagroda").after(arkusz.body.querySelector(".se-przyciski"));
  }

  /** Otwiera Teczkę: zlecenie (sprawa nieprzyjęta) albo dowody. */
  function otworz(trigger = null) {
    const teraz = dane();
    if (!teraz || arkusz) return;
    arkusz = openSheet({
      title: teraz.event.nazwa,
      name: "sledztwo",
      className: `se-arkusz se-${teraz.event.id}`,
      trigger,
      onClose() {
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
  return Object.freeze({ odswiez, otworz, stan: () => dane()?.sprawa || null });
}
