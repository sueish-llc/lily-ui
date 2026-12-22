import { DEFAULT_LOCALE_SETTINGS, extendLocale, type LocaleSettings } from '../utils/messages';

export const LOCALE_PROVIDER = 'lily-locale-provider';

/** Where elements moved to the end of `<body>`, such as a dialog, belong. */
const origins = new WeakMap<Element, Element>();

/** Let what is inside `portal` use the language of `origin`. */
export function setLocaleOrigin(portal: Element, origin: Element): void {
  origins.set(portal, origin);
}

function parentOf(element: Element): Element | null {
  const root = element.getRootNode();
  return (
    origins.get(element) ??
    element.parentElement ??
    (root instanceof ShadowRoot ? root.host : null)
  );
}

function parseMessages(provider: Element): LocaleSettings['messages'] | undefined {
  const raw = provider.getAttribute('messages');
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as LocaleSettings['messages'];
  } catch {
    console.warn(`[lily-ui] <${LOCALE_PROVIDER}>: the "messages" attribute must be a JSON object.`);
    return undefined;
  }
}

/** The providers around an element, from the inside out. */
export function localeProvidersOf(element: Element): Element[] {
  const found: Element[] = [];
  for (let parent = parentOf(element); parent; parent = parentOf(parent)) {
    if (parent.localName === LOCALE_PROVIDER) found.push(parent);
  }
  return found;
}

/** The locale and texts for an element. English when there is no provider. */
export function localeSettingsOf(element: Element): LocaleSettings {
  return localeProvidersOf(element).reduceRight(
    (outer, provider) =>
      extendLocale(outer, provider.getAttribute('locale') ?? undefined, parseMessages(provider)),
    DEFAULT_LOCALE_SETTINGS,
  );
}
