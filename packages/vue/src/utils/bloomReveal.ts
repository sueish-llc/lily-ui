import { MOTION_ATTR, shouldSkipMotion } from '../composables/motion';
import { flowerPolygon } from './bloomTransition';

const STATE = 'data-state';
/** Time in ms between elements that come into view together. */
const STAGGER = 110;
/** Share of the element, or of the window, that must be visible. */
const PART = 0.3;

let observer: IntersectionObserver | null = null;
let count = 0;

function open(element: HTMLElement, delay = 0): void {
  if (element.getAttribute(STATE) !== 'hidden') return;
  observer?.unobserve(element);
  const { offsetWidth: width, offsetHeight: height } = element;
  const [x, y] = [width / 2, height / 2];
  // The gaps between petals reach half the radius, so twice the distance to a
  // corner shows everything.
  const reach = Math.hypot(x, y) * 2.05;
  const animation = element.animate?.(
    {
      clipPath: [
        flowerPolygon(x, y, 0, -1.2),
        flowerPolygon(x, y, reach * 0.36, -0.35),
        flowerPolygon(x, y, reach, 0),
      ],
      offset: [0, 0.5, 1],
    },
    {
      duration: 1000,
      delay,
      easing: 'cubic-bezier(0.3, 0, 0.3, 1)',
      fill: 'backwards', // closed until its turn
    },
  );
  element.setAttribute(STATE, animation ? 'opening' : 'shown');
  const done = () => element.setAttribute(STATE, 'shown');
  animation?.finished.then(done, done);
}

/**
 * Hide `element` until it scrolls into view, then show it through a flower that
 * opens. Elements that come into view together open one after the other.
 *
 * It stays readable for assistive technology, and shows at once when something
 * in it gets focus. Without motion it is never hidden.
 */
export function attachBloomReveal(element: HTMLElement): () => void {
  if (
    typeof IntersectionObserver === 'undefined' ||
    shouldSkipMotion() ||
    document.documentElement.getAttribute(MOTION_ATTR) === 'minimal'
  ) {
    element.setAttribute(STATE, 'shown');
    return () => {};
  }
  observer ??= new IntersectionObserver(
    (entries) =>
      entries
        .filter(
          (entry) =>
            entry.isIntersecting &&
            (entry.intersectionRatio >= PART ||
              entry.intersectionRect.height >= window.innerHeight * PART),
        )
        .sort(
          ({ boundingClientRect: a }, { boundingClientRect: b }) => a.top - b.top || a.left - b.left,
        )
        .forEach((entry, i) => open(entry.target as HTMLElement, i * STAGGER)),
    { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, PART] },
  );
  const focus = () => {
    observer?.unobserve(element);
    element.getAnimations?.().forEach((animation) => animation.finish());
    element.setAttribute(STATE, 'shown');
  };
  element.setAttribute(STATE, 'hidden');
  element.addEventListener('focusin', focus);
  observer.observe(element);
  count += 1;
  return () => {
    element.removeEventListener('focusin', focus);
    observer?.unobserve(element);
    count -= 1;
    if (!count) {
      observer?.disconnect();
      observer = null;
    }
  };
}
