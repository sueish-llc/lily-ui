import type { Meta, StoryObj } from '@storybook/react';
import { SkipLink } from './SkipLink';
import { Link } from '../Link';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Navigation/Skip Link',
  component: SkipLink,
  tags: ['autodocs'],
} satisfies Meta<typeof SkipLink>;

export default meta;
type Story = StoryObj<typeof SkipLink>;

export const Default: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <div className="lily-vstack lily-gap-3">
        <SkipLink href="#skip-link-content">
          {t('Skip to main content', '本文へ移動')}
        </SkipLink>
        <nav aria-label={t('Main', 'メイン')} className="lily-hstack lily-gap-3">
          <Link href="#home">{t('Home', 'ホーム')}</Link>
          <Link href="#products">{t('Products', '製品')}</Link>
          <Link href="#contact">{t('Contact', 'お問い合わせ')}</Link>
        </nav>
        <section id="skip-link-content" aria-label={t('Content', '本文')}>
          <p>
            {t(
              'Press Tab from the top of the page, and the link appears in the corner. Enter moves you here.',
              'ページの先頭で Tab キーを押すと、画面の隅にリンクが出ます。Enter キーを押すと、ここに移動します。',
            )}
          </p>
        </section>
      </div>
    );
  },
};
