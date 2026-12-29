// Sowi Pupil — koszyki przed domem (Analiza 17, rozdz. 2 i 8): wybór gatunku, umaszczenia i imienia nowego domownika.
// Pierwszy koszyk czeka od razu, następne — gdy domownicy podrosną (state.js: `basketWaiting`).
import { SPECIES, SPECIES_IDS } from "../config.js";
import { NAME_LIMIT, cleanName } from "../state.js";
import { bedSvg } from "../pokoik.js";
import { colorsOf, stillPet } from "../zwierzak/widok.js";

// Koszyk z zaglądającym Maluszkiem: przód łóżka z pokoiku w układzie obrazka zwierzątka (Humbaczek ma miednicę).
const basketFront = (species) => bedSvg(species, 0).przod.replace(/viewBox="[^"]+"/, 'viewBox="70 162 260 260"');

export function createBaskets(dom, root) {
  let choice = null;
  let canCancel = false;

  function show({ cancel = false } = {}) {
    canCancel = cancel;
    choice = null;
    dom.showScreen("koszyki");
    root.innerHTML = `<div class="pupil-koszyki-gora"><h1>${cancel ? "Nowy koszyk przed domem" : "Ktoś czeka przed drzwiami…"}</h1><p>${cancel ? "Kto zamieszka z Wami?" : "Trzy koszyki i trzy pary oczu. Kto zamieszka u Ciebie? Pozostali też kiedyś przyjdą."}</p></div><div class="pupil-koszyki" data-lista></div>${cancel ? '<button type="button" class="sowie-ui-button" data-wroc>Jeszcze nie teraz</button>' : ""}`;
    root.querySelector("[data-lista]").append(
      ...SPECIES_IDS.map((id) => {
        const { nazwa, opis } = SPECIES[id];
        const node = document.createElement("button");
        node.type = "button";
        node.className = `pupil-koszyk is-${id}`;
        node.dataset.koszyk = id;
        node.innerHTML = `<span class="pupil-koszyk-obraz">${stillPet({ species: id, stage: 0 })}${basketFront(id)}</span><strong>${nazwa}</strong><small>${opis}</small>`;
        node.addEventListener("click", () => pick(id));
        return node;
      }),
    );
    root.querySelector("[data-wroc]")?.addEventListener("click", () => dom.showScreen("dom"));
  }

  function pick(species) {
    dom.sound("klik");
    dom.speciesVoice(species, 0);
    const { nazwa, umaszczenia, imiona } = SPECIES[species];
    choice = { gatunek: species, umaszczenie: umaszczenia[0].id, imie: imiona[0] };
    const colors = colorsOf(species);
    root.innerHTML = `<div class="pupil-koszyki-gora"><h1>${nazwa} — cześć!</h1></div>
      <div class="pupil-podglad" data-podglad></div>
      <fieldset class="pupil-wybor"><legend>Umaszczenie</legend><div data-kolory></div></fieldset>
      <fieldset class="pupil-wybor"><legend>Imię</legend><div data-imiona></div>
        <label class="pupil-imie">albo własne: <input type="text" maxlength="${NAME_LIMIT}" autocomplete="off" spellcheck="false" data-imie /></label></fieldset>
      <div class="pupil-koszyki-dol"><button type="button" class="sowie-ui-button" data-inny>Inny koszyk</button><button type="button" class="sowie-ui-button is-primary is-big" data-zamieszkaj>Zamieszkaj ze mną!</button></div>`;
    const preview = root.querySelector("[data-podglad]");
    const input = root.querySelector("[data-imie]");
    const draw = () => {
      preview.innerHTML = stillPet({
        species,
        stage: 0,
        colors: choice.umaszczenie,
        eyes: "radosne",
        mouth: "otwarta",
      });
      for (const node of root.querySelectorAll("[data-kolor]"))
        node.setAttribute("aria-pressed", String(node.dataset.kolor === choice.umaszczenie));
      for (const node of root.querySelectorAll("[data-propozycja]"))
        node.setAttribute("aria-pressed", String(!input.value.trim() && node.dataset.propozycja === choice.imie));
    };
    root.querySelector("[data-kolory]").append(
      ...umaszczenia.map(({ id, nazwa: label }) => {
        const node = document.createElement("button");
        node.type = "button";
        node.className = "pupil-kolor";
        node.dataset.kolor = id;
        const [first, second] = Object.values(colors[id]);
        node.innerHTML = `<i style="background:linear-gradient(135deg, ${first} 50%, ${second} 50%)"></i>${label}`;
        node.addEventListener("click", () => {
          choice.umaszczenie = id;
          dom.sound("klik");
          draw();
        });
        return node;
      }),
    );
    root.querySelector("[data-imiona]").append(
      ...imiona.map((name) => {
        const node = document.createElement("button");
        node.type = "button";
        node.className = "pupil-kolor";
        node.dataset.propozycja = name;
        node.textContent = name;
        node.addEventListener("click", () => {
          choice.imie = name;
          input.value = "";
          dom.sound("klik");
          draw();
        });
        return node;
      }),
    );
    input.addEventListener("input", draw);
    root.querySelector("[data-inny]").addEventListener("click", () => show({ cancel: canCancel }));
    root
      .querySelector("[data-zamieszkaj]")
      .addEventListener("click", () => dom.adopt({ ...choice, imie: cleanName(input.value || choice.imie, species) }));
    draw();
    root.scrollTop = 0;
  }

  return { show, pick };
}
