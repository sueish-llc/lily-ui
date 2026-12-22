import { MOTION_ATTR, shouldSkipMotion } from '../composables/motion';

/** Movement in px before a press becomes a drag. */
const START = 6;
const MAX_SPEED = 2800;
/** How fast a thrown band returns to its own speed. */
const SETTLE = 1.8;
/** Room in px beside an item that has keyboard focus. */
const MARGIN = 40;

export interface MarqueeController {
  setPaused: (paused: boolean) => void;
  /** Speed in px per second. A negative speed runs to the right. */
  setSpeed: (speed: number) => void;
  destroy: () => void;
}

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/**
 * Let the children of `list` drift past in an endless band that can be dragged
 * and thrown. An item that leaves on one side is moved to the other, so nothing
 * is copied and assistive technology reads every item once.
 *
 * The band waits while the mouse or the keyboard focus is on it. With reduced
 * motion it stands still, and the CSS shows all items in rows.
 */
export function createMarquee(
  list: HTMLElement,
  options: { paused: boolean; speed: number },
): MarqueeController {
  let { paused, speed } = options;
  /** `home` is where the layout puts the item, `left` its place on the band. */
  let places: { item: HTMLElement; home: number; left: number; width: number }[] = [];
  let loop = 1;
  let offset = 0;
  let velocity = 0;
  let lean = 0;
  let seek = 0;
  let frame = 0;
  let last = 0;
  let hovered = false;
  let focused = false;
  let visible = true;
  let pointer = -1;
  let dragging = false;
  let dragged = false;
  let startX = 0;
  let lastX = 0;
  let lastTime = 0;

  const calm = () =>
    shouldSkipMotion() || document.documentElement.getAttribute(MOTION_ATTR) === 'minimal';
  const placeOf = ({ left, width }: { left: number; width: number }) =>
    ((((left - offset + width) % loop) + loop) % loop) - width;

  const draw = () => {
    for (const place of places) {
      place.item.style.translate = `${(placeOf(place) - place.home).toFixed(1)}px`;
    }
    list.style.setProperty('--lily-marquee-lean', `${lean.toFixed(2)}deg`);
  };
  const clear = () => {
    for (const { item } of places) item.style.removeProperty('translate');
    list.style.removeProperty('--lily-marquee-lean');
  };

  const measure = () => {
    if (calm()) {
      clear();
      return;
    }
    const items = Array.from(list.children) as HTMLElement[];
    const end = items[items.length - 1];
    if (!end) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const total = end.offsetLeft + end.offsetWidth - items[0]!.offsetLeft + gap;
    const widest = Math.max(...items.map((item) => item.offsetWidth));
    // Too few items for the width are spread out, so there is never a hole.
    loop = Math.max(total, list.clientWidth + widest);
    const extra = (loop - total) / items.length;
    places = items.map((item, i) => ({
      item,
      home: item.offsetLeft,
      left: item.offsetLeft + extra * i,
      width: item.offsetWidth,
    }));
    draw();
    run();
  };

  const tick = (now: number) => {
    frame = 0;
    if (calm()) {
      clear();
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    const goal = paused || hovered || focused ? 0 : speed;
    if (dragging) {
      velocity *= Math.exp(-6 * dt); // fades when the finger rests
    } else {
      velocity += (goal - velocity) * (1 - Math.exp(-SETTLE * dt));
      offset += velocity * dt;
    }
    if (seek) {
      const step = Math.abs(seek) < 0.5 ? seek : seek * (1 - Math.exp(-12 * dt));
      offset += step;
      seek -= step;
    }
    // Pulled faster than usual, the items swing behind like cards on a line.
    lean += (clamp((velocity - goal) * 0.012, -14, 14) - lean) * (1 - Math.exp(-9 * dt));
    draw();
    if (dragging || seek || goal || Math.abs(velocity) > 1 || Math.abs(lean) > 0.05) run();
  };
  const run = () => {
    if (frame || !visible || !places.length) return;
    const now = performance.now();
    if (now - last > 100) last = now;
    frame = requestAnimationFrame(tick);
  };

  // --- Dragging -------------------------------------------------------------
  const down = (event: PointerEvent) => {
    dragged = false;
    if (event.button !== 0 || pointer !== -1 || calm()) return;
    pointer = event.pointerId;
    startX = lastX = event.clientX;
    lastTime = event.timeStamp;
  };
  const move = (event: PointerEvent) => {
    if (event.pointerId !== pointer) return;
    if (!dragging) {
      if (Math.abs(event.clientX - startX) < START) return;
      dragging = true;
      list.setPointerCapture?.(pointer);
      list.setAttribute('data-dragging', '');
    }
    const dx = event.clientX - lastX;
    const seconds = Math.max(4, event.timeStamp - lastTime) / 1000;
    velocity = clamp(velocity * 0.4 - (dx / seconds) * 0.6, -MAX_SPEED, MAX_SPEED);
    offset -= dx;
    seek = 0;
    lastX = event.clientX;
    lastTime = event.timeStamp;
    run();
  };
  const end = (event: PointerEvent) => {
    if (event.pointerId !== pointer) return;
    pointer = -1;
    list.removeAttribute('data-dragging');
    dragged = dragging;
    dragging = false;
    run();
  };
  // A drag that ends on a link must not open it.
  const click = (event: MouseEvent) => {
    if (!dragged) return;
    dragged = false;
    event.preventDefault();
    event.stopPropagation();
  };
  // Otherwise the browser starts its own drag of links and images.
  const nativeDrag = (event: DragEvent) => event.preventDefault();

  // --- Waiting for the reader -----------------------------------------------
  const enter = (event: PointerEvent) => {
    hovered = event.pointerType === 'mouse';
  };
  const leave = () => {
    hovered = false;
    run();
  };
  const focusIn = (event: FocusEvent) => {
    focused = true;
    // Bring the item into view, wherever the band is.
    const place = places.find(({ item }) => item.contains(event.target as Node));
    if (!place || pointer !== -1) return;
    const x = placeOf(place);
    const room = Math.max(MARGIN, list.clientWidth - place.width - MARGIN);
    seek = x < MARGIN ? x - MARGIN : x > room ? x - room : 0;
    velocity = 0;
    run();
  };
  const focusOut = () => {
    focused = false;
    run();
  };

  const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
  const watch = () => {
    resize?.disconnect();
    resize?.observe(list);
    for (const item of Array.from(list.children)) resize?.observe(item);
  };
  const changes =
    typeof MutationObserver === 'undefined'
      ? null
      : new MutationObserver(() => {
          watch();
          measure();
        });
  changes?.observe(list, { childList: true });
  const seen =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(([entry]) => {
          visible = entry?.isIntersecting ?? true;
          run();
        });
  seen?.observe(list);

  list.addEventListener('pointerdown', down);
  list.addEventListener('pointermove', move);
  list.addEventListener('pointerup', end);
  list.addEventListener('pointercancel', end);
  list.addEventListener('pointerenter', enter);
  list.addEventListener('pointerleave', leave);
  list.addEventListener('click', click, true);
  list.addEventListener('dragstart', nativeDrag);
  list.addEventListener('focusin', focusIn);
  list.addEventListener('focusout', focusOut);
  watch();
  measure();

  return {
    setPaused(next) {
      paused = next;
      run();
    },
    setSpeed(next) {
      speed = next;
      run();
    },
    destroy() {
      cancelAnimationFrame(frame);
      resize?.disconnect();
      changes?.disconnect();
      seen?.disconnect();
      list.removeEventListener('pointerdown', down);
      list.removeEventListener('pointermove', move);
      list.removeEventListener('pointerup', end);
      list.removeEventListener('pointercancel', end);
      list.removeEventListener('pointerenter', enter);
      list.removeEventListener('pointerleave', leave);
      list.removeEventListener('click', click, true);
      list.removeEventListener('dragstart', nativeDrag);
      list.removeEventListener('focusin', focusIn);
      list.removeEventListener('focusout', focusOut);
    },
  };
}
