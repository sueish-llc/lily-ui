import { LilyElement, h, uid, type BuildResult } from '../base/LilyElement';
import { listenDismiss, lockScroll, trapFocus } from '../base/interactions';
import { expandMorph } from '../utils/expandMorph';
import { setLocaleOrigin } from '../base/locale';

const CLASS = 'lily-expand-card';

/**
 * `<lily-expand-card>` — a card that grows from its place into a dialog with the
 * details, and shrinks back when closed.
 *
 * The whole card is clickable, but the title holds the only button. The dialog
 * traps focus and closes with Escape, the close button or a click outside;
 * focus returns to the card. With reduced motion it opens at once.
 *
 * A child with `slot="media"` is the picture; it is copied into the dialog. The
 * other children are the details, shown only in the dialog.
 *
 * Attributes: `title`, `summary`, `heading-level`, `close-label`.
 *
 * @example
 * ```html
 * <lily-expand-card title="Sasayuri" summary="A pale pink lily">
 *   <img slot="media" src="…" alt="" />
 *   <p>Its leaves look like bamboo grass.</p>
 * </lily-expand-card>
 * ```
 */
export class LilyExpandCard extends LilyElement {
  private titleId = uid('lily-expand-card');
  private media: Element | null = null;
  private details: Node[] | null = null;
  private card: HTMLElement | null = null;
  private dialog: HTMLElement | null = null;
  private cleanups: Array<() => void> = [];

  static get observedAttributes(): string[] {
    return ['title', 'summary', 'heading-level', 'close-label'];
  }

  override connectedCallback(): void {
    if (!this.details) {
      this.media = this.querySelector(':scope > [slot="media"]');
      this.media?.remove();
      this.details = Array.from(this.childNodes);
      // They wait outside the page until the dialog opens.
      this.replaceChildren();
    }
    super.connectedCallback();
  }

  disconnectedCallback(): void {
    this.setOpen(false);
  }

  private get closeLabel(): string {
    return this.attr('close-label') ?? this.messages.close;
  }

  /** Only the text changes: building the card again would close the dialog. */
  override localeChanged(): void {
    this.dialog?.querySelector('.lily-close')?.setAttribute('aria-label', this.closeLabel);
  }

  private show(): void {
    expandMorph(this.card, () => this.dialog, () => this.setOpen(true));
  }

  private hide(): void {
    expandMorph(this.dialog, () => this.card, () => this.setOpen(false));
  }

  private setOpen(open: boolean): void {
    if (open === !!this.dialog) return;
    this.card?.setAttribute('data-state', open ? 'open' : 'closed');
    this.card?.querySelector('button')?.setAttribute('aria-expanded', String(open));

    if (!open) {
      const backdrop = this.dialog?.parentElement;
      this.dialog = null;
      // Removed first, so that focus can return to the card.
      for (const node of this.details ?? []) (node as ChildNode).remove();
      backdrop?.remove();
      for (const cleanup of this.cleanups.splice(0).reverse()) cleanup();
      return;
    }

    const close = h('button', {
      class: 'lily-close',
      attrs: { type: 'button', 'aria-label': this.closeLabel },
      html: '<span aria-hidden="true">&times;</span>',
    });
    close.addEventListener('click', () => this.hide());

    const content = this.content(
      h('h2', { class: `${CLASS}__title`, attrs: { id: this.titleId }, text: this.attr('title', '') }),
    );
    content.append(h('div', { class: `${CLASS}__details`, children: this.details ?? [] }));

    const dialog = h('div', {
      class: `${CLASS}__dialog`,
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': this.titleId },
      children: [h('div', { class: `${CLASS}__close`, children: [close] })],
    });
    if (this.media) dialog.append(this.picture(this.media.cloneNode(true)));
    dialog.append(content);
    const backdrop = h('div', { class: 'lily-backdrop', children: [dialog] });
    setLocaleOrigin(backdrop, this);
    document.body.append(backdrop);
    this.dialog = dialog;
    this.cleanups = [lockScroll(), listenDismiss(dialog, () => this.hide()), trapFocus(dialog)];
  }

  private picture(media: Node): HTMLElement {
    return h('div', { class: `${CLASS}__media`, children: [media] });
  }

  private content(title: HTMLElement): HTMLElement {
    const summary = this.attr('summary');
    const content = h('div', { class: `${CLASS}__content`, children: [title] });
    if (summary) content.append(h('p', { class: `${CLASS}__summary`, text: summary }));
    return content;
  }

  protected override update(): void {
    // The details go back to waiting before the card is rebuilt.
    this.setOpen(false);
    super.update();
  }

  protected build(): BuildResult {
    const level = Math.min(6, Math.max(2, this.numAttr('heading-level', 3)));
    const trigger = h('button', {
      class: `${CLASS}__trigger`,
      attrs: { type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': 'false' },
      text: this.attr('title', ''),
    });
    trigger.addEventListener('click', () => this.show());
    const heading = h(`h${level}` as 'h3', { class: `${CLASS}__title`, children: [trigger] });

    const card = h('article', { class: CLASS, attrs: { 'data-state': 'closed' } });
    if (this.media) card.append(this.picture(this.media));
    card.append(this.content(heading));
    this.card = card;
    return { root: card };
  }
}
