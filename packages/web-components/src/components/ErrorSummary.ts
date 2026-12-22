import { LilyElement, h, uid, type BuildResult } from '../base/LilyElement';
import { focusField, isPlainClick } from '../utils/focusTarget';

export interface ErrorSummaryItem {
  /** What is wrong. Use the same text as the message next to the field. */
  message: string;
  /** `id` of the field to fix. Without it, the message is plain text. */
  targetId?: string;
}

/**
 * `<lily-error-summary>` — lists every error in a form, each linking to its
 * field. Renders nothing while `errors` is empty, and takes focus when errors
 * first appear. Call `focus()` to bring focus back after another failed submit.
 *
 * Attributes: `errors` (JSON array of `{ message, targetId }`), `title`,
 * `heading-level` (1–6, default 2), `focus-on-show` (`"false"` to opt out).
 *
 * @example
 * ```html
 * <lily-error-summary
 *   title="入力内容を確認してください"
 *   errors='[{"targetId":"email","message":"メールアドレスを入力してください"}]'
 * ></lily-error-summary>
 * ```
 */
export class LilyErrorSummary extends LilyElement {
  private titleId = `${uid('lily-error-summary')}-title`;
  private shown = false;

  static get observedAttributes(): string[] {
    return ['errors', 'title', 'heading-level', 'focus-on-show'];
  }

  private parseErrors(): ErrorSummaryItem[] {
    try {
      const parsed: unknown = JSON.parse(this.attr('errors', '[]')!);
      return Array.isArray(parsed) ? (parsed as ErrorSummaryItem[]) : [];
    } catch {
      return [];
    }
  }

  /** Focus the summary itself (the host has no box and can't take focus). */
  override focus(options?: FocusOptions): void {
    this.querySelector<HTMLElement>('.lily-error-summary')?.focus(options);
  }

  protected override update(): void {
    const wasShown = this.shown;
    this.shown = this.parseErrors().length > 0;
    if (!this.shown) {
      this.replaceChildren();
      return;
    }
    super.update();
    if (!wasShown && this.attr('focus-on-show') !== 'false') this.focus();
  }

  protected build(): BuildResult {
    const root = h('div', {
      class: 'lily-error-summary',
      attrs: { role: 'group', 'aria-labelledby': this.titleId, tabindex: '-1' },
    });

    const level = Math.min(6, Math.max(1, Math.round(this.numAttr('heading-level', 2))));
    root.appendChild(
      h(`h${level}` as 'h2', {
        class: 'lily-error-summary__title',
        attrs: { id: this.titleId },
        text: this.attr('title', this.messages.errorSummary),
      }),
    );

    const list = h('ul', { class: 'lily-error-summary__list' });
    for (const { message, targetId } of this.parseErrors()) {
      if (!targetId) {
        list.appendChild(h('li', { text: message }));
        continue;
      }
      const link = h('a', {
        class: 'lily-error-summary__link',
        attrs: { href: `#${targetId}` },
        text: message,
      });
      link.addEventListener('click', (event) => {
        if (isPlainClick(event) && focusField(targetId)) event.preventDefault();
      });
      list.appendChild(h('li', { children: [link] }));
    }
    root.appendChild(list);

    return { root };
  }
}
