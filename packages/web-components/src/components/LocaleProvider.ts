import { LilyElement } from '../base/LilyElement';
import { localeProvidersOf } from '../base/locale';

/**
 * `<lily-locale-provider>` — sets the language of the texts that components
 * bring along, such as "Close" or "Previous month", including those only screen
 * readers get. A text set on a component, like `close-label`, still comes first.
 *
 * It does not change the page itself, so set `<html lang>` to the same language.
 *
 * Attributes:
 * - `locale` — language of the texts, and format of dates and numbers, such as
 *   `ja` or `en-US`. Texts are there in English and Japanese, other languages
 *   get English. Defaults to the provider around it;
 * - `messages` — texts to use instead of the built-in ones, as JSON.
 *
 * @example
 * ```html
 * <lily-locale-provider locale="ja" messages='{"close":"とじる"}'>
 *   <lily-date-picker></lily-date-picker>
 * </lily-locale-provider>
 * ```
 */
export class LilyLocaleProvider extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['locale', 'messages'];
  }

  connectedCallback(): void {
    this.style.display = 'contents';
    this.setAttribute('data-lily-host', '');
  }

  attributeChangedCallback(): void {
    if (!this.isConnected) return;
    // Dialogs are at the end of <body>, so look through the whole document.
    for (const host of document.querySelectorAll('[data-lily-host]')) {
      if (host instanceof LilyElement && localeProvidersOf(host).includes(this)) {
        host.localeChanged();
      }
    }
  }
}
