// Atlas grafik — strona: spis działów, karty grafik z numerem ID i opisem, wyszukiwarka i rysowanie podglądów
// dopiero wtedy, gdy karta jest blisko ekranu (grafik jest ponad tysiąc). Wpisy dają moduły z folderu sekcje/,
// numery ID — rejestr atlas-id.js (stałe; nowe dopisuje `node scripts/atlas-id.mjs`).
import { ATLAS_IDS } from "./atlas-id.js";
import { SECTIONS } from "./sekcje/index.js";

const SIZE = [220, 160];
const RATIO = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
const root = document.querySelector("[data-atlas]");
const toc = document.querySelector("[data-atlas-toc]");
const counter = document.querySelector("[data-atlas-count]");
const search = document.querySelector("[data-atlas-search]");

// Element strony z właściwościami i dziećmi.
const el = (tag, props = {}, children = []) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

const cards = [];
const pending = new Map();

/** Rysuje podgląd jednej karty (raz). → { ok, blank, error } */
function drawCard(card) {
  if (pending.has(card.node)) return pending.get(card.node);
  const { entry, canvas } = card;
  const [w, h] = entry.size || SIZE;
  const context = canvas.getContext("2d");
  context.setTransform(RATIO, 0, 0, RATIO, 0, 0);
  context.lineJoin = "round";
  context.lineCap = "round";
  const job = (async () => {
    try {
      if (entry.bg) {
        context.fillStyle = entry.bg;
        context.fillRect(0, 0, w, h);
      }
      context.save();
      await entry.draw(context, w, h);
      context.restore();
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let blank = true;
      const first = [pixels[0], pixels[1], pixels[2], pixels[3]];
      for (let index = 4; index < pixels.length; index += 4 * 7) {
        if (
          pixels[index] !== first[0] ||
          pixels[index + 1] !== first[1] ||
          pixels[index + 2] !== first[2] ||
          pixels[index + 3] !== first[3]
        ) {
          blank = false;
          break;
        }
      }
      return { ok: true, blank };
    } catch (error) {
      console.error(`Atlas grafik: błąd rysowania ${entry.key}`, error);
      card.node.classList.add("is-error");
      card.node.append(el("p", { className: "atlas-error", textContent: `Błąd rysowania: ${error.message}` }));
      return { ok: false, error: String(error?.message || error) };
    }
  })();
  pending.set(card.node, job);
  return job;
}

// Karta grafiki: płótno podglądu, numer ID, nazwa, „Co to”, „Kiedy”, gra / gry i tekst do wyszukiwarki.
function buildCard(entry, section) {
  const id = ATLAS_IDS[entry.key];
  if (!id) console.warn(`Atlas grafik: brak numeru ID dla ${entry.key} (uruchom node scripts/atlas-id.mjs)`);
  const [w, h] = entry.size || SIZE;
  const canvas = el("canvas", {
    className: "atlas-preview",
    width: Math.round(w * RATIO),
    height: Math.round(h * RATIO),
  });
  canvas.style.aspectRatio = `${w} / ${h}`;
  canvas.style.maxWidth = `${w}px`;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", entry.name);
  const games = Array.isArray(entry.games) ? entry.games.join(", ") : entry.games;
  const node = el("article", { className: "atlas-card", id: `id-${id || entry.key.replace(/[^a-z0-9]+/gi, "-")}` }, [
    canvas,
    el("p", { className: "atlas-id", textContent: `ID ${id || "?"}` }),
    el("h4", { textContent: entry.name }),
    el("dl", {}, [
      el("dt", { textContent: "Co to" }),
      el("dd", { textContent: entry.what }),
      el("dt", { textContent: "Kiedy" }),
      el("dd", { textContent: entry.when }),
      el("dt", { textContent: games.includes(",") ? "Gry" : "Gra" }),
      el("dd", { textContent: games }),
    ]),
  ]);
  node.dataset.id = String(id || "");
  node.dataset.key = entry.key;
  node.dataset.search = `${id || ""} ${entry.name} ${entry.what} ${entry.when} ${games} ${section.title}`.toLowerCase();
  const card = { entry, id, node, canvas, section };
  cards.push(card);
  return node;
}

// Spis działów (z liczbą grafik) i działy z grupami kart; licznik grafik.
function render() {
  for (const section of SECTIONS) {
    const count = section.groups.reduce((sum, group) => sum + group.items.length, 0);
    toc.append(
      el("a", { href: `#dzial-${section.id}` }, [section.title, " ", el("span", { textContent: `(${count})` })]),
    );
    const node = el("section", { className: "atlas-section", id: `dzial-${section.id}` }, [
      el("h2", { textContent: section.title }),
    ]);
    if (section.note) node.append(el("p", { className: "atlas-section-note", textContent: section.note }));
    for (const group of section.groups) {
      const grid = el("div", { className: "atlas-grid" });
      for (const entry of group.items) grid.append(buildCard(entry, section));
      const groupNode = el("div", { className: "atlas-group" }, [el("h3", { textContent: group.title })]);
      if (group.note) groupNode.append(el("p", { className: "atlas-section-note", textContent: group.note }));
      groupNode.append(grid);
      node.append(groupNode);
    }
    root.append(node);
  }
  counter.textContent = `Grafik w atlasie: ${cards.length}.`;
}

// Rysowanie podglądu, gdy karta jest najwyżej 800 px od ekranu (raz).
function watch() {
  const observer = new IntersectionObserver(
    (records) => {
      for (const record of records) {
        if (!record.isIntersecting) continue;
        observer.unobserve(record.target);
        const card = cards.find((item) => item.node === record.target);
        if (card) drawCard(card);
      }
    },
    { rootMargin: "800px 0px" },
  );
  for (const card of cards) observer.observe(card.node);
}

// Wyszukiwarka: liczba — początek numeru ID, tekst — nazwa, opis, gra, dział; puste grupy i działy znikają.
function filter() {
  const query = search.value.trim().toLowerCase();
  let shown = 0;
  for (const card of cards) {
    const visible =
      !query ||
      (/^\d+$/.test(query) ? String(card.id || "").startsWith(query) : card.node.dataset.search.includes(query));
    card.node.hidden = !visible;
    if (visible) shown += 1;
  }
  for (const section of root.querySelectorAll(".atlas-section, .atlas-group")) {
    section.hidden = !section.querySelector(".atlas-card:not([hidden])");
  }
  counter.textContent = query ? `Pasuje: ${shown} z ${cards.length}.` : `Grafik w atlasie: ${cards.length}.`;
}

render();
watch();
search.addEventListener("input", filter);
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();

// Hak dla testów: rysuje wszystkie podglądy i zwraca listę błędów i pustych rysunków.
window.atlasGrafik = {
  count: () => cards.length,
  keys: () => cards.map((card) => card.entry.key),
  async drawAll() {
    const results = [];
    for (const card of cards) results.push({ key: card.entry.key, ...(await drawCard(card)) });
    return {
      drawn: results.filter((item) => item.ok).length,
      errors: results.filter((item) => !item.ok).map((item) => `${item.key}: ${item.error}`),
      blank: results.filter((item) => item.ok && item.blank).map((item) => item.key),
      missingIds: cards.filter((card) => !card.id).map((card) => card.entry.key),
    };
  },
};
