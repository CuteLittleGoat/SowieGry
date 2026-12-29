// Panel admina Sowiego Banku (Analiza 7b, rozdz. 8 — etap W2): saldo Wypluffków gracza, kolejka próśb „Hu-hu
// w kolejce” ze zrzutów ekranu, doładowanie i korekta, zwroty zakupów, ogłoszenie i promocja w Butiku (z „Reset”),
// historia. Listy pokazują ostatnie 30 dni (uwagi właściciela z 2026-11-30). Od etapu W10 także kopia zapasowa:
// „Pobierz kopię zapasową” (podsumowanie, potem plik JSON) i „Przywróć z pliku” (podgląd, potwierdzenie, najpierw plik
// z kopią obecnego stanu) — przez `SowieCloud.backup`. Od 2026-12-28 karta „Sowie Eventy” (Analiza 15): włącz, wyłącz
// i powtórz event obejmujący wszystkie gry — `SowieCloud.eventy`, treść karty w SowieEventy/silnik/panel.js.
// Dane wyłącznie przez SowieCloud (`SowieCloud.bank` — shared/sowie-cloud.js); hasło „KoziAdmin” jest w kodzie
// (decyzja właściciela — jeden gracz i jeden admin, bez zaawansowanych zabezpieczeń).
import { WYPLUFFKA_SVG } from "../shared/dziupla/art.js";
import { levelInfo } from "../shared/meta/academy.js";
import { PACKAGES, itemById, packageById, stockLabel, vipLevel } from "../shared/meta/wypluffki.js";
import { worldIcon } from "../shared/ui/world-icons.js";
import { akcjeEventow, eventyHtml } from "../SowieEventy/silnik/panel.js";

const cloud = window.SowieCloud;
const bank = cloud?.bank;

// Ile czekamy na portfel, zanim pokażemy podpowiedź o regułach (przed publikacją reguł z etapu W2 baza odmawia).
const UNKNOWN_HINT_MS = 8000;
// Kolejka i historia odświeżają się co tyle, gdy karta jest widoczna (prośby nie mają nasłuchu — zwykłe zapytanie).
const REFRESH_MS = 30_000;
// Uwaga właściciela z 2026-11-30: kolejka hu-hu, „Załatwione”, ostatnie zakupy i historia pokazują tylko ostatnie
// 30 dni. Z bazy czytamy najwyżej tyle najnowszych wpisów (jeden gracz — w 30 dni nie uzbiera się więcej).
const RECENT_DAYS = 30;
const RECENT_MS = RECENT_DAYS * 24 * 3600 * 1000;
const FETCH_LIMIT = 200;
// Wpis z ostatnich 30 dni (wpis bez czasu — zapisany przed chwilą, czas z serwera jeszcze nie wrócił — też).
export const isRecent = (at, now = Date.now()) => !at || now - Number(at) <= RECENT_MS;

// Pomocniki: element strony, liczby po polsku, znak zmiany (+ / −), czas wpisu, bezpieczny HTML.
const $ = (selector) => document.querySelector(selector);
const number = new Intl.NumberFormat("pl-PL");
const formatNumber = (value) => number.format(Math.max(0, Math.floor(Number(value) || 0)));
const signed = (value) => `${value > 0 ? "+" : "−"}${formatNumber(Math.abs(value))}`;
const formatTime = (ms) =>
  ms
    ? new Date(ms).toLocaleString("pl-PL", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })
    : "—";
const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character],
  );

