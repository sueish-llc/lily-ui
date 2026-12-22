import { LilyElement, h, type BuildResult } from '../base/LilyElement';
import { focusElement, isPlainClick } from '../utils/focusTarget';

/**
 * `<lily-skip-link>` — lets keyboard users jump past repeated navigation
 * (WCAG 2.4.1). Place it first in `<body>`. It stays off screen until focused,
 * then moves scroll position and focus to the target.
 *
 * Attributes: `href` (default `#main`).
 *
 * @example
 * ```html
 * <lily-skip-link href="#main">本文へ移動</lily-skip-link>
 * ```
 */
export class LilySkipLink extends LilyElement {
  static get observedAttributes(): string[] {
    return ['href'];
  }

  protected build(): BuildResult {
    const href = this.attr('href', '#main')!;
    const root = h('a', { class: 'lily-skip-link', attrs: { href } });
    if (!this.hasContent()) root.textContent = 'Skip to main content';

    root.addEventListener('click', (event) => {
      if (event.defaultPrevented || !isPlainClick(event)) return;
      const target = href.startsWith('#') ? document.getElementById(href.slice(1)) : null;
      if (!target) return;
      // Handled here so hash-based routers don't read the id as a route.
      event.preventDefault();
      focusElement(target);
      target.scrollIntoView?.();
    });
    return { root };
  }

  /** Whether the author supplied link text (as opposed to our own fallback). */
  private authored: boolean | null = null;
  private hasContent(): boolean {
    this.authored ??= Boolean(this.textContent?.trim());
    return this.authored;
  }
}
