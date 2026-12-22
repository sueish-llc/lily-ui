import { shouldSkipMotion } from '../composables/motion';

const X = '--lily-card-fan-x';
const TURN = '--lily-card-fan-turn';
/** Movement in px before a press becomes a drag. */
const START = 8;
/** Movement in px, or speed in px/ms, that throws the card. */
const THROW_DISTANCE = 80;
const THROW_SPEED = 0.5;

/** Which way a card leaves (`left` / `right`) or returns to the front (`back`). */
export type CardMove = 'left' | 'right' | 'back';

/** Forget where the cards were dragged to. */
export function resetCardDrag(stack: HTMLElement): void {
  for (const card of Array.from(stack.children) as HTMLElement[]) {
    card.style.removeProperty(X);
    card.style.removeProperty(TURN);
  }
}

/**
 * Let the front card of `stack` follow a horizontal drag. `onThrow` is called
 * when it is released far or fast enough; otherwise the card springs back.
 * Vertical swipes keep scrolling the page (`touch-action: pan-y`).
 */
export function attachCardDrag(
  stack: HTMLElement,
  onThrow: (move: 'left' | 'right') => void,
): () => void {
  let card: HTMLElement | null = null;
  let dragging = false;
  let pointer = -1;
  let startX = 0;
  let lastX = 0;
  let lastTime = 0;
  let speed = 0;

  const down = (event: PointerEvent) => {
    if (event.button !== 0 || card || stack.children.length < 2) return;
    card = (event.target as Element).closest<HTMLElement>('[data-position="0"]');
    pointer = event.pointerId;
    startX = lastX = event.clientX;
    lastTime = event.timeStamp;
    speed = 0;
    dragging = false;
  };

  const move = (event: PointerEvent) => {
    if (!card || event.pointerId !== pointer) return;
    const dx = event.clientX - startX;
    if (!dragging) {
      if (Math.abs(dx) < START) return;
      dragging = true;
      stack.setPointerCapture?.(pointer);
      card.setAttribute('data-dragging', '');
    }
    speed = (event.clientX - lastX) / Math.max(1, event.timeStamp - lastTime);
    lastX = event.clientX;
    lastTime = event.timeStamp;
    card.style.setProperty(X, `${dx}px`);
    card.style.setProperty(TURN, `${dx * 0.05}deg`);
  };

  const end = (event: PointerEvent) => {
    if (!card || event.pointerId !== pointer) return;
    const dropped = card;
    card = null;
    if (!dragging) return;
    dropped.removeAttribute('data-dragging');
    const dx = event.clientX - startX;
    const thrown =
      event.type === 'pointerup' &&
      (Math.abs(dx) > THROW_DISTANCE || (Math.abs(speed) > THROW_SPEED && speed * dx > 0));
    // The leaving card starts from where it was released, so keep its offset
    // until the animation ends.
    if (!thrown || shouldSkipMotion()) resetCardDrag(stack);
    if (thrown) onThrow(dx < 0 ? 'left' : 'right');
  };

  // A drag that ends on a link must not open it.
  const click = (event: MouseEvent) => {
    if (!dragging) return;
    dragging = false;
    event.preventDefault();
    event.stopPropagation();
  };
  // Otherwise the browser starts its own drag of links and images.
  const nativeDrag = (event: DragEvent) => event.preventDefault();

  stack.addEventListener('pointerdown', down);
  stack.addEventListener('pointermove', move);
  stack.addEventListener('pointerup', end);
  stack.addEventListener('pointercancel', end);
  stack.addEventListener('click', click, true);
  stack.addEventListener('dragstart', nativeDrag);
  return () => {
    stack.removeEventListener('pointerdown', down);
    stack.removeEventListener('pointermove', move);
    stack.removeEventListener('pointerup', end);
    stack.removeEventListener('pointercancel', end);
    stack.removeEventListener('click', click, true);
    stack.removeEventListener('dragstart', nativeDrag);
  };
}

/** Whether arrow keys pressed on `target` belong to a control, not to the fan. */
export function usesArrowKeys(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    target.closest(
      'input, textarea, select, audio, video, [contenteditable], [role="slider"], [role="tab"], [role="radio"], [role="menuitem"], [role="option"]',
    ) !== null
  );
}
