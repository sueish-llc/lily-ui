import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { BeforeAfter } from './BeforeAfter';

describe('BeforeAfter a11y', () => {
  it('has no violations', async () => {
    const { container } = render(
      <BeforeAfter before={<img src="a.png" alt="前" />} after={<img src="b.png" alt="後" />} />,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
