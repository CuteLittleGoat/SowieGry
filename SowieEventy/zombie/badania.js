// Event „Noc Żywych Warzyw” — praca z lekarzami w namiocie: mikroskop dr Gałki (znajdź zarazek w muszce), bank śliny
// (od czego pocieknie ślinka Kozie Kamerdyner) i ziewnięcie Niekcieja łapane do słoika. Każde badanie rysuje się w `content`
// i woła `gotowe(pasek)`, gdy jest zrobione; przyciski dalej dodaje namiot.js. Nie ma przegranej ani czasu.

// ---------- Mikroskop ----------

/** Krople: ile zarazków, czy bez kolorów i czy krążą. */
export const KROPLE = Object.freeze([
  Object.freeze({ ile: 6, szare: false, kraza: false }),
  Object.freeze({ ile: 8, szare: true, kraza: false }),
  Object.freeze({ ile: 9, szare: true, kraza: true }),
]);
const SZUKANY = "muszka";

/** Miejsca `ile` zarazków w kropli (procent szerokości): jeden w środku, reszta na okręgu. */
export function miejscaWKropli(ile) {
  const naOkregu = ile - 1;
  return [
    { x: 50, y: 50 },
    ...Array.from({ length: naOkregu }, (_, numer) => {
      const kat = (numer / naOkregu) * Math.PI * 2 - Math.PI / 2;
      return { x: 50 + Math.cos(kat) * 34, y: 50 + Math.sin(kat) * 34 };
    }),
  ];
}

/** Zarazki jednej kropli: szukany w losowym miejscu (nie w środku), reszta z `rodzaje` po kolei. */
export function losujKrople(ile, rodzaje, losuj = Math.random) {
  const szukany = 1 + Math.floor(losuj() * (ile - 1));
  const od = Math.floor(losuj() * rodzaje.length);
  return Array.from({ length: ile }, (_, numer) =>
    numer === szukany ? SZUKANY : rodzaje[(od + numer) % rodzaje.length],
  );
}

export function mikroskop(content, { fabula, grafiki, play, gotowe }) {
  const slowa = fabula.mikroskop;
  let numer = 0;
  content.innerHTML = `<div class="se-badanie" data-badanie="mikroskop"><p class="se-portal-tytul"><span data-kropla></span></p>
      <div class="se-okular"><div class="se-kropla"></div></div>
      <p class="se-kwestia" role="status"><strong>${fabula.namiot.zadania.mikroskop.przed[0].kto}</strong><span data-odpowiedz>${slowa.pytanie}</span></p>
      <div class="se-przyciski"><button type="button" class="se-przycisk" data-event-akcja="pomoz">${slowa.pomoz}</button></div></div>`;
  const okular = content.querySelector(".se-kropla");
  const odpowiedz = content.querySelector("[data-odpowiedz]");
  const pasek = content.querySelector(".se-przyciski");
  const rodzaje = Object.keys(slowa.zarazki);
  let zablokowane = false;

  function kropla() {
    const { ile, szare, kraza } = KROPLE[numer];
    const zarazki = losujKrople(ile, rodzaje);
    content.querySelector("[data-kropla]").textContent = `${slowa.kropla} ${numer + 1} z ${KROPLE.length}`;
    okular.className = `se-kropla${szare ? " is-szara" : ""}${kraza ? " is-kraza" : ""}`;
    okular.innerHTML = miejscaWKropli(ile)
      .map(
        ({ x, y }, at) =>
          `<button type="button" class="se-zarazek" data-zarazek="${zarazki[at]}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--po:${-(at * 0.37).toFixed(2)}s" aria-label="${zarazki[at] === SZUKANY ? slowa.nazwa : slowa.zarazki[zarazki[at]]}"><svg viewBox="-2 -8 52 58" aria-hidden="true" focusable="false">${grafiki.ZARAZKI[zarazki[at]]}</svg></button>`,
      )
      .join("");
    zablokowane = false;
  }

  okular.addEventListener("click", (event) => {
    const button = event.target.closest("[data-zarazek]");
    if (!button || zablokowane) return;
    const { zarazek } = button.dataset;
    if (zarazek !== SZUKANY) {
      odpowiedz.textContent = slowa.zarazki[zarazek];
      button.classList.add("is-niewinny");
      play(zarazek === "kichawka" ? "apsik" : "babelki", { volume: 0.4 });
      return;
    }
    zablokowane = true;
    button.classList.add("is-znaleziony");
    odpowiedz.textContent = slowa.dobrze[numer];
    play("gwiazdka", { volume: 0.6 });
    numer += 1;
    if (numer < KROPLE.length) {
      setTimeout(() => {
        if (okular.isConnected) kropla();
      }, 1100);
      return;
    }
    pasek.replaceChildren();
    gotowe(pasek);
  });
  pasek.firstElementChild.addEventListener("click", () => {
    okular.querySelector(`[data-zarazek="${SZUKANY}"]`)?.classList.add("is-swieci");
    odpowiedz.textContent = slowa.pomoc;
  });
  kropla();
}

