import { MOTION_ATTR, shouldSkipMotion } from '../composables/motion';

const ROOT_ATTR = 'data-lily-expand';
const PART_ATTR = 'data-morph';

let current: ViewTransition | null = null;

/**
 * Run `update` so that `from` appears to turn into the element `to` returns
 * afterwards. Without View Transitions, or with less motion, it just updates.
 */
export function expandMorph(
  from: Element | null,
  to: () => Element | null,
  update: () => void | Promise<void>,
): void {
  const root = document.documentElement;
  if (
    !from ||
    typeof document.startViewTransition !== 'function' ||
    shouldSkipMotion() ||
    root.getAttribute(MOTION_ATTR) === 'minimal'
  ) {
    void update();
    return;
  }

  let target: Element | null = null;
  root.setAttribute(ROOT_ATTR, '');
  from.setAttribute(PART_ATTR, '');
  const transition = document.startViewTransition(async () => {
    // A name may be on one element at a time.
    from.removeAttribute(PART_ATTR);
    await update();
    target = to();
    target?.setAttribute(PART_ATTR, '');
  });
  current = transition;
  // Skipped transitions (for example in a hidden tab) still apply `update`.
  transition.ready.catch(() => {});
  const done = () => {
    if (current !== transition) return; // a newer one is running
    current = null;
    target?.removeAttribute(PART_ATTR);
    root.removeAttribute(ROOT_ATTR);
  };
  transition.finished.then(done, done);
}
