// „Doładuj Wypluffki” — symulacja kupowania waluty (Analiza 7b, rozdz. 7; etap W3). Nikt nic nie płaci: pakiety
// z naklejkami, metoda płatności „Hu-hu na kozę” (karta i BLIK wyszarzone — „Banki nie akceptują wypluffków”),
// „Przetwarzanie płatności…”, a na koniec dowód wpłaty: Sówka robi hu-hu na kozę (wariant obrazka według kwoty —
// `sceneFor`, uwaga właściciela W1f z 2026-11-29), pakiet, kwota, kod HU-XXXX-XX i data. Gracz robi zrzut ekranu
// i wysyła go Koziemu Adminowi; prośba trafia do kolejki w panelu admina (`cloud.bank.requestTopUp`).
import { selectedSpecies } from "../meta/shop.js";
import { KOZI_ADMIN, MAX_PENDING, PACKAGES, ownedIds, packageById, requestTopUp, sceneFor } from "../meta/wypluffki.js";
import { SVG_BASE } from "../world/catalog.js";
import { COSMETIC_SPRITES } from "../world/owl.js";
import { recolorOwl } from "../world/species.js";
import { WYPLUFFKA_SVG } from "./art.js";
import { uiIcon } from "./butik-icons.js";
import { onEscape } from "./sheet.js";

const K = "#3b2f4a";
const number = new Intl.NumberFormat("pl-PL");
// Liczba po polsku (bez ujemnych) i data z godziną na dowodzie wpłaty.
const formatNumber = (value) => number.format(Math.max(0, Math.floor(Number(value) || 0)));
const formatDate = (ms) =>
  new Date(ms).toLocaleString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
// Zamienia znaki specjalne HTML na encje (teksty wstawiane do HTML i SVG).
const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character],
  );

// Napisy „Przetwarzanie płatności…” (ok. 2 s, stuknięcie pomija).
export const PROCESSING = Object.freeze(["Łączenie z Sowim Bankiem…", "Weryfikacja kozy…", "Autoryzacja hu-hu…"]);
const PROCESSING_STEP_MS = 650;

// Metody płatności — działa tylko jedna (Analiza 7b, rozdz. 7.3; napis z uwagi W1b).
export const METHODS = Object.freeze([
  { id: "huhu", label: "Hu-hu na kozę", note: "polecane przez 10 na 10 sów", enabled: true },
  { id: "karta", label: "Karta kredytowa", note: "Banki nie akceptują wypluffków", enabled: false },
  { id: "blik", label: "BLIK", note: "Banki nie akceptują wypluffków", enabled: false },
  { id: "szyszki", label: "Szyszki", note: "wkrótce", enabled: false },
]);

export const REGULAMIN = Object.freeze([
  "§1 Wypluffki nie są prawdziwe i nic nie kosztują.",
  "§2 Koza nie zgłasza roszczeń.",
  `§3 ${KOZI_ADMIN.kto} ma zawsze rację.`,
]);

// Komunikaty powodów odmowy prośby (`requestTopUp`).
export const TOPUP_REASONS = Object.freeze({
  kolejka: "Sowi Bank przetwarza Twoje poprzednie hu-hu. Koza musi odpocząć.",
  raz: "Pakiet Startowy jest naprawdę tylko raz.",
  offline: "Sowi Bank jest teraz niedostępny. Spróbuj za chwilę.",
  unknown: "Nie ma takiego pakietu.",
});

// --- obrazek: Sówka robi hu-hu na kozę (SVG z warstw atlasu; części sowy w kolorach gatunku gracza) ---------------

const partCache = new Map();

/** Adres części grafiki (`sowa/cialo.svg`) jako data URL — części sowy przekolorowane na gatunek gracza. */
export function partUrl(file, species = "sowka") {
  const key = `${species}|${file}`;
  if (!partCache.has(key)) {
    partCache.set(
      key,
      fetch(new URL(file, SVG_BASE))
        .then((response) => (response.ok ? response.text() : Promise.reject(new Error(file))))
        .then((text) => {
          const svg = file.startsWith("sowa/") ? recolorOwl(text, species) : text;
          return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        }),
    );
  }
  return partCache.get(key);
}

// Plik SVG stroju z nazwy grafiki atlasu („garderoba-kokardka” → garderoba/kokardka.svg).
const wardrobeFile = (sprite) => (sprite ? `garderoba/${sprite.slice("garderoba-".length)}.svg` : null);

