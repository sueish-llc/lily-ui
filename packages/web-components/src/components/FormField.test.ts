import { afterEach, describe, expect, it, vi } from 'vitest';
import '../define';

afterEach(() => document.body.replaceChildren());

const mount = async (html: string) => {
  document.body.innerHTML = html;
  await new Promise((resolve) => setTimeout(resolve));
  return document.body;
};
const field = (control: string, attrs = 'help="Help" error="Error" required') =>
  mount(`<lily-form-field label="Field" ${attrs}>${control}</lily-form-field>`);

const text = (el: Element, attr: string) =>
  (el.getAttribute(attr) ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.getAttribute('aria-label') ?? document.getElementById(id)?.textContent?.trim())
    .join(' ');
const label = () => document.querySelector<HTMLLabelElement>('.lily-label')!;

describe('lily-form-field', () => {
  it.each([
    ['lily-time-picker', '', '.lily-time-picker', 2],
    ['lily-duration-input', '', '.lily-duration-input', 2],
    ['lily-pin-input', 'length="4"', '.lily-pin-input', 4],
    ['lily-date-range-picker', '', '.lily-date-range-picker', 2],
  ])('makes %s a named group with invalid, required inputs', async (tag, attrs, selector, count) => {
    const body = await field(`<${tag} ${attrs}></${tag}>`);
    const group = body.querySelector(selector)!;
    expect(group.getAttribute('role')).toBe('group');
    expect(text(group, 'aria-labelledby')).toBe('Field*');
    expect(text(group, 'aria-describedby')).toBe('Help Error');
    expect(group.querySelectorAll('[aria-invalid="true"][required]')).toHaveLength(count);
    expect(label().control).toBe(group.querySelector('input:not([type="hidden"]), select'));
  });

  it.each([
    ['lily-rating', '[role="radiogroup"]'],
    ['lily-color-picker', '[role="group"]'],
    ['lily-cascader', '[role="group"]'],
    ['lily-transfer', '.lily-transfer'],
  ])('names %s without giving the label a target', async (tag, selector) => {
    const body = await field(`<${tag}></${tag}>`);
    expect(text(body.querySelector(selector)!, 'aria-labelledby')).toBe('Field*');
    expect(label().htmlFor).toBe('');
  });

  it.each([
    ['lily-month-picker', '', 'Field* Choose month'],
    ['lily-tree-select', 'placeholder="Pick"', 'Field* Pick'],
    ['lily-file-upload', 'label="Drop" hint="5 MB"', 'Field* Drop 5 MB'],
  ])('names the %s button by the label and its text', async (tag, attrs, name) => {
    const body = await field(`<${tag} ${attrs}></${tag}>`);
    const button = body.querySelector('button')!;
    expect(text(button, 'aria-labelledby')).toBe(name);
    expect(text(button, 'aria-describedby')).toBe('Help Error');
    expect(body.querySelector('[class*="--invalid"]')).not.toBeNull();
  });

  it.each(['lily-date-picker', 'lily-checkbox', 'lily-switch', 'lily-time-zone-select', 'lily-input'])(
    'wires %s',
    async (tag) => {
      const body = await field(`<${tag} label="Own"></${tag}>`);
      const control = label().control!;
      expect(control).toBe(body.querySelector('input, select'));
      expect(text(control, 'aria-describedby')).toBe('Help Error');
      expect(control.getAttribute('aria-invalid')).toBe('true');
      expect(control.hasAttribute('required')).toBe(true);
    },
  );

  it('wires again after the control rebuilds itself', async () => {
    const body = await field('<lily-date-picker></lily-date-picker>');
    body.querySelector('lily-date-picker')!.setAttribute('placeholder', 'x');
    await new Promise((resolve) => setTimeout(resolve));
    expect(text(body.querySelector('input')!, 'aria-describedby')).toBe('Help Error');
  });

  it('removes the state from a native control when the error is resolved', async () => {
    const body = await field('<input aria-describedby="own">');
    body.querySelector('lily-form-field')!.removeAttribute('error');
    body.querySelector('lily-form-field')!.removeAttribute('required');
    await new Promise((resolve) => setTimeout(resolve));
    const input = body.querySelector('input')!;
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.hasAttribute('required')).toBe(false);
    expect(text(input, 'aria-describedby').trim()).toBe('Help');
  });

  it('labels a control that has its own id', async () => {
    let body = await field('<input id="native">');
    expect(label().control).toBe(body.querySelector('input'));
    body = await field('<lily-input id="host"></lily-input>');
    expect(label().control).toBe(body.querySelector('input'));
  });

  it('uses control-id', async () => {
    const body = await field('<lily-checkbox label="Own"></lily-checkbox>', 'control-id="terms"');
    const input = body.querySelector('input')!;
    expect(input.id).toBe('terms');
    expect(Array.from(input.labels!)).toHaveLength(2);
  });
});

describe('lily-combobox value handling', () => {
  const setup = async (attrs = '') => {
    const options = JSON.stringify([
      { value: 'jp', label: '日本' },
      { value: 'us', label: '米国' },
    ]);
    const body = await mount(`<form><lily-combobox name="c" options='${options}' ${attrs}></lily-combobox></form><button>b</button>`);
    const input = body.querySelector<HTMLInputElement>('[role="combobox"]')!;
    const onChange = vi.fn();
    body.addEventListener('change', (e) => e instanceof CustomEvent && onChange(e.detail), { once: true });
    const type = (value: string) => {
      input.focus();
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const submitted = () => new FormData(body.querySelector('form')!).getAll('c');
    return { body, input, type, submitted, onChange };
  };

  it('submits the value and lists every option until the text is edited', async () => {
    const { body, input, type, submitted } = await setup('value="jp"');
    expect(submitted()).toEqual(['jp']);
    input.focus();
    expect(body.querySelectorAll('[role="option"]')).toHaveLength(2);
    type('米');
    expect(body.querySelectorAll('[role="option"]')).toHaveLength(1);
  });

  it.each([
    ['zzz', '日本', 'jp', []],
    ['米国', '米国', 'us', [['us']]],
    ['', '', '', [[null]]],
  ])('on blur, turns "%s" into "%s"', async (typed, shown, value, calls) => {
    const { body, input, type, submitted, onChange } = await setup('value="jp"');
    type(typed);
    body.querySelector('button')!.focus();
    expect(input.value).toBe(shown);
    expect(submitted()).toEqual([value]);
    expect(onChange.mock.calls).toEqual(calls);
  });

  it('follows the value attribute', async () => {
    const { body } = await setup('value="jp"');
    body.querySelector('lily-combobox')!.setAttribute('value', 'us');
    expect(body.querySelector<HTMLInputElement>('[role="combobox"]')!.value).toBe('米国');
  });

  it('passes the type of lily-input on to its input', async () => {
    const body = await field('<lily-input type="email"></lily-input>');
    expect(body.querySelector('input')!.type).toBe('email');
  });
});
