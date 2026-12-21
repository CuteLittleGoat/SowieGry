// Interfejs SowieCloud: ekran „Hasło sowy”, sówka ładowania, pasek trybu offline i pytanie o nowszy postęp.
// Klasyczny skrypt ładowany po shared/sowie-cloud.js na każdej stronie (style: shared/cute-ui.css). Reaguje na status
// chmury (cloud.onStatus) i konflikt zapisów gry idle (cloud.onConflict). Projektowane najpierw pod telefon w pionie
// (Analiza 1, rozdział 5). Logika hasła jest w shared/sowie-cloud.js.
(() => {
  "use strict";

  const cloud = window.SowieCloud;
  if (!cloud) {
    console.error("Brak SowieCloud. Załaduj shared/sowie-cloud.js przed password-gate.js.");
    return;
  }

  // Rysowane ikonki w stylu Sowiego Świata zamiast emoji (zadanie 6.12, część I2): Sówka, oczko otwarte i zamknięte.
  // Kopie rysunków `sowka`, `oko`, `oko-zamkniete` z shared/ui/world-icons.js (klasyczny skrypt nie importuje modułów;
  // zgodność pilnuje tests/unit/ikonki-swiata.test.mjs). Siatka 40 × 40, kontur #3b2f4a, biały błysk.
  const GATE_ICONS = Object.freeze({
    sowka:
      '<g transform="scale(.909)">' +
      '<path d="M9 15 L6 4 Q12 6 16 11 Z M35 15 L38 4 Q32 6 28 11 Z" fill="#8a5a3b" stroke="#3b2f4a" stroke-width="2.4"/>' +
      '<circle cx="22" cy="24" r="17" fill="#b07a52" stroke="#3b2f4a" stroke-width="2.8"/>' +
      '<ellipse cx="22" cy="35" rx="9" ry="5.5" fill="#f3e3c8"/>' +
      '<path d="M22 17 C17 12 9 13 9 21 C9 28 17 30 22 26 C27 30 35 28 35 21 C35 13 27 12 22 17 Z" fill="#e2b98f"/>' +
      '<circle cx="16" cy="21" r="3.6" fill="#fff" stroke="#3b2f4a" stroke-width="1.6"/>' +
      '<circle cx="28" cy="21" r="3.6" fill="#fff" stroke="#3b2f4a" stroke-width="1.6"/>' +
      '<circle cx="16.6" cy="21.4" r="1.7" fill="#3b2f4a"/>' +
      '<circle cx="28.6" cy="21.4" r="1.7" fill="#3b2f4a"/>' +
      '<path d="M20 26 L24 26 L22 30 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="1.3"/>' +
      '<circle cx="12.5" cy="27" r="2.2" fill="#ff9fb2" opacity=".7"/>' +
      '<circle cx="31.5" cy="27" r="2.2" fill="#ff9fb2" opacity=".7"/></g>' +
      '<ellipse cx="14.2" cy="9.6" rx="2.6" ry="1.2" transform="rotate(-30 14.2 9.6)" fill="#fff" opacity=".85"/>',
    oko:
      '<path d="M12.4 12 L10.6 8.2 M20 10 V5.8 M27.6 12 L29.4 8.2" fill="none" stroke="#3b2f4a" stroke-width="2.2"/>' +
      '<path d="M3.4 21 Q20 6 36.6 21 Q20 34 3.4 21 Z" fill="#fff" stroke="#3b2f4a" stroke-width="2.2"/>' +
      '<circle cx="20" cy="20.6" r="7" fill="#4d9de0" stroke="#3b2f4a" stroke-width="2"/>' +
      '<circle cx="20" cy="20.6" r="3.2" fill="#3b2f4a"/>' +
      '<ellipse cx="17.4" cy="17.8" rx="1.9" ry="1.3" transform="rotate(-30 17.4 17.8)" fill="#fff" opacity=".85"/>',
    "oko-zamkniete":
      '<path d="M11.7 24 L9.6 28.2 M20 25 V29.8 M28.3 24 L30.4 28.2" fill="none" stroke="#3b2f4a" stroke-width="2.2"/>' +
      '<path d="M3.4 21 Q20 3.6 36.6 21 Q20 29 3.4 21 Z" fill="#c9a7f0" stroke="#3b2f4a" stroke-width="2.2"/>' +
      '<ellipse cx="13.6" cy="14.2" rx="3" ry="1.3" transform="rotate(-32 13.6 14.2)" fill="#fff" opacity=".85"/>',
  });

  // Tekst SVG ikonki `name` w klasie `className` (rozmiar w shared/cute-ui.css); bez opisu — obok stoi napis albo
  // opis ma przycisk.
  function gateIcon(name, className) {
    return (
      `<svg class="${className}" viewBox="0 0 40 40" aria-hidden="true" focusable="false" stroke-linejoin="round"` +
      ` stroke-linecap="round">${GATE_ICONS[name]}</svg>`
    );
  }

  // Mała Sówka na końcu napisu („Hu-hu? To nie to hasło”, „Nowszy postęp”).
  const miniOwl = gateIcon("sowka", "sowie-gate-mini-owl");

  // Oczko przycisku hasła: otwarte („Pokaż hasło”), zamknięte, gdy hasło widać („Ukryj hasło”).
  const eyeIcon = (shown) => gateIcon(shown ? "oko-zamkniete" : "oko", "sowie-gate-eye-svg");

  // Zdarzenia z nakładek nie mogą dotrzeć do gry (silnik gier nasłuchuje dotyku i klawiszy na window i na płótnie).
  const ISOLATED_EVENTS = [
    "keydown",
    "keyup",
    "keypress",
    "pointerdown",
    "pointerup",
    "pointermove",
    "mousedown",
    "mouseup",
    "touchstart",
    "touchmove",
    "touchend",
    "click",
    "wheel",
    "contextmenu",
  ];

  let gate = null;
  let loading = null;
  let loadingTimer = 0;
  let offlineBar = null;
  let dialog = null;

  // Zatrzymuje zdarzenia dotyku, myszy i klawiszy na nakładce (nie trafiają do gry pod spodem).
  function isolate(node) {
    for (const type of ISOLATED_EVENTS) node.addEventListener(type, (event) => event.stopPropagation());
  }

  // Wywołuje fn, gdy jest już <body> (skrypt ładuje się w <head>).
  function whenDom(fn) {
    if (document.body) fn();
    else document.addEventListener("DOMContentLoaded", fn, { once: true });
  }

  // --- ekran hasła ----------------------------------------------------------------

  // Wysokość i przesunięcie widocznej części ekranu (klawiatura telefonu) → zmienne CSS ekranu hasła.
  function syncViewport() {
    const viewport = window.visualViewport;
    const root = document.documentElement;
    if (!viewport) return;
    root.style.setProperty("--sowie-gate-height", `${Math.round(viewport.height)}px`);
    root.style.setProperty("--sowie-gate-top", `${Math.round(viewport.offsetTop)}px`);
  }

  // Buduje ekran „Hasło sowy”: pole hasła, przycisk, komunikat o złym haśle i pętla Tab w obrębie okna.
  function buildGate() {
    const node = document.createElement("div");
    node.className = "sowie-gate";
    node.setAttribute("role", "dialog");
    node.setAttribute("aria-modal", "true");
    node.setAttribute("aria-labelledby", "sowieGateTitle");
    node.innerHTML = `
      <div class="sowie-gate-hero">
        <div class="sowie-gate-owl" aria-hidden="true">${gateIcon("sowka", "sowie-gate-owl-svg")}</div>
        <h1 id="sowieGateTitle">Hasło sowy</h1>
        <p>Wpisz hasło, żeby wejść do SowieGry. Na tym urządzeniu wystarczy zrobić to raz.</p>
      </div>
      <form class="sowie-gate-form" novalidate>
        <label class="sowie-gate-label" for="sowieGatePassword">Hasło</label>
        <div class="sowie-gate-field">
          <input id="sowieGatePassword" name="haslo" type="password" autocomplete="off" autocapitalize="none"
            autocorrect="off" spellcheck="false" enterkeyhint="go" inputmode="text" />
          <button type="button" class="sowie-gate-eye" aria-label="Pokaż hasło" aria-pressed="false">${eyeIcon(false)}</button>
        </div>
        <p class="sowie-gate-error" role="alert" hidden>Hu-hu? To nie to hasło${miniOwl}</p>
        <button type="submit" class="sowie-gate-submit">Wejdź</button>
      </form>`;
    isolate(node);

    const form = node.querySelector("form");
    const input = node.querySelector("input");
    const eye = node.querySelector(".sowie-gate-eye");
    const error = node.querySelector(".sowie-gate-error");

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (cloud.unlock(input.value)) {
        hideGate();
        return;
      }
      error.hidden = false;
      node.classList.remove("is-wrong");
      void node.offsetWidth;
      node.classList.add("is-wrong");
      input.select();
    });
    input.addEventListener("input", () => {
      error.hidden = true;
    });
    eye.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      eye.setAttribute("aria-pressed", String(show));
      eye.setAttribute("aria-label", show ? "Ukryj hasło" : "Pokaż hasło");
      eye.innerHTML = eyeIcon(show);
      input.focus({ preventScroll: true });
    });
    // Fokus zostaje w oknie hasła (Tab krąży między polem, oczkiem i przyciskiem).
    node.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const items = [input, eye, node.querySelector(".sowie-gate-submit")];
      const index = items.indexOf(document.activeElement);
      event.preventDefault();
      items[(index + (event.shiftKey ? items.length - 1 : 1)) % items.length].focus();
    });
    return node;
  }

  // Fokus poza ekranem hasła wraca do pola hasła.
  function keepFocusInGate(event) {
    if (gate && !gate.contains(event.target)) gate.querySelector("input")?.focus({ preventScroll: true });
  }

  // Pokazuje ekran hasła (raz), dopasowany do widocznej części ekranu.
  function showGate() {
    whenDom(() => {
      if (gate || cloud.isUnlocked()) return;
      gate = buildGate();
      document.body.appendChild(gate);
      document.documentElement.classList.add("sowie-gate-open");
      syncViewport();
      window.visualViewport?.addEventListener("resize", syncViewport);
      window.visualViewport?.addEventListener("scroll", syncViewport);
      document.addEventListener("focusin", keepFocusInGate);
      gate.querySelector("input").focus({ preventScroll: true });
    });
  }

  // Chowa ekran hasła i odłącza nasłuchy.
  function hideGate() {
    if (!gate) return;
    gate.remove();
    gate = null;
    document.documentElement.classList.remove("sowie-gate-open");
    window.visualViewport?.removeEventListener("resize", syncViewport);
    window.visualViewport?.removeEventListener("scroll", syncViewport);
    document.removeEventListener("focusin", keepFocusInGate);
  }

  // --- sówka ładowania ----------------------------------------------------------------

  // Sówka „Wczytuję postęp…” — dopiero po 200 ms (przy szybkim starcie z pamięci telefonu się nie pokazuje).
  function showLoading() {
    if (loading || loadingTimer) return;
    // Krótkie opóźnienie: przy powrocie do gry (cache) sówka w ogóle się nie pokazuje.
    loadingTimer = window.setTimeout(() => {
      loadingTimer = 0;
      whenDom(() => {
        if (loading || cloud.isReady()) return;
        loading = document.createElement("div");
        loading.className = "sowie-cloud-loading";
        loading.setAttribute("role", "status");
        loading.innerHTML = `<div class="sowie-cloud-owl" aria-hidden="true">${gateIcon("sowka", "sowie-gate-owl-svg")}</div>
          <p>Wczytuję postęp…</p>`;
        isolate(loading);
        document.body.appendChild(loading);
      });
    }, 200);
  }

  // Chowa sówkę ładowania (także zaplanowaną).
  function hideLoading() {
    window.clearTimeout(loadingTimer);
    loadingTimer = 0;
    loading?.remove();
    loading = null;
  }

  // --- pasek trybu offline --------------------------------------------------------------

  // Pasek „Tryb offline” na dole, gdy chmura pracuje bez bazy (awaria SDK albo nieznany profil).
  function showOfflineBar() {
    if (offlineBar || !cloud.offlineReason()) return;
    whenDom(() => {
      offlineBar = document.createElement("div");
      offlineBar.className = "sowie-cloud-offline";
      offlineBar.setAttribute("role", "status");
      offlineBar.textContent = "Tryb offline — postęp z tej sesji nie zostanie zapisany.";
      document.body.appendChild(offlineBar);
    });
  }

  // --- nowszy postęp z innego urządzenia -------------------------------------------------

  // Okno „Nowszy postęp” (konflikt zapisu gry idle): Wczytaj albo Zostań przy tym.
  function showConflict(conflict) {
    whenDom(() => {
      dialog?.remove();
      dialog = document.createElement("div");
      dialog.className = "sowie-cloud-dialog";
      dialog.setAttribute("role", "alertdialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.setAttribute("aria-labelledby", "sowieCloudConflictTitle");
      dialog.innerHTML = `
        <div class="sowie-cloud-dialog-card">
          <h2 id="sowieCloudConflictTitle">Nowszy postęp${miniOwl}</h2>
          <p>Na innym urządzeniu zapisano nowszy postęp — wczytać?</p>
          <div class="sowie-cloud-dialog-actions">
            <button type="button" data-cloud-load>Wczytaj</button>
            <button type="button" data-cloud-keep>Zostań przy tym</button>
          </div>
        </div>`;
      isolate(dialog);
      dialog.querySelector("[data-cloud-load]").addEventListener("click", () => {
        dialog.remove();
        dialog = null;
        conflict.decide(true);
      });
      dialog.querySelector("[data-cloud-keep]").addEventListener("click", () => {
        dialog.remove();
        dialog = null;
        conflict.decide(false);
      });
      document.body.appendChild(dialog);
      dialog.querySelector("[data-cloud-load]").focus({ preventScroll: true });
    });
  }

  cloud.onConflict(showConflict);
  cloud.onStatus((status) => {
    if (status === "haslo") {
      hideLoading();
      showGate();
      return;
    }
    hideGate();
    if (status === "laczenie" && !cloud.isReady()) showLoading();
    else hideLoading();
    if (cloud.isReady()) showOfflineBar();
  });

  window.SowiePasswordGate = Object.freeze({ show: showGate, hide: hideGate });
})();
