import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { Marquee } from './Marquee';

describe('Marquee a11y', () => {
  it('has no violations', async () => {
    const { container } = render(
      <Marquee aria-label="取扱店">
        <a href="#a">A</a>
        <a href="#b">B</a>
      </Marquee>,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
