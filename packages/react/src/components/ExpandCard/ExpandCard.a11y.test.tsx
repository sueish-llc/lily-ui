import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { ExpandCard } from './ExpandCard';

describe('ExpandCard a11y', () => {
  it('has no violations', async () => {
    const { container } = render(<ExpandCard title="ササユリ" summary="淡い桃色の百合">山に咲きます。</ExpandCard>);
    expect(await axe(container, axeOptions)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { expanded: false }));
    expect(await axe(screen.getByRole('dialog'), axeOptions)).toHaveNoViolations();
  });
});