// Komunikaty dla powodów z SowieCloud.bank (`{ ok: false, reason }`).
export const REASONS = Object.freeze({
  offline: "Brak połączenia z Sowim Bankiem — sprawdź internet.",
  laczenie: "Jeszcze się łączę — spróbuj za chwilę.",
  admin: "Najpierw wpisz hasło admina.",
  "brak-portfela": "Portfel gracza jeszcze nie istnieje.",
  istnieje: "Portfel gracza już istnieje.",
  zalatwione: "Ta prośba jest już załatwiona — to może stary zrzut ekranu?",
  "brak-prosby": "Nie ma takiej prośby.",
  saldo: "Gracz ma za mało Wypluffków.",
  kwota: "Kwota musi być od 1 do 100 000.",
  kod: "Zły kod prośby.",
  brak: "Gracz nie ma tej rzeczy.",
  promocja: "Promocja: od 1 do 90% i data końca.",
  unknown: "Nieznana rzecz.",
  // Sowie Eventy: naraz trwa najwyżej jeden (K23).
  "inny-event": "Naraz może trwać tylko jeden event — najpierw wyłącz ten, który trwa.",
  // Kopia zapasowa (W10).
  kopia: "Plik kopii odrzucony:",
  "kopia-przed": "Nie udało się zapisać kopii obecnego stanu — niczego nie zmieniłem.",
  reguly: "Baza odmówiła dostępu — sprawdź reguły Firestore.",
  przerwane: "Przywracanie przerwane (brak sieci?) — część danych już zmieniona. Spróbuj jeszcze raz.",
  blad: "Coś poszło nie tak. Spróbuj jeszcze raz.",
});

const KINDS_LABEL = Object.freeze({ doladowanie: "Doładowanie", korekta: "Korekta", zwrot: "Zwrot", zakup: "Zakup" });
// Stan prośby jako kolorowa plakietka (od 6.12 I5 bez emoji — kolor nadaje admin.css po `data-status`).
const STATUS_LABEL = Object.freeze({ czeka: "czeka", zatwierdzone: "zatwierdzone", odrzucone: "odrzucone" });
const statusBadge = (status) =>
  `<span class="admin-status" data-status="${escapeHtml(status)}">${STATUS_LABEL[status] || escapeHtml(status)}</span>`;
const STATUS_TEXT = Object.freeze({
  online: "połączono",
  zapisywanie: "zapisuję…",
  laczenie: "łączę…",
  offline: "bez internetu",
  blad: "błąd zapisu",
  haslo: "",
});

// Nazwa pakietu doładowania i rzeczy z Butiku (nieznane — identyfikator).
const packageLabel = (id) => packageById(id)?.label || id || "—";
const itemLabel = (id) => itemById(id)?.label || id;

const state = {
  wallet: null,
  known: false,
  requests: [],
  history: [],
  confirm: null,
  announceFilled: false,
  // Kopia zapasowa (W10): pobrana kopia czekająca na „Zapisz plik” i wczytany plik czekający na „Przywróć”.
  backup: null,
  restore: null,
};

// --- ekran hasła admina ---------------------------------------------------------------------------

// Ekran hasła admina: rysowane ikonki (6.12 I5 — Sówka, Wypluffka i kózka nad tytułem, oczko, kózka przy błędzie),
// pokaż / ukryj hasło, odblokowanie (`bank.unlockAdmin`) i przejście do panelu.
function showGate() {
  $("[data-admin-gate]").hidden = false;
  $("[data-admin-panel]").hidden = true;
  const form = $("[data-admin-login]");
  const input = $("#adminPassword");
  const error = $("[data-admin-login-error]");
  const eye = $("[data-admin-eye]");
  $("[data-admin-hero]").innerHTML = `${worldIcon("sowka")}${WYPLUFFKA_SVG}${worldIcon("kozka")}`;
  $("[data-admin-goat]").innerHTML = worldIcon("kozka", { inline: true });
  eye.innerHTML = worldIcon("oko");
  eye.addEventListener("click", () => {
    const visible = input.type === "password";
    input.type = visible ? "text" : "password";
    eye.setAttribute("aria-pressed", String(visible));
    eye.setAttribute("aria-label", visible ? "Ukryj hasło" : "Pokaż hasło");
    eye.innerHTML = worldIcon(visible ? "oko-zamkniete" : "oko");
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (bank.unlockAdmin(input.value)) {
      input.value = "";
      error.hidden = true;
      showPanel();
    } else {
      error.hidden = false;
      input.select();
    }
  });
  input.focus();
}

// --- panel ------------------------------------------------------------------------------------------

