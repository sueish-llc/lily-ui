import { createApp, h, nextTick, type App, type Component } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import * as Lily from '../index';

/**
 * `aria-label`, `aria-labelledby` and `aria-describedby` go to the element with
 * the role, as in React. A new component is covered without a change here,
 * unless that element is not its root (add it to `TARGETS`).
 */

/** Providers and helpers that render no element of their own. */
const NO_ELEMENT = ['ThemeProvider', 'MotionProvider', 'LocaleProvider', 'Presence', 'ToastProvider'];

/** Where the role is on another element than the root. */
const TARGETS: Record<string, string> = {
  AlertDialog: '.lily-alert-dialog',
  BeforeAfter: '.lily-before-after__input',
  BloomSlider: '.lily-bloom-slider__input',
  Checkbox: '.lily-check__input',
  CodeBlock: '.lily-code-block__pre',
  ColorPicker: '.lily-color-picker__swatches',
  Combobox: '[role="combobox"]',
  CommandPalette: '.lily-command-palette__dialog',
  DatePicker: '.lily-datepicker__input',
  DateTimePicker: '.lily-date-time-picker__input',
  Drawer: '.lily-drawer',
  DropdownDivider: '.lily-dropdown__divider',
  DropdownItem: '.lily-dropdown__item',
  HoverCard: '.lily-hover-card',
  Image: '.lily-image__img',
  Modal: '.lily-modal',
  MonthPicker: '.lily-month-picker__trigger',
  NumberInput: '.lily-number-input__field',
  Offcanvas: '.lily-offcanvas',
  PasswordInput: 'input',
  Popover: '.lily-popover',
  Radio: '.lily-check__input',
  Switch: '.lily-switch__input',
  Tabs: '[role="tablist"]',
  TagInput: '.lily-tag-input__field',
  TimeZoneSelect: 'select',
  Tooltip: '.lily-tooltip',
  TreeSelect: '.lily-tree-select__trigger',
};

const nodes = [{ id: 'a', value: 'a', label: 'A', title: 'A', message: 'A' }];
const DATA = { items: nodes, nodes, options: nodes, steps: nodes, errors: nodes, slides: nodes, content: 'A' };
const NAMING = { 'aria-label': 'Own', 'aria-labelledby': 'own-label', 'aria-describedby': 'own-text' };
/** Props that would mean something else in `DATA` or have to be set. */
const PROPS: Record<string, Record<string, unknown>> = {
  RelativeTime: { value: '2026-01-01T00:00:00Z' },
};

let app: App | undefined;

afterEach(() => {
  app?.unmount();
  document.body.innerHTML = '';
});

const components = Object.entries(Lily).filter(
  ([name, value]) =>
    /^[A-Z][a-z]/.test(name) && !NO_ELEMENT.includes(name) && typeof value === 'object',
) as unknown as [string, Component][];

async function mount(name: string, component: Component, props: Record<string, unknown>) {
  app = createApp({
    render: () =>
      h(Lily.ThemeProvider, null, () =>
        h(component, { ...props, ...PROPS[name] }, { default: () => h('button', 'Content') }),
      ),
  });
  app.mount(document.body.appendChild(document.createElement('div')));
  await nextTick();
  return document.querySelector(TARGETS[name] ?? '.own-class')!;
}

describe('naming attributes', () => {
  it.each(components)('%s passes them to the element with the role', async (name, component) => {
    const open = !['Accordion'].includes(name) || undefined;
    const target = await mount(name, component, { ...DATA, ...NAMING, open, class: 'own-class' });
    // The name of the calendar is for its grid, next to the month buttons.
    const named = name === 'Calendar' ? target.querySelector('[role="group"]')! : target;
    expect(named.getAttribute('aria-label')).toBe('Own');
    expect(target.getAttribute('aria-labelledby')?.split(' ')).toContain('own-label');
    expect(target.getAttribute('aria-describedby')?.split(' ')).toContain('own-text');
  });

  it.each(['TimePicker', 'PinInput', 'RangeDual', 'DateRangePicker', 'DurationInput', 'Transfer', 'FileUpload'])(
    '%s becomes a group',
    async (name) => {
      const component = Lily[name as 'TimePicker'];
      const root = await mount(name, component, { items: [], 'aria-label': 'Own', class: 'own-class' });
      expect(root.getAttribute('role')).toBe('group');
    },
  );
});
