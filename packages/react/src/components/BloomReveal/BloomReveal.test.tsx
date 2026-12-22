import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { BloomReveal } from './BloomReveal';

let report: IntersectionObserverCallback;

const Two = () => (
  <>
    <BloomReveal data-testid="a">A</BloomReveal>
    <BloomReveal data-testid="b">
      <a href="#b">B</a>
    </BloomReveal>
  </>
);
const state = (id: string) => screen.getByTestId(id).getAttribute('data-state');

describe('BloomReveal', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback) {
          report = callback;
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.removeAttribute('data-motion');
  });

  it('waits until enough of it is in view', () => {
    render(<Two />);
    expect([state('a'), state('b')]).toEqual(['hidden', 'hidden']);
    const seen = (ratio: number) => {
      const target = screen.getByTestId('a');
      const box = new DOMRect(0, 0, 100, 100);
      const entry = { target, isIntersecting: true, intersectionRatio: ratio };
      report(
        [{ ...entry, intersectionRect: box, boundingClientRect: box }] as never,
        null as never,
      );
    };
    act(() => seen(0.1));
    expect(state('a')).toBe('hidden');
    act(() => seen(0.5));
    expect([state('a'), state('b')]).toEqual(['shown', 'hidden']);
  });

  it('shows at once when something in it gets focus', () => {
    render(<Two />);
    act(() => screen.getByRole('link').focus());
    expect([state('a'), state('b')]).toEqual(['hidden', 'shown']);
  });

  it('hides nothing without motion', () => {
    document.documentElement.setAttribute('data-motion', 'none');
    render(<Two />);
    expect([state('a'), state('b')]).toEqual(['shown', 'shown']);
  });
});
