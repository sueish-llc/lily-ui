import { MOTION_ATTR, shouldSkipMotion } from '../composables/motion';

const STIFFNESS = 210;
const DAMPING = 19;
/** Points along the edge between the two sides. */
const POINTS = 16;
const LINE = 1.5;

export interface BeforeAfterController {
  /** Read the value of the input again. */
  sync: () => void;
  destroy: () => void;
}

/**
 * Move the edge between the two sides of `root` to the value of `input`. The
 * edge follows on a spring and bends like cloth while it moves. Once, when it
 * is first seen, it sways a little to show that it can be moved.
 */
export function attachBeforeAfter(
  root: HTMLElement,
  input: HTMLInputElement,
): BeforeAfterController {
  const before = root.querySelector<HTMLElement>('.lily-before-after__before')!;
  const line = root.querySelector<HTMLElement>('.lily-before-after__line')!;
  let place = Number(input.value);
  let speed = 0;
  let bend = 0;
  let frame = 0;
  let last = 0;

  const calm = () =>
    shouldSkipMotion() || document.documentElement.getAttribute(MOTION_ATTR) === 'minimal';

  const draw = () => {
    root.style.setProperty('--lily-before-after-place', `${place.toFixed(2)}%`);
    if (Math.abs(bend) < 0.1) {
      before.style.removeProperty('clip-path');
      line.style.removeProperty('clip-path');
      return;
    }
    const edge = (shift: number) =>
      Array.from({ length: POINTS + 1 }, (_, i) => {
        const x = bend * (Math.sin((i / POINTS) * Math.PI) - 1) + shift;
        return `calc(${place.toFixed(2)}% + ${x.toFixed(1)}px) ${((i / POINTS) * 100).toFixed(1)}%`;
      });
    before.style.clipPath = `polygon(0 0, ${edge(0).join(', ')}, 0 100%)`;
    line.style.clipPath = `polygon(${[...edge(-LINE), ...edge(LINE).reverse()].join(', ')})`;
  };

  const tick = (now: number) => {
    frame = 0;
    const dt = Math.min(0.025, Math.max(0.001, (now - last) / 1000));
    last = now;
    const goal = Number(input.value);
    speed += ((goal - place) * STIFFNESS - speed * DAMPING) * dt;
    place += speed * dt;
    // The handle pulls the middle of the edge, and both ends trail behind.
    const pull = Math.max(-60, Math.min(60, speed * 0.28));
    bend += (pull - bend) * (1 - Math.exp(-14 * dt));
    if (Math.abs(goal - place) < 0.05 && Math.abs(speed) < 0.5 && Math.abs(bend) < 0.1) {
      place = goal;
      speed = bend = 0;
    } else {
      frame = requestAnimationFrame(tick);
    }
    draw();
  };

  const sync = () => {
    if (calm()) {
      cancelAnimationFrame(frame);
      frame = 0;
      place = Number(input.value);
      speed = bend = 0;
      draw();
    } else if (!frame && (place !== Number(input.value) || speed)) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  const seen =
    typeof IntersectionObserver === 'undefined' || calm()
      ? null
      : new IntersectionObserver(
          ([entry]) => {
            if (!entry?.isIntersecting) return;
            seen?.disconnect();
            if (calm() || frame) return;
            speed = 150;
            sync();
          },
          { threshold: 0.6 },
        );
  seen?.observe(root);

  input.addEventListener('input', sync);
  draw();

  return {
    sync,
    destroy() {
      cancelAnimationFrame(frame);
      seen?.disconnect();
      input.removeEventListener('input', sync);
    },
  };
}