// ---------- Bank śliny ----------

export function bankSliny(content, { fabula, grafiki, play, gotowe }) {
  const slowa = fabula.slina;
  let numer = 0;
  content.innerHTML = `<div class="se-badanie" data-badanie="slina"><div class="se-slina">
        <span data-koza>${grafiki.kamerdyner("stoi")}</span><span class="se-slina-sloik" role="img" aria-label="${slowa.sloik}" data-sloik>${grafiki.sloikSliny(0)}</span></div>
      <p class="se-kwestia" role="status"><strong data-kto></strong><span data-odpowiedz></span></p>
      <div class="se-proby" data-proby></div><div class="se-przyciski"></div></div>`;
  const pokaz = (co) => content.querySelector(`[data-${co}]`);
  const pasek = content.querySelector(".se-przyciski");

  function mow(kto, tekst) {
    pokaz("kto").textContent = kto;
    pokaz("odpowiedz").textContent = tekst;
  }
  function przycisk(tekst, akcja, klik) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "se-przycisk is-glowny";
    button.dataset.eventAkcja = akcja;
    button.textContent = tekst;
    button.addEventListener("click", klik);
    pasek.replaceChildren(button);
    pasek.hidden = false;
    button.focus({ preventScroll: true });
  }

  function proba() {
    pasek.replaceChildren();
    pasek.hidden = true;
    mow(fabula.namiot.zadania.slina.przed[0].kto, slowa.pytanie);
    pokaz("koza").innerHTML = grafiki.kamerdyner("stoi");
    pokaz("proby").innerHTML = slowa.proby[numer]
      .map(
        ({ id, nazwa }) =>
          `<button type="button" class="se-podejrzany" data-proba="${id}"><svg viewBox="-3 -3 54 54" aria-hidden="true" focusable="false">${grafiki.PROBY[id]}</svg><span>${nazwa}</span></button>`,
      )
      .join("");
  }

  pokaz("proby").addEventListener("click", (event) => {
    const button = event.target.closest("[data-proba]");
    const wybrana = button && slowa.proby[numer]?.find(({ id }) => id === button.dataset.proba);
    if (!wybrana || !pasek.hidden) return;
    mow("Koza Kamerdyner", wybrana.odpowiedz);
    if (!wybrana.dobry) {
      button.classList.add("is-niewinny");
      pokaz("koza").innerHTML = grafiki.kamerdyner("winna");
      play("koza-meee", { volume: 0.35, pitch: 1.1 });
      return;
    }
    button.classList.add("is-dobra");
    numer += 1;
    pokaz("koza").innerHTML = grafiki.kamerdyner("slini");
    pokaz("sloik").innerHTML = grafiki.sloikSliny(numer / slowa.proby.length);
    pokaz("sloik").dataset.sloik = String(numer);
    play("siorb", { volume: 0.6 });
    if (numer < slowa.proby.length) {
      przycisk(slowa.dalej, "nastepna", proba);
      return;
    }
    pasek.hidden = false;
    gotowe(pasek);
  });
  proba();
}

// ---------- Ziewnięcie ----------

/** Ile ziewnięć trzeba złapać, szerokość złotego pola przy każdym i czas jednego ziewnięcia (s). */
export const ZIEWNIECIA = Object.freeze({
  pola: Object.freeze([0.3, 0.25, 0.2]),
  trwa: 2.2,
  przerwa: 0.9,
  srodek: 0.58,
});

/**
 * Stan łapania: kreska idzie od 0 do 1 w czasie jednego ziewnięcia, potem Niekciej odpoczywa. `lap()` → "dobrze",
 * "wczesnie", "pozno" albo "" (akurat nie ziewa); `pomoz()` — wolniej i szersze pole.
 */
