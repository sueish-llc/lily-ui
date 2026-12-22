const GAP = 8;

/** How far a flower at `center` has to move so that `reach` fits in `size`. */
function shift(center: number, reach: number, size: number): number {
  const low = reach + GAP;
  // Too small for the whole flower: keep the start edge reachable.
  const high = Math.max(low, size - reach - GAP);
  return Math.min(high, Math.max(low, center)) - center;
}

/** Move an open petal menu away from the edges of the window. */
export function keepPetalsInView(root: HTMLElement | null, open: boolean): void {
  const petal = root?.querySelector('.lily-petal-menu__petal');
  if (!root || !petal) return;
  let x = 0;
  let y = 0;
  if (open) {
    const reach = parseFloat(getComputedStyle(petal).height) || 0;
    const box = root.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    x = shift(box.x + box.width / 2, reach, clientWidth);
    y = shift(box.y + box.height / 2, reach, clientHeight);
  }
  root.style.setProperty('--lily-petal-menu-x', `${Math.round(x)}px`);
  root.style.setProperty('--lily-petal-menu-y', `${Math.round(y)}px`);
}
