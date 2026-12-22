import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { BloomReveal } from './BloomReveal';

describe('BloomReveal a11y', () => {
  it('has no violations', async () => {
    const { container } = render(
      <BloomReveal>
        <p>百合</p>
      </BloomReveal>,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
