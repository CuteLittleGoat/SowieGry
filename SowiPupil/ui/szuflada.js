// Sowi Pupil — szuflada na dole ekranu (Analiza 17, rozdz. 10): zajmuje miejsce pięciu przycisków, a pokoik zostaje
// widoczny nad nią — widać, jak zwierzątko je, myje się i przymierza. Otwarta jest zawsze najwyżej jedna. Używają:
// main.js i moduły ui/.
export function createDrawer({ root, buttons }) {
  let current = null;

  function close(reason = "gotowe") {
    if (!current) return;
    const { onClose, opener } = current;
    current = null;
    root.hidden = true;
    root.replaceChildren();
    root.classList.remove("is-wysoka");
    buttons.hidden = false;
    onClose?.(reason);
    if (reason === "gotowe" && opener?.isConnected) opener.focus({ preventScroll: true });
  }

  /** Otwiera szufladę: `{ id, title, content (Node), tall, done (podpis przycisku), onClose(powód) }`. */
  function open({ id, title, content, tall = false, done = "Gotowe", onClose = null }) {
    const opener = current?.opener || document.activeElement;
    close("zamiana");
    current = { id, onClose, opener };
    const head = document.createElement("div");
    head.className = "pupil-szuflada-gora";
    const heading = document.createElement("h2");
    heading.textContent = title;
    heading.tabIndex = -1;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sowie-ui-button is-primary";
    button.textContent = done;
    button.dataset.gotowe = "";
    button.addEventListener("click", () => close());
    head.append(heading, button);
    content.classList.add("pupil-szuflada-tresc");
    root.replaceChildren(head, content);
    root.dataset.szuflada = id;
    root.classList.toggle("is-wysoka", tall);
    root.hidden = false;
    buttons.hidden = true;
    heading.focus({ preventScroll: true });
    return { close, title: (text) => (heading.textContent = text) };
  }

  return { open, close, id: () => current?.id || "" };
}

/** Karta w szufladzie: obrazek, nazwa, dopisek; `disabled` — widoczna, ale jeszcze nie dla tego etapu. */
export function card({ picture, name, note = "", data = {}, disabled = false, selected = false, onClick }) {
  const node = document.createElement("button");
  node.type = "button";
  node.className = "pupil-karta";
  node.innerHTML = `<span class="pupil-karta-obraz">${picture}</span><span class="pupil-karta-nazwa"></span><small></small>`;
  node.querySelector(".pupil-karta-nazwa").textContent = name;
  const small = node.querySelector("small");
  if (note instanceof Node) small.append(note);
  else small.innerHTML = note;
  Object.assign(node.dataset, data);
  node.disabled = disabled;
  if (selected) node.setAttribute("aria-pressed", "true");
  node.addEventListener("click", () => onClick(node));
  return node;
}
