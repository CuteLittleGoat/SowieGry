// Event „Sowiedźmin i Potwór z Grządek” — okno przy portalu na Farmie (Analiza 21): zlecenie, brakujący ekwipunek, śledztwo z
// Księgą Potworów, nocna zasadzka. Otwiera je `pokazOkno` (silnik/zbiory.js) po stuknięciu portalu albo śladu.
import { ksiegaHtml, podlaczKsiege } from "./ksiega.js";
import { pokazZasadzke } from "./zasadzka.js";

// Rozmowa o oblizanych grządkach raz na otwarcie strony (dopóki nie ma żadnego śladu).
let rozmowaByla = false;

/**
 * Okno portalu (`okno` w sceny.js): `show` — okno Farmy, `tropy` — `createTropy()` gry, `play(nazwa, opcje)` — dźwięki gry,
 * `slad` — identyfikator znalezionego śladu (od razu Księga) albo null, `skrzynki()` — co już leży w świecie gry
 * ([{ id, miejsce, slad }]), `przejdz(id)` — do Dziupli („dziupla”) albo innej gry. → uchwyt okna albo null.
 */
export function oknoPortalu({
  show,
  tropy,
  play = () => {},
  slad = null,
  skrzynki = () => [],
  przejdz = () => {},
  fabula,
  grafiki,
}) {
  const slowa = fabula.portal;
  const content = document.createElement("div");
  content.className = "se-zbiory se-portal";
  let okno = null;
  const zamknij = () => okno?.close();
  const sprawa = () => tropy.portal()?.sprawa || null;
  const zbadane = () => (sprawa()?.znalezione || []).map(({ id }) => id);

  // Nowa treść okna: { widok, html, przyciski: [{ tekst, akcja, glowny, klik }] }; fokus na głównym przycisku.
  function pokaz(widok, { html, przyciski = [] }) {
    content.dataset.portal = widok;
    content.innerHTML = `${html}<div class="se-przyciski"></div>`;
    dodajPrzyciski(content.querySelector(".se-przyciski"), przyciski);
    content.closest(".sowie-ui-sheet")?.scrollTo?.(0, 0);
    content.parentElement?.scrollTo?.(0, 0);
  }

  function dodajPrzyciski(pasek, przyciski) {
    pasek.replaceChildren(
      ...przyciski.map(({ tekst, akcja, glowny = false, klik }) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `se-przycisk${glowny ? " is-glowny" : ""}`;
        button.dataset.eventAkcja = akcja;
        button.textContent = tekst;
        button.addEventListener("click", klik);
        return button;
      }),
    );
    pasek.hidden = !przyciski.length;
    pasek.querySelector(".is-glowny")?.focus({ preventScroll: true });
  }

  const kwestia = ({ kto, tekst }) =>
    `<p class="se-kwestia" role="status"><strong>${kto}</strong><span>${tekst}</span></p>`;
  const scena = (nazwa) => `<div class="se-scena">${grafiki.scena(nazwa)}</div>`;

  // Rozmowa krok po kroku; po ostatniej kwestii przyciski `koniec`.
  function rozmowa(kwestie, koniec, numer = 0) {
    const ostatnia = numer === kwestie.length - 1;
    pokaz("rozmowa", {
      html: `${scena(kwestie[numer].scena)}${kwestia(kwestie[numer])}`,
      przyciski: ostatnia
        ? koniec
        : [{ tekst: slowa.dalej, akcja: "dalej", glowny: true, klik: () => rozmowa(kwestie, koniec, numer + 1) }],
    });
  }

  function zlecenie() {
    const { edycja } = tropy.portal();
    rozmowa(edycja > 1 ? [fabula.powrot, ...fabula.zlecenie.slice(1)] : fabula.zlecenie, [
      {
        tekst: fabula.przyjmij,
        akcja: "przyjmij",
        glowny: true,
        klik() {
          tropy.przyjmij();
          play("hu-hu", { volume: 0.6, pitch: 0.8 });
          ekwipunek(fabula.poPrzyjeciu);
        },
      },
      { tekst: fabula.pozniej, akcja: "pozniej", klik: zamknij },
    ]);
  }

  const wiersz = (id, tytul, opis, obraz) =>
    `<li class="se-dowod" data-wskazowka="${id}"><span class="se-dowod-obraz" aria-hidden="true">${obraz}</span>
      <span class="se-dowod-opis"><strong>${tytul}</strong><span>${opis}</span></span></li>`;

  // Część 1: Sowiedźmin mruczy, a niżej lista tego, czego jeszcze brakuje.
  function ekwipunek(wstep = "") {
    const stan = sprawa();
    const zadania = tropy.portal().event.wskazowki.filter((entry) => ["skrzynka", "eliksir"].includes(entry.typ));
    const mam = zadania.filter((entry) => stan.znalezione.includes(entry)).length;
    const brakuje = zadania.filter((entry) => !stan.znalezione.includes(entry));
    const warzyc = brakuje.some((entry) => entry.typ === "eliksir" && stan.dostepne.includes(entry));
    const wiersze = brakuje.map((entry) => {
      const otwarte = stan.dostepne.includes(entry);
      const eliksir = entry.typ === "eliksir";
      return wiersz(
        entry.id,
        eliksir ? entry.tytul : fabula.slowa.skrzynka,
        eliksir && !otwarte ? entry.najpierw : entry.podpowiedz,
        eliksir && otwarte ? grafiki.DOWODY[entry.id] : "?",
      );
    });
    pokaz("ekwipunek", {
      html: `<div class="se-portal-gosc">${grafiki.przyPortalu(stan)}${kwestia({ kto: tropy.portal().event.gosc, tekst: wstep || slowa.mruczy[Math.min(mam, slowa.mruczy.length - 1)] })}</div>
        <p class="se-portal-tytul">${slowa.brakuje}</p><ul class="se-dowody">${wiersze.join("")}</ul>`,
      przyciski: [
        { tekst: slowa.szukaj, akcja: "szukaj", glowny: !warzyc, klik: zamknij },
        ...(warzyc ? [{ tekst: slowa.fiolki, akcja: "fiolki", glowny: true, klik: () => przejdz("fiolki") }] : []),
      ],
    });
  }

  // Część 2: ile śladów zbadanych, gdzie leżą następne, Księga.
  function sledztwo() {
    const stan = sprawa();
    const wszystkie = tropy.portal().event.wskazowki.filter((entry) => entry.typ === "slad");
    const mam = wszystkie.filter((entry) => stan.znalezione.includes(entry));
    const gdzie = [
      ...new Set(
        skrzynki()
          .filter((entry) => entry.slad)
          .map(({ miejsce }) => slowa.miejsca[miejsce]),
      ),
    ].filter(Boolean);
    pokaz("sledztwo", {
      html: `<div class="se-portal-gosc">${grafiki.przyPortalu(stan)}${kwestia({ kto: tropy.portal().event.gosc, tekst: gdzie.length ? slowa.sledztwo : mam.length ? slowa.noc : slowa.rano })}</div>
        <p class="se-portal-tytul">${slowa.slady}: <strong>${mam.length} z ${wszystkie.length}</strong></p>
        <ul class="se-slady">${wszystkie
          .map((entry) => {
            const jest = mam.includes(entry);
            return `<li class="${jest ? "is-zbadany" : ""}" data-slad="${entry.id}">${jest ? grafiki.DOWODY[entry.id] : "?"}<span class="se-ukryte">${jest ? entry.tytul : fabula.slowa.slad}</span></li>`;
          })
          .join("")}</ul>
        ${gdzie.length ? `<p>${slowa.lezy} ${gdzie.join(", ")}.</p>` : ""}`,
      przyciski: [
        { tekst: slowa.szukaj, akcja: "szukaj", glowny: true, klik: zamknij },
        { tekst: slowa.ksiega, akcja: "ksiega", klik: () => ksiega(null) },
      ],
    });
  }

  // Księga: bez śladu tylko do czytania, ze śladem — skreślanie.
  function ksiega(id) {
    pokaz("ksiega", {
      html: ksiegaHtml({ fabula, grafiki, zbadane: zbadane(), slad: id }),
      przyciski: id
        ? []
        : [{ tekst: fabula.ksiega.wroc, akcja: "wroc", glowny: true, klik: () => (slad ? zamknij() : widok()) }],
    });
    if (!id) return;
    podlaczKsiege(content, {
      fabula,
      slad: id,
      play,
      dobrze(dane) {
        const wynik = tropy.znajdz(id);
        const wszystko = wynik && sprawa()?.dostepne.some((entry) => entry.typ === "zasadzka");
        pokaz("skreslony", {
          html: ksiegaHtml({ fabula, grafiki, zbadane: zbadane(), nowy: dane.potwor, odpowiedz: dane.po }),
          przyciski: [
            {
              tekst: fabula.ksiega.dalej,
              akcja: "zapisane",
              glowny: true,
              klik: () => (wszystko ? widok() : zamknij()),
            },
          ],
        });
      },
    });
  }

  function zasadzka() {
    content.dataset.portal = "zasadzka";
    pokazZasadzke(content, {
      fabula,
      grafiki,
      play,
      gotowe(pasek) {
        tropy.zrobione("zasadzka");
        dodajPrzyciski(pasek, [
          { tekst: fabula.zasadzka.koniec, akcja: "dziupla", glowny: true, klik: () => przejdz("dziupla") },
          { tekst: fabula.zasadzka.zamknij, akcja: "zamknij", klik: zamknij },
        ]);
      },
    });
  }

  // Co teraz mówi Sowiedźmin — zależnie od postępu.
  function widok() {
    const stan = sprawa();
    if (!stan) {
      zamknij();
      return;
    }
    if (!stan.start) zlecenie();
    else if (stan.komplet)
      pokaz("komplet", {
        html: `${scena(slowa.komplet.scena)}${kwestia(slowa.komplet)}`,
        przyciski: [
          { tekst: slowa.dziupla, akcja: "dziupla", glowny: true, klik: () => przejdz("dziupla") },
          { tekst: slowa.zamknij, akcja: "zamknij", klik: zamknij },
        ],
      });
    else if (stan.dostepne.some((entry) => entry.typ === "zasadzka"))
      pokaz("czatujemy", {
        html: `${scena(slowa.zasadzka.scena)}${kwestia(slowa.zasadzka)}`,
        przyciski: [
          { tekst: slowa.czatujemy, akcja: "czatujemy", glowny: true, klik: zasadzka },
          { tekst: slowa.ksiega, akcja: "ksiega", klik: () => ksiega(null) },
        ],
      });
    else if (stan.dostepne.some((entry) => entry.typ === "slad")) {
      const pierwszy = !stan.znalezione.some((entry) => entry.typ === "slad");
      if (pierwszy && !rozmowaByla) {
        rozmowaByla = true;
        rozmowa(slowa.druga, [{ tekst: slowa.dalej, akcja: "dalej", glowny: true, klik: sledztwo }]);
      } else sledztwo();
    } else ekwipunek();
  }

  if (!tropy.portal()) return null;
  okno = show({
    title: slad ? fabula.ksiega.tytul : tropy.portal().event.gosc,
    content,
    className: `se-${tropy.portal().event.id}`,
  });
  if (slad) ksiega(slad);
  else widok();
  return okno;
}