// Komunikat nad panelem (ok / błąd; pusty — ukryty).
function message(text, kind = "ok") {
  const node = $("[data-admin-message]");
  node.textContent = text;
  node.dataset.kind = kind;
  node.hidden = !text;
}

// Powód porażki operacji po polsku (kopia zapasowa — z listą problemów pliku i postępem przerwanego przywracania).
function reasonText(result) {
  const text = REASONS[result?.reason] || REASONS.blad;
  if (result?.problems?.length) return `${text} ${result.problems.join(" ")}`;
  if (result?.reason === "przerwane") return `${text} Zapisano ${result.zrobione} z ${result.wszystkie} zmian.`;
  return text;
}

// Stan połączenia z chmurą w nagłówku panelu.
function renderStatus(status) {
  $("[data-admin-status]").textContent = STATUS_TEXT[status] ?? status;
  $("[data-admin-status]").dataset.status = status;
}

// Portfel gracza: saldo, doładowano / wydano, VIP, zapasy i ostatnie zakupy (albo przycisk „Załóż portfel”).
function renderWallet() {
  const wallet = state.wallet;
  $("[data-admin-unknown]").hidden = state.known;
  $("[data-admin-create]").hidden = !state.known || Boolean(wallet);
  $("[data-admin-wallet]").hidden = !wallet;
  if (!wallet) return;
  const vip = vipLevel(wallet.wydano);
  $("[data-admin-saldo]").textContent = formatNumber(wallet.saldo);
  // Zapasy zakupów wielokrotnych (od 2026-12-01 — np. ruchy do trybu bez końca Sowich Trójek); puste się nie pokazują.
  const stocks = Object.entries(wallet.zapasy || {})
    .filter(([, count]) => count > 0)
    .map(([key, count]) => `${stockLabel(key)}: ${formatNumber(count)}`);
  $("[data-admin-stats]").textContent =
    `Doładowano ${formatNumber(wallet.doladowano)} · Wydano ${formatNumber(wallet.wydano)} · VIP: ${vip.label}${
      stocks.length ? ` · Zapasy — ${stocks.join(", ")}` : ""
    }`;
  const bought = Object.entries(wallet.kupione || {})
    .filter(([, entry]) => isRecent(entry.at))
    .sort((a, b) => b[1].at - a[1].at);
  $("[data-admin-bought-count]").textContent = String(bought.length);
  $("[data-admin-bought]").innerHTML = bought.length
    ? bought
        .map(
          ([id, entry]) => `<li class="admin-item" data-item="${escapeHtml(id)}">
            <span><strong>${escapeHtml(itemLabel(id))}</strong> · ${formatNumber(entry.cena)} · ${formatTime(entry.at)}</span>
            <button type="button" class="admin-button is-small is-secondary" data-action="refund" data-id="${escapeHtml(id)}">Zwrot</button>
          </li>`,
        )
        .join("")
    : `<li class="admin-empty">W ostatnich ${RECENT_DAYS} dniach gracz nic nie kupił.</li>`;
  if (!state.announceFilled) {
    state.announceFilled = true;
    $("[data-announce-text]").value = wallet.ogloszenie || "";
    if (wallet.promocja) {
      $("[data-announce-percent]").value = String(wallet.promocja.procent);
      $("[data-announce-until]").value = new Date(wallet.promocja.do - 1).toLocaleDateString("sv-SE");
    }
  }
}

