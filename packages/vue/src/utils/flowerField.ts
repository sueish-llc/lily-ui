import { MOTION_ATTR, prefersReducedMotion } from '../composables/motion';

/** Handle returned by {@link createFlowerField}. */
export interface FlowerFieldController {
  /** Start or stop the breeze. Flowers still bend when touched. */
  setBreeze: (on: boolean) => void;
  /** Open every flower in a wave from left to right, or close them all. */
  setOpen: (open: boolean) => void;
  destroy: () => void;
}

interface Colors {
  petal: string;
  edge: string;
  back: string;
  vein: string;
  throat: string;
  anther: string;
  stem: string;
  stemFar: string;
}

interface Stem {
  x: number;
  /** 0 is far away, 1 is close. */
  depth: number;
  height: number;
  length: number;
  side: 1 | -1;
  nod: number;
  phase: number;
  /** Bend of the stem in radians, and its velocity. */
  bend: number;
  bendSpeed: number;
  /** How far the flower is open (0–1), its velocity and its target. */
  open: number;
  openSpeed: number;
  target: number;
  /** Seconds until the flower opens by itself. */
  wake: number;
}

const BUD = 0.02;
const STAMENS = [-2, -1, 0, 1, 2];

/** Small seeded generator, so the same width always grows the same field. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function readColors(canvas: HTMLCanvasElement): Colors {
  const style = getComputedStyle(canvas);
  const read = (name: string) =>
    style.getPropertyValue(`--lily-flower-field-${name}`).trim() || style.color;
  return {
    petal: read('petal'),
    edge: read('petal-edge'),
    back: read('petal-back'),
    vein: read('vein'),
    throat: read('throat'),
    anther: read('anther'),
    stem: read('stem'),
    stemFar: read('stem-far'),
  };
}

/** One petal: leaves the origin along `from` and bends towards `to`. */
function drawPetal(
  g: CanvasRenderingContext2D,
  colors: Colors,
  length: number,
  width: number,
  from: number,
  to: number,
  behind: boolean,
): void {
  const half = length * 0.52;
  const mx = Math.cos(from) * half;
  const my = Math.sin(from) * half;
  const tx = mx + Math.cos(to) * half;
  const ty = my + Math.sin(to) * half;
  const nx = -Math.sin((from + to) / 2) * width;
  const ny = Math.cos((from + to) / 2) * width;

  const fill = g.createLinearGradient(0, 0, tx, ty);
  fill.addColorStop(0, colors.throat);
  fill.addColorStop(0.25, behind ? colors.back : colors.edge);
  fill.addColorStop(0.72, behind ? colors.back : colors.petal);
  fill.addColorStop(1, colors.edge);

  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(
    mx * 0.45 + nx * 0.35,
    my * 0.45 + ny * 0.35,
    mx * 1.05 + nx * 1.15,
    my * 1.05 + ny * 1.15,
    tx,
    ty,
  );
  g.bezierCurveTo(
    mx * 1.05 - nx * 1.15,
    my * 1.05 - ny * 1.15,
    mx * 0.45 - nx * 0.35,
    my * 0.45 - ny * 0.35,
    0,
    0,
  );
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = colors.vein;
  g.globalAlpha = 0.5;
  g.lineWidth = Math.max(0.6, length * 0.009);
  g.stroke();

  g.beginPath();
  g.moveTo(mx * 0.3, my * 0.3);
  g.quadraticCurveTo(mx, my, mx + (tx - mx) * 0.8, my + (ty - my) * 0.8);
  g.lineWidth = length * 0.018;
  g.stroke();
  g.globalAlpha = 1;
}

/** A lily from the side, facing right. `open` runs from bud (0) to bloom (1). */
function drawLily(
  g: CanvasRenderingContext2D,
  colors: Colors,
  length: number,
  open: number,
): void {
  const spread = 0.1 + open * 0.98;
  const curl = open * 0.95;
  const width = length * (0.13 + 0.1 * open);

  for (const s of [-0.62, 0.62, 0]) {
    drawPetal(g, colors, length * 0.97, width, s * spread * 0.55, s * (spread * 1.15 + curl * 0.7), true);
  }

  if (open > 0.25) {
    const grown = (open - 0.25) / 0.75;
    for (const i of STAMENS) {
      const angle = i * 0.17 * grown;
      const reach = length * (0.55 + 0.3 * grown - Math.abs(i % 2) * 0.05);
      const x = Math.cos(angle) * reach;
      const y = Math.sin(angle) * reach;
      g.beginPath();
      g.moveTo(length * 0.1, 0);
      g.quadraticCurveTo(reach * 0.6, y * 0.35, x, y);
      g.strokeStyle = colors.throat;
      g.lineWidth = length * 0.017;
      g.stroke();
      g.beginPath();
      g.ellipse(x, y, length * 0.052 * grown, length * 0.02 * grown, angle + 1.2, 0, Math.PI * 2);
      g.fillStyle = colors.anther;
      g.fill();
    }
  }

  for (const s of [-1, 1]) {
    drawPetal(g, colors, length, width, s * spread * 0.5, s * (spread * 1.02 + curl), false);
  }
  drawPetal(
    g,
    colors,
    length * (1 - 0.4 * Math.min(1, open)),
    width * (1.45 - 0.55 * Math.min(1, open)),
    0,
    0,
    false,
  );
}

