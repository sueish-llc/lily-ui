import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { SideNav } from './SideNav';

describe('SideNav a11y', () => {
  it('has no violations', async () => {
    const { container } = render(
      <SideNav
        label="メイン"
        items={[
          { label: 'ホーム', href: '/', current: true, icon: '⌂' },
          { label: '設定', items: [{ label: 'メンバー', href: '/members' }] },
        ]}
      />,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