export function createZiewanie() {
  const stan = { kreska: 0, przerwa: 0.5, zlapane: 0, pomoc: false };
  const pole = () => {
    const szerokosc = ZIEWNIECIA.pola[Math.min(stan.zlapane, ZIEWNIECIA.pola.length - 1)] * (stan.pomoc ? 1.6 : 1);
    return { od: ZIEWNIECIA.srodek - szerokosc / 2, do: ZIEWNIECIA.srodek + szerokosc / 2 };
  };
  const odpocznij = () => {
    stan.kreska = 0;
    stan.przerwa = ZIEWNIECIA.przerwa;
  };
  return Object.freeze({
    stan,
    pole,
    koniec: () => stan.zlapane >= ZIEWNIECIA.pola.length,
    krok(dt) {
      if (stan.przerwa > 0) {
        stan.przerwa = Math.max(0, stan.przerwa - dt);
        return;
      }
      stan.kreska += dt / (ZIEWNIECIA.trwa * (stan.pomoc ? 1.7 : 1));
      if (stan.kreska >= 1) odpocznij();
    },
    lap() {
      if (stan.przerwa > 0) return "";
      const { od, do: koniec } = pole();
      const wynik = stan.kreska < od ? "wczesnie" : stan.kreska > koniec ? "pozno" : "dobrze";
      if (wynik === "dobrze") stan.zlapane += 1;
      odpocznij();
      return wynik;
    },
    pomoz() {
      stan.pomoc = true;
    },
  });
}

export function ziewniecie(content, { fabula, grafiki, play, gotowe }) {
  const slowa = fabula.ziewniecie;
  const ziewanie = createZiewanie();
  const { stan } = ziewanie;
  content.innerHTML = `<div class="se-badanie" data-badanie="ziewniecie"><div class="se-slina">
        <span data-niekciej>${grafiki.niekciej(0)}</span><span class="se-slina-sloik" role="img" aria-label="${slowa.zlapane}" data-sloik="0">${grafiki.sloikZiewniec(0)}</span></div>
      <div class="se-ziew" aria-hidden="true"><i class="se-ziew-pole"></i><i class="se-ziew-kreska"></i></div>
      <p class="se-kwestia" role="status"><span data-odpowiedz>${slowa.zadanie}</span></p>
      <div class="se-przyciski"><button type="button" class="se-przycisk is-glowny" data-event-akcja="lap">${slowa.lap}</button>
        <button type="button" class="se-przycisk" data-event-akcja="pomoz">${slowa.pomoz}</button></div></div>`;
  const obraz = content.querySelector("[data-niekciej]");
  const sloik = content.querySelector("[data-sloik]");
  const zlote = content.querySelector(".se-ziew-pole");
  const kreska = content.querySelector(".se-ziew-kreska");
  const odpowiedz = content.querySelector("[data-odpowiedz]");
  const pasek = content.querySelector(".se-przyciski");
  const [lap, pomoz] = pasek.children;
  let ostatni = 0;
  let szeroko = 0;
  let slychac = false;

  function pokazPole() {
    const { od, do: koniec } = ziewanie.pole();
    zlote.style.left = `${od * 100}%`;
    zlote.style.width = `${(koniec - od) * 100}%`;
  }

  function klatka(teraz) {
    if (!kreska.isConnected || ziewanie.koniec()) return;
    ziewanie.krok(Math.min(0.05, Math.max(0, (teraz - (ostatni || teraz)) / 1000)));
    ostatni = teraz;
    kreska.style.left = `${(stan.kreska * 100).toFixed(1)}%`;
    kreska.classList.toggle("is-stoi", stan.przerwa > 0);
    // Dziób otwiera się w pięciu krokach, najszerzej w złotym polu.
    const teraz5 = stan.przerwa > 0 ? 0 : Math.round(Math.sin(Math.min(1, stan.kreska / 1.16) * Math.PI) * 5) / 5;
    if (teraz5 !== szeroko) {
      szeroko = teraz5;
      obraz.innerHTML = grafiki.niekciej(szeroko);
    }
    if (stan.kreska > 0.2 !== slychac) {
      slychac = stan.kreska > 0.2;
      if (slychac) play("ziewniecie", { volume: 0.5, pitch: 0.8 });
    }
    requestAnimationFrame(klatka);
  }

  lap.addEventListener("click", () => {
    const wynik = ziewanie.lap();
    if (!wynik) {
      odpowiedz.textContent = `Niekciej: „${slowa.niekciej}”.`;
      return;
    }
    if (wynik !== "dobrze") {
      odpowiedz.textContent = wynik === "wczesnie" ? slowa.zaWczesnie : slowa.zaPozno;
      play("psss", { volume: 0.4 });
      return;
    }
    odpowiedz.textContent = slowa.dobrze[stan.zlapane - 1];
    sloik.innerHTML = grafiki.sloikZiewniec(stan.zlapane);
    sloik.dataset.sloik = String(stan.zlapane);
    play("korek", { volume: 0.7 });
    pokazPole();
    if (!ziewanie.koniec()) return;
    pasek.replaceChildren();
    gotowe(pasek);
  });
  pomoz.addEventListener("click", () => {
    ziewanie.pomoz();
    pokazPole();
    odpowiedz.textContent = slowa.pomoc;
    pomoz.disabled = true;
  });
  pokazPole();
  requestAnimationFrame(klatka);
}
