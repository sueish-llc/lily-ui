import { watch, onScopeDispose, type Ref } from 'vue';
import { pushDismissLayer, type DismissReason } from '../utils/dismissLayers';

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Prevent body scroll while `active` is true (e.g. when a Modal/Offcanvas is
 * open). Restores the previous overflow and compensates for the scrollbar width
 * to avoid layout shift.
 */
export function useScrollLock(active: Ref<boolean>): void {
  let restore: (() => void) | null = null;

  const lock = () => {
    if (restore || typeof document === 'undefined') return;
    const { body, documentElement } = document;
    const prevOverflow = body.style.overflow;
    const prevPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;
    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;
    restore = () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPaddingRight;
    };
  };

  const unlock = () => {
    restore?.();
    restore = null;
  };

  watch(active, (v) => (v ? lock() : unlock()), { immediate: true });
  onScopeDispose(unlock);
}

/**
 * Trap keyboard focus within `el` while `active`. On activation, focus moves
 * into the container; on deactivation, focus returns to the previously focused
 * element. Tab/Shift+Tab cycle within (WAI-ARIA dialog pattern).
 */
export function useFocusTrap(el: Ref<HTMLElement | null>, active: Ref<boolean>): void {
  let cleanup: (() => void) | null = null;

  const activate = () => {
    const node = el.value;
    if (!node) return;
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
    cleanup = () => {
      node.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus?.();
    };
  };

  const deactivate = () => {
    cleanup?.();
    cleanup = null;
  };

  watch(
    active,
    (v) => {
      deactivate();
      if (v) {
        // Wait for the element to be rendered before trapping.
        requestAnimationFrame(() => active.value && activate());
      }
    },
    { immediate: true },
  );
  onScopeDispose(deactivate);
}

export interface DismissOptions {
  escape?: boolean;
  outsideClick?: boolean;
}

/**
 * Call `onDismiss` on Escape or a click/tap outside `el`, while `active`. Used
 * by overlays (Dropdown, Popover, Modal, Offcanvas…).
 *
 * Open overlays form a stack: Escape dismisses only the topmost one, and clicks
 * do not reach overlays beneath an open modal. `onDismiss` receives the reason,
 * so a popup can return focus to its trigger on Escape but not on a click.
 */
export function useDismiss(
  el: Ref<HTMLElement | null | undefined>,
  active: Ref<boolean>,
  onDismiss: (reason: DismissReason) => void,
  options: DismissOptions = {},
): void {
  const { escape = true, outsideClick = true } = options;
  let cleanup: (() => void) | null = null;

  const deactivate = () => {
    cleanup?.();
    cleanup = null;
  };

  const activate = () => {
    if (cleanup || typeof document === 'undefined') return;
    cleanup = pushDismissLayer({
      node: () => el.value ?? null,
      escape: () => escape,
      outsideClick: () => outsideClick,
      dismiss: onDismiss,
    });
  };

  watch(active, (v) => (v ? activate() : deactivate()), { immediate: true });
  onScopeDispose(deactivate);
}
