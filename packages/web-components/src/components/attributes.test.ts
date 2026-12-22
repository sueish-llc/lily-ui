import { afterEach, expect, it } from 'vitest';
import '../define';

function mount(html: string): HTMLElement {
  document.body.innerHTML = html;
  return document.body.firstElementChild as HTMLElement;
}

afterEach(() => document.body.replaceChildren());

it('Button as a link keeps its href', () => {
  const link = mount('<lily-button as="a" href="/docs">Docs</lily-button>').querySelector('a')!;
  expect(link.getAttribute('href')).toBe('/docs');
});

it('Button says it is loading after its text', () => {
  const button = mount('<lily-button loading>Save</lily-button>').querySelector('button')!;
  expect(button.textContent).toBe('SaveLoading');
});

it('CodeBlock shows the code attribute, with or without line numbers', () => {
  expect(mount('<lily-code-block code="a = 1"></lily-code-block>').querySelector('code')!.textContent).toBe('a = 1');
  expect(
    mount('<lily-code-block show-line-numbers>a = 1</lily-code-block>').querySelector('code')!.textContent,
  ).toContain('a = 1');
});

it('TreeSelect shows the node named by value', () => {
  const nodes = JSON.stringify([{ id: 'a', label: 'Lily' }]);
  const el = mount(`<lily-tree-select value="a" nodes='${nodes}'></lily-tree-select>`);
  expect(el.querySelector('.lily-tree-select__trigger')!.textContent).toContain('Lily');
});

it('Tooltip describes the control inside it and keeps its focus', () => {
  const el = mount('<lily-tooltip content="Hint"><lily-button>Save</lily-button></lily-tooltip>');
  const button = el.querySelector('button')!;
  button.focus();
  expect(document.activeElement).toBe(button);
  expect(button.getAttribute('aria-describedby')).toBe(el.querySelector('[role="tooltip"]')!.id);
});

it('ContextMenu puts the child with slot="trigger" outside the menu', () => {
  const el = mount(
    '<lily-context-menu><p slot="trigger" tabindex="0">Area</p><lily-context-menu-item>Copy</lily-context-menu-item></lily-context-menu>',
  );
  const area = el.querySelector('p')!;
  expect(area.closest('[role="menu"]')).toBeNull();
  area.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
  expect(el.hasAttribute('open')).toBe(true);
  expect(el.querySelector('p')!.closest('[role="menu"]')).toBeNull();
});

it('Modal puts the child with slot="footer" in the footer', () => {
  mount('<lily-modal open title="T"><button slot="footer">OK</button></lily-modal>');
  expect(document.querySelector('.lily-modal__footer button')).not.toBeNull();
});

it.each(['modal', 'drawer', 'offcanvas'])('%s without a title is named by aria-label', (name) => {
  mount(`<lily-${name} open aria-label="Settings">Body</lily-${name}>`);
  expect(document.querySelector('[role="dialog"]')!.getAttribute('aria-label')).toBe('Settings');
});

it.each([
  ['date-picker', '.lily-datepicker--lg'],
  ['date-range-picker', '.lily-datepicker--lg'],
  ['select', '.lily-select--lg'],
  ['tag-input', '.lily-tag-input--lg'],
  ['time-picker', '.lily-select--lg'],
  ['time-zone-select', '.lily-select--lg'],
])('%s takes a size', (name, selector) => {
  expect(mount(`<lily-${name} size="lg"></lily-${name}>`).querySelector(selector)).not.toBeNull();
});

it('DurationInput marks its fields as invalid', () => {
  const el = mount('<lily-duration-input invalid></lily-duration-input>');
  expect(el.querySelectorAll('input[aria-invalid="true"]')).toHaveLength(2);
});
