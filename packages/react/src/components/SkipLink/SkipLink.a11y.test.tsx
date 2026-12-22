import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { SkipLink } from './SkipLink';

describe('SkipLink a11y', () => {
  it('has no violations', async () => {
    const { container } = render(
      <>
        <SkipLink>本文へ移動</SkipLink>
        <main id="main">本文</main>
      </>,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
