import { afterEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/vue';
import ErrorSummary from './ErrorSummary.vue';

const errors = [
  { targetId: 'email', message: 'メールアドレスを入力してください' },
  { message: '通信に失敗しました' },
];

afterEach(() => {
  document.body.replaceChildren();
});

describe('ErrorSummary', () => {
  it('takes focus when errors appear and links to the field', async () => {
    const input = document.createElement('input');
    input.id = 'email';
    document.body.append(input);
    const { rerender } = render(ErrorSummary, { props: { errors: [], title: '確認' } });
    expect(screen.queryByRole('group')).toBeNull();

    await rerender({ errors });
    expect(screen.getByRole('group', { name: '確認' })).toHaveFocus();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);

    screen.getByRole('link').click();
    expect(input).toHaveFocus();
    await rerender({ errors: [errors[1]] });
    expect(input).toHaveFocus();
  });

  it('honors focusOnShow=false', () => {
    render(ErrorSummary, { props: { errors, focusOnShow: false } });
    expect(screen.getByRole('group')).not.toHaveFocus();
  });
});
