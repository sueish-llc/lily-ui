import { MOTION_ATTR, shouldSkipMotion } from '../composables/motion';
import { between, drawLoosePetal, openPetalCanvas, petalColors } from './petalCanvas';

const COLORS = ['primary-100', 'primary-200', 'primary-200', 'primary-300', 'accent-200'];
const COVER = 850; // ms until the last petal is in place
const LEAVE = 950; // ms from the change until the last petal is gone
const FLIGHT = 0.5; // share of each half that one petal spends in the air

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeIn = (t: number) => t ** 2.4;
const clamp = (t: number) => Math.min(1, Math.max(0, t));

/**
 * Blow a storm of lily petals across the window, and run `update` (a DOM change,
 * or one that resolves when the DOM is ready) while they hide the page.
 *
 * The change is applied at once, without petals, when reduced motion is
 * requested or `data-motion` is `minimal` or `none`. Use it for a rare big
 * change, such as opening a result, not for every link.
 */
export function petalTransition(update: () => void | Promise<void>): void {
  const calm =
    shouldSkipMotion() || document.documentElement.getAttribute(MOTION_ATTR) === 'minimal';
  // A hidden tab draws no frames, so the storm would never arrive.
  const sheet = calm || document.hidden ? null : openPetalCanvas();
  if (!sheet) {
    void update();
    return;
  }

  const { canvas, g } = sheet;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const colors = petalColors(COLORS);
  const vein = petalColors(['primary-300'])[0];
  // About the same number of petals on every screen.
  const step = Math.max(40, Math.sqrt((width * height) / 380));
  const petals: {
    x: number;
    y: number;
    length: number;
    turn: number;
    spin: number;
    lift: number;
    wait: number;
    color: string;
  }[] = [];
  for (let y = -step / 2; y < height + step; y += step) {
    for (let x = -step / 2; x < width + step; x += step) {
      const across = clamp((x + (height - y) * 0.5) / (width + height * 0.5));
      petals.push({
        x: x + between(-0.3, 0.3) * step,
        y: y + between(-0.3, 0.3) * step,
        length: step * between(2.5, 3.3),
        turn: between(0, Math.PI * 2),
        spin: between(1.5, 4) * (Math.random() < 0.5 ? -1 : 1),
        lift: between(0.1, 0.5) * height,
        wait: clamp(across * 0.85 + between(0, 0.15)) * (1 - FLIGHT),
        color: colors[petals.length % colors.length]!,
      });
    }
  }
  petals.sort(() => Math.random() - 0.5);

  const start = performance.now();
  let changed = false;
  let leaving = 0; // time the petals start to leave, 0 until the page is ready
  const change = () => {
    if (changed) return;
    changed = true;
    const leave = () => {
      leaving = performance.now();
    };
    Promise.resolve()
      .then(update)
      .then(leave, (error: unknown) => {
        leave();
        throw error;
      });
  };
  // Frames stop when the tab is hidden, but the change must still happen.
  const fallback = setTimeout(change, COVER * 2);

  const draw = (now: number) => {
    const arriving = clamp((now - start) / COVER);
    if (arriving === 1) {
      clearTimeout(fallback);
      change();
    }
    const going = leaving ? clamp((now - leaving) / LEAVE) : 0;
    if (going === 1) {
      canvas.remove();
      return;
    }

    g.clearRect(0, 0, width, height);
    // Fills the last gaps between the petals around the change.
    const gaps = leaving ? 1 - going * 6 : (arriving - 0.88) / 0.12;
    if (gaps > 0) {
      g.globalAlpha = Math.min(1, gaps);
      g.fillStyle = colors[1]!;
      g.fillRect(0, 0, width, height);
      g.globalAlpha = 1;
    }
    for (const p of petals) {
      const inAir = 1 - easeOut(clamp((arriving - p.wait) / FLIGHT));
      const outAir = easeIn(clamp((going - p.wait) / FLIGHT));
      if (inAir === 1 || outAir === 1) continue;
      const far = outAir - inAir; // -1 before, 0 in place, 1 blown away
      const reach = width * 0.7 + p.length;
      drawLoosePetal(
        g,
        {
          x: p.x + far * reach,
          y: p.y - far * p.lift * (far > 0 ? 1 : 0.6) + Math.sin(far * 5 + p.turn) * 24 * Math.abs(far),
          length: p.length,
          turn: p.turn + far * p.spin,
          tumble: far * 5,
          color: p.color,
        },
        vein,
      );
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