function drawStem(
  g: CanvasRenderingContext2D,
  colors: Colors,
  stem: Stem,
  ground: number,
): void {
  const { x, height, length, bend } = stem;
  const tipX = x + Math.sin(bend) * height;
  const tipY = ground - Math.cos(bend) * height;
  const midX = x + Math.sin(bend) * height * 0.2;
  const midY = ground - height * 0.55;

  g.strokeStyle = stem.depth > 0.45 ? colors.stem : colors.stemFar;
  g.fillStyle = g.strokeStyle;
  g.lineWidth = 2.5 + stem.depth * 3;
  g.beginPath();
  g.moveTo(x, ground);
  g.quadraticCurveTo(midX, midY, tipX, tipY);
  g.stroke();

  for (let i = 0; i < 5; i++) {
    const t = 0.2 + i * 0.15;
    const u = 1 - t;
    const leaf = length * (0.95 - i * 0.1);
    g.save();
    g.translate(
      u * u * x + 2 * u * t * midX + t * t * tipX,
      u * u * ground + 2 * u * t * midY + t * t * tipY,
    );
    g.rotate(bend * 1.6 + (i % 2 ? 1 : -1) * (0.95 - i * 0.06));
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(leaf * 0.12, -leaf * 0.5, 0, -leaf);
    g.quadraticCurveTo(-leaf * 0.12, -leaf * 0.5, 0, 0);
    g.fill();
    g.restore();
  }

  g.save();
  g.translate(tipX, tipY);
  g.rotate((stem.side > 0 ? -stem.nod : Math.PI + stem.nod) + bend * 1.9 + stem.bendSpeed * 0.05);
  drawLily(g, colors, length, Math.max(0, Math.min(1.12, stem.open)));
  g.restore();
}

/**
 * Draw a field of lilies on `canvas` that bends and opens under the pointer.
 *
 * - `prefers-reduced-motion` or `data-motion="none"`: a still picture.
 * - `data-motion="minimal"`: no breeze, only a response to touch.
 * - Nothing is drawn while the field is off screen, hidden or at rest.
 *
 * Pointer events are read from `surface`, so content may sit on top.
 */
