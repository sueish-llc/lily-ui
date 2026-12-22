/** The release whose additions the catalog marks. Empty the list to show no badges. */
export const NEW_IN = '0.2.0';

/** Components in 0.2.0 that `@lily-ui/react` 0.1.0 on npm does not have. */
export const newComponents: ReadonlySet<string> = new Set([
  'AppShell',
  'BeforeAfter',
  'BloomProgress',
  'BloomReveal',
  'BloomSlider',
  'BloomToggle',
  'CardFan',
  'CardTable',
  'ErrorSummary',
  'ExpandCard',
  'FlipCard',
  'FlowerField',
  'LocaleProvider',
  'Marquee',
  'PasswordInput',
  'PetalCover',
  'PetalMenu',
  'RollingNumber',
  'ScrollStack',
  'SideNav',
  'SkipLink',
  'ThemeToggle',
]);
