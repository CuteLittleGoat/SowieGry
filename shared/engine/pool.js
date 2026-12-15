// Pula obiektów: w pętli gry nie tworzymy nowych obiektów (bez pracy dla odśmiecacza pamięci).

export function createPool(factory, reset = () => {}, { size = 0 } = {}) {
  const free = [];
  const active = [];
  for (let index = 0; index < size; index += 1) free.push(factory());

  return {
    // Bierze wolny obiekt (albo tworzy nowy) i dopisuje go do aktywnych.
    acquire() {
      const item = free.length ? free.pop() : factory();
      item.poolIndex = active.length;
      active.push(item);
      return item;
    },
    // Zwraca obiekt do puli (zamiana z ostatnim aktywnym — bez przesuwania tablicy); false, gdy nie był aktywny.
    release(item) {
      const index = item.poolIndex;
      if (index === undefined || index < 0 || active[index] !== item) return false;
      const lastItem = active.pop();
      if (lastItem !== item) {
        active[index] = lastItem;
        lastItem.poolIndex = index;
      }
      item.poolIndex = -1;
      reset(item);
      free.push(item);
      return true;
    },
    // Iteracja od końca pozwala zwalniać elementy w trakcie przeglądania.
    forEachActive(callback) {
      for (let index = active.length - 1; index >= 0; index -= 1) callback(active[index]);
    },
    // Zwraca wszystkie aktywne obiekty.
    releaseAll() {
      while (active.length) this.release(active[active.length - 1]);
    },
    activeCount: () => active.length,
    freeCount: () => free.length,
  };
}
