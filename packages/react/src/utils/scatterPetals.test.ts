import { afterEach, describe, expect, it, vi } from 'vitest';
import { scatterPetals } from './scatterPetals';

const canvas = () => document.querySelector('canvas.lily-petals');

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute('data-motion');
  document.body.replaceChildren();
});

/** jsdom has no canvas, so accept every drawing call. */
const stubCanvas = () =>
  vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockReturnValue(new Proxy({}, { get: () => () => {}, set: () => true }) as never);

describe('scatterPetals', () => {
  it('draws on a hidden canvas and removes it at the end', () => {
    stubCanvas();
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f));
    scatterPetals({ x: 10, y: 10 }, { count: 3 });
    expect(canvas()).toHaveAttribute('aria-hidden', 'true');
    frames.shift()!(performance.now() + 100);
    expect(canvas()).not.toBeNull();
    frames.shift()!(performance.now() + 3000);
    expect(canvas()).toBeNull();
    expect(frames).toHaveLength(0);
  });

  it.each(['minimal', 'none'])('does nothing with data-motion="%s"', (level) => {
    stubCanvas();
    document.documentElement.setAttribute('data-motion', level);
    scatterPetals({ x: 10, y: 10 });
    expect(canvas()).toBeNull();
  });
});
