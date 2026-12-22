import type { Meta, StoryObj } from '@storybook/react';
import { PasswordInput } from './PasswordInput';
import { FormField } from '../FormField';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Forms/Password Input',
  component: PasswordInput,
  tags: ['autodocs'],
} satisfies Meta<typeof PasswordInput>;

export default meta;
type Story = StoryObj<typeof PasswordInput>;

export const Default: Story = {
  render: (args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <div style={{ maxWidth: 320 }}>
        <FormField label={t('Password', 'パスワード')}>
          <PasswordInput
            {...args}
            defaultValue="lily-2026"
            toggleLabel={t('Show password', 'パスワードを表示')}
          />
        </FormField>
      </div>
    );
  },
};

export const States: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    const toggleLabel = t('Show password', 'パスワードを表示');
    return (
      <div style={{ maxWidth: 320 }}>
        <FormField
          label={t('New password', '新しいパスワード')}
          help={t('Use at least 12 characters.', '12文字以上で入力してください。')}
          error={t('The password is too short.', 'パスワードが短すぎます。')}
        >
          <PasswordInput autoComplete="new-password" defaultValue="lily" toggleLabel={toggleLabel} />
        </FormField>
        <FormField label={t('Disabled', '入力できない状態')}>
          <PasswordInput disabled toggleLabel={toggleLabel} />
        </FormField>
      </div>
    );
  },
};

export const Sizes: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <div className="lily-vstack lily-gap-2" style={{ maxWidth: 320 }}>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <PasswordInput
            key={size}
            size={size}
            aria-label={`${t('Password', 'パスワード')} (${size})`}
            toggleLabel={`${t('Show password', 'パスワードを表示')} (${size})`}
          />
        ))}
      </div>
    );
  },
};
