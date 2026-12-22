import { MOTION_ATTR, shouldSkipMotion } from '../composables/motion';

/** Movement in px before a press becomes a drag. */
const START = 6;
const STIFFNESS = 170;
const DAMPING = 17;
const FRICTION = 3;
const MAX_SPEED = 2600;

interface Place {
  x: number;
  y: number;
  turn: number;
}

interface Step extends Place {
  /** Time to start moving there. */
  at: number;
  layer?: number;
}

interface CardState extends Place {
  vx: number;
  vy: number;
  vturn: number;
  /** Where a spring pulls the card. Without it the card slides freely. */
  goal: Place | null;
  steps: Step[];
}

export interface CardTableController {
  /** Cut and mix the cards, deal them again and leave one on top. */
  shuffle: () => void;
  /** Put the cards back in rows. */
  tidy: () => void;
  destroy: () => void;
}

const random = (reach: number) => (Math.random() * 2 - 1) * reach;
const clamp = (value: number, low: number, high: number) =>
  Math.min(Math.max(low, high), Math.max(low, value));

/** A random order of 0 … count - 1. */
function mixed(count: number): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return order;
}

/**
 * Let the children of `table` be grabbed, thrown and pushed around. The cards
 * stay in the rows of the page layout and are only moved by a transform, so the
 * table keeps its height. Vertical swipes keep scrolling the page.
 *
 * `onShuffle` gets the index of the card on top.
 */
