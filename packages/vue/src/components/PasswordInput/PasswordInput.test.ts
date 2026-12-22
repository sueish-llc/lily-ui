import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/vue';
import { h } from 'vue';
import PasswordInput from './PasswordInput.vue';
import FormField from '../FormField/FormField.vue';

describe('PasswordInput', () => {
  it('toggles visibility, updates v-model and forwards attributes to the input', async () => {
    const { container, emitted } = render(PasswordInput, {
      attrs: { 'aria-label': 'Password', name: 'pw', class: 'extra' },
    });
    expect(container.firstElementChild).toHaveClass('lily-password-input', 'extra');
    const input = screen.getByLabelText('Password', { selector: 'input' });
    expect(input).toHaveAttribute('name', 'pw');
    await fireEvent.update(input, 'secret');
    expect(emitted('update:modelValue')).toEqual([['secret']]);

    const toggle = screen.getByRole('button', { name: 'Show password' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await fireEvent.click(toggle);
    expect(input).toHaveAttribute('type', 'text');
    expect(input).toHaveValue('secret');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
  });

  it('hides the text again on submit and inherits FormField wiring', async () => {
    const { container } = render(
      {
        render: () =>
          h('form', [h(FormField, { label: 'Password', error: 'Too short' }, () => h(PasswordInput))]),
      },
    );
    const input = screen.getByLabelText('Password', { selector: 'input' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    await fireEvent.click(screen.getByRole('button'));
    expect(input).toHaveAttribute('type', 'text');
    await fireEvent.submit(container.querySelector('form')!);
    expect(input).toHaveAttribute('type', 'password');
  });
});
