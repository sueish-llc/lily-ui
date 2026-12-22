import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { ErrorSummary } from './ErrorSummary';

describe('ErrorSummary a11y', () => {
  it('has no violations', async () => {
    const { container } = render(
      <form>
        <ErrorSummary
          title="入力内容を確認してください"
          errors={[{ targetId: 'email', message: 'メールアドレスを入力してください' }]}
        />
        <label htmlFor="email">メールアドレス</label>
        <input id="email" type="email" autoComplete="email" />
      </form>,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
