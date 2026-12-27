/**
 * Whether something that opened over a panel is still open, so Escape closes one layer at a time. Used by everything
 * that closes on Escape and can have a popup on top of it.
 */
export const popupIsOpen = () => document.querySelector('[data-slot="floating-popup"]') !== null;

/** The same for a side panel next to the page: also under the menu's drawer or submenu, and under a modal. */
export const layerIsOpen = () =>
  popupIsOpen() ||
  document.querySelector('[data-slot="navigation-submenu"], [data-slot="app-shell-backdrop"], [aria-modal="true"]') !== null;

/** Whether people are typing: Escape is for the field then, not for the panel around it. */
export const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.matches('input, textarea') || target.isContentEditable);
