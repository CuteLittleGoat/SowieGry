// Sowie Trójki — mapa poziomów (Analiza 5, rozdz. 4.3 i 9.1): „Ścieżka przez Sowi Las” — rozdziały (od 2026-12-01
// sześć: Sowia Łąka, Ogródek Sówki, Staw Humbaka, Sowi Las, Kozie Góry, Nocne Niebo), w każdym 15 kółek poziomów
// ułożonych w zygzak, przy każdym gwiazdki; bieżący poziom pulsuje. Zablokowane poziomy mają kłódkę (w podglądzie
// wszystkie są otwarte). Na górze karta trybu bez końca (rekord, etap; kłódka do wygrania poziomu 15).
import { ICONS } from "../shared/ui/icons.js";
import { CHAPTERS, LEVELS } from "./levels.js";

const STARS = (count) => [0, 1, 2].map((index) => (index < count ? "★" : "☆")).join("");

const formatPl = (value) => new Intl.NumberFormat("pl-PL").format(Math.max(0, Math.floor(Number(value) || 0)));

/**
 * Karta trybu bez końca: `endless` — { open, unlockLevel, best, bestStage, onStart }. Otwarta — przycisk „Graj”
 * i rekord; zamknięta — kłódka i „Odblokujesz po poziomie 15”.
 */
function endlessCard(endless) {
  const section = document.createElement("section");
  section.className = `trojki-endless${endless.open ? "" : " is-locked"}`;
  section.dataset.endless = "";
  const title = document.createElement("h2");
  title.textContent = "∞ Bez końca";
  const text = document.createElement("p");
  text.textContent = endless.open
    ? "Losowe etapy jeden po drugim — ruchy przechodzą dalej, a za każdy etap dostajesz nowe. Bez gwiazdek, liczy się rekord."
    : `Odblokujesz po poziomie ${endless.unlockLevel}: losowe etapy jeden po drugim i rekord punktów.`;
  section.append(title, text);
  if (endless.best > 0) {
    const record = document.createElement("p");
    record.className = "trojki-endless-record";
    record.dataset.endlessRecord = "";
    record.textContent = `Rekord: ${formatPl(endless.best)} · etap ${endless.bestStage}`;
    section.append(record);
  }
  const button = document.createElement("button");
  button.type = "button";
  button.className = "sowie-ui-button is-primary trojki-endless-start";
  button.dataset.endlessStart = "";
  button.disabled = !endless.open;
  button.innerHTML = endless.open ? "Graj" : `${ICONS.lock}<span>Poziom ${endless.unlockLevel}</span>`;
  button.setAttribute("aria-label", endless.open ? "Graj w trybie bez końca" : "Tryb bez końca — zablokowany");
  button.addEventListener("click", () => endless.onStart?.());
  section.append(button);
  return section;
}

/**
 * renderMap(root, { state, current, open, onPick, endless }) — `state` (stan zapisu: gwiazdki, `unlocked`), `current`
 * — podświetlony poziom, `open` — wszystkie otwarte (podgląd), `onPick(id)` — wybór poziomu, `endless` — karta trybu
 * bez końca (`endlessCard`; bez niej mapa bez karty).
 */
export function renderMap(root, { state, current = 1, open = false, onPick = () => {}, endless = null }) {
  root.replaceChildren();
  if (endless) root.append(endlessCard(endless));
  for (const chapter of CHAPTERS) {
    const section = document.createElement("section");
    section.className = `trojki-chapter is-${chapter.id}`;
    section.dataset.chapter = chapter.id;
    const title = document.createElement("h2");
    title.textContent = `${CHAPTERS.indexOf(chapter) + 1}. ${chapter.name}`;
    const stars = LEVELS.filter((level) => level.chapter === chapter.id).reduce(
      (sum, level) => sum + (state.levels[level.id]?.stars || 0),
      0,
    );
    const note = document.createElement("small");
    note.textContent = `★ ${stars} / 45`;
    title.append(" ", note);
    const list = document.createElement("ol");
    list.className = "trojki-path";
    for (const level of LEVELS.filter((entry) => entry.chapter === chapter.id)) {
      const item = document.createElement("li");
      item.style.setProperty("--shift", String([0, 1, 2, 1][(level.id - 1) % 4]));
      const button = document.createElement("button");
      button.type = "button";
      button.className = "trojki-level";
      button.dataset.level = String(level.id);
      const locked = !open && level.id > state.unlocked;
      const earned = state.levels[level.id]?.stars || 0;
      button.disabled = locked;
      if (level.id === current) button.classList.add("is-current");
      if (earned) button.classList.add("is-done");
      button.setAttribute(
        "aria-label",
        locked ? `Poziom ${level.id} — zablokowany` : `Poziom ${level.id}${earned ? ` — gwiazdki: ${earned} z 3` : ""}`,
      );
      button.innerHTML = `<span class="trojki-level-number">${locked ? ICONS.lock : level.id}</span><span class="trojki-level-stars" aria-hidden="true">${STARS(earned)}</span>`;
      button.addEventListener("click", () => onPick(level.id));
      item.append(button);
      list.append(item);
    }
    section.append(title, list);
    root.append(section);
  }
  root.querySelector(".is-current")?.scrollIntoView?.({ block: "center" });
}
