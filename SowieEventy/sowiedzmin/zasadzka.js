// Event „Sowiedźmin i Potwór z Grządek” — nocna zasadzka (Analiza 21, rozdz. 6): ciemne pole, w mroku świecą oczy, a światło
// latarki idzie za palcem. Jeż, dzik i Leszy są niewinni; ostatnia, mlaskająca para oczu to Koza Kamerdyner. Nie ma czasu ani
// przegranej, a przycisk „Poświeć dalej” prowadzi latarkę bez palca (klawiatura).

const K = "#3b2f4a";
const W = 320;
const H = 250;
/** Kto gdzie siedzi: środek, wielkość i kolor oczu. Koza wychodzi na końcu. */
export const MIEJSCA = Object.freeze([
  Object.freeze({ id: "jez", x: 62, y: 190, bok: 70, oczy: "#ffe066" }),
  Object.freeze({ id: "dzik", x: 252, y: 176, bok: 92, oczy: "#ffb37a" }),
  Object.freeze({ id: "leszy", x: 86, y: 84, bok: 96, oczy: "#b9f27c" }),
  Object.freeze({ id: "koza", x: 196, y: 104, bok: 104, oczy: "#ffffff" }),
]);
const SWIATLO = 44;
const TRAFIENIE = 34;

/**
 * Stan zasadzki: `swiec(x, y)` przesuwa światło i zwraca kogo właśnie oświetliło (identyfikator albo ""), `widoczni()` —
 * kto już siedzi na polu (koza dopiero, gdy pozostali są sprawdzeni), `nastepny()` — kogo jeszcze nie widać.
 */
export function createZasadzka(miejsca = MIEJSCA) {
  const oswietleni = [];
  const ostatni = miejsca[miejsca.length - 1].id;
  const widoczni = () => miejsca.filter(({ id }) => id !== ostatni || oswietleni.length >= miejsca.length - 1);
  return Object.freeze({
    widoczni,
    oswietleni: () => [...oswietleni],
    nastepny: () => widoczni().find(({ id }) => !oswietleni.includes(id)) || null,
    koniec: () => oswietleni.length === miejsca.length,
    swiec(x, y) {
      const kto = widoczni().find(
        (entry) => !oswietleni.includes(entry.id) && Math.hypot(entry.x - x, entry.y - y) <= TRAFIENIE,
      );
      if (!kto) return "";
      oswietleni.push(kto.id);
      return kto.id;
    },
  });
}

const oczy = ({ id, x, y, oczy: kolor }) =>
  `<g class="se-oczy" data-oczy="${id}"><g fill="${kolor}"><ellipse cx="${x - 9}" cy="${y - 6}" rx="6" ry="7.4"/><ellipse cx="${x + 9}" cy="${y - 6}" rx="6" ry="7.4"/></g><g fill="${K}"><circle cx="${x - 8}" cy="${y - 5}" r="2.6"/><circle cx="${x + 10}" cy="${y - 5}" r="2.6"/></g></g>`;

