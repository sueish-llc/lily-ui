import { useState } from 'react';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { FormField } from '../FormField';
import { BloomSlider } from './BloomSlider';

const flower = () => {
  const root = screen.getByRole('slider').parentElement!;
  return root.style.getPropertyValue('--lily-bloom-slider-value');
};
const flush = () => act(() => void vi.runAllTimers());

describe('BloomSlider', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('is a native range wired to its field', () => {
    render(
      <FormField label="Guests" help="Up to six">
        <BloomSlider min={1} max={5} defaultValue={2} className="mine" />
      </FormField>,
    );
    const slider = screen.getByRole('slider', { name: 'Guests' });
    expect(slider).toHaveAccessibleDescription('Up to six');
    expect(slider.parentElement).toHaveClass('lily-bloom-slider', 'mine');
    expect(flower()).toBe('0.2500');
  });

  it('follows the thumb, a value set from code and a form reset', () => {
    function Demo() {
      const [value, setValue] = useState(10);
      return (
        <>
          <BloomSlider aria-label="A" value={value} onChange={(e) => setValue(+e.target.value)} />
          <button onClick={() => setValue(100)}>Max</button>
        </>
      );
    }
    const { unmount } = render(<Demo />);
    fireEvent.input(screen.getByRole('slider'), { target: { value: '60' } });
    flush();
    expect(flower()).toBe('0.6000');
    fireEvent.click(screen.getByRole('button'));
    expect(flower()).toBe('1.0000');
    unmount();

    const { container } = render(
      <form>
        <BloomSlider aria-label="B" defaultValue={30} />
      </form>,
    );
    fireEvent.input(screen.getByRole('slider'), { target: { value: '80' } });
    flush();
    expect(flower()).toBe('0.8000');
    container.querySelector('form')!.reset();
    flush();
    expect(flower()).toBe('0.3000');
  });

  it('stays with a controlled value that does not change', () => {
    render(<BloomSlider aria-label="A" value={20} onChange={() => {}} />);
    fireEvent.input(screen.getByRole('slider'), { target: { value: '90' } });
    flush();
    expect(flower()).toBe('0.2000');
  });
});
