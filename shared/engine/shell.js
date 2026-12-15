// Powłoka telefonu: auto-pauza (przejście do innej aplikacji, blokada ekranu, powiadomienie, obrót),
// powrót z odliczaniem 3-2-1, monitor płynności i tryb „Oszczędzanie baterii” (30 kl./s, mniej cząsteczek).

// Monitor płynności (czysta logika): gdy przez `windowSeconds` gra działa poniżej `threshold` kl./s,
// wywołuje onSlow() — jeden raz, do czasu reset().
export function createPerfMonitor({ threshold = 45, windowSeconds = 5, onSlow = () => {} } = {}) {
  let slowFor = 0;
  let fired = false;
  return {
    // Próbka klatek/s; true, gdy właśnie minęło `windowSeconds` wolnej gry.
    sample(fps, dt) {
      if (fired) return false;
      slowFor = fps < threshold ? slowFor + dt : 0;
      if (slowFor >= windowSeconds) {
        fired = true;
        onSlow();
        return true;
      }
      return false;
    },
    // Od nowa (np. gdy automat płynności zszedł niżej).
    reset() {
      slowFor = 0;
      fired = false;
    },
    slowFor: () => slowFor,
  };
}

// Stan pauzy (czysta logika): "running" → "paused" → "countdown" (3, 2, 1) → "running".
// Przerwy liczą się tylko w aktywnej rozgrywce (setActive(true)); na ekranach tytułowych nie pauzujemy.
export function createPauseController({
  loop,
  countdownFrom = 3,
  tickMs = 1000,
  schedule = setTimeout,
  cancel = clearTimeout,
  onChange = () => {},
} = {}) {
  let state = "running";
  let active = false;
  let reason = null;
  let count = 0;
  let timer = null;

  // Nowy stan pauzy i powiadomienie.
  function set(next, extra = {}) {
    state = next;
    onChange({ state, reason, count, ...extra });
  }

  // Zatrzymuje zegar odliczania.
  function stopTimer() {
    if (timer !== null) cancel(timer);
    timer = null;
  }

  // Jeden krok odliczania 3-2-1; na końcu wznowienie pętli.
  function tick() {
    count -= 1;
    if (count <= 0) {
      timer = null;
      loop?.resume();
      set("running");
      return;
    }
    set("countdown");
    timer = schedule(tick, tickMs);
  }

  return {
    // Początek / koniec rozgrywki; koniec przerywa pauzę i odliczanie.
    setActive(value) {
      active = Boolean(value);
      if (!active && state !== "running") {
        stopTimer();
        loop?.resume();
        set("running");
      }
    },
    isActive: () => active,
    // Pauza z powodem (tlo, fokus, obrot, gracz) — tylko w trakcie rozgrywki.
    pause(why = "gracz") {
      if (!active) return false;
      stopTimer();
      reason = why;
      loop?.pause();
      set("paused");
      return true;
    },
    // Powrót zawsze przez odliczanie (chyba że countdownFrom = 0).
    resume() {
      if (state !== "paused") return false;
      if (countdownFrom <= 0) {
        loop?.resume();
        set("running");
        return true;
      }
      count = countdownFrom;
      set("countdown");
      timer = schedule(tick, tickMs);
      return true;
    },
    state: () => state,
    reason: () => reason,
    count: () => count,
  };
}

// Teksty propozycji „Oszczędzania baterii”.
export const SLOW_BANNER_TEXT = Object.freeze({
  slow: "Gra trochę zwalnia. Włączyć tryb „Oszczędzanie baterii”?",
  enable: "Włącz",
  dismiss: "Nie teraz",
});

/**
 * Propozycja „Oszczędzania baterii” (pasek u dołu planszy z przyciskami „Włącz” i „Nie teraz”; style w ui.css).
 * `stage` — element, do którego trafia pasek; `page: true` — pasek przypięty do ekranu (gry bez planszy
 * .sowie-stage: Sowie Ogrody, Łącz i Hoduj); `onEnable` — po „Włącz”.
 */
