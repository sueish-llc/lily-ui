import { MOTION_ATTR, shouldSkipMotion } from '../composables/motion';

const ROOT_ATTR = 'data-lily-expand';
const PART_ATTR = 'data-morph';

let current: ViewTransition | null = null;

/**
 * Tell the CSS how the frame of `element` looks. The moving frame is drawn from
 * these values, because a border inside the snapshot keeps its first size.
 */
function describeFrame(root: HTMLElement, end: 'from' | 'to', element: Element): void {
  const style = getComputedStyle(element);
  const { borderTopWidth: top, borderRightWidth: right } = style;
  const { borderBottomWidth: bottom, borderLeftWidth: left } = style;
  const same =
    new Set([top, right, bottom, left]).size === 1 &&
    new Set([
      style.borderTopColor,
      style.borderRightColor,
      style.borderBottomColor,
      style.borderLeftColor,
    ]).size === 1;
  // Always four inset shadows, so that the two ends can be interpolated.
  const border = same
    ? [`inset 0 0 0 ${top} ${style.borderTopColor}`, ...Array(3).fill('inset 0 0 0 0 transparent')]
    : [
        `inset 0 ${top} 0 0 ${style.borderTopColor}`,
        `inset -${right} 0 0 0 ${style.borderRightColor}`,
        `inset 0 -${bottom} 0 0 ${style.borderBottomColor}`,
        `inset ${left} 0 0 0 ${style.borderLeftColor}`,
      ];
  const shadow = style.boxShadow && style.boxShadow !== 'none' ? [style.boxShadow] : [];
  const values = {
    background: style.backgroundColor,
    radius: style.borderRadius,
    shadow: [...border, ...shadow].join(', '),
    'media-radius': `calc(${style.borderTopLeftRadius} - ${left}) calc(${style.borderTopRightRadius} - ${right}) 0 0`,
  };
  for (const [name, value] of Object.entries(values)) {
    root.style.setProperty(`--lily-expand-${end}-${name}`, value);
  }
}

function clearFrames(root: HTMLElement): void {
  for (const end of ['from', 'to']) {
    for (const name of ['background', 'radius', 'shadow', 'media-radius']) {
      root.style.removeProperty(`--lily-expand-${end}-${name}`);
    }
  }
}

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
  describeFrame(root, 'from', from);
  from.setAttribute(PART_ATTR, '');
  const transition = document.startViewTransition(async () => {
    // A name may be on one element at a time.
    from.removeAttribute(PART_ATTR);
    await update();
    target = to();
    if (target) describeFrame(root, 'to', target);
    target?.setAttribute(PART_ATTR, '');
  });
  current = transition;
  // Skipped transitions (for example in a hidden tab) still apply `update`.
  transition.ready.catch(() => {});
  const done = () => {
    if (current !== transition) return; // a newer one is running
    current = null;
    target?.removeAttribute(PART_ATTR);
    // Apply the real border now, while the CSS still holds back its transitions.
    if (target) void getComputedStyle(target).borderTopColor;
    root.removeAttribute(ROOT_ATTR);
    clearFrames(root);
  };
  transition.finished.then(done, done);
}
