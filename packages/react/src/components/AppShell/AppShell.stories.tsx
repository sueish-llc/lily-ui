import type { Meta, StoryObj } from '@storybook/react';
import { AppShell } from './AppShell';
import { Card } from '../Card';
import { SideNav } from '../SideNav';
import { Heading, Text } from '../Typography';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Layout/App Shell',
  component: AppShell,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    // A full page: show it in its own frame on the docs page.
    docs: { story: { inline: false, iframeHeight: 480 } },
  },
  args: { sidebar: null },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof AppShell>;

export const Default: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <AppShell
        header={<strong>{t('Lily Store', 'リリー商店')}</strong>}
        sidebar={
          <SideNav
            label={t('Main', 'メイン')}
            items={[
              { label: t('Home', 'ホーム'), href: '#home', current: true },
              { label: t('Orders', '注文'), href: '#orders' },
              { label: t('Products', '商品'), href: '#products' },
              {
                label: t('Settings', '設定'),
                items: [
                  { label: t('Members', 'メンバー'), href: '#members' },
                  { label: t('Billing', '支払い'), href: '#billing' },
                ],
              },
            ]}
          />
        }
        sidebarLabel={t('Menu', 'メニュー')}
        openLabel={t('Open menu', 'メニューを開く')}
        closeLabel={t('Close menu', 'メニューを閉じる')}
        skipLabel={t('Skip to main content', '本文へ移動')}
      >
        <div className="lily-vstack lily-gap-4">
          <Heading level={1}>{t('Home', 'ホーム')}</Heading>
          <Card>
            <Card.Body>
              <Card.Title>{t('Orders today', '今日の注文')}</Card.Title>
              <Text>{t('You have 12 new orders.', '新しい注文が12件あります。')}</Text>
            </Card.Body>
          </Card>
        </div>
      </AppShell>
    );
  },
};
