import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { PetalCover } from './PetalCover';

describe('PetalCover a11y', () => {
  it('has no violations, covered or not', async () => {
    const { container } = render(
      <PetalCover>
        <p>クーポン</p>
      </PetalCover>,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button'));
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
