import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Combobox } from './Combobox';

const fruits = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
];

describe('Combobox', () => {
  it('filters options and selects with the keyboard', async () => {
    const onChange = vi.fn();
    render(<Combobox aria-label="果物" options={fruits} onChange={onChange} />);
    const input = screen.getByRole('combobox', { name: '果物' });
    await userEvent.type(input, 'an');
    // Only "Banana" matches "an".
    expect(screen.getByRole('option', { name: 'Banana' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Apple' })).not.toBeInTheDocument();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledWith('banana');
    expect(input).toHaveValue('Banana');
  });

  it('marks expanded state', async () => {
    render(<Combobox aria-label="果物" options={fruits} />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
  });

  describe('value handling', () => {
    const countries = [
      { value: 'jp', label: '日本' },
      { value: 'us', label: '米国' },
    ];
    const setup = (props = {}) => {
      const onChange = vi.fn();
      render(
        <form data-testid="form">
          <Combobox aria-label="国" name="c" options={countries} onChange={onChange} {...props} />
        </form>,
      );
      const submitted = () => new FormData(screen.getByTestId<HTMLFormElement>('form')).getAll('c');
      return { onChange, submitted, input: screen.getByRole('combobox') };
    };

    it('submits the value, not the label', () => {
      expect(setup({ defaultValue: 'jp' }).submitted()).toEqual(['jp']);
    });

    it('lists every option, starting at the selected one, until the text is edited', async () => {
      const user = userEvent.setup();
      const { input } = setup({ defaultValue: 'us' });
      await user.click(input);
      expect(screen.getAllByRole('option')).toHaveLength(2);
      expect(input.getAttribute('aria-activedescendant')).toBe(
        screen.getByRole('option', { name: '米国' }).id,
      );
      await user.clear(input);
      await user.type(input, '日');
      expect(screen.getAllByRole('option')).toHaveLength(1);
    });

    it.each([
      ['restores the selection from unknown text', 'zzz', '日本', 'jp', 0],
      ['selects an option typed in full', '米国', '米国', 'us', 1],
      ['clears the value with empty text', '', '', '', 1],
    ])('on blur, %s', async (_name, text, shown, value, calls) => {
      const user = userEvent.setup();
      const { input, submitted, onChange } = setup({ defaultValue: 'jp' });
      await user.clear(input);
      if (text) await user.type(input, text);
      await user.tab();
      expect(input).toHaveValue(shown);
      expect(submitted()).toEqual([value]);
      expect(onChange).toHaveBeenCalledTimes(calls);
      expect(input).toHaveAttribute('aria-expanded', 'false');
    });

    it('follows a controlled value', () => {
      const ui = (value: string | null) => (
        <Combobox aria-label="国" options={countries} value={value} />
      );
      const { rerender } = render(ui('jp'));
      rerender(ui('us'));
      expect(screen.getByRole('combobox')).toHaveValue('米国');
      rerender(ui(null));
      expect(screen.getByRole('combobox')).toHaveValue('');
    });
  });
});
