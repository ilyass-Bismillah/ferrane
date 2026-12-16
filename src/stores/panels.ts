import { useSyncExternalStore } from "react";

/** Open or closed, for a panel that buttons elsewhere on the page can open. Not saved. */
function createPanel() {
  const listeners = new Set<() => void>();
  let isOpen = false;
  const subscribe = (notify: () => void) => {
    listeners.add(notify);
    return () => void listeners.delete(notify);
  };
  return {
    useOpen: () => useSyncExternalStore(subscribe, () => isOpen, () => false),
    set(next: boolean) {
      isOpen = next;
      listeners.forEach((notify) => notify());
    },
  };
}

export const cartPanel = createPanel();
export const searchPanel = createPanel();
