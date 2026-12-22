import { afterEach, describe, expect, it } from 'vitest';
import { defineLilyElements, elements } from '../index';

/**
 * `aria-label`, `aria-labelledby` and `aria-describedby` on the host go to the
 * element with the role, as in React. A new element is covered without a change
 * here, unless that element is not its root (add it to `TARGETS`).
 */

/** Elements that render nothing of their own. */
const NO_ELEMENT = ['lily-locale-provider'];

/** Where the role is on another element than the root. */
const TARGETS: Record<string, string> = {
  'alert-dialog': '.lily-alert-dialog',
  'before-after': '.lily-before-after__input',
  'bloom-slider': '.lily-bloom-slider__input',
  checkbox: '.lily-check__input',
  'code-block': '.lily-code-block__pre',
  'color-picker': '.lily-color-picker__swatches',
  combobox: '[role="combobox"]',
  'command-palette': '.lily-command-palette__dialog',
  'date-picker': '.lily-datepicker__input',
  'date-time-picker': '.lily-date-time-picker__input',
  drawer: '.lily-drawer',
  'dropdown-divider': '.lily-dropdown__divider',
  'dropdown-item': '.lily-dropdown__item',
  'hover-card': '.lily-hover-card',
  image: '.lily-image__img',
  modal: '.lily-modal',
  'month-picker': '.lily-month-picker__trigger',
  'number-input': '.lily-number-input__field',
  offcanvas: '.lily-offcanvas',
  'password-input': 'input',
  popover: '.lily-popover',
  radio: '.lily-check__input',
  switch: '.lily-switch__input',
  tabs: '[role="tablist"]',
  'tag-input': '.lily-tag-input__field',
  'time-zone-select': 'select',
  tooltip: '.lily-tooltip',
  'tree-select': '.lily-tree-select__trigger',
};

const nodes = JSON.stringify([{ id: 'a', value: 'a', label: 'A', title: 'A', message: 'A' }]);
const DATA = { open: '', items: nodes, nodes, options: nodes, steps: nodes, errors: nodes, slides: '["A"]' };
const NAMING = { 'aria-label': 'Own', 'aria-labelledby': 'own-label', 'aria-describedby': 'own-text' };

defineLilyElements();

function mount(tag: string, attrs: Record<string, string>): HTMLElement {
  const host = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) host.setAttribute(name, value);
  host.innerHTML = '<button type="button">Content</button>';
  document.body.append(host);
  return host;
}

function targetOf(tag: string, host: HTMLElement): Element {
  const selector = TARGETS[tag.replace('lily-', '')];
  // Dialogs are moved to the end of the body.
  return (selector ? document.querySelector(selector) : host.firstElementChild)!;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('naming attributes', () => {
  const tags = elements.map(([tag]) => tag).filter((tag) => !NO_ELEMENT.includes(tag));

  it.each(tags)('%s passes them to the element with the role', (tag) => {
    const target = targetOf(tag, mount(tag, { ...DATA, ...NAMING }));
    // The name of the calendar is for its grid, next to the month buttons.
    const named = tag === 'lily-calendar' ? target.querySelector('[role="group"]')! : target;
    expect(named.getAttribute('aria-label')).toBe('Own');
    expect(target.getAttribute('aria-labelledby')?.split(' ')).toContain('own-label');
    expect(target.getAttribute('aria-describedby')?.split(' ')).toContain('own-text');
  });

  it.each(['lily-button', 'lily-scroll-stack', 'lily-checkbox'])('%s follows changes', (tag) => {
    const host = mount(tag, {});
    host.setAttribute('aria-label', 'First');
    host.setAttribute('aria-label', 'Second');
    expect(targetOf(tag, host).getAttribute('aria-label')).toBe('Second');
    host.removeAttribute('aria-label');
    expect(targetOf(tag, host).hasAttribute('aria-label')).toBe(false);
  });

  it('goes back to the default name', () => {
    const host = mount('lily-close-button', { 'aria-label': 'Hide' });
    const button = () => host.querySelector('button')!;
    expect(button().getAttribute('aria-label')).toBe('Hide');
    host.removeAttribute('aria-label');
    expect(button().getAttribute('aria-label')).toBe('Close');
  });

  it.each(['time-picker', 'pin-input', 'range-dual', 'date-range-picker', 'duration-input', 'transfer', 'file-upload'])(
    'lily-%s becomes a group',
    (name) => {
      const host = mount(`lily-${name}`, { 'aria-label': 'Own' });
      expect(host.firstElementChild?.getAttribute('role')).toBe('group');
    },
  );
});
