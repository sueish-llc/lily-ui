import { afterEach, describe, expect, it, vi } from 'vitest';
import '../define';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-theme');
});

const mount = <T extends HTMLElement = HTMLElement>(html: string): T => {
  document.body.innerHTML = html;
  return document.body.firstElementChild as T;
};
const button = (name: string) =>
  Array.from(document.querySelectorAll('button')).find(
    (b) => (b.getAttribute('aria-label') ?? b.textContent) === name,
  )!;

describe('lily-bloom-toggle', () => {
  it('toggles in place, reflects `pressed` and dispatches change', () => {
    const host = mount('<lily-bloom-toggle label="Favorite"></lily-bloom-toggle>');
    const onChange = vi.fn();
    host.addEventListener('change', (e) => onChange((e as CustomEvent).detail));
    const el = button('Favorite');
    el.click();
    expect(button('Favorite')).toBe(el);
    expect(el.getAttribute('aria-pressed')).toBe('true');
    expect(el.hasAttribute('data-burst')).toBe(true);
    host.removeAttribute('pressed');
    expect(el.getAttribute('aria-pressed')).toBe('false');
    expect(el.hasAttribute('data-burst')).toBe(false);
    expect(onChange.mock.calls).toEqual([[true]]);
  });
});

describe('lily-card-fan', () => {
  it('wraps each child, turns in place and survives being moved', () => {
    const host = mount('<lily-card-fan><p>A</p><p>B</p><p>C</p></lily-card-fan>');
    const onChange = vi.fn();
    host.addEventListener('change', (e) => onChange((e as CustomEvent).detail));
    const cards = Array.from(document.querySelectorAll('.lily-card-fan__card'));
    expect(cards.map((c) => c.textContent)).toEqual(['A', 'B', 'C']);
    button('Next card').click();
    expect(cards[0]!.getAttribute('data-move')).toBe('left');
    expect(cards[1]!.getAttribute('data-position')).toBe('0');
    expect(cards[1]!.hasAttribute('inert')).toBe(false);
    expect(cards[0]!.getAttribute('aria-hidden')).toBe('true');
    expect(onChange.mock.calls).toEqual([[1]]);
    host.setAttribute('index', '2');
    expect(cards[2]!.getAttribute('data-position')).toBe('0');

    document.body.append(document.createElement('hr'), host);
    expect(document.querySelectorAll('.lily-card-fan__card')).toHaveLength(3);
    expect(document.querySelector('.lily-card-fan__status')!.textContent).toBe('3 / 3');
  });
});

describe('lily-rolling-number', () => {
  it('keeps the element of each place', () => {
    const host = mount('<lily-rolling-number value="95" locale="en-US"></lily-rolling-number>');
    const digits = () => Array.from(document.querySelectorAll('[data-digit]'));
    const [tens, ones] = digits();
    host.setAttribute('value', '1105');
    expect(digits().map((d) => d.getAttribute('data-digit')).join('')).toBe('1105');
    expect(digits()[2]).toBe(tens);
    expect(digits()[3]).toBe(ones);
    expect(document.querySelector('.lily-visually-hidden')!.textContent).toBe('1,105');
    host.setAttribute('value', '7');
    expect(document.querySelector('.lily-rolling-number__view')!.children).toHaveLength(1);
  });
});

describe('lily-theme-toggle', () => {
  it('switches <html data-theme> and follows changes from outside', async () => {
    const host = mount('<lily-theme-toggle storage-key=""></lily-theme-toggle>');
    const el = button('Dark theme');
    el.click();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(el.getAttribute('aria-pressed')).toBe('true');
    document.documentElement.setAttribute('data-theme', 'light');
    await Promise.resolve();
    expect(el.getAttribute('aria-pressed')).toBe('false');
    expect(host.isConnected).toBe(true);
  });
});

describe('lily-flower-field', () => {
  it('shows its children and switches the labels in place', () => {
    const host = mount('<lily-flower-field><h1>Welcome</h1></lily-flower-field>');
    expect(document.querySelector('.lily-flower-field__content h1')).not.toBeNull();
    const breeze = button('Stop the breeze');
    breeze.click();
    expect(breeze.textContent).toBe('Start the breeze');
    expect(host.getAttribute('breeze')).toBe('false');
    const open = button('Open the flowers');
    open.click();
    expect(open.textContent).toBe('Close the flowers');
  });
});
