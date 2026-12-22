import { MOTION_ATTR, shouldSkipMotion } from '../composables/motion';

export interface ScatterPetalsOptions {
  /** How many petals to throw, up to 80. @default 28 */
  count?: number;
}

const LIFE = 2.6; // seconds
const MAX_COUNT = 80;
const COLORS = ['primary-200', 'primary-300', 'primary-400', 'accent-300', 'accent-400'];

/**
 * Throw lily petals from `origin`, for a finished order or a saved form. They
 * fall once, take no clicks, and are gone in under three seconds.
 *
 * Nothing happens with reduced motion, or when `data-motion` is `minimal` or
 * `none`, and screen readers don't hear it. Always say the result in text too.
 */
export function scatterPetals(
  origin: Element | { x: number; y: number },
  { count = 28 }: ScatterPetalsOptions = {},
): void {
  if (typeof document === 'undefined' || shouldSkipMotion()) return;
  if (document.documentElement.getAttribute(MOTION_ATTR) === 'minimal') return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let point = origin as { x: number; y: number };
  if (origin instanceof Element) {
    const box = origin.getBoundingClientRect();
    point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  }

  canvas.className = 'lily-petals';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;

  const styles = getComputedStyle(document.documentElement);
  const colors = COLORS.map((name) => styles.getPropertyValue(`--lily-color-${name}`).trim());
  const between = (low: number, high: number) => low + Math.random() * (high - low);

  const petals = Array.from({ length: Math.min(MAX_COUNT, Math.max(0, count)) }, (_, i) => {
    // A fan that opens upward, like the flower itself.
    const angle = -Math.PI / 2 + between(-1.15, 1.15);
    const speed = between(320, 820);
    return {
      x: point.x,
      y: point.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      length: between(16, 32),
      turn: between(0, Math.PI * 2),
      spin: between(-2.4, 2.4),
      tumble: between(0, Math.PI * 2),
      tumbleSpeed: between(2, 4.5),
      color: colors[i % colors.length]!,
    };
  });

  const start = performance.now();
  let last = start;
  const draw = (now: number) => {
    const age = (now - start) / 1000;
    if (age >= LIFE) {
      canvas.remove();
      return;
    }
    const dt = Math.min(0.032, Math.max(0, (now - last) / 1000));
    last = now;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = Math.min(1, (LIFE - age) / 0.7);
    for (const p of petals) {
      // Air stops the throw quickly; after that they flutter down.
      const drag = Math.exp(-2.6 * dt);
      p.vx = p.vx * drag + Math.cos(p.tumble) * 60 * dt;
      p.vy = p.vy * drag + 420 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.turn += p.spin * dt;
      p.tumble += p.tumbleSpeed * dt;

      const width = p.length * 0.34 * (0.25 + 0.75 * Math.abs(Math.cos(p.tumble)));
      const half = p.length / 2;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.turn);
      ctx.beginPath();
      ctx.moveTo(0, half);
      ctx.bezierCurveTo(-width, half * 0.4, -width, -half * 0.4, 0, -half);
      ctx.bezierCurveTo(width, -half * 0.4, width, half * 0.4, 0, half);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
