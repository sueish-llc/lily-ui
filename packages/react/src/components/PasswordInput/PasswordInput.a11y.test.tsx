import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { axeOptions } from '../../test/axe';
import { PasswordInput } from './PasswordInput';
import { FormField } from '../FormField';

describe('PasswordInput a11y', () => {
  it('has no violations', async () => {
    const { container } = render(
      <FormField label="パスワード" help="12文字以上で入力してください。">
        <PasswordInput toggleLabel="パスワードを表示" />
      </FormField>,
    );
    expect(await axe(container, axeOptions)).toHaveNoViolations();
  });
});