export function createFlowerField(
  canvas: HTMLCanvasElement,
  surface: HTMLElement,
  { breeze: initialBreeze = true }: { breeze?: boolean } = {},
): FlowerFieldController {
  const g = typeof ResizeObserver === 'undefined' ? null : canvas.getContext('2d');
  if (!g) return { setBreeze: () => {}, setOpen: () => {}, destroy: () => {} };

  const root = document.documentElement;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const dark = window.matchMedia?.('(prefers-color-scheme: dark)');

  let colors = readColors(canvas);
  let stems: Stem[] = [];
  let width = 0;
  let height = 0;
  let breeze = initialBreeze;
  let still = false;
  let calm = false;
  let visible = true;
  let frame = 0;
  let last = 0;
  let pointerX: number | null = null;

  const readMotion = () => {
    const level = root.getAttribute(MOTION_ATTR);
    still = prefersReducedMotion() || level === 'none';
    calm = still || level === 'minimal';
  };
  readMotion();

  const draw = () => {
    g.clearRect(0, 0, width, height);
    g.lineCap = 'round';
    for (const stem of stems) drawStem(g, colors, stem, height + 10);
  };

  const tick = (now: number) => {
    frame = 0;
    const dt = Math.min(0.033, Math.max(0, (now - last) / 1000));
    last = now;
    const blowing = breeze && !calm;
    let busy = blowing;
    for (const s of stems) {
      if (s.wake < Infinity) {
        s.wake -= dt;
        busy = true;
        if (s.wake <= 0) {
          s.target = 1;
          s.wake = Infinity;
        }
      }
      const wind = blowing
        ? Math.sin(now * 0.0011 + s.x * 0.007 + s.phase * 0.15) * 0.075 +
          Math.sin(now * 0.0023 + s.phase) * 0.018
        : 0;
      s.bendSpeed += ((wind - s.bend) * 30 - s.bendSpeed * 2.6) * dt;
      s.bend = Math.max(-0.9, Math.min(0.9, s.bend + s.bendSpeed * dt));
      s.openSpeed += ((s.target - s.open) * 46 - s.openSpeed * 7.6) * dt;
      s.open += s.openSpeed * dt;
      busy ||=
        Math.abs(s.bendSpeed) + Math.abs(s.bend) > 0.004 ||
        Math.abs(s.openSpeed) + Math.abs(s.target - s.open) > 0.004;
    }
    draw();
    if (busy) run();
  };

  /** Animate until everything settles, or draw once when motion is off. */
  const run = () => {
    if (still) {
      for (const s of stems) {
        s.open = s.target;
        s.bend = 0;
      }
      draw();
    } else if (!frame && visible && !document.hidden) {
      const now = performance.now();
      if (now - last > 100) last = now;
      frame = requestAnimationFrame(tick);
    }
  };

  const plant = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height || (box.width === width && box.height === height)) return;
    // The size also changes when the styles arrive after the script.
    colors = readColors(canvas);
    const replant = box.width !== width;
    const grow = box.height / (height || box.height);
    width = box.width;
    height = box.height;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (!replant) {
      for (const s of stems) s.height *= grow;
      run();
      return;
    }

    const random = seeded(41);
    const count = Math.max(9, Math.min(24, Math.round(width / 46)));
    // After a resize the flowers keep their state instead of closing again.
    const first = stems.length === 0;
    stems = Array.from({ length: count }, (_, i): Stem => {
      const depth = ((i * 7) % count) / count;
      const x = ((i + 0.5 + (random() - 0.5) * 0.6) / count) * width;
      const opens = random() < 0.62;
      const wait = 0.4 + (Math.abs(x - width / 2) / width) * 1.5 + random() * 0.3;
      const open = opens && (still || !first) ? 1 : BUD;
      return {
        x,
        depth,
        height: height * (0.3 + random() * 0.19 + (1 - depth) * 0.12),
        length: Math.min(108, 72 + width * 0.03, height * 0.2) * (0.62 + depth * 0.55),
        side: random() < 0.5 ? -1 : 1,
        nod: 0.15 + random() * 0.5,
        phase: random() * 6,
        bend: 0,
        bendSpeed: 0,
        open,
        openSpeed: 0,
        target: open,
        wake: first && opens && !still ? wait : Infinity,
      };
    }).sort((a, b) => a.depth - b.depth);
    draw();
    run();
  };

  const stir = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const dx = pointerX === null ? 0 : x - pointerX;
    pointerX = x;
    for (const s of stems) {
      const near =
        1 -
        Math.hypot(s.x + Math.sin(s.bend) * s.height - x, (height - s.height - y) * 0.8) /
          (s.length * 1.5);
      if (near <= 0) continue;
      s.bendSpeed += Math.max(-1.6, Math.min(1.6, dx * 0.09)) * near;
      if (near > 0.25) s.target = 1;
    }
    run();
  };

  const press = (event: PointerEvent) => {
    pointerX = null;
    const x = event.clientX - canvas.getBoundingClientRect().left;
    for (const s of stems) {
      s.bendSpeed += Math.sign(s.x - x) * Math.max(0, 1 - Math.abs(s.x - x) / 160) * 1.8;
    }
    stir(event);
  };

  const release = () => {
    pointerX = null;
  };

  const onMotionChange = () => {
    readMotion();
    run();
  };
  const onThemeChange = () => {
    colors = readColors(canvas);
    draw();
  };

  const resize = new ResizeObserver(plant);
  resize.observe(canvas);
  const onScreen =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(([entry]) => {
          visible = entry?.isIntersecting ?? true;
          if (visible) run();
        });
  onScreen?.observe(canvas);
  const attributes = new MutationObserver(() => {
    onMotionChange();
    onThemeChange();
  });
  attributes.observe(root, { attributes: true, attributeFilter: ['data-theme', MOTION_ATTR] });

  surface.addEventListener('pointermove', stir);
  surface.addEventListener('pointerdown', press);
  surface.addEventListener('pointerup', release);
  surface.addEventListener('pointercancel', release);
  surface.addEventListener('pointerleave', release);
  document.addEventListener('visibilitychange', run);
  reduced?.addEventListener('change', onMotionChange);
  dark?.addEventListener('change', onThemeChange);

  return {
    setBreeze(on) {
      breeze = on;
      run();
    },
    setOpen(open) {
      for (const s of stems) {
        s.wake = open && !still ? (s.x / width) * 0.65 : Infinity;
        if (!open) s.target = BUD;
        else if (still) s.target = 1;
      }
      run();
    },
    destroy() {
      cancelAnimationFrame(frame);
      visible = false;
      resize.disconnect();
      onScreen?.disconnect();
      attributes.disconnect();
      surface.removeEventListener('pointermove', stir);
      surface.removeEventListener('pointerdown', press);
      surface.removeEventListener('pointerup', release);
      surface.removeEventListener('pointercancel', release);
      surface.removeEventListener('pointerleave', release);
      document.removeEventListener('visibilitychange', run);
      reduced?.removeEventListener('change', onMotionChange);
      dark?.removeEventListener('change', onThemeChange);
    },
  };
}
