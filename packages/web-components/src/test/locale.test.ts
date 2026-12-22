import { afterEach, expect, it } from 'vitest';
import { defineLilyElements, elements } from '../elements';

defineLilyElements();
afterEach(() => document.body.replaceChildren());

/** What a component needs before it shows its texts. */
const ATTRIBUTES: Record<string, Record<string, string>> = {
  'lily-alert': { dismissible: '' },
  'lily-avatar': { status: 'success' },
  'lily-button': { loading: '' },
  'lily-carousel': { slides: '["a","b"]', controls: '', indicators: '' },
  'lily-chip': { removable: '' },
  'lily-code-block': { code: 'a' },
  'lily-command-palette': { open: '' },
  'lily-copy-button': { value: 'a' },
  'lily-countdown': { to: '2000-01-01T00:00:00Z', live: 'false' },
  'lily-drawer': { open: '', title: 'a', variant: 'persistent' },
  'lily-modal': { open: '', title: 'a' },
  'lily-offcanvas': { open: '', title: 'a' },
  'lily-pagination': { count: '9', page: '2' },
  'lily-stat': { delta: '1', trend: 'up' },
  'lily-stepper': { steps: '[{"label":"a"},{"label":"b"}]', active: '1' },
  'lily-tag-input': { value: '["a"]' },
  'lily-time-picker': { hour12: '' },
};

/** The markup of a page with one component, without generated ids. */
const markup = () =>
  document.body.innerHTML
    .replace(/(<lily-locale-provider locale=")\w+/, '$1')
    .replace(/\b(id|for|name|aria-controls|aria-labelledby|data-lily-theme-override)="[^"]*"/g, '$1');

function show(tag: string, locale: string): Element {
  document.body.replaceChildren();
  const provider = document.createElement('lily-locale-provider');
  provider.setAttribute('locale', locale);
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(ATTRIBUTES[tag] ?? {})) {
    element.setAttribute(name, value);
  }
  provider.append(element);
  document.body.append(provider);
  return provider;
}

it.each(elements.map(([tag]) => tag))('%s follows a change of language', (tag) => {
  show(tag, 'ja');
  const japanese = markup();
  const provider = show(tag, 'en');
  const english = markup();
  provider.setAttribute('locale', 'ja');
  expect(markup()).toBe(japanese);
  if (tag in ATTRIBUTES) expect(english).not.toBe(japanese);
});
