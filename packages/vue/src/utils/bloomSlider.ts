import { MOTION_ATTR, shouldSkipMotion } from '../composables/motion';

const VALUE = '--lily-bloom-slider-value';
const BEND = '--lily-bloom-slider-bend';
const MAX_BEND = 38; // degrees

export interface BloomSliderHandle {
  /** Read the input again, after its value or range changed from code. */
  sync: () => void;
  destroy: () => void;
}

/** Keep the lily over the thumb of `input`, and bend its stem as it moves. */
export function attachBloomSlider(root: HTMLElement, input: HTMLInputElement): BloomSliderHandle {
  let value: number | null = null;
  let bend = 0;
  let speed = 0;
  let last = 0;
  let frame = 0;

  const canBend = () =>
    !shouldSkipMotion() && document.documentElement.getAttribute(MOTION_ATTR) !== 'minimal';

  const sync = () => {
    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    const next = max > min ? (Number(input.value) - min) / (max - min) : 0;
    if (next === value) return;
    if (value !== null && canBend()) {
      const toEnd = getComputedStyle(root).direction === 'rtl' ? -1 : 1;
      // The flower lags behind, so it leans against the movement.
      speed -= (next - value) * toEnd * 900;
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(sway);
      }
    }
    value = next;
    root.style.setProperty(VALUE, next.toFixed(4));
  };

  const sway = (now: number) => {
    const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
    last = now;
    speed += (-150 * bend - 11 * speed) * dt;
    bend = Math.min(MAX_BEND, Math.max(-MAX_BEND, bend + speed * dt));
    if (Math.abs(bend) < 0.1 && Math.abs(speed) < 1) {
      bend = 0;
      speed = 0;
      frame = 0;
    } else {
      frame = requestAnimationFrame(sway);
    }
    root.style.setProperty(BEND, `${bend.toFixed(2)}deg`);
  };

  // A framework may put the old value back after the event, and a form reset
  // changes the value after its event, so read it in the next task.
  const later = () => setTimeout(sync);
  const { form } = input;
  input.addEventListener('input', later);
  form?.addEventListener('reset', later);
  sync();

  return {
    sync,
    destroy: () => {
      cancelAnimationFrame(frame);
      input.removeEventListener('input', later);
      form?.removeEventListener('reset', later);
    },
  };
}