/** Pliki potrzebne do obrazka (sowa, strój, koza, humbak). */
export function sceneFiles(cosmetic = "none") {
  const extra = COSMETIC_SPRITES[cosmetic] || {};
  return [
    "sowa/skrzydlo-lewe.svg",
    "sowa/skrzydlo-prawe.svg",
    "sowa/cialo.svg",
    "sowa/stopa-lewa.svg",
    "sowa/stopa-prawa.svg",
    "sowa/oczy.svg",
    "sowa/zrenice.svg",
    "kozki/koza.svg",
    "kozki/koza-skok.svg",
    "humbak/humbak.svg",
    wardrobeFile(extra.behind),
    wardrobeFile(extra.front),
  ].filter(Boolean);
}

/**
 * Sówka w pozie „hu-hu” z warstw atlasu: skrzydła w dół (`wings = 0` — wariant cichy) albo poziomo (80°), wielkie
 * oczy, otwarty dziobek (dorysowany), strój z Garderoby (`behind` / `front` — ten sam kwadrat 128 × 128 co sowa).
 */
function owlSvg(url, { x, y, s, wings, cosmetic }) {
  const extra = COSMETIC_SPRITES[cosmetic] || {};
  // Jedna warstwa obrazka (kwadrat 128 × 128) z opcjonalnym przekształceniem.
  const layer = (file, transform = "") =>
    file ? `<image href="${url(file)}" width="128" height="128"${transform ? ` transform="${transform}"` : ""}/>` : "";
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${layer(wardrobeFile(extra.behind))}
    ${layer("sowa/skrzydlo-lewe.svg", `rotate(${wings} 34 68)`)}
    ${layer("sowa/skrzydlo-prawe.svg", `rotate(${-wings} 94 68)`)}
    ${layer("sowa/cialo.svg")}${layer("sowa/stopa-lewa.svg")}${layer("sowa/stopa-prawa.svg")}
    ${layer("sowa/oczy.svg")}${layer("sowa/zrenice.svg", "translate(3 -1)")}
    <path d="M55 67 Q64 63 73 67 Q69 71 64 72 Q59 71 55 67 Z" fill="#f59e3b" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="64" cy="77.5" rx="6.5" ry="5" fill="${K}"/><ellipse cx="64" cy="80" rx="3.4" ry="2" fill="#ff9fb2"/>
    <path d="M57 81 Q64 88 71 81 Q64 84 57 81 Z" fill="#f59e3b" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
    ${layer(wardrobeFile(extra.front))}
  </g>`;
}

// Koza odwrócona w stronę Sówki: `calm` (mruga), `jump` (podskok, sierść dęba, wielkie oko), `wet` (mokra).
function goatSvg(url, { x, y, s, mood }) {
  const file = mood === "jump" ? "kozki/koza-skok.svg" : "kozki/koza.svg";
  const wide = mood !== "calm";
  return `<g transform="translate(${x} ${y}) scale(${-s} ${s})">
    <image href="${url(file)}" width="128" height="128"/>
    ${wide ? `<circle cx="104" cy="47" r="6.5" fill="#fff" stroke="${K}" stroke-width="3"/><circle cx="102" cy="47" r="3" fill="${K}"/>` : ""}
    ${mood === "jump" ? `<path d="M36 58 l-4 -9 M46 55 l-2 -10 M56 54 l0 -10 M66 55 l2 -10 M76 58 l4 -9" stroke="${K}" stroke-width="3" stroke-linecap="round"/>` : ""}
    ${mood === "wet" ? `<path d="M60 40 q4 8 0 10 q-4 -2 0 -10 Z M80 30 q4 8 0 10 q-4 -2 0 -10 Z M40 46 q4 8 0 10 q-4 -2 0 -10 Z" fill="#5cc8e8" stroke="${K}" stroke-width="2"/>` : ""}
  </g>`;
}

// Dymek z napisem (np. „HU-HU!”) na obrazku dowodu wpłaty.
function bubble(x, y, width, text, size) {
  return `<g transform="translate(${x} ${y})"><rect width="${width}" height="${size + 16}" rx="12" fill="#fff" stroke="${K}" stroke-width="3"/>
    <text x="${width / 2}" y="${size + 5}" text-anchor="middle" font-family="Fredoka, system-ui, sans-serif" font-weight="700" font-size="${size}" fill="${K}">${escapeHtml(text)}</text></g>`;
}

// Fale dźwięku „hu-hu” lecące od Sówki ku kozie.
const waves = (x, y, count) =>
  Array.from(
    { length: count },
    (_, index) =>
      `<path d="M${x + index * 9} ${y - 9 - index * 3} q7 ${9 + index * 3} 0 ${18 + index * 6}" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round" opacity="${1 - index * 0.18}"/>`,
  ).join("");

