const COLORS = ['primary-200', 'primary-300', 'primary-400', 'accent-300', 'accent-400'];

/** Colors of loose petals. They come from the ramps, so both themes share them. */
export function petalColors(names: readonly string[] = COLORS): string[] {
  const styles = getComputedStyle(document.documentElement);
  return names.map((name) => styles.getPropertyValue(`--lily-color-${name}`).trim());
}

/** Size the bitmap for the screen and draw in CSS pixels. */
export function fitCanvas(
  canvas: HTMLCanvasElement,
  g: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
}

/** A canvas over the whole window. It takes no clicks and is not announced. */
export function openPetalCanvas(): { canvas: HTMLCanvasElement; g: CanvasRenderingContext2D } | null {
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('2d');
  if (!g) return null;
  canvas.className = 'lily-petals';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  fitCanvas(canvas, g, window.innerWidth, window.innerHeight);
  return { canvas, g };
}

/** Draw one petal around (x, y). `tumble` turns it over, which narrows it. */
export function drawLoosePetal(
  g: CanvasRenderingContext2D,
  petal: { x: number; y: number; length: number; turn: number; tumble: number; color: string },
  vein?: string,
): void {
  const { length, tumble } = petal;
  const width = length * 0.36 * (0.25 + 0.75 * Math.abs(Math.cos(tumble)));
  const half = length / 2;
  g.save();
  g.translate(petal.x, petal.y);
  g.rotate(petal.turn);
  g.beginPath();
  g.moveTo(0, half);
  g.bezierCurveTo(-width, half * 0.4, -width, -half * 0.4, 0, -half);
  g.bezierCurveTo(width, -half * 0.4, width, half * 0.4, 0, half);
  g.fillStyle = petal.color;
  g.fill();
  if (vein) {
    g.strokeStyle = vein;
    g.lineWidth = 1;
    g.stroke();
    g.beginPath();
    g.moveTo(0, half * 0.8);
    g.lineTo(0, -half * 0.4);
    g.stroke();
  }
  g.restore();
}

export const between = (low: number, high: number): number => low + Math.random() * (high - low);