// Prośby o doładowanie z ostatnich 30 dni: czekające (Zatwierdź / Inna kwota / Odrzuć) i załatwione; licznik w tytule
// karty.
function renderRequests() {
  const recent = state.requests.filter((request) => isRecent(request.at));
  const waiting = recent.filter((request) => request.status === "czeka");
  const done = recent.filter((request) => request.status !== "czeka");
  $("[data-admin-done-count]").textContent = String(done.length);
  $("[data-admin-pending]").textContent = String(waiting.length);
  document.title = waiting.length ? `(${waiting.length}) Sowi Bank` : "Sowi Bank";
  $("[data-admin-queue]").innerHTML = waiting.length
    ? waiting
        .map(
          (request) => `<li class="admin-request" data-request="${escapeHtml(request.kod)}">
            <span><strong>${escapeHtml(request.kod)}</strong> · ${escapeHtml(packageLabel(request.pakiet))} ·
              ${formatNumber(request.kwota)} · ${formatTime(request.at)}</span>
            <span class="admin-row">
              <button type="button" class="admin-button is-small" data-action="approve" data-kod="${escapeHtml(request.kod)}">Zatwierdź ${formatNumber(request.kwota)}</button>
              <button type="button" class="admin-button is-small is-secondary" data-action="approve-other" data-kod="${escapeHtml(request.kod)}">Inna kwota</button>
              <button type="button" class="admin-button is-small is-danger" data-action="reject" data-kod="${escapeHtml(request.kod)}">Odrzuć</button>
            </span>
          </li>`,
        )
        .join("")
    : `<li class="admin-empty">Nic nie czeka. Koza odpoczywa.</li>`;
  $("[data-admin-done]").innerHTML = done.length
    ? done
        .map(
          (request) => `<li>${escapeHtml(request.kod)} · ${escapeHtml(packageLabel(request.pakiet))} ·
            ${statusBadge(request.status)}${
              request.status === "zatwierdzone" ? ` +${formatNumber(request.kwotaPrzyznana)}` : ""
            }${request.notka ? ` · „${escapeHtml(request.notka)}”` : ""}</li>`,
        )
        .join("")
    : `<li class="admin-empty">Jeszcze nic.</li>`;
}

// Historia portfela z ostatnich 30 dni: zmiana, rodzaj, kod, notka i saldo po.
function renderHistory() {
  const recent = state.history.filter((entry) => isRecent(entry.at));
  $("[data-admin-history]").innerHTML = recent.length
    ? recent
        .map(
          (entry) =>
            `<li data-kind="${escapeHtml(entry.rodzaj)}">${formatTime(entry.at)} · <strong>${signed(
              entry.zmiana,
            )}</strong> · ${escapeHtml(KINDS_LABEL[entry.rodzaj] || entry.rodzaj)}${
              entry.kod
                ? ` · ${escapeHtml(entry.rodzaj === "zakup" || entry.rodzaj === "zwrot" ? itemLabel(entry.kod) : entry.kod)}`
                : ""
            }${entry.notka ? ` · „${escapeHtml(entry.notka)}”` : ""} · saldo ${formatNumber(entry.saldoPo)}</li>`,
        )
        .join("")
    : `<li class="admin-empty">W ostatnich ${RECENT_DAYS} dniach nic się nie działo.</li>`;
}

// Pobiera prośby i historię z banku i rysuje obie listy.
async function refreshLists() {
  const [requests, history] = await Promise.all([bank.requests(FETCH_LIMIT), bank.history(FETCH_LIMIT)]);
  state.requests = requests;
  state.history = history;
  renderRequests();
  renderHistory();
}

// --- kopia zapasowa (W10) ---------------------------------------------------------------------------

// Odmiana po polsku: 1 dokument, 2–4 dokumenty, 5 dokumentów (12–14 — „dokumentów”).
function plural(count, one, few, many) {
  const tens = count % 100;
  const units = count % 10;
  if (count === 1) return one;
  return units >= 2 && units <= 4 && (tens < 12 || tens > 14) ? few : many;
}
const documentsText = (count) => `${formatNumber(count)} ${plural(count, "dokument", "dokumenty", "dokumentów")}`;

