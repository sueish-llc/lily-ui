import { useRef, useState, type FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ErrorSummary, type ErrorSummaryItem } from './ErrorSummary';
import { Button } from '../Button';
import { FormField } from '../FormField';
import { Input } from '../Input';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Forms/Error Summary',
  component: ErrorSummary,
  tags: ['autodocs'],
  args: { errors: [] },
} satisfies Meta<typeof ErrorSummary>;

export default meta;
type Story = StoryObj<typeof ErrorSummary>;

export const Default: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <ErrorSummary
        focusOnShow={false}
        title={t('Check your answers', '入力内容を確認してください')}
        errors={[
          { message: t('Enter your name', '名前を入力してください') },
          { message: t('Enter your email', 'メールアドレスを入力してください') },
        ]}
      />
    );
  },
};

function SignUpForm({ locale }: { locale: StoryLocale }) {
  const t = makeT(locale);
  const summaryRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<ErrorSummaryItem[]>([]);
  const errorFor = (id: string) => errors.find((e) => e.targetId === id)?.message;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: ErrorSummaryItem[] = [];
    if (!data.get('name')) {
      next.push({ targetId: 'signup-name', message: t('Enter your name', '名前を入力してください') });
    }
    if (!data.get('email')) {
      next.push({
        targetId: 'signup-email',
        message: t('Enter your email', 'メールアドレスを入力してください'),
      });
    }
    setErrors(next);
    summaryRef.current?.focus();
  };

  return (
    <form noValidate onSubmit={onSubmit} style={{ maxWidth: 400 }}>
      <ErrorSummary
        ref={summaryRef}
        title={t('Check your answers', '入力内容を確認してください')}
        errors={errors}
      />
      <FormField label={t('Name', '名前')} error={errorFor('signup-name')} required>
        <Input id="signup-name" name="name" autoComplete="name" />
      </FormField>
      <FormField label={t('Email', 'メールアドレス')} error={errorFor('signup-email')} required>
        <Input id="signup-email" name="email" type="email" autoComplete="email" />
      </FormField>
      <Button type="submit">{t('Sign up', '登録する')}</Button>
    </form>
  );
}

export const InForm: Story = {
  render: (_args, { globals }) => <SignUpForm locale={globals.locale as StoryLocale} />,
};
