import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { CardTable } from './CardTable';

describe('CardTable a11y', () => {
  it('has no violations', async () => {
    const { container } = render(
      <CardTable label="花のカード">
        <p>百合</p>
        <p>桜</p>
      </CardTable>,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