export function createCardTable(
  table: HTMLElement,
  onShuffle: (index: number) => void,
): CardTableController {
  const states = new Map<HTMLElement, CardState>();
  let frame = 0;
  let last = 0;
  let top = 1;
  let held: { card: HTMLElement; dx: number; dy: number; x: number; y: number; time: number } | null =
    null;
  let pointer = -1;
  let dragged = false;
  let dealt = false;
  let report: ReturnType<typeof setTimeout> | undefined;

  const cards = () => Array.from(table.children) as HTMLElement[];
  const stateOf = (card: HTMLElement): CardState => {
    let state = states.get(card);
    if (!state) {
      state = { x: 0, y: 0, turn: 0, vx: 0, vy: 0, vturn: 0, goal: null, steps: [] };
      states.set(card, state);
    }
    return state;
  };
  const calm = () =>
    shouldSkipMotion() || document.documentElement.getAttribute(MOTION_ATTR) === 'minimal';

  const show = (card: HTMLElement, { x, y, turn }: Place) => {
    card.style.setProperty('--lily-card-table-x', `${x.toFixed(1)}px`);
    card.style.setProperty('--lily-card-table-y', `${y.toFixed(1)}px`);
    card.style.setProperty('--lily-card-table-turn', `${turn.toFixed(2)}deg`);
  };
  const raise = (card: HTMLElement, layer = (top += 1)) => {
    top = Math.max(top, layer);
    card.style.setProperty('--lily-card-table-layer', String(layer));
  };

  /** Keep a place, given as an offset from the card's cell, on the table. */
  const inside = (card: HTMLElement, x: number, y: number) => ({
    x: clamp(x, -card.offsetLeft, table.clientWidth - card.offsetLeft - card.offsetWidth),
    y: clamp(y, -card.offsetTop, table.clientHeight - card.offsetTop - card.offsetHeight),
  });
  /** The offset that puts the card's center in the middle of the table. */
  const middle = (card: HTMLElement) => ({
    x: table.clientWidth / 2 - card.offsetLeft - card.offsetWidth / 2,
    y: table.clientHeight / 2 - card.offsetTop - card.offsetHeight / 2,
  });

  /** Loose places over the whole table: every card near the cell of another. */
  const loosePlaces = (list: HTMLElement[]): Place[] => {
    const cells = mixed(list.length).map((i) => list[i]!);
    return list.map((card, i) => {
      const cell = cells[i]!;
      const x = cell.offsetLeft - card.offsetLeft + random(card.offsetWidth * 0.3);
      const y = cell.offsetTop - card.offsetTop + random(card.offsetHeight * 0.3);
      return { ...inside(card, x, y), turn: random(13) };
    });
  };

  const jump = (card: HTMLElement, place: Place) => {
    Object.assign(stateOf(card), place, { vx: 0, vy: 0, vturn: 0, goal: null, steps: [] });
    show(card, place);
  };

  /** A moving card pushes the ones it touches. */
  const push = (card: HTMLElement, state: CardState, dt: number) => {
    const speed = Math.hypot(state.vx, state.vy);
    if (speed < 120) return false;
    const x = card.offsetLeft + state.x;
    const y = card.offsetTop + state.y;
    let pushed = false;
    for (const [other, s] of states) {
      if (other === card || s.goal || s.steps.length || other === held?.card) continue;
      const dx = other.offsetLeft + s.x - x;
      const dy = other.offsetTop + s.y - y;
      if (Math.abs(dx) > card.offsetWidth * 0.6 || Math.abs(dy) > card.offsetHeight * 0.6) continue;
      const distance = Math.hypot(dx, dy) || 1;
      const force = Math.min(1, dt * 9);
      s.vx += (state.vx * 0.4 + (dx / distance) * speed * 0.3 - s.vx * 0.3) * force;
      s.vy += (state.vy * 0.4 + (dy / distance) * speed * 0.3 - s.vy * 0.3) * force;
      s.vturn += (dx * state.vy - dy * state.vx) * 0.004 * force;
      pushed = true;
    }
    return pushed;
  };

  const tick = (now: number) => {
    frame = 0;
    const dt = Math.min(0.025, Math.max(0.001, (now - last) / 1000));
    last = now;
    let busy = false;
    for (const [card, s] of states) {
      if (!card.isConnected) {
        states.delete(card);
        continue;
      }
      while (s.steps[0] && s.steps[0].at <= now) {
        const step = s.steps.shift()!;
        s.goal = step;
        if (step.layer !== undefined) raise(card, step.layer);
      }
      if (s.steps.length) busy = true;
      if (held?.card === card) {
        // The card swings behind the finger that pulls it.
        s.turn += (clamp(s.vx * 0.012, -16, 16) - s.turn) * Math.min(1, dt * 8);
        s.vx *= Math.exp(-8 * dt); // fades when the finger rests
        s.vy *= Math.exp(-8 * dt);
        push(card, s, dt);
        busy = true;
      } else if (s.goal) {
        const { goal } = s;
        s.vx += ((goal.x - s.x) * STIFFNESS - s.vx * DAMPING) * dt;
        s.vy += ((goal.y - s.y) * STIFFNESS - s.vy * DAMPING) * dt;
        s.vturn += ((goal.turn - s.turn) * STIFFNESS - s.vturn * DAMPING) * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.turn += s.vturn * dt;
        const rest =
          Math.abs(goal.x - s.x) + Math.abs(goal.y - s.y) + Math.abs(goal.turn - s.turn) < 0.4 &&
          Math.abs(s.vx) + Math.abs(s.vy) < 6;
        if (rest && !s.steps.length) {
          Object.assign(s, goal, { vx: 0, vy: 0, vturn: 0, goal: null });
        } else {
          busy = true;
        }
      } else if (Math.hypot(s.vx, s.vy) + Math.abs(s.vturn) > 4) {
        busy = true;
        push(card, s, dt);
        const drag = Math.exp(-FRICTION * dt);
        s.vx *= drag;
        s.vy *= drag;
        // Friction also turns a card back a little, so its text stays readable.
        s.vturn = s.vturn * drag - clamp(s.turn, -90, 90) * 6 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.turn += s.vturn * dt;
        // The edge of the table sends the card back.
        const kept = inside(card, s.x, s.y);
        if (kept.x !== s.x) s.vx *= -0.45;
        if (kept.y !== s.y) s.vy *= -0.45;
        Object.assign(s, kept);
      } else {
        continue;
      }
      show(card, s);
    }
    if (busy) run();
  };

  const run = () => {
    if (frame) return;
    const now = performance.now();
    if (now - last > 100) last = now;
    frame = requestAnimationFrame(tick);
  };

  /** Deal the cards from a pile in the middle. */
  const deal = () => {
    const list = cards();
    const now = performance.now();
    loosePlaces(list).forEach((place, i) => {
      const card = list[i]!;
      jump(card, { ...middle(card), turn: random(6) });
      stateOf(card).steps = [{ ...place, at: now + 150 + i * 60 }];
    });
    run();
  };

  const shuffle = () => {
    dealt = true;
    const list = cards();
    if (!list.length) return;
    const order = mixed(list.length);
    const places = loosePlaces(list);
    const chosen = order[order.length - 1]!;
    places[chosen] = { ...middle(list[chosen]!), turn: 0 };
    table.setAttribute('data-state', 'loose');

    const base = top + 1;
    const now = performance.now();
    const cutEnds = now + 420;
    const mixEnds = cutEnds + list.length * 60 + 260;
    order.forEach((index, i) => {
      const card = list[index]!;
      if (calm()) {
        jump(card, places[index]!);
        raise(card, base + i);
        return;
      }
      const center = middle(card);
      const side = i % 2 ? 1 : -1;
      const s = stateOf(card);
      s.goal = null;
      // Two halves, then one card from each in turn, then a new deal.
      s.steps = [
        { at: now, ...inside(card, center.x + side * card.offsetWidth * 0.62, center.y), turn: side * 7 },
        { at: cutEnds + i * 60, x: center.x, y: center.y, turn: random(3), layer: base + i },
        { at: mixEnds + i * 40, ...places[index]! },
      ];
    });
    run();
    // The answer comes with the card, not before it.
    clearTimeout(report);
    if (calm()) onShuffle(chosen);
    else report = setTimeout(() => onShuffle(chosen), mixEnds - now);
  };

  const tidy = () => {
    dealt = true;
    table.setAttribute('data-state', 'tidy');
    const now = performance.now();
    cards().forEach((card, i) => {
      const place = { x: 0, y: 0, turn: 0 };
      if (calm()) {
        jump(card, place);
        return;
      }
      const s = stateOf(card);
      s.goal = null;
      s.steps = [{ ...place, at: now + i * 40 }];
    });
    run();
  };

  // --- Grabbing -------------------------------------------------------------
  const cardAt = (target: EventTarget | null) =>
    cards().find((card) => target instanceof Node && card.contains(target)) ?? null;

  const down = (event: PointerEvent) => {
    dragged = false;
    if (event.button !== 0 || held) return;
    const card = cardAt(event.target);
    if (!card) return;
    const s = stateOf(card);
    raise(card);
    pointer = event.pointerId;
    held = {
      card,
      dx: event.clientX - s.x,
      dy: event.clientY - s.y,
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
    };
    // Catch a card that is still sliding.
    Object.assign(s, { vx: 0, vy: 0, vturn: 0, goal: null, steps: [] });
  };

  const move = (event: PointerEvent) => {
    if (!held || event.pointerId !== pointer) return;
    const { card } = held;
    const s = stateOf(card);
    const dx = event.clientX - held.x;
    const dy = event.clientY - held.y;
    if (!dragged) {
      if (Math.hypot(dx, dy) < START) return;
      dragged = true;
      dealt = true;
      table.setAttribute('data-state', 'loose');
      table.setPointerCapture?.(pointer);
      card.setAttribute('data-held', '');
    }
    const seconds = Math.max(4, event.timeStamp - held.time) / 1000;
    s.vx = clamp(s.vx * 0.4 + (dx / seconds) * 0.6, -MAX_SPEED, MAX_SPEED);
    s.vy = clamp(s.vy * 0.4 + (dy / seconds) * 0.6, -MAX_SPEED, MAX_SPEED);
    Object.assign(s, inside(card, event.clientX - held.dx, event.clientY - held.dy));
    Object.assign(held, { x: event.clientX, y: event.clientY, time: event.timeStamp });
    show(card, s);
    if (!shouldSkipMotion()) run();
  };

  const end = (event: PointerEvent) => {
    if (!held || event.pointerId !== pointer) return;
    const { card, x, y } = held;
    held = null;
    card.removeAttribute('data-held');
    if (!dragged) return;
    const s = stateOf(card);
    if (shouldSkipMotion()) {
      Object.assign(s, { vx: 0, vy: 0, vturn: 0 });
      return;
    }
    // Thrown by a corner, it spins.
    const box = card.getBoundingClientRect();
    const armX = x - (box.x + box.width / 2);
    const armY = y - (box.y + box.height / 2);
    s.vturn = clamp((armX * s.vy - armY * s.vx) * 0.004, -240, 240);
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
  // Whatever has keyboard focus must not lie under another card.
  const focus = (event: FocusEvent) => {
    const card = cardAt(event.target);
    if (card) raise(card);
  };

  const resize =
    typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(() => {
          for (const [card, s] of states) {
            if (s.goal || s.steps.length || held?.card === card) continue;
            Object.assign(s, inside(card, s.x, s.y));
            show(card, s);
          }
        });
  resize?.observe(table);

  // The first deal waits until the table can be seen.
  const seen =
    typeof IntersectionObserver === 'undefined' || calm()
      ? null
      : new IntersectionObserver(
          ([entry]) => {
            if (!entry?.isIntersecting) return;
            seen?.disconnect();
            if (dealt) return;
            table.setAttribute('data-state', 'loose');
            deal();
          },
          { threshold: 0.3 },
        );
  seen?.observe(table);

  table.addEventListener('pointerdown', down);
  table.addEventListener('pointermove', move);
  table.addEventListener('pointerup', end);
  table.addEventListener('pointercancel', end);
  table.addEventListener('click', click, true);
  table.addEventListener('dragstart', nativeDrag);
  table.addEventListener('focusin', focus);

  return {
    shuffle,
    tidy,
    destroy() {
      cancelAnimationFrame(frame);
      clearTimeout(report);
      resize?.disconnect();
      seen?.disconnect();
      table.removeEventListener('pointerdown', down);
      table.removeEventListener('pointermove', move);
      table.removeEventListener('pointerup', end);
      table.removeEventListener('pointercancel', end);
      table.removeEventListener('click', click, true);
      table.removeEventListener('dragstart', nativeDrag);
      table.removeEventListener('focusin', focus);
    },
  };
}