// Data i godzina kopii (czas ISO z pliku) po polsku, np. „1.12.2026, 10:30”.
const backupDate = (iso) =>
  Number.isFinite(Date.parse(iso))
    ? new Date(iso).toLocaleString("pl-PL", {
        day: "numeric",
        month: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "nieznanej daty";

// Nazwa pliku z czasem telefonu admina: „sowiegry-kopia-2026-12-20-14-05.json”.
function backupFileName(prefix, ms = Date.now()) {
  const date = new Date(ms);
  const two = (value) => String(value).padStart(2, "0");
  return `${prefix}-${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}-${two(date.getHours())}-${two(date.getMinutes())}.json`;
}

// Zapis kopii do pliku na telefonie albo komputerze (pobieranie z przeglądarki).
function saveFile(backup, name) {
  const blob = new Blob([`${JSON.stringify(backup, null, 2)}\n`], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

// Nazwy gier z rejestru SowieGry (nieznane — identyfikator).
const gameNames = (ids) =>
  ids.map((id) => window.SowiePlatform?.GAME_REGISTRY?.find((entry) => entry.id === id)?.name || id).join(", ");

// Opis danych (`SowieCloud.backup` — opis): dokumenty, gry, wpisy historii, saldo i poziom Akademii.
function describe(opis) {
  const games = opis.gry.length ? ` — gry: ${gameNames(opis.gry)}` : "";
  const history = opis.historia ? `, ${formatNumber(opis.historia)} w historii gier` : "";
  const saldo = opis.saldo === null ? "bez portfela Wypluffków" : `saldo ${formatNumber(opis.saldo)} Wypluffków`;
  return `${documentsText(opis.dokumenty)}${games}${history}; ${saldo}; Akademia: poziom ${levelInfo(opis.xp).level}`;
}

// Okienko pod przyciskami kopii (HTML) albo ukrycie.
function backupBox(html = "") {
  const box = $("[data-backup-info]");
  box.innerHTML = html;
  box.hidden = !html;
  if (html) box.scrollIntoView?.({ block: "nearest" });
}

// Wczytany plik kopii → podgląd przywrócenia (albo komunikat, czemu plik jest zły).
async function readBackupFile(file) {
  state.restore = null;
  backupBox("");
  let backup = null;
  try {
    backup = JSON.parse(await file.text());
  } catch (_error) {
    message("To nie jest plik kopii SowieGry — nie da się go odczytać.", "error");
    return;
  }
  message("Sprawdzam plik kopii…");
  const result = await cloud.backup.preview(backup);
  if (!result.ok) {
    message(reasonText(result), "error");
    return;
  }
  message("");
  state.restore = { backup, utworzono: result.utworzono };
  const kept = result.plan.zostaja.length
    ? `<li>Zostają bez zmian (kopia ich nie ma, a nie można ich usunąć): ${escapeHtml(result.plan.zostaja.join(", "))}</li>`
    : "";
  backupBox(`<p><strong>Plik: kopia z ${escapeHtml(backupDate(result.utworzono))}</strong></p>
    <ul>
      <li data-backup-copy>W kopii: ${escapeHtml(describe(result.kopia))}</li>
      <li data-backup-now>Teraz w bazie: ${escapeHtml(describe(result.teraz))}</li>
      <li data-backup-plan>Po przywróceniu: ${documentsText(result.plan.zapis)} do zapisania, ${formatNumber(
        result.plan.usuniecie,
      )} do usunięcia, ${formatNumber(result.plan.bezZmian)} bez zmian</li>
      ${kept}
    </ul>
    <span class="admin-row">
      <button type="button" class="admin-button is-danger" data-action="restore-run">Przywróć tę kopię</button>
      <button type="button" class="admin-button is-secondary" data-action="backup-cancel">Anuluj</button>
    </span>`);
}

// --- potwierdzenie (z opcjonalnymi polami kwoty i notki) ---------------------------------------------

// Okno potwierdzenia z opcjonalnymi polami kwoty i notki; `run` dostaje wpisane wartości.
function askConfirm({ text, confirmLabel, amount = null, note = null, danger = false, run }) {
  state.confirm = { run, amount, note };
  const box = $("[data-admin-confirm]");
  box.innerHTML = `<p>${escapeHtml(text)}</p>
    ${amount !== null ? `<label class="admin-label">Kwota <input type="number" inputmode="numeric" min="1" max="100000" value="${escapeHtml(amount)}" data-confirm-amount /></label>` : ""}
    ${note !== null ? `<label class="admin-label">Notka dla gracza <input type="text" maxlength="120" value="${escapeHtml(note)}" data-confirm-note /></label>` : ""}
    <span class="admin-row">
      <button type="button" class="admin-button${danger ? " is-danger" : ""}" data-action="confirm-yes">${escapeHtml(confirmLabel)}</button>
      <button type="button" class="admin-button is-secondary" data-action="confirm-no">Anuluj</button>
    </span>`;
  box.hidden = false;
  box.scrollIntoView?.({ block: "nearest" });
  box.querySelector("input, [data-action='confirm-yes']")?.focus();
}

// Zamyka okno potwierdzenia; `runConfirm` — wykonuje operację, pokazuje wynik i odświeża listy.
function closeConfirm() {
  state.confirm = null;
  const box = $("[data-admin-confirm]");
  box.hidden = true;
  box.innerHTML = "";
}

async function runConfirm() {
  const pending = state.confirm;
  if (!pending) return;
  const box = $("[data-admin-confirm]");
  const values = {
    amount: Math.floor(Number(box.querySelector("[data-confirm-amount]")?.value)),
    note: box.querySelector("[data-confirm-note]")?.value ?? "",
  };
  box.querySelectorAll("button").forEach((button) => (button.disabled = true));
  const { result, success } = await pending.run(values);
  closeConfirm();
  if (result.ok) message(success(result), "ok");
  else message(reasonText(result), "error");
  refreshLists();
}

// --- akcje ------------------------------------------------------------------------------------------------

// Kwota i notka z pól ręcznego doładowania / korekty.
const manualAmount = () => Math.floor(Number($("[data-manual-amount]").value));
const manualNote = () => $("[data-manual-note]").value.trim();

// Akcje przycisków `data-action`: wyloguj, odśwież, załóż portfel, doładuj, korekta, zatwierdź / odrzuć prośbę, zwrot
// zakupu, ogłoszenie, kopia zapasowa (pobierz, zapisz plik, przywróć z pliku).
const actions = {
  logout() {
    bank.lockAdmin();
    location.reload();
  },
  refresh() {
    message("");
    refreshLists();
  },
  async create() {
    const prezent = Math.floor(Number($("[data-create-gift]").value) || 0);
    const result = await bank.create({ prezent, notka: $("[data-create-note]").value });
    if (result.ok)
      message(prezent ? `Portfel założony — prezent ${formatNumber(prezent)} Wypluffków.` : "Portfel założony.");
    else message(reasonText(result), "error");
    refreshLists();
  },
  topup() {
    const kwota = manualAmount();
    askConfirm({
      text: "Doładować konto gracza?",
      confirmLabel: "Tak, doładuj",
      amount: kwota || "",
      note: manualNote(),
      run: async ({ amount, note }) => ({
        result: await bank.topUp({ kwota: amount, notka: note }),
        success: () => `Doładowano ${formatNumber(amount)} Wypluffków.`,
      }),
    });
  },
  correct() {
    const kwota = manualAmount();
    askConfirm({
      text: "Odjąć Wypluffki z konta gracza (korekta)?",
      confirmLabel: "Tak, odejmij",
      amount: kwota || "",
      note: manualNote(),
      danger: true,
      run: async ({ amount, note }) => ({
        result: await bank.correct({ kwota: amount, notka: note }),
        success: () => `Odjęto ${formatNumber(amount)} Wypluffków.`,
      }),
    });
  },
  approve(button, { other = false } = {}) {
    const request = state.requests.find((entry) => entry.kod === button.dataset.kod);
    if (!request) return;
    const pack = packageById(request.pakiet);
    askConfirm({
      text: other
        ? `Ile Wypluffków dać za ${request.kod} (${packageLabel(request.pakiet)})?`
        : `Zatwierdzić ${request.kod}: +${formatNumber(request.kwota)} Wypluffków (${packageLabel(request.pakiet)})?`,
      confirmLabel: "Zatwierdź",
      amount: other ? request.kwota : null,
      note: manualNote() || "Za piękne hu-hu!",
      run: async ({ amount, note }) => {
        const kwota = other ? amount : request.kwota;
        return {
          result: await bank.topUp({ kwota, notka: note, kod: request.kod, bonus: pack?.bonus || [] }),
          success: () => `Zatwierdzono ${request.kod}: +${formatNumber(kwota)} Wypluffków.`,
        };
      },
    });
  },
  "approve-other"(button) {
    actions.approve(button, { other: true });
  },
  reject(button) {
    const kod = button.dataset.kod;
    askConfirm({
      text: `Odrzucić prośbę ${kod}?`,
      confirmLabel: "Odrzuć",
      note: "Koza się nie przestraszyła.",
      danger: true,
      run: async ({ note }) => ({
        result: await bank.reject({ kod, notka: note }),
        success: () => `Odrzucono ${kod}.`,
      }),
    });
  },
  refund(button) {
    const id = button.dataset.id;
    const entry = state.wallet?.kupione?.[id];
    askConfirm({
      text: `Zwrócić „${itemLabel(id)}”? Gracz odzyska ${formatNumber(entry?.cena)} Wypluffków.`,
      confirmLabel: "Tak, zwróć",
      note: "Zwrot",
      danger: true,
      run: async ({ note }) => ({
        result: await bank.refund({ id, notka: note }),
        success: (result) => `Zwrócono „${itemLabel(id)}” (+${formatNumber(result.cena)}).`,
      }),
    });
  },
  async announce() {
    const procent = Math.floor(Number($("[data-announce-percent]").value) || 0);
    const until = $("[data-announce-until]").value;
    // Promocja trwa do końca wybranego dnia (czas telefonu admina).
    const end = until ? new Date(`${until}T00:00:00`).getTime() + 24 * 3600 * 1000 : 0;
    const result = await bank.announce({
      ogloszenie: $("[data-announce-text]").value,
      promocja: procent > 0 ? { procent, do: end } : null,
    });
    message(result.ok ? "Zapisano ogłoszenie i promocję." : reasonText(result), result.ok ? "ok" : "error");
  },
  // „Reset” (uwaga właściciela z 2026-11-30): usuwa ogłoszenie i promocję z Butiku jednym przyciskiem — wcześniej
  // trzeba było wyczyścić pole „Promocja (%)” i zapisać.
  "announce-reset"() {
    askConfirm({
      text: "Usunąć ogłoszenie i promocję z Sowiego Butiku?",
      confirmLabel: "Tak, usuń",
      danger: true,
      run: async () => {
        const result = await bank.announce({ ogloszenie: "", promocja: null });
        if (result.ok) {
          $("[data-announce-text]").value = "";
          $("[data-announce-percent]").value = "";
          $("[data-announce-until]").value = "";
        }
        return { result, success: () => "Usunięto ogłoszenie i promocję." };
      },
    });
  },
  // Kopia zapasowa (W10): odczyt wszystkich danych i podsumowanie przed zapisem pliku.
  async backup() {
    state.backup = null;
    state.restore = null;
    backupBox("");
    message("Czytam wszystkie dane SowieGry…");
    const result = await cloud.backup.download();
    if (!result.ok) {
      message(reasonText(result), "error");
      return;
    }
    message("");
    state.backup = result.backup;
    backupBox(`<p><strong>Kopia z ${escapeHtml(backupDate(result.backup.utworzono))}</strong></p>
      <p data-backup-summary>${escapeHtml(describe(result.opis))}</p>
      <span class="admin-row">
        <button type="button" class="admin-button" data-action="backup-save">Zapisz plik</button>
        <button type="button" class="admin-button is-secondary" data-action="backup-cancel">Anuluj</button>
      </span>`);
  },
  "backup-save"() {
    const backup = state.backup;
    if (!backup) return;
    const name = backupFileName("sowiegry-kopia", Date.parse(backup.utworzono));
    saveFile(backup, name);
    state.backup = null;
    backupBox("");
    message(`Pobrano kopię zapasową: ${name} (${documentsText(Object.keys(backup.dokumenty).length)}).`);
  },
  "backup-cancel"() {
    state.backup = null;
    state.restore = null;
    backupBox("");
  },
  "restore-pick"() {
    $("[data-backup-file]").click();
  },
  "restore-run"() {
    const pending = state.restore;
    if (!pending) return;
    askConfirm({
      text: "Przywrócić? Obecne dane zostaną zastąpione. Najpierw pobiorę plik z kopią obecnego stanu.",
      confirmLabel: "Tak, przywróć",
      danger: true,
      run: async () => {
        let before = "";
        const result = await cloud.backup.restore(pending.backup, {
          przed: (copy) => {
            before = backupFileName("sowiegry-kopia-przed-przywroceniem");
            saveFile(copy, before);
          },
        });
        if (result.ok || result.reason === "przerwane") {
          state.restore = null;
          backupBox("");
        }
        return {
          result,
          success: (done) =>
            `Przywrócono kopię z ${backupDate(pending.utworzono)}: ${formatNumber(done.zapis)} zapisanych, ${formatNumber(
              done.usuniecie,
            )} usuniętych, ${formatNumber(done.bezZmian)} bez zmian. ${
              done.zgodne
                ? "Baza jest zgodna z kopią 1:1."
                : "Uwaga: baza nie zgadza się z kopią — spróbuj jeszcze raz."
            } Kopia sprzed przywrócenia: ${before}.`,
        };
      },
    });
  },
  "confirm-yes": runConfirm,
  "confirm-no": closeConfirm,
  ...akcjeEventow({ cloud, askConfirm }),
};

// Karta „Sowie Eventy” (Analiza 15): stan z sowiegry/meta, odświeżany po każdej zmianie. Zwiniętej karty nie otwiera —
// o włączonym evencie mówi plakietka w nagłówku.
function renderEvents() {
  $("[data-events-list]").innerHTML = eventyHtml(cloud);
  $("[data-events-on]").hidden = !cloud.eventy.stan().aktywny;
}

// Jedno nasłuchiwanie kliknięć: szybkie kwoty (`data-amount`) i akcje (`data-action`).
function bindActions() {
  document.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-amount]");
    if (chip) {
      $("[data-manual-amount]").value = chip.dataset.amount;
      return;
    }
    const button = event.target.closest("[data-action]");
    if (!button || button.disabled) return;
    const action = actions[button.dataset.action];
    if (action) action(button);
  });
  // Plik kopii wybrany w „Przywróć z pliku” (pole czyszczone — ten sam plik można wybrać jeszcze raz).
  $("[data-backup-file]").addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) readBackupFile(file);
  });
}

