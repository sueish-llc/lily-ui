import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ScrollStack } from './ScrollStack';

const setup = () => {
  render(
    <ScrollStack>
      <p>A</p>
      <p>B</p>
      <p>C</p>
    </ScrollStack>,
  );
  return screen.getAllByRole('listitem').map((card) =>
    Number(card.style.getPropertyValue('--lily-scroll-stack-cover')),
  );
};

describe('ScrollStack', () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(200);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(600);
    // The second card covers three quarters of the first, the third is below.
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
      return { A: 0, B: 50, C: 270 }[this.textContent!] ?? 0;
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    document.documentElement.removeAttribute('data-motion');
  });

  it('tells each card how far the next one covers it', () => {
    expect(setup()).toEqual([0.75, 0, 0]);
    expect(screen.getByRole('list')).toHaveAttribute('data-state', 'stacked');
  });

  it.each([
    ['a card is taller than the window', () => vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(150)],
    ['motion is off', () => document.documentElement.setAttribute('data-motion', 'none')],
  ])('is an ordinary list when %s', (_name, prepare) => {
    prepare();
    expect(setup()).toEqual([0, 0, 0]);
    expect(screen.getByRole('list')).toHaveAttribute('data-state', 'flat');
  });
});
