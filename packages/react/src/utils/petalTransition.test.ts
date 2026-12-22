import { afterEach, describe, expect, it, vi } from 'vitest';
import { petalTransition } from './petalTransition';

const canvas = () => document.querySelector('canvas.lily-petals');

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  document.documentElement.removeAttribute('data-motion');
  document.body.replaceChildren();
});

/** jsdom has no canvas, so accept every drawing call. */
const stubCanvas = () =>
  vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockReturnValue(new Proxy({}, { get: () => () => {}, set: () => true }) as never);

describe('petalTransition', () => {
  it('changes the page once it is covered, then removes the petals', async () => {
    stubCanvas();
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f));
    const update = vi.fn();
    const start = performance.now();
    petalTransition(update);
    frames.shift()!(start + 400);
    await Promise.resolve();
    expect(update).not.toHaveBeenCalled();
    frames.shift()!(start + 1000);
    await vi.waitFor(() => expect(update).toHaveBeenCalledOnce());
    await new Promise((resolve) => setTimeout(resolve));
    expect(canvas()).not.toBeNull();
    frames.shift()!(start + 5000);
    expect(canvas()).toBeNull();
    expect(update).toHaveBeenCalledOnce();
  });

  it('still changes the page when no frame is drawn', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    stubCanvas();
    vi.stubGlobal('requestAnimationFrame', () => 0);
    const update = vi.fn();
    petalTransition(update);
    await vi.advanceTimersByTimeAsync(2000);
    expect(update).toHaveBeenCalledOnce();
  });

  it.each(['minimal', 'none'])('changes at once with data-motion="%s"', (level) => {
    stubCanvas();
    document.documentElement.setAttribute('data-motion', level);
    const update = vi.fn();
    petalTransition(update);
    expect(update).toHaveBeenCalledOnce();
    expect(canvas()).toBeNull();
  });
});
