import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import '../define';

const query = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

beforeEach(() => {
  document.body.innerHTML = `<lily-app-shell>
    <strong slot="header">Lily</strong>
    <lily-side-nav slot="sidebar" items='[{"label":"Orders","href":"#orders"}]'></lily-side-nav>
    <h1>Home</h1>
  </lily-app-shell>`;
});
afterEach(() => {
  document.body.replaceChildren();
});

describe('lily-app-shell', () => {
  it('places slotted children, and keeps them through re-renders', () => {
    const check = () => {
      expect(query('header strong').textContent).toBe('Lily');
      expect(query('.lily-app-shell__sidebar a').textContent).toBe('Orders');
      expect(query('main').textContent!.trim()).toBe('Home');
      expect(document.querySelectorAll('h1, strong, nav')).toHaveLength(3);
    };
    check();
    query('lily-app-shell').setAttribute('main-id', 'content');
    check();
    expect(query('main').id).toBe('content');
    query('a.lily-skip-link').click();
    expect(document.activeElement).toBe(query('main'));
  });

  it('opens the sidebar as a dialog, then closes on Escape or a followed link', () => {
    const toggle = query('.lily-app-shell__toggle');
    const sidebar = query('.lily-app-shell__sidebar');
    toggle.focus();
    toggle.click();
    expect(sidebar.getAttribute('role')).toBe('dialog');
    expect(sidebar.getAttribute('aria-label')).toBe('Menu');
    expect(sidebar.contains(document.activeElement)).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(sidebar.hasAttribute('role')).toBe(false);
    expect(document.activeElement).toBe(toggle);

    toggle.click();
    query('.lily-app-shell__sidebar a').click();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('unlocks page scrolling when removed while open', () => {
    query('.lily-app-shell__toggle').click();
    expect(document.body.style.overflow).toBe('hidden');
    query('lily-app-shell').remove();
    expect(document.body.style.overflow).toBe('');
  });
});
