import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { PetalMenu } from './PetalMenu';

describe('PetalMenu a11y', () => {
  it('has no violations', async () => {
    const { container } = render(<PetalMenu label="追加" items={[{ label: '写真' }, { label: 'メモ', href: '#memo' }]} />);
    expect(await axe(container, axeOptions)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { expanded: false }));
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
