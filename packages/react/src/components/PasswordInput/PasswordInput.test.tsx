import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PasswordInput } from './PasswordInput';
import { FormField } from '../FormField';

describe('PasswordInput', () => {
  it('shows and hides the text without losing it', async () => {
    const ref = createRef<HTMLInputElement>();
    render(<PasswordInput ref={ref} aria-label="Password" />);
    const input = screen.getByLabelText('Password');
    const toggle = screen.getByRole('button', { name: 'Show password' });
    expect(ref.current).toBe(input);
    await userEvent.type(input, 'secret');
    expect(input).toHaveAttribute('type', 'password');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await userEvent.tab();
    expect(toggle).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(input).toHaveAttribute('type', 'text');
    expect(input).toHaveValue('secret');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
  });

  it('hides the text again when the form is submitted', async () => {
    render(
      <form data-testid="form" onSubmit={(e) => e.preventDefault()}>
        <PasswordInput aria-label="Password" />
      </form>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');
    act(() => screen.getByTestId<HTMLFormElement>('form').requestSubmit());
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
  });

  it('inherits FormField wiring and native attributes', () => {
    render(
      <FormField label="Password" error="Too short" required>
        <PasswordInput autoComplete="new-password" disabled />
      </FormField>,
    );
    const input = screen.getByLabelText(/^Password/, { selector: 'input' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Too short');
    expect(input).toBeRequired();
    expect(input).toHaveAttribute('autocomplete', 'new-password');
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
