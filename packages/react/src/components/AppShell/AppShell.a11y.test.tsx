import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { AppShell } from './AppShell';
import { SideNav } from '../SideNav';

describe('AppShell a11y', () => {
  it('has no violations, closed or open', async () => {
    const { container } = render(
      <AppShell header="Lily" sidebar={<SideNav items={[{ label: 'ホーム', href: '#home' }]} />}>
        <h1>ホーム</h1>
      </AppShell>,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
