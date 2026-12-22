import { createElement, createRef, type ComponentType } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Lily from '../index';

/**
 * Every component takes a ref, extra attributes and a class name. A new
 * component is covered without a change here, unless it has required props
 * (add them to `REQUIRED`).
 */

/** Providers and helpers that render no element of their own. */
const NO_ELEMENT = [
  'ThemeProvider',
  'MotionProvider',
  'LocaleProvider',
  'ThemeScript',
  'MotionScript',
  'Presence',
  'ToastProvider',
];

const nodes = [{ id: 'a', label: 'A' }];
const options = [{ value: 'a', label: 'A' }];
const noop = () => {};
const child = <button type="button">Open</button>;

const dialog = { open: true, onClose: noop, title: 'Title', children: 'Body' };

const REQUIRED: Record<string, Record<string, unknown>> = {
  Accordion: { items: [{ id: 'a', header: 'A', content: 'A' }] },
  AlertDialog: dialog,
  BeforeAfter: { before: 'A', after: 'B' },
  Breadcrumb: { items: [{ label: 'A' }] },
  Carousel: { slides: ['A', 'B'] },
  Cascader: { options },
  Combobox: { options },
  CommandPalette: { open: true, onOpenChange: noop, onSelect: noop, items: nodes },
  Drawer: dialog,
  ErrorSummary: { errors: [{ message: 'A' }] },
  FloatingLabel: { label: 'A', children: <input /> },
  HoverCard: { content: 'A', children: child },
  Menu: { items: nodes },
  Modal: dialog,
  Offcanvas: dialog,
  PetalMenu: { label: 'A', items: nodes },
  Popover: { content: 'A', children: child },
  RelativeTime: { value: '2026-01-01T00:00:00Z' },
  SegmentedControl: { options },
  SideNav: { items: nodes },
  Stepper: { steps: nodes },
  Tabs: { items: [{ id: 'a', label: 'A', content: 'A' }] },
  Timeline: { items: [{ title: 'A' }] },
  Tooltip: { content: 'A', children: child },
  Transfer: { items: options },
  Tree: { nodes },
  TreeSelect: { nodes },
};

const components = Object.entries(Lily).filter(
  ([name, value]) =>
    /^[A-Z][a-z]/.test(name) &&
    !NO_ELEMENT.includes(name) &&
    (typeof value === 'function' || (typeof value === 'object' && value && '$$typeof' in value)),
) as unknown as [string, ComponentType<Record<string, unknown>>][];

afterEach(cleanup);

describe('component contract', () => {
  it.each(components)('%s takes a ref, attributes and a class name', (name, Component) => {
    const ref = createRef<HTMLElement>();
    render(
      <Lily.ThemeProvider>
        {createElement(Component, {
          ...REQUIRED[name],
          ref,
          className: 'own-class',
          'data-testid': 'own',
        })}
      </Lily.ThemeProvider>,
    );
    expect(ref.current).toBeInstanceOf(Element);
    expect(screen.getByTestId('own')).toBeInTheDocument();
    expect(document.querySelectorAll('.own-class')).toHaveLength(1);
  });
});

describe('names given with aria-label', () => {
  it('names dialogs that have no title', () => {
    render(
      <>
        <Lily.Modal open onClose={noop} aria-label="Modal">
          Body
        </Lily.Modal>
        <Lily.Drawer open onClose={noop} aria-label="Drawer">
          Body
        </Lily.Drawer>
        <Lily.Offcanvas open onClose={noop} aria-label="Offcanvas">
          Body
        </Lily.Offcanvas>
      </>,
    );
    for (const name of ['Modal', 'Drawer', 'Offcanvas']) {
      expect(screen.getByRole('dialog', { name, hidden: true })).toBeInTheDocument();
    }
  });

  it('puts the name on the element with the role', () => {
    render(
      <>
        <Lily.Tabs aria-label="Views" items={[{ id: 'a', label: 'A', content: 'A' }]} />
        <Lily.DatePicker aria-label="Date" />
        <Lily.Combobox aria-label="Country" options={options} />
        <Lily.TimePicker aria-label="Start" />
        <Lily.TreeSelect aria-label="Category" nodes={nodes} placeholder="None" />
        <span id="outside">Outside</span>
        <Lily.TagInput aria-labelledby="outside" />
      </>,
    );
    expect(screen.getByRole('tablist', { name: 'Views' })).toBeInTheDocument();
    expect(screen.getByLabelText('Date')).toBeInstanceOf(HTMLInputElement);
    expect(screen.getByRole('combobox', { name: 'Country' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Start' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Category None' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Outside' })).toBeInTheDocument();
  });
});

describe('event handlers', () => {
  it('runs with the keyboard handling of the component', async () => {
    const onKeyDown = vi.fn();
    render(
      <Lily.Toolbar aria-label="Format" onKeyDown={onKeyDown}>
        <button type="button">Bold</button>
        <button type="button">Italic</button>
      </Lily.Toolbar>,
    );
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(onKeyDown).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Italic' })).toHaveFocus();
  });
});
