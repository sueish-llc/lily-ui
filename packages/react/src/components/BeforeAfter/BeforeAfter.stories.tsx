import type { Meta, StoryObj } from '@storybook/react';
import { BeforeAfter } from './BeforeAfter';
import { makeT, type StoryLocale } from '../../storybook/i18n';

const meta = {
  title: 'Media/Before After',
  component: BeforeAfter,
  tags: ['autodocs'],
} satisfies Meta<typeof BeforeAfter>;

export default meta;
type Story = StoryObj<typeof BeforeAfter>;

const PETAL = 'M0 0C-10 -12 -16 -26 0 -47C16 -26 10 -12 0 0Z';
const LILIES = [
  [70, 150, 0.8],
  [150, 105, 1.15],
  [235, 140, 0.95],
  [320, 95, 1.2],
];

/** The same bed of lilies in May and in June, drawn so that no image is loaded. */
function Garden({ label, june }: { label: string; june?: boolean }) {
  const color = (name: string) => `var(--lily-color-${name})`;
  return (
    <svg viewBox="0 0 400 260" role="img" aria-label={label}>
      <rect width="400" height="260" fill={color(june ? 'info-100' : 'neutral-300')} />
      <path d="M0 215Q100 195 200 212T400 205V260H0Z" fill={color(june ? 'success-600' : 'success-800')} />
      {LILIES.map(([x, y, size]) => (
        <g key={x}>
          <path
            d={`M${x} 235Q${x! + 8} ${(235 + y!) / 2} ${x} ${y}`}
            fill="none"
            stroke={color(june ? 'success-700' : 'success-600')}
            strokeWidth="5"
          />
          <g transform={`translate(${x} ${y}) scale(${size})`}>
            {(june ? [0, 60, 120, 180, 240, 300] : [-9, 0, 9]).map((turn) => (
              <path
                key={turn}
                d={PETAL}
                fill={color(june ? 'primary-300' : 'success-300')}
                stroke={color(june ? 'primary-500' : 'success-500')}
                transform={`rotate(${turn})`}
              />
            ))}
            {june && <circle r="6" fill={color('warning-300')} />}
          </g>
        </g>
      ))}
    </svg>
  );
}

export const Default: Story = {
  render: (_args, { globals }) => {
    const t = makeT(globals.locale as StoryLocale);
    return (
      <BeforeAfter
        style={{ maxWidth: '40rem' }}
        aria-label={t('Compare the garden in May and June', '5月と6月の庭を比べる')}
        beforeLabel={t('May', '5月')}
        afterLabel={t('June', '6月')}
        before={<Garden label={t('Four lilies in bud', 'つぼみの百合が4本')} />}
        after={<Garden june label={t('The four lilies in bloom', '同じ4本の百合が咲いた様子')} />}
      />
    );
  },
};
