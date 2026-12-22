import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { RollingNumber } from './RollingNumber';

describe('RollingNumber a11y', () => {
  it('has no violations', async () => {
    const { container } = render(
      <RollingNumber value={1440} locale="ja-JP" />,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
