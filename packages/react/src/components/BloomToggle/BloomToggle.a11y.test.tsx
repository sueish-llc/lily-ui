import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { BloomToggle } from './BloomToggle';

describe('BloomToggle a11y', () => {
  it('has no violations', async () => {
    const { container } = render(
      <div>
        <BloomToggle label="お気に入り" />
        <BloomToggle defaultPressed>お気に入り</BloomToggle>
      </div>,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
