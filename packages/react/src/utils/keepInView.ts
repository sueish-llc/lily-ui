/** Room left between a shifted popup and the edge of the screen, in px. */
const EDGE = 8;

/**
 * Move a popup sideways just enough to stay on the screen. Its field may start
 * anywhere (a padded card, the last column), so CSS alone cannot know the room.
 */
export function keepInView(popup: HTMLElement): void {
  popup.style.removeProperty('--lily-popup-shift');
  const { left, right } = popup.getBoundingClientRect();
  const width = document.documentElement.clientWidth;
  let shift = 0;
  if (right > width) shift = Math.max(width - EDGE - right, -left);
  else if (left < 0) shift = Math.min(EDGE - left, width - right);
  if (shift) popup.style.setProperty('--lily-popup-shift', `${shift}px`);
}
