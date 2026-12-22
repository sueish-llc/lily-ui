import { isPlainClick } from './focusTarget';

/** How long after a tap to wait for its click, in ms. Safari on iOS sends none for plain content. */
const CLICK_WAIT = 100;

export interface NavMenuParts {
  nav: HTMLElement;
  toggle: HTMLElement;
  /** The part that opens and closes. */
  menu: HTMLElement;
}

/**
 * Follow an open navigation menu: close it when a link in it is followed, on a
 * press outside, and when Tab moves focus out of it, where it could hide the
 * focused element. Returns a function that stops.
 *
 * The menu pushes the page down, so closing it moves what is below. It waits
 * for the end of a press: the click would miss its target otherwise.
 */
export function watchNavMenu({ nav, toggle, menu }: NavMenuParts, close: () => void): () => void {
  let pressedOutside = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let tabTimer: ReturnType<typeof setTimeout> | undefined;

  const isOutside = (target: EventTarget | null) =>
    target instanceof Element && !nav.contains(target) && !target.closest('[aria-modal="true"]');

  const onMenuClick = (event: MouseEvent) => {
    // The page may stay the same after a link (an anchor, a client-side router).
    if (!isPlainClick(event) || !(event.target as Element).closest('a[href]')) return;
    // The link is about to be hidden, which would drop focus.
    toggle.focus();
    close();
  };

  const onPointerDown = (event: PointerEvent) => {
    clearTimeout(timer);
    pressedOutside = isOutside(event.target);
  };
  const endPress = () => {
    clearTimeout(timer);
    if (!pressedOutside) return;
    pressedOutside = false;
    close();
  };
  const onPointerUp = () => {
    if (pressedOutside) timer = setTimeout(endPress, CLICK_WAIT);
  };
  // The press became a scroll.
  const onPointerCancel = () => {
    pressedOutside = false;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Tab') return;
    // Focus moves after this event.
    tabTimer = setTimeout(() => {
      const focused = document.activeElement;
      if (focused === document.body || !isOutside(focused)) return;
      const { top } = focused!.getBoundingClientRect();
      close();
      // Keep the focused element where the browser scrolled it to.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const moved = focused!.getBoundingClientRect().top - top;
          if (moved) window.scrollBy({ top: moved, behavior: 'instant' });
        }),
      );
    });
  };

  menu.addEventListener('click', onMenuClick);
  document.addEventListener('pointerdown', onPointerDown, true);
  document.addEventListener('pointerup', onPointerUp, true);
  document.addEventListener('pointercancel', onPointerCancel, true);
  window.addEventListener('click', endPress);
  document.addEventListener('keydown', onKeyDown);
  const unpin = pinMenu(menu);

  return () => {
    clearTimeout(timer);
    clearTimeout(tabTimer);
    menu.removeEventListener('click', onMenuClick);
    document.removeEventListener('pointerdown', onPointerDown, true);
    document.removeEventListener('pointerup', onPointerUp, true);
    document.removeEventListener('pointercancel', onPointerCancel, true);
    window.removeEventListener('click', endPress);
    document.removeEventListener('keydown', onKeyDown);
    unpin();
  };
}

/** Return focus to the toggle, unless the user is elsewhere on the page. */
export function focusNavToggle({ nav, toggle }: Pick<NavMenuParts, 'nav' | 'toggle'>): void {
  const focused = document.activeElement;
  if (!focused || focused === document.body || nav.contains(focused)) toggle.focus();
}

/**
 * In a header that stays on the screen, the page can't be scrolled to reach the
 * end of a long menu. Let the menu itself scroll there.
 */
function pinMenu(menu: HTMLElement): () => void {
  const update = () => {
    let pinned: HTMLElement | null = menu.parentElement;
    while (pinned && !/^(fixed|sticky)$/.test(getComputedStyle(pinned).position)) {
      pinned = pinned.parentElement;
    }
    menu.toggleAttribute('data-pinned', pinned !== null);
    if (!pinned) return;
    const offset =
      menu.getBoundingClientRect().top -
      pinned.getBoundingClientRect().top +
      Math.max(parseFloat(getComputedStyle(pinned).top) || 0, 0);
    menu.style.setProperty('--lily-navbar-offset', `${Math.round(offset)}px`);
  };
  update();
  window.addEventListener('resize', update);
  return () => {
    window.removeEventListener('resize', update);
    menu.removeAttribute('data-pinned');
    menu.style.removeProperty('--lily-navbar-offset');
  };
}
