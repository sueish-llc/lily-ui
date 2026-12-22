import { MOTION_ATTR, shouldSkipMotion } from '../composables/motion';

const COVER = '--lily-scroll-stack-cover';

/**
 * Let the cards in `list` pile up while the page scrolls. The CSS keeps each
 * card at the top of the window (`position: sticky`); this only tells it how
 * far the next card covers it, and lays the cards out as an ordinary list
 * (`data-state="flat"`) when one is too tall for the window or motion is reduced.
 */
export function attachScrollStack(list: HTMLElement): () => void {
  let frame = 0;
  const cards = () => Array.from(list.children) as HTMLElement[];
  const topOf = (card: HTMLElement) => parseFloat(getComputedStyle(card).top) || 0;

  const update = () => {
    frame = 0;
    const all = cards();
    const flat = list.getAttribute('data-state') === 'flat';
    // Read first, then write, so the browser lays the page out only once.
    const covers = all.map((card, i) => {
      const next = all[i + 1];
      if (!next || flat) return 0;
      const shown = (next.offsetTop - card.offsetTop) / (card.offsetHeight || 1);
      return Math.min(1, Math.max(0, 1 - shown));
    });
    all.forEach((card, i) => card.style.setProperty(COVER, covers[i]!.toFixed(3)));
  };
  const queue = () => {
    frame ||= requestAnimationFrame(update);
  };

  const measure = () => {
    // The state must not influence the measurement.
    list.setAttribute('data-state', 'stacked');
    const calm =
      shouldSkipMotion() || document.documentElement.getAttribute(MOTION_ATTR) === 'minimal';
    const tooTall = cards().some(
      (card) => topOf(card) + card.offsetHeight > document.documentElement.clientHeight,
    );
    if (calm || tooTall) list.setAttribute('data-state', 'flat');
    update();
  };

  // The browser takes a covered card for visible, so bring it out of the pile
  // when the keyboard gets there.
  const focus = (event: FocusEvent) => {
    const target = event.target as HTMLElement;
    const all = cards();
    const index = all.findIndex((card) => card.contains(target));
    const card = all[index];
    if (!card || !target.matches(':focus-visible') || !Number(card.style.getPropertyValue(COVER))) {
      return;
    }
    const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
    const place = all.slice(0, index).reduce((sum, { offsetHeight }) => sum + offsetHeight + gap, 0);
    window.scrollBy({
      top: list.getBoundingClientRect().top + place - topOf(card),
      behavior: 'instant',
    });
  };

  const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
  resize?.observe(list);
  window.addEventListener('resize', measure);
  document.addEventListener('scroll', queue, { capture: true, passive: true });
  list.addEventListener('focusin', focus);
  measure();

  return () => {
    cancelAnimationFrame(frame);
    resize?.disconnect();
    window.removeEventListener('resize', measure);
    document.removeEventListener('scroll', queue, { capture: true });
    list.removeEventListener('focusin', focus);
  };
}
