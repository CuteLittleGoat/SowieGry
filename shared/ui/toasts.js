// Komunikaty (Analiza 2, rozdz. 4.3): w trakcie gry najwyżej 1 naraz — u góry, pod HUD, żeby nie zasłaniać sowy;
// poza grą do 3 przy dolnej krawędzi. Te same komunikaty w krótkim czasie łączą się („×2”).
// Postęp zadań odkładamy (defer) i pokazujemy dopiero na ekranie wyników.
// Przy pełnej kolejce (`maxQueue`) odpada komunikat o najniższym priorytecie: domyślnie najnowszy z nich
// (`overflow: "newest"`), a z `overflow: "oldest"` — najstarszy (Sowia Farma, od 2026-12-06: najnowszy komunikat to
// odpowiedź na to, co gracz właśnie zrobił, np. zakup, a starsze łupy widać i tak w plecaku).

export const TOAST_DEFAULTS = Object.freeze({
  maxInGame: 1,
  maxOutside: 3,
  maxQueue: 3,
  duration: 2200,
  mergeMs: 1800,
  overflow: "newest",
});

// Tworzy kontener komunikatów w `root`. `isInGame` mówi, czy trwa bieg (limit 1 zamiast 3), `now` — zegar (w testach
// podmieniany).
export function createToasts({ root, isInGame = () => false, now = () => performance.now(), ...options } = {}) {
  const config = { ...TOAST_DEFAULTS, ...options };
  const container = document.createElement("div");
  container.className = "sowie-toasts";
  container.setAttribute("role", "status");
  container.setAttribute("aria-live", "polite");
  root.appendChild(container);
  const visible = [];
  const queue = [];
  const deferred = [];
  let sequence = 0;

  // Ile komunikatów naraz: w grze maxInGame, poza grą maxOutside.
  const limit = () => (isInGame() ? config.maxInGame : config.maxOutside);
  // Tekst komunikatu z licznikiem powtórzeń („Brawo ×2”).
  const label = (item) => (item.count > 1 ? `${item.text} ×${item.count}` : item.text);

  // Wpisuje tekst do widocznego komunikatu.
  function render(item) {
    item.node.textContent = label(item);
  }

  // Odlicza czas komunikatu od nowa (po scaleniu powtórzenia też).
  function schedule(item) {
    clearTimeout(item.timer);
    item.timer = setTimeout(() => leave(item), item.duration);
  }

  // Animacja znikania (200 ms), potem usunięcie.
  function leave(item) {
    item.node?.classList.add("is-leaving");
    setTimeout(() => remove(item), 200);
  }

  // Usuwa komunikat z ekranu i wpuszcza kolejny z kolejki.
  function remove(item) {
    clearTimeout(item.timer);
    const index = visible.indexOf(item);
    if (index >= 0) visible.splice(index, 1);
    item.node?.remove();
    item.node = null;
    pump();
  }

  // Pokazuje komunikat na ekranie i uruchamia jego czas.
  function display(item) {
    const node = document.createElement("div");
    node.className = `sowie-toast-chip is-${item.kind}`;
    item.node = node;
    render(item);
    container.appendChild(node);
    visible.push(item);
    schedule(item);
  }

  // Uzgadnia ekran z limitem: wpuszcza z kolejki albo usuwa nadmiar (po wejściu do gry).
  function pump() {
    container.classList.toggle("is-in-game", Boolean(isInGame()));
    while (visible.length < limit() && queue.length) display(queue.shift());
    // Po wejściu do gry nadmiar znika od najstarszych.
    while (visible.length > limit()) remove(visible[0]);
  }

  const api = {
    element: container,
    // show(tekst, { kind: "info" | "success" | "warn" | "reward", duration, key, priority })
    show(text, { kind = "info", duration = config.duration, key = text, priority = 0 } = {}) {
      const message = String(text || "").trim();
      if (!message) return null;
      const at = now();
      const same = [...visible, ...queue].find((item) => item.key === key && at - item.at <= config.mergeMs);
      if (same) {
        same.count += 1;
        same.at = at;
        if (same.node) {
          render(same);
          schedule(same);
        }
        return same.id;
      }
      const item = {
        id: (sequence += 1),
        text: message,
        kind,
        duration,
        key,
        priority,
        count: 1,
        at,
        node: null,
        timer: 0,
      };
      if (visible.length < limit()) display(item);
      else {
        queue.push(item);
        queue.sort((a, b) => b.priority - a.priority || a.id - b.id);
        while (queue.length > config.maxQueue) {
          if (config.overflow === "oldest") {
            // Kolejka: priorytet malejąco, potem od najstarszego — pierwszy z najniższym priorytetem to najstarszy z nich.
            const lowest = queue[queue.length - 1].priority;
            queue.splice(
              queue.findIndex((entry) => entry.priority === lowest),
              1,
            );
          } else queue.pop();
        }
      }
      return item.id;
    },
    // Komunikat na później (np. postęp zadania w trakcie biegu) — odbiera go ekran wyników.
    defer(text, options = {}) {
      deferred.push({ text: String(text), kind: options.kind || "reward" });
    },
    // Oddaje (i czyści) komunikaty odłożone na ekran wyników.
    takeDeferred() {
      return deferred.splice(0, deferred.length);
    },
    // Wywołaj po zmianie stanu gry (start / koniec biegu, pauza).
    refresh: pump,
    // Czyści kolejkę i usuwa wszystkie widoczne komunikaty.
    clear() {
      queue.length = 0;
      for (const item of [...visible]) remove(item);
    },
    state: () => ({ visible: visible.map(label), queued: queue.map(label), inGame: Boolean(isInGame()) }),
    // Czyści komunikaty i usuwa kontener.
    destroy() {
      api.clear();
      container.remove();
    },
  };
  pump();
  return api;
}
