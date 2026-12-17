// Modals and the header canvas are separate Astro islands, so they signal
// open/close state through window events instead of shared React state.
const MODAL_OPEN_EVENT = "terraastra:modal-open";
const MODAL_CLOSE_EVENT = "terraastra:modal-close";

export function notifyModalOpen(): void {
  window.dispatchEvent(new Event(MODAL_OPEN_EVENT));
}

export function notifyModalClose(): void {
  window.dispatchEvent(new Event(MODAL_CLOSE_EVENT));
}

export function onModalOpen(listener: () => void): () => void {
  window.addEventListener(MODAL_OPEN_EVENT, listener);
  return () => window.removeEventListener(MODAL_OPEN_EVENT, listener);
}

export function onModalClose(listener: () => void): () => void {
  window.addEventListener(MODAL_CLOSE_EVENT, listener);
  return () => window.removeEventListener(MODAL_CLOSE_EVENT, listener);
}
