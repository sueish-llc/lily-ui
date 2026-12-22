import { describe, expect, it } from 'vitest';
import { fireEvent, render } from '@testing-library/vue';
import { h, nextTick, type Component } from 'vue';
import * as L from '../..';

const options = [{ value: 'a', label: 'A' }];

const field = async (control: Component, controlProps = {}, props = {}) => {
  const result = render(L.FormField, {
    props: { label: 'Field', help: 'Help', error: 'Error', required: true, ...props },
    slots: { default: () => h(control, controlProps) },
  });
  await nextTick();
  const label = result.container.querySelector<HTMLLabelElement>('.lily-label')!;
  return { ...result, label };
};
const text = (el: Element, attr: string) =>
  (el.getAttribute(attr) ?? '')
    .split(' ')
    .map((id) => document.getElementById(id))
    .map((ref) => ref?.getAttribute('aria-label') ?? ref?.textContent?.trim())
    .join(' ');

describe('FormField', () => {
  it.each<[string, Component, object, string, number]>([
    ['TimePicker', L.TimePicker, {}, '.lily-time-picker', 2],
    ['DurationInput', L.DurationInput, {}, '.lily-duration-input', 2],
    ['PinInput', L.PinInput, { length: 4 }, '.lily-pin-input', 4],
    ['DateRangePicker', L.DateRangePicker, {}, '.lily-date-range-picker', 2],
  ])('makes %s a named group with invalid, required inputs', async (_n, c, props, selector, count) => {
    const { container, label } = await field(c, props);
    const group = container.querySelector(selector)!;
    expect(group.getAttribute('role')).toBe('group');
    expect(text(group, 'aria-labelledby')).toBe('Field*');
    expect(text(group, 'aria-describedby')).toBe('Help Error');
    expect(group.querySelectorAll('[aria-invalid="true"][required]')).toHaveLength(count);
    expect(label.control).toBe(group.querySelector('input:not([type="hidden"]), select'));
    const ids = [...container.querySelectorAll('[id]')].map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each<[string, Component, object, string]>([
    ['Rating', L.Rating, {}, '[role="radiogroup"]'],
    ['SegmentedControl', L.SegmentedControl, { options }, '[role="radiogroup"]'],
    ['ColorPicker', L.ColorPicker, {}, '[role="group"]'],
    ['Cascader', L.Cascader, { options }, '[role="group"]'],
    ['Transfer', L.Transfer, { items: options }, '[role="group"]'],
  ])('names %s without giving the label a target', async (_n, c, props, selector) => {
    const { container, label } = await field(c, props);
    expect(text(container.querySelector(selector)!, 'aria-labelledby')).toBe('Field*');
    expect(label.htmlFor).toBe('');
  });

  it.each<[string, Component, object, string]>([
    ['MonthPicker', L.MonthPicker, {}, 'Field* Choose month'],
    ['TreeSelect', L.TreeSelect, { nodes: [], placeholder: 'Pick' }, 'Field* Pick'],
    ['FileUpload', L.FileUpload, { label: 'Drop', hint: '5 MB' }, 'Field* Drop 5 MB'],
  ])('names the %s button by the label and its text', async (_n, c, props, name) => {
    const { container } = await field(c, props);
    const button = container.querySelector('button')!;
    expect(text(button, 'aria-labelledby')).toBe(name);
    expect(text(button, 'aria-describedby')).toBe('Help Error');
    expect(container.querySelector('[class*="--invalid"]')).not.toBeNull();
  });

  it.each<[string, Component, object]>([
    ['DatePicker', L.DatePicker, {}],
    ['Checkbox', L.Checkbox, { label: 'Own' }],
    ['Checkbox without a label', L.Checkbox, {}],
    ['Switch', L.Switch, { label: 'Own' }],
    ['TimeZoneSelect', L.TimeZoneSelect, { zones: ['UTC'] }],
    ['NumberInput', L.NumberInput, {}],
    ['Combobox', L.Combobox, { options }],
    ['Input', L.Input, {}],
  ])('wires %s', async (_n, c, props) => {
    const { container, label } = await field(c, props);
    const control = label.control!;
    expect(control).toBe(container.querySelector('input, select'));
    expect(text(control, 'aria-describedby')).toBe('Help Error');
    expect(control.getAttribute('aria-invalid')).toBe('true');
    expect(control.hasAttribute('required')).toBe(true);
  });

  it('uses controlId, or an id set on the control', async () => {
    expect((await field(L.Input, {}, { controlId: 'email' })).label.control?.id).toBe('email');
    expect((await field(L.DatePicker, { id: 'due' })).label.control?.id).toBe('due');
    expect((await field(L.Input, { id: 'own' })).label.control?.id).toBe('own');
  });

  it('adds nothing when the field is optional and valid', async () => {
    const { container } = await field(L.DatePicker, {}, { error: undefined, required: false });
    expect(container.querySelector('[aria-invalid], [required]')).toBeNull();
  });
});

describe('Combobox value handling', () => {
  const countries = [
    { value: 'jp', label: '日本' },
    { value: 'us', label: '米国' },
  ];

  it.each([
    ['zzz', '日本', []],
    ['米国', '米国', [['us']]],
    ['', '', [[null]]],
  ])('on blur, turns "%s" into "%s"', async (typed, shown, updates) => {
    const { container, emitted } = render(L.Combobox, {
      props: { options: countries, modelValue: 'jp', name: 'c' },
    });
    const input = container.querySelector<HTMLInputElement>('[role="combobox"]')!;
    expect(container.querySelector<HTMLInputElement>('[name="c"]')!.value).toBe('jp');
    await fireEvent.focus(input);
    expect(container.querySelectorAll('[role="option"]')).toHaveLength(2);
    await fireEvent.update(input, typed);
    await fireEvent.blur(input);
    expect(input.value).toBe(shown);
    expect(emitted()['update:modelValue'] ?? []).toEqual(updates);
  });
});
