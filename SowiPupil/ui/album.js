// Sowi Pupil — Album i lista domowników (Analiza 17, rozdz. 8 i 9): zdjęcia etapów, smaki, sztuczki, naklejki,
// pocztówki i 12 dorosłych wersji. Zdjęcia rysuje kod z zapisanych danych, więc nie zajmują miejsca w bazie.
import { openModal } from "../../shared/ui/modal.js";
import { ADULT, CHARACTERS, POSTCARDS, SPECIES, SPECIES_IDS, STAGES, TRICK_TRIES } from "../config.js";
import { ICONS } from "../ikony.js";
import { foodSvg } from "../karma.js";
import { basketWaiting } from "../state.js";
import { toolSvg } from "./apteczka.js";
import { postcardSvg } from "./babcia.js";
import { trickSvg } from "./sztuczki.js";
import { CHARACTER_TEXT } from "./wielki-dzien.js";

const secret = '<span class="pupil-sekret" aria-hidden="true">?</span>';
const tile = (picture, name, note = "", missing = false) =>
  `<li class="pupil-kafel${missing ? " is-brak" : ""}"><span class="pupil-karta-obraz">${picture}</span><b>${name}</b>${note ? `<small>${note}</small>` : ""}</li>`;
const section = (title, items, note = "") =>
  `<section><h3>${title}</h3>${note ? `<p>${note}</p>` : ""}<ul class="pupil-kafle">${items.join("")}</ul></section>`;
const text = (value) => {
  const node = document.createElement("span");
  node.textContent = value;
  return node.innerHTML;
};
// Naklejka: rysunek pierwszego narzędzia z recepty w kolorowym kółku.
export const stickerSvg = (ailment) => `<span class="pupil-naklejka">${toolSvg(ailment.kroki[0])}</span>`;

export function createAlbum(dom) {
  const day = (time) => new Date(time).toLocaleDateString("pl-PL", { day: "numeric", month: "long" });

  function open() {
    const { state } = dom;
    const pet = dom.pet();
    const species = SPECIES[pet.gatunek];
    const { album } = state;
    const photos = Object.entries(state.zwierzaki).flatMap(([id, friend]) =>
      STAGES.slice(0, friend.etap + 1).map((stage, index) => {
        const photo = album.zdjecia.find((item) => item.z === id && item.etap === index);
        const look = { ...friend, etap: index, charakter: index === ADULT ? friend.charakter : "", ubranko: "" };
        return tile(
          dom.portrait(look, { eyes: index % 2 ? "radosne" : "otwarte" }),
          text(friend.imie),
          `${stage.nazwa}${photo || !index ? `, ${day(photo?.at || friend.od)}` : ""}`,
        );
      }),
    );
    const tastes = species.karma.map((food) => {
      const known = pet.odkryte.includes(food.id);
      const note = !known
        ? ""
        : food.id === pet.ulubione.smak
          ? "ulubione!"
          : food.id === pet.ulubione.nielubiany
            ? "śmieszna mina"
            : "";
      return tile(known ? foodSvg(food.id) : secret, known ? food.nazwa : "Jeszcze nieznany", note, !known);
    });
    const place = species.miejsca.find(({ id }) => id === pet.ulubione.miejsce);
    const tricks = species.sztuczki.map((trick, index) => {
      const known = (pet.sztuczki[trick.id]?.proby || 0) >= TRICK_TRIES;
      return tile(known ? trickSvg(pet, index) : secret, known ? trick.nazwa : "Do nauczenia", "", !known);
    });
    const stickers = SPECIES_IDS.flatMap((id) =>
      SPECIES[id].dolegliwosci.map((ailment) => ({ ailment, id, got: album.naklejki.includes(`${id}:${ailment.id}`) })),
    ).filter(({ got }) => got);
    const cards = POSTCARDS.filter(({ id }) => album.pocztowki.includes(id));
    const adults = SPECIES_IDS.flatMap((id) =>
      CHARACTERS.map((character) => {
        const got = album.dorosle.includes(`${id}:${character.id}`);
        const picture = dom.portrait({
          gatunek: id,
          etap: ADULT,
          umaszczenie: SPECIES[id].umaszczenia[0].id,
          charakter: character.id,
          ubranko: "",
        });
        return tile(got ? picture : secret, got ? `${SPECIES[id].nazwa}: ${character.nazwa}` : "Tajemnica", "", !got);
      }),
    );
    const content = document.createElement("div");
    content.className = "pupil-album";
    content.innerHTML = [
      section("Zdjęcia", photos),
      section(
        `Smaki: ${text(pet.imie)}`,
        tastes,
        `Ulubione miejsce głaskania: ${pet.znaneMiejsce ? `<b>${place.nazwa}</b>` : "jeszcze nieodkryte"}.${pet.charakter ? ` Charakter: <b>${CHARACTERS.find(({ id }) => id === pet.charakter).nazwa}</b>. ${CHARACTER_TEXT[pet.charakter]}` : ""}`,
      ),
      section(`Sztuczki: ${text(pet.imie)}`, tricks),
      stickers.length
        ? section(
            "Naklejki „Dzielny pacjent”",
            stickers.map(({ ailment, id }) => tile(stickerSvg(ailment), ailment.nazwa, SPECIES[id].nazwa)),
          )
        : "",
      cards.length
        ? section(
            "Pocztówki od Babci",
            cards.map((card) => tile(postcardSvg(card.id), `„${card.tekst}”`)),
          )
        : "",
      section(
        `Dorosłe wersje: ${album.dorosle.length} z 12`,
        adults,
        "Charakter zależy od tego, co robicie razem najchętniej. Żaden nie jest gorszy.",
      ),
    ].join("");
    openModal({
      title: "Album",
      content,
      className: "pupil-okno is-album",
      actions: [{ label: "Zamknij", primary: true, onClick: (close) => close() }],
    });
    dom.sound("klik");
  }

  // Domownicy: kto mieszka w pokoiku, kto jest na wakacjach, i ewentualny nowy koszyk.
  function openFriends() {
    const { state } = dom;
    const content = document.createElement("div");
    content.className = "pupil-domownicy";
    let modal = null;
    for (const [id, pet] of Object.entries(state.zwierzaki)) {
      const active = id === state.aktywny;
      const node = document.createElement("button");
      node.type = "button";
      node.className = "pupil-domownik";
      node.dataset.zwierzak = id;
      node.disabled = active;
      node.innerHTML = `<span class="pupil-karta-obraz">${dom.portrait(pet)}</span><span><strong>${text(pet.imie)}</strong><small>${SPECIES[pet.gatunek].nazwa}, ${STAGES[pet.etap].nazwa}</small><small>${active ? "mieszka w pokoiku" : "na wakacjach u Babci — zaproś do domu"}</small></span>`;
      node.addEventListener("click", () => {
        modal.close();
        dom.switchTo(id);
      });
      content.append(node);
    }
    if (basketWaiting(state)) {
      const node = document.createElement("button");
      node.type = "button";
      node.className = "pupil-domownik is-koszyk";
      node.dataset.nowyKoszyk = "";
      node.innerHTML = `<span class="pupil-karta-obraz">${ICONS.zwierzatka}</span><span><strong>Koszyk przed domem</strong><small>Coś w nim mruga i cichutko czeka.</small></span>`;
      node.addEventListener("click", () => {
        modal.close();
        dom.openBaskets();
      });
      content.append(node);
    }
    modal = openModal({
      title: "Domownicy",
      content,
      className: "pupil-okno",
      actions: [{ label: "Zamknij", primary: true, onClick: (close) => close() }],
    });
    dom.sound("klik");
  }

  return { open, openFriends };
}
