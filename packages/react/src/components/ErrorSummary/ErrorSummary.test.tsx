import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorSummary, type ErrorSummaryItem } from './ErrorSummary';

const errors: ErrorSummaryItem[] = [
  { targetId: 'email', message: 'メールアドレスを入力してください' },
  { message: '通信に失敗しました' },
];

describe('ErrorSummary', () => {
  it('renders nothing without errors, then takes focus when they appear', () => {
    const { container, rerender } = render(<ErrorSummary errors={[]} title="確認" />);
    expect(container).toBeEmptyDOMElement();
    rerender(<ErrorSummary errors={errors} title="確認" />);
    expect(screen.getByRole('group', { name: '確認' })).toHaveFocus();
    expect(screen.getByRole('heading', { level: 2, name: '確認' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('does not steal focus back while the user fixes fields', async () => {
    const ui = (items: ErrorSummaryItem[]) => (
      <>
        <ErrorSummary errors={items} />
        <input id="email" aria-label="Email" />
      </>
    );
    const { rerender } = render(ui([...errors]));
    await userEvent.click(screen.getByRole('link'));
    expect(screen.getByLabelText('Email')).toHaveFocus();
    rerender(ui(errors.slice(1)));
    expect(screen.getByLabelText('Email')).toHaveFocus();
  });

  it('finds the first control when the id belongs to a wrapper', async () => {
    render(
      <>
        <ErrorSummary errors={errors} />
        <fieldset id="email">
          <legend>Plan</legend>
          <input type="radio" aria-label="A" />
          <input type="radio" aria-label="B" />
        </fieldset>
      </>,
    );
    await userEvent.click(screen.getByRole('link'));
    expect(screen.getByLabelText('A')).toHaveFocus();
  });

  it('honors focusOnShow={false} and can be focused through the ref', () => {
    const ref = createRef<HTMLDivElement>();
    render(<ErrorSummary ref={ref} errors={errors} focusOnShow={false} headingLevel={3} />);
    expect(document.body).toHaveFocus();
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
    ref.current?.focus();
    expect(screen.getByRole('group')).toHaveFocus();
  });
});
