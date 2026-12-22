import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Marquee } from './Marquee';

let now = 0;
let frames: FrameRequestCallback[] = [];
/** Let the band run for `seconds` of 25 ms frames. */
const pass = (seconds: number) =>
  act(() => {
    for (let i = 0; i < seconds * 40; i += 1) {
      now += 25;
      frames.splice(0).forEach((frame) => frame(now));
    }
  });
/** Where the items are on the band, from left to right in the page. */
const places = () =>
  screen.getAllByRole('listitem').map((item, i) => i * 100 + parseFloat(item.style.translate));

/** jsdom has no layout: a 250 px window on four items of 100 px. */
const setup = (props = {}) => {
  render(
    <Marquee aria-label="Shops" {...props}>
      {['A', 'B', 'C', 'D'].map((name) => (
        <a key={name} href="#shop">
          {name}
        </a>
      ))}
    </Marquee>,
  );
};

describe('Marquee', () => {
  beforeEach(() => {
    now = 0;
    frames = [];
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) => frames.push(frame));
    vi.stubGlobal('cancelAnimationFrame', () => {});
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(250);
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) {
      return Array.from(this.parentElement?.children ?? []).indexOf(this) * 100;
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.documentElement.removeAttribute('data-motion');
  });

  it('drifts, and brings an item that left back on the other side', () => {
    setup({ speed: 100 });
    pass(2);
    const [a, b, c, d] = places();
    expect(a).toBeGreaterThan(d!);
    expect(c).toBeLessThan(d!);
    expect(b).not.toBe(100);
    expect(screen.getAllByRole('link')).toHaveLength(4);
  });

  it('stops and starts with the button', () => {
    const onPausedChange = vi.fn();
    setup({ onPausedChange });
    pass(1);
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(onPausedChange).toHaveBeenCalledWith(true);
    pass(6);
    const stopped = places();
    pass(1);
    expect(places()).toEqual(stopped);
    expect(frames).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    pass(1);
    expect(places()).not.toEqual(stopped);
  });

  it('waits and shows the whole item that has keyboard focus', () => {
    setup();
    act(() => screen.getByRole('link', { name: 'D' }).focus());
    pass(3);
    expect(places()[3]).toBeGreaterThanOrEqual(0);
    expect(places()[3]).toBeLessThanOrEqual(150);
    const waiting = places();
    pass(1);
    expect(places()).toEqual(waiting);
  });

  it('follows a drag', () => {
    setup({ defaultPaused: true });
    const list = screen.getByRole('list');
    fireEvent.pointerDown(list, { clientX: 200, button: 0, pointerId: 1 });
    fireEvent.pointerMove(list, { clientX: 150, button: 0, pointerId: 1 });
    pass(0.025);
    expect(places()[1]).toBe(50);
  });

  it('stands still without motion', () => {
    document.documentElement.setAttribute('data-motion', 'none');
    setup();
    pass(1);
    expect(screen.getAllByRole('listitem')[0]!.style.translate).toBe('');
  });
});
