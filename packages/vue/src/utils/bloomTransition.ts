import { MOTION_ATTR, shouldSkipMotion } from '../composables/motion';

const ATTR = 'data-lily-bloom';
const POINTS = 120;

/** A six-petal outline around (x, y) as a CSS `polygon()`. */
export function flowerPolygon(x: number, y: number, radius: number, turn: number): string {
  const points = Array.from({ length: POINTS }, (_, i) => {
    const angle = (i / POINTS) * Math.PI * 2;
    const r = radius * (0.5 + 0.5 * Math.abs(Math.cos(angle * 3)) ** 1.5);
    return `${(x + Math.cos(angle + turn) * r).toFixed(1)}px ${(y + Math.sin(angle + turn) * r).toFixed(1)}px`;
  });
  return `polygon(${points.join(',')})`;
}

/**
 * Run `update` (a synchronous DOM change, or one that resolves when the DOM is
 * ready) and reveal the new page through a flower that opens from `origin`.
 *
 * The change is applied at once, without animation, when the browser has no
 * View Transitions, when reduced motion is requested, or when `data-motion` is
 * `minimal` or `none`.
 */
export function bloomTransition(
  update: () => void | Promise<void>,
  origin: Element | { x: number; y: number },
): void {
  const root = document.documentElement;
  if (
    typeof document.startViewTransition !== 'function' ||
    shouldSkipMotion() ||
    root.getAttribute(MOTION_ATTR) === 'minimal'
  ) {
    void update();
    return;
  }

  let point = origin as { x: number; y: number };
  if (origin instanceof Element) {
    const box = origin.getBoundingClientRect();
    point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  }
  const { x, y } = point;
  // The gaps between petals reach half the radius, so twice the farthest
  // corner covers the page.
  const reach =
    Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) * 2.05;

  root.setAttribute(ATTR, '');
  const transition = document.startViewTransition(update);
  transition.ready
    .then(() => {
      root.animate(
        {
          clipPath: [flowerPolygon(x, y, 0, -0.9), flowerPolygon(x, y, reach * 0.16, -0.35), flowerPolygon(x, y, reach, 0)],
          offset: [0, 0.38, 1],
        },
        {
          duration: 900, // --lily-duration-bloom
          easing: 'cubic-bezier(0.45, 0, 0.3, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    })
    // Skipped transitions (for example in a hidden tab) still apply `update`.
    .catch(() => {});
  const done = () => root.removeAttribute(ATTR);
  transition.finished.then(done, done);
}
