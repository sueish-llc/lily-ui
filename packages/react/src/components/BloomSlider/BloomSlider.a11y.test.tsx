import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { BloomSlider } from './BloomSlider';

describe('BloomSlider a11y', () => {
  it('has no violations', async () => {
    const { container } = render(<BloomSlider aria-label="明るさ" defaultValue={40} />);
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