const MEADOW = `<rect width="296" height="210" fill="#d9f2ff"/>
  <ellipse cx="148" cy="214" rx="210" ry="40" fill="#8fdcaa" stroke="${K}" stroke-width="3"/>
  <g fill="#ff9fb2" stroke="${K}" stroke-width="2"><circle cx="40" cy="196" r="5"/><circle cx="250" cy="200" r="5"/><circle cx="150" cy="204" r="4"/></g>`;
const BAY = `<rect width="296" height="96" fill="#d9f2ff"/><rect y="96" width="296" height="114" fill="#4ab7dc"/>
  <path d="M236 150 q40 -10 70 0 l0 70 l-70 0 Z" fill="#e9d7a8" stroke="${K}" stroke-width="3"/>`;

/**
 * Obrazek dowodu wpłaty (SVG 296 × 210) dla wariantu `scene` (`sceneFor(kwota)`): `url(plik)` — adres części
 * (data URL), `cosmetic` — strój Sówki z Garderoby. Cichy: „Hu Hu”, skrzydła w dół, koza mruga; głośny: „HU HU!”,
 * skrzydła poziomo, fale dźwięku, koza podskakuje; z humbakiem: Sówka na grzbiecie humbaka, mokra koza.
 */
export function sceneSvg(scene, url, { cosmetic = "none" } = {}) {
  const wings = scene.skrzydla === "w-dol" ? 0 : 80;
  let body;
  if (scene.id === "humbak") {
    body = `${BAY}<image href="${url("humbak/humbak.svg")}" x="-14" y="104" width="230" height="115"/>
      <g fill="#5cc8e8" stroke="${K}" stroke-width="2"><path d="M78 96 q-10 -26 -2 -40 q6 18 2 40 Z"/><path d="M86 96 q8 -30 20 -36 q-4 20 -20 36 Z"/></g>
      ${owlSvg(url, { x: 40, y: 34, s: 0.78, wings, cosmetic })}${waves(144, 82, 3)}
      ${goatSvg(url, { x: 318, y: 66, s: 0.8, mood: "wet" })}
      ${bubble(10, 8, 150, scene.sowka, 20)}${bubble(206, 22, 98, scene.koza, 18)}`;
  } else if (scene.id === "glosny") {
    body = `${MEADOW}${owlSvg(url, { x: 0, y: 72, s: 1.05, wings, cosmetic })}${waves(138, 128, 3)}
      ${goatSvg(url, { x: 304, y: 42, s: 1.05, mood: "jump" })}
      ${bubble(10, 12, 120, scene.sowka, 22)}${bubble(178, 6, 112, scene.koza, 20)}
      <text x="282" y="70" font-family="Fredoka, system-ui, sans-serif" font-weight="700" font-size="26" fill="#e8465a" stroke="${K}" stroke-width="1.5">!!</text>`;
  } else {
    body = `${MEADOW}${owlSvg(url, { x: 4, y: 70, s: 1.05, wings, cosmetic })}${waves(140, 128, 1)}
      ${goatSvg(url, { x: 300, y: 74, s: 1.05, mood: "calm" })}
      ${bubble(18, 14, 96, scene.sowka, 20)}${bubble(196, 22, 92, scene.koza, 18)}`;
  }
  return `<svg class="dz-topup-scene" data-scene="${scene.id}" viewBox="0 0 296 210" role="img" aria-label="Sówka robi ${escapeHtml(scene.sowka)} na kozę, koza: ${escapeHtml(scene.koza)}">${body}</svg>`;
}

// --- widok -------------------------------------------------------------------------------------------------------

