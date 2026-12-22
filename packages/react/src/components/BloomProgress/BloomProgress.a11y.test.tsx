import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { BloomProgress } from './BloomProgress';

describe('BloomProgress a11y', () => {
  it('has no violations', async () => {
    const { container } = render(<BloomProgress label="アップロード" value={60} />);
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
