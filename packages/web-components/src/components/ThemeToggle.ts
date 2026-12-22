import { LilyElement, h, type BuildResult } from '../base/LilyElement';
import { bloomTransition } from '../utils/bloomTransition';

const CLASS = 'lily-theme-toggle';
const THEME_ATTR = 'data-theme';
const RAYS = [0, 60, 120, 180, 240, 300]
  .map(
    (angle) =>
      `<path d="M12 7.6C9 5.6 9.4 2.4 12 0.2C14.6 2.4 15 5.6 12 7.6Z" transform="rotate(${angle} 12 12)"/>`,
  )
  .join('');

function isDark(): boolean {
  const theme = document.documentElement.getAttribute(THEME_ATTR);
  if (theme) return theme === 'dark';
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

/**
 * `<lily-theme-toggle>` — a button that switches between the light and the dark
 * theme. The new theme opens from the button in the shape of a flower.
 *
 * Sets `<html data-theme>` and saves the choice in `localStorage`, under the key
 * that the React and Vue `ThemeProvider` use. Dispatches a `change` event whose
 * `detail` is `'light'` or `'dark'`.
 *
 * Attributes: `label`, `size`, `storage-key` (`""` turns saving off).
 *
 * @example
 * ```html
 * <lily-theme-toggle label="Dark theme"></lily-theme-toggle>
 * ```
 */
export class LilyThemeToggle extends LilyElement {
  private button: HTMLButtonElement | null = null;
  private stopWatching: (() => void) | null = null;

  static get observedAttributes(): string[] {
    return ['label', 'size'];
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const sync = () => this.sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: [THEME_ATTR] });
    const system = window.matchMedia?.('(prefers-color-scheme: dark)');
    system?.addEventListener('change', sync);
    this.stopWatching = () => {
      observer.disconnect();
      system?.removeEventListener('change', sync);
    };
  }

  disconnectedCallback(): void {
    this.stopWatching?.();
    this.stopWatching = null;
  }

  private sync(): void {
    this.button?.setAttribute('aria-pressed', String(isDark()));
  }

  private toggle(): void {
    const theme = isDark() ? 'light' : 'dark';
    document.documentElement.setAttribute(THEME_ATTR, theme);
    this.sync();
    const key = this.attr('storage-key', 'lily-theme');
    try {
      if (key) window.localStorage?.setItem(key, theme);
    } catch {
      // Storage can be blocked. The theme still changes for this page.
    }
    this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: theme }));
  }

  protected build(): BuildResult {
    const size = this.attr('size', 'md');
    const root = h('button', {
      class: [CLASS, size !== 'md' && `${CLASS}--${size}`],
      attrs: { type: 'button', 'aria-label': this.attr('label', this.messages.darkTheme) },
      html:
        `<svg class="${CLASS}__icon" viewBox="0 0 24 24" aria-hidden="true">` +
        `<g class="${CLASS}__sun"><circle cx="12" cy="12" r="3.4"/>${RAYS}</g>` +
        `<path class="${CLASS}__moon" d="M20.5 14.5A9 9 0 1 1 9.5 3.5A7.2 7.2 0 0 0 20.5 14.5Z"/></svg>`,
    });
    this.button = root;
    this.sync();
    root.addEventListener('click', () => bloomTransition(() => this.toggle(), root));
    return { root, slot: null };
  }
}
