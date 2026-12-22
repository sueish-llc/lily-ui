import { MOTION_ATTR, shouldSkipMotion } from '../composables/motion';

const ANGLE = '--lily-flip-card-angle';
/** Movement in px before a press becomes a drag. */
const START = 8;
/** Angle in degrees, or speed in px/ms, that turns the card over on release. */
const TURN_ANGLE = 60;
const TURN_SPEED = 0.4;
const CONTROLS = 'a, button, input, select, textarea, label, summary, [contenteditable], [role="button"]';

export interface FlipCardController {
  /** Turn the card to one side. */
  show: (flipped: boolean) => void;
  destroy: () => void;
}

/**
 * Turn `card` when `root` is swiped sideways or clicked. `onFlip` asks for the
 * other side, and `show` then turns the card on in the direction of the swipe.
 *
 * Inside a CardTable or CardFan a drag moves the whole card, so only a click
 * turns it there.
 */
export function attachFlipCard(
  root: HTMLElement,
  card: HTMLElement,
  onFlip: () => void,
): FlipCardController {
  let angle = root.hasAttribute('data-flipped') ? 180 : 0;
  let direction = 1;
  let pressed = false;
  let dragging = false;
  let pointer = -1;
  let startX = 0;
  let lastX = 0;
  let lastTime = 0;
  let speed = 0;

  const turn = (degrees: number) => card.style.setProperty(ANGLE, `${degrees.toFixed(1)}deg`);

  const down = (event: PointerEvent) => {
    dragging = false;
    if (event.button !== 0 || pressed) return;
    if (root.parentElement?.closest('.lily-card-table__card, .lily-card-fan__card')) return;
    pressed = true;
    pointer = event.pointerId;
    startX = lastX = event.clientX;
    lastTime = event.timeStamp;
    speed = 0;
  };

  const move = (event: PointerEvent) => {
    if (!pressed || event.pointerId !== pointer) return;
    const dx = event.clientX - startX;
    if (!dragging) {
      if (Math.abs(dx) < START) return;
      dragging = true;
      root.setPointerCapture?.(pointer);
      root.setAttribute('data-dragging', '');
    }
    speed = (event.clientX - lastX) / Math.max(1, event.timeStamp - lastTime);
    lastX = event.clientX;
    lastTime = event.timeStamp;
    turn(angle + Math.max(-180, Math.min(180, (dx / (root.offsetWidth || 1)) * 180)));
  };

  const end = (event: PointerEvent) => {
    if (!pressed || event.pointerId !== pointer) return;
    pressed = false;
    if (!dragging) return;
    root.removeAttribute('data-dragging');
    const dx = event.clientX - startX;
    const degrees = Math.abs((dx / (root.offsetWidth || 1)) * 180);
    turn(angle);
    if (
      event.type === 'pointerup' &&
      (degrees > TURN_ANGLE || (Math.abs(speed) > TURN_SPEED && speed * dx > 0))
    ) {
      direction = dx < 0 ? -1 : 1;
      onFlip();
    }
  };

  // A drag that ends on a link must not open it.
  const capture = (event: MouseEvent) => {
    if (!dragging) return;
    dragging = false;
    event.preventDefault();
    event.stopPropagation();
  };
  // The whole card is a big target for the pointer. Keyboards use the button.
  const click = (event: MouseEvent) => {
    if ((event.target as Element).closest(CONTROLS) || window.getSelection()?.toString()) return;
    onFlip();
  };
  // Otherwise the browser starts its own drag of links and images.
  const nativeDrag = (event: DragEvent) => event.preventDefault();

  root.addEventListener('pointerdown', down);
  root.addEventListener('pointermove', move);
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', end);
  root.addEventListener('click', capture, true);
  root.addEventListener('click', click);
  root.addEventListener('dragstart', nativeDrag);

  return {
    show(flipped) {
      if (Math.abs(angle / 180) % 2 === (flipped ? 1 : 0)) return;
      angle += 180 * direction;
      direction = 1;
      turn(angle);
      if (shouldSkipMotion() || document.documentElement.getAttribute(MOTION_ATTR) === 'minimal') {
        return;
      }
      // Lifted off the table while it turns.
      card.animate?.({ scale: ['1', '1.08', '1'] }, { duration: 600, easing: 'ease-in-out' });
    },
    destroy() {
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerup', end);
      root.removeEventListener('pointercancel', end);
      root.removeEventListener('click', capture, true);
      root.removeEventListener('click', click);
      root.removeEventListener('dragstart', nativeDrag);
    },
  };
}
