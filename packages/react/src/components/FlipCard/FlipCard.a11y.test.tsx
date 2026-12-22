import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { FlipCard } from './FlipCard';

describe('FlipCard a11y', () => {
  it('has no violations', async () => {
    const { container } = render(
      <FlipCard back={<p>裏</p>}>
        <p>表</p>
      </FlipCard>,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