let started = false;

// Panel po odblokowaniu (raz): akcje, stan chmury, nasłuchiwanie portfela.
async function showPanel() {
  $("[data-admin-gate]").hidden = true;
  $("[data-admin-panel]").hidden = false;
  if (started) return;
  started = true;
  bindActions();
  cloud.onStatus(renderStatus);
  renderWallet();
  await cloud.ready;
  renderEvents();
  cloud.eventy.onZmiana(renderEvents);
  bank.onWallet((wallet) => {
    state.wallet = wallet;
    state.known = true;
    renderWallet();
    refreshLists();
  });
  setTimeout(() => {
    if (!state.known) {
      $("[data-admin-unknown-text]").textContent =
        "Nie mogę odczytać portfela. Czy reguły Firestore z pliku firestore.rules są już opublikowane? " +
        "Sprawdź też internet.";
    }
  }, UNKNOWN_HINT_MS);
  setInterval(() => {
    if (document.visibilityState === "visible" && state.known) refreshLists();
  }, REFRESH_MS);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && state.known) refreshLists();
  });
}

if (!bank) {
  document.body.textContent = "Brak SowieCloud — panel nie może działać.";
} else if (bank.isAdmin() && cloud.isUnlocked()) {
  // Hasło admina zapamiętane i połączenie odblokowane. Gdy telefon wylogowano w menu gry („Wyloguj to urządzenie”),
  // panel pyta o hasło admina jeszcze raz — inaczej czekałby bez końca na odblokowanie połączenia.
  showPanel();
} else {
  showGate();
}

// Haki dla testów i diagnostyki (bez hasła — tylko odczyt stanu panelu).
window.SowiBankPanel = Object.freeze({ state: () => ({ ...state }), packages: PACKAGES.map((pack) => pack.id) });
