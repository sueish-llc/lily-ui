import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { ThemeToggle } from './ThemeToggle';
import { ThemeProvider } from '../../providers/ThemeProvider';

describe('ThemeToggle a11y', () => {
  it('has no violations', async () => {
    const { container } = render(
      <ThemeProvider enablePersistence={false}>
        <ThemeToggle label="ダークテーマ" />
      </ThemeProvider>,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
