import { MOTION_ATTR, shouldSkipMotion } from '../composables/motion';
import { between, drawLoosePetal, fitCanvas, petalColors } from './petalCanvas';
import { scatterPetals } from './scatterPetals';

const COLORS = ['primary-100', 'primary-200', 'primary-200', 'primary-300', 'accent-200'];
/** Distance in px at which a finger or the pointer sweeps petals away. */
const BRUSH = 46;
/** Once this share is gone, the rest follows. */
const ENOUGH = 0.55;
const FLIGHT = 1; // seconds

interface CoverPetal {
  x: number;
  y: number;
  length: number;
  turn: number;
  tumble: number;
  color: string;
  vx: number;
  vy: number;
  spin: number;
  /** Seconds in the air; negative while it waits for the wind. Null at rest. */
  air: number | null;
  /** Seconds until it has fallen into place. */
  fall: number;
}

export interface PetalCoverController {
  /** Let the wind take every petal. */
  blow: () => void;
  /** Let new petals fall over the content. */
  cover: () => void;
  destroy: () => void;
}

export interface PetalCoverHandlers {
  /** The first petals were swept away, so the content shows through. */
  onTouch: () => void;
  /** Enough petals are gone. */
  onReveal: () => void;
}

/** Cover `stage` with petals drawn on `canvas`, to be swept away by hand. */
export function createPetalCover(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  { onTouch, onReveal }: PetalCoverHandlers,
): PetalCoverController {
  const g = canvas.getContext('2d');
  let petals: CoverPetal[] = [];
  let total = 0;
  let width = 0;
  let height = 0;
  let covered = true;
  let touched = false;
  let frame = 0;
  let last = 0;
  let pointer: { x: number; y: number; time: number } | null = null;
  let vein = '';

  const draw = () => {
    g?.clearRect(0, 0, width, height);
    if (!g) return;
    for (const p of petals) {
      const drop = Math.min(1, Math.max(0, p.fall)) ** 2;
      g.globalAlpha = p.air === null ? 1 - drop : Math.min(1, (FLIGHT - Math.max(0, p.air)) / 0.45);
      drawLoosePetal(
        g,
        drop ? { ...p, y: p.y - drop * height * 0.7, turn: p.turn + drop * 2, tumble: p.tumble + drop * 4 } : p,
        vein,
      );
    }
    g.globalAlpha = 1;
  };

  const tick = (now: number) => {
    frame = 0;
    const dt = Math.min(0.033, Math.max(0, (now - last) / 1000));
    last = now;
    let busy = false;
    petals = petals.filter((p) => {
      if (p.fall > 0) {
        p.fall -= dt * 1.5;
        busy = true;
      }
      if (p.air === null) return true;
      busy = true;
      p.air += dt;
      if (p.air <= 0) return true;
      const drag = Math.exp(-1.6 * dt);
      p.vx *= drag;
      p.vy = p.vy * drag - 60 * dt; // light enough to rise a little
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.turn += p.spin * dt;
      p.tumble += Math.abs(p.spin) * 1.4 * dt;
      return p.air < FLIGHT;
    });
    draw();
    if (busy) run();
  };

  const run = () => {
    if (frame) return;
    const now = performance.now();
    if (now - last > 100) last = now;
    frame = requestAnimationFrame(tick);
  };

  const lay = (falling: boolean) => {
    const box = stage.getBoundingClientRect();
    width = box.width;
    height = box.height;
    petals = [];
    if (!g || !width || !height) return;
    fitCanvas(canvas, g, width, height);
    const colors = petalColors(COLORS);
    vein = petalColors(['primary-300'])[0]!;
    const step = Math.max(20, Math.sqrt((width * height) / 340));
    for (let y = 0; y < height + step; y += step) {
      for (let x = 0; x < width + step; x += step) {
        petals.push({
          x: x + between(-0.45, 0.45) * step,
          y: y + between(-0.45, 0.45) * step,
          length: step * between(2.9, 3.9),
          turn: between(0, Math.PI * 2),
          tumble: between(-0.5, 0.5),
          color: colors[Math.floor(Math.random() * colors.length)]!,
          vx: 0,
          vy: 0,
          spin: 0,
          air: null,
          fall: falling ? 1 + between(0, 0.7) : 0,
        });
      }
    }
    petals.sort(() => Math.random() - 0.5);
    total = petals.length;
    if (falling) run();
    else draw();
  };

  const lift = (p: CoverPetal, vx: number, vy: number, wait = 0) => {
    p.air = -wait;
    p.vx = vx + between(-50, 50);
    p.vy = vy + between(-70, 20);
    p.spin = between(2, 6) * (Math.random() < 0.5 ? -1 : 1);
  };

  const clear = () => {
    petals = [];
    draw();
  };

  const reveal = () => {
    if (!covered) return;
    covered = false;
    if (shouldSkipMotion()) {
      clear();
    } else {
      for (const p of petals) {
        if (p.air === null) lift(p, between(260, 520), between(-220, -40), (p.x / (width || 1)) * 0.35);
      }
      scatterPetals(stage, { count: 40 });
      run();
    }
    onReveal();
  };

  const brush = (event: PointerEvent) => {
    if (!covered) return;
    const box = stage.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const from = pointer ?? { x, y, time: event.timeStamp - 16 };
    const seconds = Math.max(8, event.timeStamp - from.time) / 1000;
    const push = (distance: number) => Math.max(-700, Math.min(700, (distance / seconds) * 0.5));
    pointer = { x, y, time: event.timeStamp };

    // Sweep along the whole way since the last event, not only at its end.
    const dx = x - from.x;
    const dy = y - from.y;
    const lengthSquared = dx * dx + dy * dy || 1;
    let swept = 0;
    for (const p of petals) {
      if (p.air !== null) continue;
      const t = Math.min(1, Math.max(0, ((p.x - from.x) * dx + (p.y - from.y) * dy) / lengthSquared));
      const awayX = p.x - (from.x + dx * t);
      const awayY = p.y - (from.y + dy * t);
      if (Math.hypot(awayX, awayY) > BRUSH) continue;
      lift(p, push(dx) + awayX * 3, push(dy) + awayY * 3);
      swept += 1;
    }
    if (!swept) return;
    if (!touched) {
      touched = true;
      onTouch();
    }
    if (shouldSkipMotion()) {
      petals = petals.filter((p) => p.air === null);
      draw();
    } else {
      run();
    }
    const resting = petals.reduce((sum, p) => sum + (p.air === null ? 1 : 0), 0);
    if (resting < total * (1 - ENOUGH)) reveal();
  };

  const stop = () => {
    pointer = null;
  };

  const resize =
    typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(() => {
          const box = stage.getBoundingClientRect();
          if (box.width === width && box.height === height) return;
          if (covered) lay(false);
          else clear();
        });
  resize?.observe(stage);
  lay(false);

  stage.addEventListener('pointerdown', brush);
  stage.addEventListener('pointermove', brush);
  stage.addEventListener('pointerup', stop);
  stage.addEventListener('pointercancel', stop);
  stage.addEventListener('pointerleave', stop);

  return {
    blow: reveal,
    cover() {
      covered = true;
      touched = false;
      lay(
        !shouldSkipMotion() && document.documentElement.getAttribute(MOTION_ATTR) !== 'minimal',
      );
    },
    destroy() {
      cancelAnimationFrame(frame);
      resize?.disconnect();
      stage.removeEventListener('pointerdown', brush);
      stage.removeEventListener('pointermove', brush);
      stage.removeEventListener('pointerup', stop);
      stage.removeEventListener('pointercancel', stop);
      stage.removeEventListener('pointerleave', stop);
    },
  };
}
