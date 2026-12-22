import type { Meta, StoryObj } from '@storybook/react';
import { ExpandCard } from './ExpandCard';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Data Display/Expand Card',
  component: ExpandCard,
  tags: ['autodocs'],
} satisfies Meta<typeof ExpandCard>;

export default meta;
type Story = StoryObj<typeof ExpandCard>;

const PETAL = 'M50 50C40 38 34 24 50 3C66 24 60 38 50 50Z';

/** A plain lily, so the cards have a picture without loading an image. */
function Lily({ color, background }: { color: string; background: string }) {
  return (
    <svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ background }}>
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path
          key={angle}
          d={PETAL}
          fill={color}
          stroke={background}
          transform={`translate(30 0) rotate(${angle} 50 50)`}
        />
      ))}
    </svg>
  );
}

export const Default: Story = {
  args: { title: '', children: null },
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    const lilies = [
      {
        title: t('Sasayuri', 'ササユリ'),
        summary: t('A pale pink lily of the hills.', '山に咲く、淡い桃色の百合です。'),
        details: t(
          'Its name comes from its leaves, which look like bamboo grass. A plant takes years to flower for the first time.',
          '葉の形が笹に似ていることから、この名前が付きました。種から花が咲くまでに何年もかかります。',
        ),
        color: 'var(--lily-color-primary-400)',
        background: 'var(--lily-color-primary-100)',
      },
      {
        title: t('Teppoyuri', 'テッポウユリ'),
        summary: t('A long white trumpet.', 'ラッパの形をした白い花です。'),
        details: t(
          'In English it is also known as the Easter lily. The flowers open sideways and smell sweet.',
          '英語ではイースターリリーとも呼ばれます。花は横向きに咲き、甘い香りがします。',
        ),
        color: 'var(--lily-color-neutral-0)',
        background: 'var(--lily-color-info-300)',
      },
      {
        title: t('Kanokoyuri', 'カノコユリ'),
        summary: t('Petals that curl far back.', '花びらが強く反り返ります。'),
        details: t(
          'The red spots on its petals look like the coat of a fawn, which gave it its name.',
          '花びらの赤い斑点が鹿の子模様に似ているのが、名前の由来です。',
        ),
        color: 'var(--lily-color-accent-500)',
        background: 'var(--lily-color-accent-100)',
      },
    ];
    return (
      <div
        style={{
          display: 'grid',
          gap: '1rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 14rem), 1fr))',
        }}
      >
        {lilies.map(({ title, summary, details, color, background }) => (
          <ExpandCard
            key={title}
            headingLevel={2}
            title={title}
            summary={summary}
            media={<Lily color={color} background={background} />}
            closeLabel={t('Close', '閉じる')}
          >
            <p>{details}</p>
          </ExpandCard>
        ))}
      </div>
    );
  },
};
