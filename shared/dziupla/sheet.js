// Sowia Dziupla — pełnoekranowy arkusz nad pokojem (Szafa, Sowi Butik; „Doładuj Wypluffki” korzysta z tego samego stosu
// klawisza Escape). Arkusze mogą leżeć jeden na drugim (Butik → Doładuj): Escape zamyka tylko ten na wierzchu, a po
// zamknięciu fokus wraca na element, który arkusz otworzył.

const stack = [];

// Escape zamyka tylko arkusz na wierzchu stosu.
function onKey(event) {
  if (event.key !== "Escape" || !stack.length) return;
  event.preventDefault();
  stack[stack.length - 1]();
}

/** Rejestruje zamykanie Escape'em (`close` — funkcja arkusza). → funkcja wyrejestrowująca. */
export function onEscape(close) {
  if (!stack.length) document.addEventListener("keydown", onKey);
  stack.push(close);
  return () => {
    const index = stack.lastIndexOf(close);
    if (index >= 0) stack.splice(index, 1);
    if (!stack.length) document.removeEventListener("keydown", onKey);
  };
}

/**
 * openSheet({ title, name, className, trigger, onClose }) → { root, body, close(), closed() }. `name` — nazwa w `data-sheet`
 * (testy, style), `body` — wnętrze pod nagłówkiem z tytułem i „✕”. Wygląd jak „Doładuj Wypluffki” (klasy `dz-topup-*`).
 */
export function openSheet({ title, name = "", className = "", trigger = null, onClose = () => {} } = {}) {
  const id = `dzSheet${Math.random().toString(36).slice(2, 8)}`;
  const root = document.createElement("div");
  root.className = `dz-overlay ${className}`.trim();
  root.dataset.sheet = name;
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-labelledby", id);
  root.innerHTML = `<div class="dz-topup-sheet">
      <header class="dz-topup-head">
        <h2 id="${id}"></h2>
        <button type="button" class="dz-topup-icon" data-sheet-close aria-label="Zamknij">✕</button>
      </header>
      <div class="dz-sheet-body" data-sheet-body></div>
    </div>`;
  root.querySelector(`#${id}`).textContent = title;
  document.body.appendChild(root);
  let isClosed = false;
  const release = onEscape(close);

  // Zamyka arkusz raz: wyrejestrowuje Escape, usuwa go ze strony, woła onClose i oddaje fokus.
  function close() {
    if (isClosed) return;
    isClosed = true;
    release();
    root.remove();
    onClose();
    if (trigger?.isConnected) trigger.focus?.({ preventScroll: true });
  }
  root.addEventListener("click", (event) => {
    if (event.target.closest("[data-sheet-close]")) close();
  });
  return { root, body: root.querySelector("[data-sheet-body]"), close, closed: () => isClosed };
}
