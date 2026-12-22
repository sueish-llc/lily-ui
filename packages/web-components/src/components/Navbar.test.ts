import { afterEach, describe, expect, it, vi } from 'vitest';
import '../define';

afterEach(() => {
  document.body.innerHTML = '';
});

const mount = (attrs = '') => {
  document.body.innerHTML = `<lily-navbar brand="Lily" ${attrs}><a href="#docs">Docs</a></lily-navbar>`;
  const el = document.querySelector('lily-navbar')!;
  const onChange = vi.fn();
  el.addEventListener('open-change', (e) => onChange((e as CustomEvent<boolean>).detail));
  return { el, toggle: el.querySelector('button')!, link: el.querySelector('a[href="#docs"]')!, onChange };
};
const escape = () =>
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

describe('lily-navbar', () => {
  it('reflects `open` and tells when the user changes it', () => {
    const { el, toggle, link, onChange } = mount();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    toggle.click();
    expect(el.hasAttribute('open')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    (link as HTMLElement).focus();
    escape();
    expect(el.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(toggle);
    expect(onChange.mock.calls).toEqual([[true], [false]]);
  });

  it('opens and closes with the attribute, without an event', () => {
    const { el, toggle, onChange } = mount('open');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    el.removeAttribute('open');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('stops listening once removed', () => {
    const { el, onChange } = mount('open');
    el.remove();
    escape();
    expect(onChange).not.toHaveBeenCalled();
  });
});