const pole = () =>
  `<rect width="${W}" height="${H}" fill="#3c4a78"/><circle cx="276" cy="34" r="18" fill="#fff3c4" stroke="${K}" stroke-width="3"/><g fill="#fff6d8"><circle cx="40" cy="26" r="2"/><circle cx="120" cy="18" r="1.6"/><circle cx="196" cy="34" r="2"/><circle cx="232" cy="14" r="1.6"/></g>
  <path d="M0 74 Q90 52 180 70 T${W} 62 V${H} H0 Z" fill="#5f9a62" stroke="${K}" stroke-width="3"/>
  ${[118, 160, 202, 240].map((y) => `<path d="M0 ${y} Q80 ${y - 9} 160 ${y} T${W} ${y - 3}" fill="none" stroke="#7a5638" stroke-width="13" stroke-linecap="round" opacity=".75"/>`).join("")}
  ${[
    [28, 122],
    [142, 156],
    [130, 214],
    [286, 118],
    [206, 226],
    [22, 232],
  ]
    .map(
      ([x, y]) =>
        `<g transform="translate(${x} ${y})" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"><path d="M-13 3 C-17 -8 -7 -15 0 -11 C7 -15 17 -8 13 3 C10 11 -10 11 -13 3 Z" fill="#8fd27a"/><path d="M0 -9 V8 M0 0 l-6 -4 M0 2 l6 -5" fill="none"/></g>`,
    )
    .join("")}`;

/**
 * Pokazuje zasadzkę w `content` (okno Farmy): `play` — dźwięki, `gotowe()` — koza znaleziona (zapis zadania i przyciski
 * dodaje okno). `reduced` — bez ruchu (ograniczone animacje).
 */
export function pokazZasadzke(content, { fabula, grafiki, play, gotowe }) {
  const slowa = fabula.zasadzka;
  const stan = createZasadzka();
  content.innerHTML = `<div class="se-zasadzka" data-event-zasadzka><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${slowa.pole}">
      <defs><mask id="se-noc"><rect width="${W}" height="${H}" fill="#ffffff"/><g data-swiatla></g><circle data-swiatlo cx="${W / 2}" cy="${H - 30}" r="${SWIATLO}" fill="#000000"/></mask></defs>
      ${pole()}<g data-postacie></g><rect width="${W}" height="${H}" fill="#17142a" opacity=".97" mask="url(#se-noc)"/>
      <circle data-obrecz cx="${W / 2}" cy="${H - 30}" r="${SWIATLO}" fill="none" stroke="#fff3a8" stroke-width="3" opacity=".7"/><g data-oczy-lista></g></svg></div>
    <p class="se-kwestia" data-event-odpowiedz role="status"><span>${slowa.wstep}</span></p><div class="se-przyciski"></div>`;
  const svg = content.querySelector("svg");
  const swiatlo = content.querySelector("[data-swiatlo]");
  const obrecz = content.querySelector("[data-obrecz]");
  const napis = content.querySelector("[data-event-odpowiedz] span");
  const pasek = content.querySelector(".se-przyciski");

  // Postacie i oczy tych, których już widać; oświetlony traci oczy z mroku i zostaje w swoim kółku światła.
  function rysuj() {
    const widoczni = stan.widoczni();
    const znalezieni = stan.oswietleni();
    content.querySelector("[data-postacie]").innerHTML = widoczni
      .map(
        ({ id, x, y, bok }) =>
          `<svg x="${x - bok / 2}" y="${y - bok / 2}" width="${bok}" height="${bok}" viewBox="0 0 128 128" data-postac="${id}">${grafiki.NOCNI[id].replace(/^[^>]*>/, "").replace(/<\/svg>\s*$/, "")}</svg>`,
      )
      .join("");
    content.querySelector("[data-swiatla]").innerHTML = widoczni
      .filter(({ id }) => znalezieni.includes(id))
      .map(({ x, y, bok }) => `<circle cx="${x}" cy="${y}" r="${bok * 0.56}" fill="#000000"/>`)
      .join("");
    content.querySelector("[data-oczy-lista]").innerHTML = widoczni
      .filter(({ id }) => !znalezieni.includes(id))
      .map(oczy)
      .join("");
  }

  function swiec(x, y) {
    if (stan.koniec()) return;
    for (const kolo of [swiatlo, obrecz]) {
      kolo.setAttribute("cx", String(x));
      kolo.setAttribute("cy", String(y));
    }
    const kto = stan.swiec(x, y);
    if (!kto) return;
    rysuj();
    if (stan.koniec()) {
      obrecz.remove();
      napis.textContent = slowa.postacie[kto];
      pasek.replaceChildren();
      play("koza-meee", { volume: 0.7 });
      gotowe(pasek);
      return;
    }
    const zostala = !stan.oswietleni().includes("koza") && stan.nastepny()?.id === "koza";
    napis.textContent = `${slowa.postacie[kto]}${zostala ? ` ${slowa.mlask}` : ""}`;
    play(kto === "dzik" ? "chrumkanie" : kto === "leszy" ? "lisc" : "tupot", { volume: 0.5 });
  }

  const punkt = (event) => {
    const { left, top, width, height } = svg.getBoundingClientRect();
    return [((event.clientX - left) / width) * W, ((event.clientY - top) / height) * H];
  };
  svg.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    svg.setPointerCapture?.(event.pointerId);
    swiec(...punkt(event));
  });
  svg.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse" || event.buttons || event.pressure > 0) swiec(...punkt(event));
  });

  const dalej = document.createElement("button");
  dalej.type = "button";
  dalej.className = "se-przycisk is-glowny";
  dalej.dataset.eventAkcja = "poswiec";
  dalej.textContent = slowa.poswiec;
  dalej.addEventListener("click", () => {
    const nastepny = stan.nastepny();
    if (nastepny) swiec(nastepny.x, nastepny.y);
  });
  pasek.append(dalej);
  rysuj();
  return stan;
}
