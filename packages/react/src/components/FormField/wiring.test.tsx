/// <reference types="vite/client" />
import { type ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import * as L from '../..';

const field = (control: ReactElement, props = {}) => (
  <L.FormField label="Field" help="Help" error="Error" required {...props}>
    {control}
  </L.FormField>
);
const options = [{ value: 'a', label: 'A' }];

/** Every id in an `aria-*` list or `for` must exist, and ids must be unique. */
function expectSoundIds(root: HTMLElement) {
  const ids = [...root.querySelectorAll('[id]')].map((el) => el.id);
  expect(new Set(ids).size).toBe(ids.length);
  for (const attr of ['aria-labelledby', 'aria-describedby', 'for']) {
    for (const el of root.querySelectorAll(`[${attr}]`)) {
      for (const id of el.getAttribute(attr)!.split(' ')) expect(ids).toContain(id);
    }
  }
}

describe.each<[string, ReactElement, string, RegExp]>([
  ['DatePicker', <L.DatePicker key="1" />, 'textbox', /^Field/],
  ['DateTimePicker', <L.DateTimePicker key="1" />, 'textbox', /^Field/],
  ['MonthPicker', <L.MonthPicker key="1" />, 'button', /^Field.*Choose month$/],
  ['TreeSelect', <L.TreeSelect key="1" nodes={[]} placeholder="Pick" />, 'button', /^Field.*Pick$/],
  ['TimeZoneSelect', <L.TimeZoneSelect key="1" zones={['UTC']} />, 'combobox', /^Field/],
  ['FileUpload', <L.FileUpload key="1" label="Drop" hint="5 MB" />, 'button', /^Field.*Drop 5 MB$/],
  ['Checkbox', <L.Checkbox key="1" label="Own" />, 'checkbox', /^Field.*Own$/],
  ['Checkbox without a label', <L.Checkbox key="1" />, 'checkbox', /^Field/],
  ['Switch', <L.Switch key="1" label="Own" />, 'switch', /^Field.*Own$/],
  ['TimePicker', <L.TimePicker key="1" />, 'group', /^Field/],
  ['DurationInput', <L.DurationInput key="1" />, 'group', /^Field/],
  ['PinInput', <L.PinInput key="1" />, 'group', /^Field/],
  ['RangeDual', <L.RangeDual key="1" />, 'group', /^Field/],
  ['DateRangePicker', <L.DateRangePicker key="1" />, 'group', /^Field/],
  ['ColorPicker', <L.ColorPicker key="1" />, 'group', /^Field/],
  ['Cascader', <L.Cascader key="1" options={options} />, 'group', /^Field/],
  ['Transfer', <L.Transfer key="1" items={options} />, 'group', /^Field/],
  ['Rating', <L.Rating key="1" />, 'radiogroup', /^Field/],
  ['SegmentedControl', <L.SegmentedControl key="1" options={options} />, 'radiogroup', /^Field/],
])('FormField + %s', (_name, control, role, name) => {
  it('names and describes the control', async () => {
    const { container } = render(field(control));
    const el = screen.getByRole(role, { name });
    expect(el).toHaveAccessibleDescription(expect.stringMatching(/Help Error$/));
    expectSoundIds(container);
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});

describe('FormField state', () => {
  it.each([
    ['DatePicker', <L.DatePicker key="1" />, 1],
    ['TimeZoneSelect', <L.TimeZoneSelect key="1" zones={['UTC']} />, 1],
    ['Checkbox', <L.Checkbox key="1" label="Own" />, 1],
    ['TimePicker', <L.TimePicker key="1" />, 2],
    ['DurationInput', <L.DurationInput key="1" />, 2],
    ['PinInput', <L.PinInput key="1" length={4} />, 4],
    ['DateRangePicker', <L.DateRangePicker key="1" />, 2],
  ])('marks every input of %s invalid and required', (_name, control, count) => {
    const { container } = render(field(control));
    expect(container.querySelectorAll('[aria-invalid="true"]:required')).toHaveLength(count);
  });

  it('adds nothing when the field is optional and valid', () => {
    const { container } = render(field(<L.TimePicker />, { error: undefined, required: false }));
    expect(container.querySelector('[aria-invalid], [required]')).toBeNull();
  });

  it('requires a file until one is chosen', async () => {
    const { container } = render(field(<L.FileUpload />));
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    expect(input).toBeRequired();
    await userEvent.upload(input, new File(['x'], 'a.txt'));
    expect(input).not.toBeRequired();
  });

  it('keeps Radio names and describes each option', () => {
    render(field(<L.Radio name="r" value="a" label="A" />));
    const radio = screen.getByRole('radio', { name: 'A' });
    expect(radio).toHaveAccessibleDescription('Help Error');
    expect(radio).toBeRequired();
  });

  it('lets an explicit label win over the field label', () => {
    render(field(<L.Rating label="Stars" />));
    expect(screen.getByRole('radiogroup')).toHaveAccessibleName('Stars');
  });
});

describe('FormField ids', () => {
  it('uses controlId for the label and the control', () => {
    render(field(<L.Input />, { controlId: 'email' }));
    expect(screen.getByLabelText(/Field/)).toHaveAttribute('id', 'email');
  });

  it('follows an id set on the control, also when it changes', () => {
    const { rerender } = render(field(<L.Input id="one" />));
    expect(screen.getByLabelText(/Field/)).toHaveAttribute('id', 'one');
    rerender(field(<L.Input id="two" />));
    expect(screen.getByLabelText(/Field/)).toHaveAttribute('id', 'two');
  });

  it('focuses the first input of a group from the label', async () => {
    render(field(<L.TimePicker />));
    await userEvent.click(screen.getByText('Field'));
    expect(screen.getByRole('combobox', { name: 'Hour' })).toHaveFocus();
  });

  it('does not select a radio from the label', async () => {
    render(field(<L.Rating />));
    await userEvent.click(screen.getByText('Field'));
    expect(screen.queryByRole('radio', { checked: true })).toBeNull();
  });
});

it("marks modules that use client-only React APIs with 'use client'", () => {
  const sources = import.meta.glob<string>('../../**/*.{ts,tsx}', {
    eager: true,
    query: '?raw',
    import: 'default',
  });
  const clientOnly = /\b(?:use(?!Id\b|Memo\b|Callback\b)[A-Z]\w*|createContext|createPortal)(?:<[^;=]*?>)?\(/;
  const handler = /\bon[A-Z]\w*=\{\s*\(/;
  const missing = Object.entries(sources)
    .filter(([path]) => !/\.(test|stories|d)\.|\/(test|storybook)\//.test(path))
    .filter(([, source]) => {
      const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
      return (clientOnly.test(code) || handler.test(code)) && !source.startsWith("'use client'");
    })
    .map(([path]) => path);
  expect(missing).toEqual([]);
});
