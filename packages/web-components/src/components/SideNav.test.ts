import { afterEach, describe, expect, it } from 'vitest';
import '../define';

afterEach(() => {
  document.body.replaceChildren();
});

describe('lily-side-nav', () => {
  it('renders links and named groups from JSON, as text', () => {
    const el = document.createElement('lily-side-nav');
    el.setAttribute(
      'items',
      JSON.stringify([
        { label: 'Home', href: '/', current: true, icon: '⌂' },
        { label: 'Settings', items: [{ label: '<b>Members</b>', href: '/members' }] },
      ]),
    );
    document.body.append(el);
    const [home, members] = el.querySelectorAll('a');
    expect(home!.getAttribute('aria-current')).toBe('page');
    expect(members!.textContent).toBe('<b>Members</b>');
    const group = members!.closest('ul')!;
    const heading = document.getElementById(group.getAttribute('aria-labelledby')!);
    expect(heading!.textContent).toBe('Settings');

    el.setAttribute('items', '{oops');
    expect(el.querySelectorAll('a')).toHaveLength(0);
  });
});
