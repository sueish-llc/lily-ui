/**
 * Imperative interaction helpers shared by the overlay/disclosure custom
 * elements. Each returns a cleanup function.
 */

import { pushDismissLayer, type DismissReason } from './dismissLayers';

export const FOCUSABLE =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Prevent body scroll. Restores previous overflow and compensates for the
 * scrollbar width to avoid layout shift.
 */
export function lockScroll(): () => void {
  if (typeof document === 'undefined') return () => {};
  const { body, documentElement } = document;
  const prevOverflow = body.style.overflow;
  const prevPaddingRight = body.style.paddingRight;
  const scrollbarWidth = window.innerWidth - documentElement.clientWidth;
  body.style.overflow = 'hidden';
  if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;
  return () => {
    body.style.overflow = prevOverflow;
    body.style.paddingRight = prevPaddingRight;
  };
}

/**
 * Trap keyboard focus within `node`. Moves focus inside on activation and
 * restores it to the previously focused element on cleanup.
 */
export function trapFocus(node: HTMLElement): () => void {
  const previouslyFocused = document.activeElement as HTMLElement | null;

  const getFocusable = () =>
    Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (e) => e.tabIndex >= 0 && (e.offsetParent !== null || e === document.activeElement),
    );

  // Move focus inside. The container is the fallback when nothing in it is
  // focusable, so it has to accept programmatic focus.
  if (!node.hasAttribute('tabindex')) node.setAttribute('tabindex', '-1');
  (getFocusable()[0] ?? node).focus();

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    const items = getFocusable();
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) {
      e.preventDefault();
      return;
    }
    const activeEl = document.activeElement;
    if (e.shiftKey && (activeEl === first || activeEl === node)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && activeEl === last) {
      e.preventDefault();
      first.focus();
    }
  };

  node.addEventListener('keydown', onKeyDown);
  return () => {
    node.removeEventListener('keydown', onKeyDown);
    previouslyFocused?.focus?.();
  };
}

export interface DismissOptions {
  escape?: boolean;
  outsideClick?: boolean;
}

/**
 * Call `onDismiss` on Escape or a click/tap outside `node`. Used by overlays
 * (Dropdown, Popover, Modal, Offcanvas…).
 *
 * Open overlays form a stack: Escape dismisses only the topmost one, and clicks
 * do not reach overlays beneath an open modal. Call this only while the overlay
 * is open, and before moving focus into it, so nested popups stack above it.
 */
export function listenDismiss(
  node: HTMLElement,
  onDismiss: (reason: DismissReason) => void,
  options: DismissOptions = {},
): () => void {
  const { escape = true, outsideClick = true } = options;
  return pushDismissLayer({
    node: () => node,
    escape: () => escape,
    outsideClick: () => outsideClick,
    dismiss: onDismiss,
  });
}
