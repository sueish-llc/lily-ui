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

describe('lily-petal-menu', () => {
  it('opens, dispatches the chosen item and returns focus', () => {
    const host = mount(
      `<lily-petal-menu label="Add" items='[{"label":"Photo"},{"label":"Help","href":"#help"}]'></lily-petal-menu>`,
    );
    const onSelect = vi.fn();
    host.addEventListener('select', (e) => onSelect((e as CustomEvent).detail));
    const toggle = button('Add');
    toggle.click();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(document.querySelector('a')!.getAttribute('href')).toBe('#help');
    button('Photo').click();
    expect(onSelect.mock.calls).toEqual([[{ item: { label: 'Photo' }, index: 0 }]]);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
    toggle.click();
    toggle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('lily-bloom-slider', () => {
  it('follows the thumb and the value attribute without a new input', async () => {
    const host = mount(
      '<lily-bloom-slider min="1" max="5" value="2" aria-label="Guests"></lily-bloom-slider>',
    );
    const input = document.querySelector('input')!;
    const flower = () =>
      input.parentElement!.style.getPropertyValue('--lily-bloom-slider-value');
    expect(flower()).toBe('0.2500');
    input.value = '4';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => expect(flower()).toBe('0.7500'));
    host.setAttribute('value', '5');
    expect(flower()).toBe('1.0000');
    expect(document.querySelector('input')).toBe(input);
    host.setAttribute('disabled', '');
    expect(document.querySelector('input')!.value).toBe('5');
  });
});

describe('lily-bloom-progress', () => {
  it('changes the value in place', () => {
    const host = mount('<lily-bloom-progress label="Upload" value="60"></lily-bloom-progress>');
    const el = document.querySelector('[role="progressbar"]')!;
    expect(el.textContent).toBe('60%');
    host.setAttribute('value', '100');
    expect(document.querySelector('[role="progressbar"]')).toBe(el);
    expect(el.getAttribute('aria-valuenow')).toBe('100');
    expect(el.hasAttribute('data-complete')).toBe(true);
  });
});

describe('lily-expand-card', () => {
  it('shows the details in a dialog and returns focus to the card', () => {
    mount(
      '<lily-expand-card title="Sasayuri"><img slot="media" alt=""><p>Details</p></lily-expand-card>',
    );
    const trigger = button('Sasayuri');
    expect(document.body.textContent).not.toContain('Details');
    for (let turn = 0; turn < 2; turn++) {
      trigger.focus();
      trigger.click();
      const dialog = document.querySelector('[role="dialog"]')!;
      expect(dialog.textContent).toContain('Details');
      expect(document.querySelectorAll('img')).toHaveLength(2);
      expect(dialog.contains(document.activeElement)).toBe(true);
      button('Close').click();
      expect(document.querySelector('[role="dialog"]')).toBeNull();
      expect(document.activeElement).toBe(trigger);
      expect(document.body.style.overflow).toBe('');
    }
  });
});

describe('lily-card-table', () => {
  it('makes a card of each child, shuffles and lines up', () => {
    document.documentElement.setAttribute('data-motion', 'none');
    const host = mount('<lily-card-table label="Photos"><p>A</p><p>B</p></lily-card-table>');
    const onShuffle = vi.fn();
    host.addEventListener('shuffle', (e) => onShuffle((e as CustomEvent).detail));
    const cards = Array.from(document.querySelectorAll('li'));
    button('Shuffle').click();
    expect([0, 1]).toContain(onShuffle.mock.calls[0]![0]);
    button('Line up').click();
    expect(cards[1]!.style.getPropertyValue('--lily-card-table-x')).toBe('0.0px');
    host.setAttribute('tidy-label', '並べる');
    expect(button('並べる')).toBeDefined();
    document.body.append(host);
    expect(Array.from(document.querySelectorAll('li')).map((c) => c.textContent)).toEqual(['A', 'B']);
    document.documentElement.removeAttribute('data-motion');
  });
});

describe('lily-petal-cover', () => {
  it('uncovers the content, moves focus there and covers it again', () => {
    const host = mount('<lily-petal-cover><p>10% off</p></lily-petal-cover>');
    const onReveal = vi.fn();
    host.addEventListener('reveal', onReveal);
    const content = document.querySelector('p')!.parentElement!;
    const el = button('Blow the petals away');
    expect(content.hasAttribute('inert')).toBe(true);
    el.click();
    expect(onReveal).toHaveBeenCalledOnce();
    expect(content.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(content);
    expect(el.textContent).toBe('Cover with petals');
    el.click();
    expect(content.hasAttribute('inert')).toBe(true);
  });
});

describe('lily-flip-card', () => {
  it('turns in place, reflects `flipped` and keeps the hidden side out of reach', () => {
    const host = mount('<lily-flip-card><p>Front</p><p slot="back">Back</p></lily-flip-card>');
    const onChange = vi.fn();
    host.addEventListener('flipped-change', (e) => onChange((e as CustomEvent).detail));
    const usable = () =>
      Array.from(document.querySelectorAll('.lily-flip-card__face:not([inert])')).map(
        (side) => side.textContent,
      );
    expect(usable()).toEqual(['Front']);
    const el = button('Flip the card');
    el.click();
    expect(usable()).toEqual(['Back']);
    expect(el.getAttribute('aria-pressed')).toBe('true');
    expect(onChange.mock.calls).toEqual([[true]]);
    document.body.append(host); // moved in the page
    host.removeAttribute('flipped');
    expect(usable()).toEqual(['Front']);
  });
});

describe('lily-marquee', () => {
  it('makes an item of each child, and stops with the button', () => {
    const host = mount('<lily-marquee aria-label="Shops"><p>A</p><p>B</p></lily-marquee>');
    const onChange = vi.fn();
    host.addEventListener('paused-change', (e) => onChange((e as CustomEvent).detail));
    expect(document.querySelector('[role="group"]')!.getAttribute('aria-label')).toBe('Shops');
    expect(Array.from(document.querySelectorAll('li')).map((i) => i.textContent)).toEqual(['A', 'B']);
    button('Stop').click();
    expect(onChange.mock.calls).toEqual([[true]]);
    host.setAttribute('play-label', '動かす');
    expect(button('動かす')).toBeDefined();
  });
});

describe('lily-before-after', () => {
  it('moves the edge with the slider and with `value`', () => {
    document.documentElement.setAttribute('data-motion', 'none');
    const host = mount<HTMLElement & { value: number }>(
      '<lily-before-after value="30"><b slot="after">new</b><i slot="before">old</i></lily-before-after>',
    );
    const slider = document.querySelector('input')!;
    const place = () =>
      (host.firstElementChild as HTMLElement).style.getPropertyValue('--lily-before-after-place');
    expect(host.textContent).toBe('oldBeforenewAfter');
    expect(place()).toBe('30.00%');
    slider.value = '80';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    expect([host.value, place()]).toEqual([80, '80.00%']);
    expect(slider.getAttribute('aria-valuetext')).toBe('Before 80%');
    host.value = 10;
    expect([slider.value, place()]).toEqual(['10', '10.00%']);
    document.documentElement.removeAttribute('data-motion');
  });
});

describe('lily-bloom-reveal and lily-scroll-stack', () => {
  it('show their content and survive being moved', () => {
    const host = mount(
      '<div><lily-bloom-reveal><p>A</p></lily-bloom-reveal><lily-scroll-stack><p>B</p><p>C</p></lily-scroll-stack></div>',
    );
    document.body.append(host);
    expect(document.querySelectorAll('.lily-bloom-reveal[data-state="shown"]')).toHaveLength(1);
    expect(Array.from(document.querySelectorAll('li')).map((c) => c.textContent)).toEqual(['B', 'C']);
  });
});