export function createSlowBanner({ stage, strings = {}, onEnable = () => {}, page = false } = {}) {
  const text = { ...SLOW_BANNER_TEXT, ...strings };
  let node = null;
  // Chowa pasek propozycji.
  function hide() {
    node?.remove();
    node = null;
  }
  // Pokazuje pasek propozycji (raz; dotknięcie paska nie trafia do gry).
  function show() {
    if (node || !stage) return;
    node = document.createElement("div");
    node.className = page ? "sowie-slow-banner is-page" : "sowie-slow-banner";
    node.setAttribute("role", "status");
    node.innerHTML = `<p>${text.slow}</p><div><button type="button" data-shell-saver>${text.enable}</button>
      <button type="button" data-shell-dismiss>${text.dismiss}</button></div>`;
    node.addEventListener("pointerdown", (event) => event.stopPropagation());
    node.querySelector("[data-shell-saver]").addEventListener("click", () => {
      onEnable();
      hide();
    });
    node.querySelector("[data-shell-dismiss]").addEventListener("click", hide);
    stage.appendChild(node);
  }
  return { show, hide, visible: () => Boolean(node) };
}

// Powłoka w przeglądarce. `stage` — element planszy (.sowie-stage), `loop` — pętla gry.
// `quality` (opcjonalnie) — automat płynności (quality.js): „Oszczędzanie baterii” to jego tryb „saver”, a propozycja
// oszczędzania pojawia się dopiero, gdy automat zszedł już najniżej i gra dalej nie nadąża (Analiza 6, W1 i W6).
export function createShell({
  stage,
  loop,
  quality = null,
  onBatterySaver = () => {},
  overlay = true,
  strings = {},
} = {}) {
  const text = {
    paused: "Pauza",
    resume: "Graj dalej",
    reasons: {
      tlo: "Witaj z powrotem 🦉",
      fokus: "Gra czeka na Ciebie",
      obrot: "Ekran się obrócił",
      gracz: "Odpocznij chwilę",
    },
    ...SLOW_BANNER_TEXT,
    ...strings,
  };
  const listeners = new Set();
  let pauseNode = null;
  let batterySaver = quality
    ? quality.mode() === "saver"
    : Boolean(globalThis.SowieCloud?.profile?.().settings?.batterySaver);

  const controller = createPauseController({
    loop,
    // Zmiana pauzy → nakładka (gdy włączona) i odbiorcy powłoki.
    onChange(change) {
      if (overlay) renderOverlay(change);
      for (const listener of listeners) listener(change);
    },
  });

  // Nakładka pauzy (karta „Pauza” z przyciskiem „Graj dalej”) albo cyfra odliczania; przy grze — brak nakładki.
  function renderOverlay({ state, reason, count }) {
    if (state === "running") {
      pauseNode?.remove();
      pauseNode = null;
      return;
    }
    if (!pauseNode) {
      pauseNode = document.createElement("div");
      pauseNode.className = "sowie-pause-overlay";
      pauseNode.setAttribute("role", "dialog");
      pauseNode.setAttribute("aria-modal", "true");
      pauseNode.setAttribute("aria-label", text.paused);
      pauseNode.addEventListener("pointerdown", (event) => event.stopPropagation());
      stage.appendChild(pauseNode);
    }
    if (state === "paused") {
      pauseNode.innerHTML = `<div class="sowie-pause-card"><h2>${text.paused}</h2><p>${text.reasons[reason] || ""}</p>
        <button type="button" class="sowie-pause-resume" data-shell-resume>${text.resume}</button></div>`;
      const button = pauseNode.querySelector("[data-shell-resume]");
      button.addEventListener("click", () => controller.resume());
      button.focus({ preventScroll: true });
    } else if (state === "countdown") {
      pauseNode.innerHTML = `<div class="sowie-countdown" aria-live="assertive">${count}</div>`;
    }
  }

  // Auto-pauza: karta w tle (inna aplikacja, blokada ekranu), utrata fokusu (powiadomienie) i obrót ekranu.
  const onVisibility = () => {
    if (document.visibilityState === "hidden") controller.pause("tlo");
  };
  const onBlur = () => controller.pause("fokus");
  const onOrientation = () => controller.pause("obrot");
  const orientationQuery = window.matchMedia?.("(orientation: portrait)");

  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("blur", onBlur);
  window.addEventListener("pagehide", onVisibility);
  orientationQuery?.addEventListener?.("change", onOrientation);
  // iOS: blokada powiększania gestem szczypania poza pozwolonymi miejscami.
  const blockGesture = (event) => event.preventDefault();
  stage.addEventListener("gesturestart", blockGesture);
  stage.addEventListener("dblclick", blockGesture);

  const monitor = createPerfMonitor({
    // Gra długo za wolna: najpierw automat płynności, dopiero na końcu propozycja oszczędzania.
    onSlow: () => {
      if (batterySaver) return;
      // Automat płynności może jeszcze zejść niżej — najpierw on, propozycja później.
      if (quality?.canLower?.()) {
        monitor.reset();
        return;
      }
      showSlowBanner();
    },
  });
  const offFrame = loop?.onFrame?.(({ fps, delta }) => {
    if (controller.isActive() && controller.state() === "running" && !document.hidden) monitor.sample(fps, delta);
  });

  const slowBanner = createSlowBanner({
    stage,
    strings: { slow: text.slow, enable: text.enable, dismiss: text.dismiss },
    onEnable: () => setBatterySaver(true),
  });
  // Pokazanie i schowanie propozycji oszczędzania.
  const showSlowBanner = () => slowBanner.show();
  const hideSlowBanner = () => slowBanner.hide();

  // Włącza / wyłącza „Oszczędzanie baterii” (tryb „saver” automatu, 30 kl./s) i powiadamia grę i odbiorców.
  function setBatterySaver(on, { save = true } = {}) {
    batterySaver = Boolean(on);
    if (quality) {
      if (batterySaver) quality.setMode("saver");
      else if (quality.mode() === "saver") quality.setMode("auto");
    }
    loop?.setRenderRate?.(quality ? quality.fps() : batterySaver ? 30 : 60);
    onBatterySaver(batterySaver);
    // Dawne ustawienie w profilu zostaje (zgodność; urządzenie bez własnego wyboru „Płynności” bierze je stąd).
    if (save) {
      globalThis.SowieCloud?.updateProfile?.((profile) => (profile.settings.batterySaver = batterySaver), {
        delayMs: 1000,
      });
    }
    for (const listener of listeners) listener({ state: controller.state(), batterySaver });
  }

  setBatterySaver(batterySaver, { save: false });
  // Zmiana trybu w automacie (np. „Płynność” w ustawieniach) — ta sama liczba klatek i stan oszczędzania.
  const offQuality = quality?.onChange?.((change) => {
    loop?.setRenderRate?.(change.fps);
    const saver = change.mode === "saver";
    if (saver !== batterySaver) {
      batterySaver = saver;
      onBatterySaver(batterySaver);
      for (const listener of listeners) listener({ state: controller.state(), batterySaver });
    }
  });
  globalThis.SowieCloud?.ready?.then(() => {
    if (quality) return;
    const saved = Boolean(globalThis.SowieCloud.profile().settings?.batterySaver);
    if (saved !== batterySaver) setBatterySaver(saved, { save: false });
  });

  return {
    pause: (reason) => controller.pause(reason),
    resume: () => controller.resume(),
    setActive: (value) => controller.setActive(value),
    state: () => controller.state(),
    setBatterySaver: (on) => setBatterySaver(on),
    batterySaver: () => batterySaver,
    quality: () => quality,
    showSlowBanner,
    monitor,
    // Odbiorca zmian powłoki (pauza, odliczanie, oszczędzanie); zwraca funkcję odłączenia.
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    // Odpina nasłuchy i usuwa nakładki (wyjście z gry).
    destroy() {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("pagehide", onVisibility);
      orientationQuery?.removeEventListener?.("change", onOrientation);
      stage.removeEventListener("gesturestart", blockGesture);
      stage.removeEventListener("dblclick", blockGesture);
      offFrame?.();
      offQuality?.();
      pauseNode?.remove();
      hideSlowBanner();
    },
  };
}
