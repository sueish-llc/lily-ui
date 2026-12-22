import type { Meta, StoryObj } from '@storybook/react';
import { SideNav } from './SideNav';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Navigation/Side Nav',
  component: SideNav,
  tags: ['autodocs'],
  args: { items: [] },
} satisfies Meta<typeof SideNav>;

export default meta;
type Story = StoryObj<typeof SideNav>;

export const Default: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <div style={{ maxWidth: 288 }}>
        <SideNav
          label={t('Main', 'メイン')}
          items={[
            { label: t('Home', 'ホーム'), href: '#home', current: true },
            { label: t('Orders', '注文'), href: '#orders' },
            { label: t('Products', '商品'), href: '#products' },
          ]}
        />
      </div>
    );
  },
};

export const Groups: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <div style={{ maxWidth: 288 }}>
        <SideNav
          label={t('Main', 'メイン')}
          items={[
            { label: t('Home', 'ホーム'), href: '#home' },
            {
              label: t('Shop', '店舗'),
              items: [
                { label: t('Orders', '注文'), href: '#orders', current: true },
                { label: t('Products', '商品'), href: '#products' },
              ],
            },
            {
              label: t('Settings', '設定'),
              items: [
                { label: t('Members', 'メンバー'), href: '#members' },
                { label: t('Billing', '支払い'), href: '#billing' },
              ],
            },
          ]}
        />
      </div>
    );
  },
};