/**
 * Otwiera „Doładuj Wypluffki” (pełny ekran nad Dziuplą): pakiety → metoda płatności → przetwarzanie → dowód wpłaty.
 * `cloud` — SowieCloud (portfel i prośby), `sound(nazwa)` — efekt dźwiękowy, `cosmetic` — strój Sówki, `trigger` —
 * element, na który wraca fokus po zamknięciu, `onClose()` — po zamknięciu (np. odświeżenie Butiku), `now` i `random`
 * (testy). → { element, close() }.
 */
export function openTopUp({
  cloud,
  sound = () => {},
  cosmetic = "none",
  trigger = null,
  now = () => Date.now(),
  random = Math.random,
  onClose = () => {},
} = {}) {
  const root = document.createElement("div");
  root.className = "dz-topup";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-labelledby", "dzTopUpTitle");
  document.body.appendChild(root);
  document.documentElement.classList.add("dz-topup-open");
  let closed = false;
  // Escape zamyka tylko arkusz na wierzchu (Doładuj otwarte z Sowiego Butiku — shared/dziupla/sheet.js).
  const release = onEscape(close);

  // Zamyka okno doładowania raz: Escape, klasa strony, fokus na przycisku i onClose.
  function close() {
    if (closed) return;
    closed = true;
    release();
    root.remove();
    document.documentElement.classList.remove("dz-topup-open");
    trigger?.focus?.({ preventScroll: true });
    onClose();
  }

  // Nagłówek kroku: tytuł, „Zamknij” i (od kroku 2) „Wróć”.
  const header = (title, back = false) => `<header class="dz-topup-head">
      ${back ? `<button type="button" class="dz-topup-icon" data-topup-back aria-label="Wróć">←</button>` : ""}
      <h2 id="dzTopUpTitle">${title}</h2>
      <button type="button" class="dz-topup-icon" data-topup-close aria-label="Zamknij">✕</button>
    </header>`;
  root.addEventListener("click", (event) => {
    if (event.target.closest("[data-topup-close]")) close();
  });

  // Krok 1 — pakiety.
  async function showPackages() {
    const wallet = cloud?.bank?.wallet?.();
    const requests = (await cloud?.bank?.requests?.(20)) || [];
    if (closed) return;
    const pending = requests.filter((request) => request.status === "czeka");
    const owned = ownedIds(wallet);
    const starterTaken =
      requests.some((request) => request.pakiet === "startowy" && request.status !== "odrzucone") ||
      packageById("startowy").bonus.some((id) => owned.has(id));
    const card = (
      pack,
    ) => `<button type="button" class="dz-pack${pack.id === "humbak" ? " is-wide" : ""}${pack.raz ? " is-starter" : ""}" data-pack="${pack.id}">
        ${pack.naklejka ? `<span class="dz-pack-badge">${escapeHtml(pack.naklejka)}${pack.naklejkaIkona ? ` ${uiIcon(pack.naklejkaIkona, { inline: true })}` : ""}</span>` : ""}
        <strong>${escapeHtml(pack.label)}</strong>
        <span class="dz-pack-amount">${WYPLUFFKA_SVG} ${formatNumber(pack.kwota)}${pack.gratis ? ` <small>(${escapeHtml(pack.gratis)})</small>` : ""}</span>
        ${pack.opis ? `<small>${escapeHtml(pack.opis)}</small>` : ""}
        <span class="dz-pack-price">${pack.przedtem ? `<s>${escapeHtml(pack.przedtem)}</s> ` : ""}${escapeHtml(pack.cena)}</span>
      </button>`;
    const packs = PACKAGES.filter((pack) => !(pack.raz && starterTaken));
    root.innerHTML = `<div class="dz-topup-sheet">
      ${header("Doładuj Wypluffki")}
      <p class="dz-topup-saldo">${WYPLUFFKA_SVG} Na koncie: <strong>${wallet ? formatNumber(wallet.saldo) : "–"}</strong></p>
      <div class="dz-packs">${packs.map(card).join("")}</div>
      ${
        pending.length
          ? `<p class="dz-topup-queue">Twoje hu-hu w kolejce (${pending.length}/${MAX_PENDING}): ${pending
              .map(
                (request) =>
                  `<span>${escapeHtml(request.id || request.kod)} ${uiIcon("klepsydra", { inline: true })}</span>`,
              )
              .join(" ")}</p>`
          : ""
      }
      <details class="dz-topup-rules"><summary>Regulamin Sowiego Banku</summary><p>${REGULAMIN.join("<br>")}</p></details>
    </div>`;
    root
      .querySelectorAll("[data-pack]")
      .forEach((button) => button.addEventListener("click", () => showMethod(packageById(button.dataset.pack))));
    root.querySelector("[data-pack]")?.focus();
  }

  // Krok 2 — metoda płatności.
  function showMethod(pack) {
    root.innerHTML = `<div class="dz-topup-sheet">
      ${header("Metoda płatności", true)}
      <p class="dz-topup-lead">${escapeHtml(pack.label)} · ${WYPLUFFKA_SVG} ${formatNumber(pack.kwota)}</p>
      <fieldset class="dz-methods"><legend class="dz-visually-hidden">Wybierz metodę płatności</legend>
        ${METHODS.map(
          (method) => `<label class="dz-method${method.enabled ? "" : " is-disabled"}">
            <input type="radio" name="metoda" value="${method.id}"${method.enabled ? " checked" : " disabled"} />
            <span><strong>${escapeHtml(method.label)}</strong><small>${escapeHtml(method.note)}</small></span>
          </label>`,
        ).join("")}
      </fieldset>
      <button type="button" class="dz-topup-pay" data-topup-pay>Zapłać hu-hu</button>
    </div>`;
    root.querySelector("[data-topup-back]").addEventListener("click", showPackages);
    root.querySelector("[data-topup-pay]").addEventListener("click", () => showProcessing(pack));
    root.querySelector("[data-topup-pay]").focus();
  }

  // Krok 3 — „Przetwarzanie płatności…” (w tym czasie zapis prośby).
  function showProcessing(pack) {
    root.innerHTML = `<div class="dz-topup-sheet dz-topup-processing" data-topup-processing>
      <div class="dz-topup-spinner" aria-hidden="true">${uiIcon("sowa")}</div>
      <p class="dz-topup-step" role="status" aria-live="polite">${PROCESSING[0]}</p>
      <p class="dz-topup-skip">Stuknij, żeby pominąć</p>
    </div>`;
    let step = 0;
    let skip = null;
    const skipped = new Promise((resolve) => (skip = resolve));
    root.querySelector("[data-topup-processing]").addEventListener("click", () => skip());
    const timer = setInterval(() => {
      step += 1;
      const node = root.querySelector(".dz-topup-step");
      if (node && step < PROCESSING.length) node.textContent = PROCESSING[step];
    }, PROCESSING_STEP_MS);
    const wait = new Promise((resolve) => setTimeout(resolve, PROCESSING_STEP_MS * PROCESSING.length));
    const request = requestTopUp(pack.id, { cloud, random });
    Promise.all([request, Promise.race([wait, skipped])]).then(([result]) => {
      clearInterval(timer);
      if (closed) return;
      if (result?.ok) showProof(pack, result);
      else showRefusal(result?.reason);
    });
  }

  // Odmowa Sowiego Banku (kolejka, pakiet startowy już wzięty, brak sieci) z powrotem do pakietów.
  function showRefusal(reason) {
    root.innerHTML = `<div class="dz-topup-sheet">
      ${header("Sowi Bank")}
      <p class="dz-topup-lead" role="alert">${escapeHtml(TOPUP_REASONS[reason] || TOPUP_REASONS.offline)}</p>
      <button type="button" class="dz-topup-pay" data-topup-back>Wróć do pakietów</button>
    </div>`;
    root.querySelector("[data-topup-back]").addEventListener("click", showPackages);
    root.querySelector("[data-topup-back]").focus();
  }

  // Krok 4 — dowód wpłaty z obrazkiem (zrzut ekranu dla Koziego Admina).
  async function showProof(pack, result) {
    const scene = sceneFor(result.kwota);
    const species = selectedSpecies(cloud?.profile?.());
    const files = sceneFiles(cosmetic);
    const urls = new Map(
      await Promise.all(files.map(async (file) => [file, await partUrl(file, species).catch(() => "")])),
    );
    if (closed) return;
    const svg = sceneSvg(scene, (file) => urls.get(file) || "", { cosmetic });
    const offline = typeof navigator !== "undefined" && navigator.onLine === false;
    root.innerHTML = `<div class="dz-topup-sheet dz-proof" data-topup-proof data-scene="${scene.id}">
      <div class="dz-proof-title">
        <h2 id="dzTopUpTitle">SOWI BANK · DOWÓD WPŁATY</h2>
        <button type="button" class="dz-topup-icon" data-topup-close aria-label="Zamknij">✕</button>
      </div>
      <div class="dz-proof-scene">${svg}</div>
      <dl class="dz-receipt">
        <div><dt>Pakiet</dt><dd>${escapeHtml(pack.label)}</dd></div>
        <div><dt>Kwota</dt><dd>${formatNumber(result.kwota)} ${WYPLUFFKA_SVG}</dd></div>
        <div><dt>Zapłacono</dt><dd>${escapeHtml(pack.cena)}</dd></div>
        <div><dt>Kod</dt><dd class="dz-receipt-code" data-topup-code>${escapeHtml(result.kod)}</dd></div>
        <div><dt>Data</dt><dd>${formatDate(result.at || now())}</dd></div>
        <div><dt>Status</dt><dd>${offline ? "zapisze się po powrocie internetu" : `czeka na ${KOZI_ADMIN.kogo} ${uiIcon("klepsydra", { inline: true })}`}</dd></div>
      </dl>
      <p class="dz-proof-tip">${uiIcon("aparat", { inline: true })} Zrób zrzut ekranu i wyślij go ${KOZI_ADMIN.komu}</p>
      <div class="dz-proof-actions">
        <button type="button" class="dz-topup-secondary" data-topup-share>Udostępnij obrazek</button>
        <button type="button" class="dz-topup-pay" data-topup-close>Gotowe</button>
      </div>
      <p class="dz-proof-fine">*Wypluffki nie są prawdziwe. Koza nie ucierpiała.</p>
    </div>`;
    root
      .querySelector("[data-topup-share]")
      .addEventListener("click", () => shareProof({ svg, pack, result, scene }).catch(() => {}));
    sound("hu-hu");
    root.querySelector(".dz-proof-actions [data-topup-close]").focus();
  }

  showPackages();
  return { element: root, close };
}

