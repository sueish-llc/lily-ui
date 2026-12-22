import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/vue';
import { h, nextTick, ref, type Component } from 'vue';
import Checkbox from '../components/Checkbox/Checkbox.vue';
import NumberInput from '../components/NumberInput/NumberInput.vue';
import PasswordInput from '../components/PasswordInput/PasswordInput.vue';
import Radio from '../components/Radio/Radio.vue';
import Switch from '../components/Switch/Switch.vue';
import TimeZoneSelect from '../components/TimeZoneSelect/TimeZoneSelect.vue';

afterEach(cleanup);

describe.each<[string, Component]>([
  ['Checkbox', Checkbox],
  ['NumberInput', NumberInput],
  ['PasswordInput', PasswordInput],
  ['Radio', Radio],
  ['Switch', Switch],
  ['TimeZoneSelect', TimeZoneSelect],
])('%s', (_name, component) => {
  it('puts native attributes on the control and the class on the root', () => {
    const { container } = render(component, {
      attrs: { disabled: true, name: 'field', class: 'mine' },
    });
    const control = container.querySelector<HTMLInputElement>('input, select')!;
    expect(control.disabled).toBe(true);
    expect(control.name).toBe('field');
    expect(container.firstElementChild).toHaveClass('mine');
    expect(container.firstElementChild).not.toHaveAttribute('name');
  });

  it('follows an attribute that is added later', async () => {
    const attrs = ref<Record<string, unknown>>({});
    const { container } = render(() => h(component, attrs.value));
    attrs.value = { disabled: true };
    await nextTick();
    expect(container.querySelector<HTMLInputElement>('input, select')!.disabled).toBe(true);
  });
});
