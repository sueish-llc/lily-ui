import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { CardFan } from './CardFan';

describe('CardFan a11y', () => {
  it('has no violations', async () => {
    const { container } = render(
      <CardFan label="百合の種類" previousLabel="前のカード" nextLabel="次のカード">
        <a href="#sasayuri">ササユリ</a>
        <a href="#yamayuri">ヤマユリ</a>
      </CardFan>,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