// --- „Udostępnij obrazek” (Web Share z plikiem PNG; bez obsługi — zapis pliku) ----------------------------------

/** Cały dowód wpłaty jako jeden SVG 600 × 760 (obrazek + dane) — do zamiany na PNG. */
export function proofSvg({ svg, pack, result }) {
  const rows = [
    ["Pakiet", pack.label],
    ["Kwota", `${formatNumber(result.kwota)} Wypluffków`],
    ["Zapłacono", pack.cena],
    ["Kod", result.kod],
    ["Data", formatDate(result.at || Date.now())],
    ["Status", `czeka na ${KOZI_ADMIN.kogo}`],
  ];
  const scene = svg.replace("<svg ", '<svg x="24" y="70" width="552" height="392" ');
  // Napis SVG czcionką Fredoka.
  const text = (x, y, value, { size = 22, weight = 500, anchor = "start" } = {}) =>
    `<text x="${x}" y="${y}" font-family="Fredoka, system-ui, sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${K}">${escapeHtml(value)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="760" viewBox="0 0 600 760">
    <rect width="600" height="760" rx="28" fill="#fff6e3"/>
    ${text(300, 48, "SOWI BANK · DOWÓD WPŁATY", { size: 26, weight: 700, anchor: "middle" })}
    ${scene}
    <rect x="24" y="480" width="552" height="236" rx="18" fill="#fff" stroke="#c9b8d8" stroke-width="3" stroke-dasharray="8 6"/>
    ${rows.map(([label, value], index) => `${text(48, 520 + index * 34, label)}${text(552, 520 + index * 34, value, { weight: 700, anchor: "end" })}`).join("")}
    ${text(300, 746, "*Wypluffki nie są prawdziwe. Koza nie ucierpiała.", { size: 16, anchor: "middle" })}
  </svg>`;
}

// Zapisuje dowód wpłaty jako PNG 1200 × 1520: udostępnianie systemowe telefonu, a bez niego pobranie pliku.
async function shareProof({ svg, pack, result }) {
  const source = proofSvg({ svg, pack, result });
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1520;
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  const file = new File([blob], `sowi-bank-${result.kod}.png`, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: "Sowi Bank — dowód wpłaty", text: `Hu-hu! ${result.kod}` });
    return;
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 4000);
}
