import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { FlowerField } from './FlowerField';

describe('FlowerField a11y', () => {
  it('has no violations', async () => {
    const { container } = render(
      <FlowerField>
        <h1>ようこそ</h1>
      </FlowerField>,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
