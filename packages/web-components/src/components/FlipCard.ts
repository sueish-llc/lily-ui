import { LilyElement, h, type BuildResult } from '../base/LilyElement';
import { attachFlipCard, type FlipCardController } from '../utils/flipCard';

const CLASS = 'lily-flip-card';
const ICON = `<svg class="${CLASS}__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 0 1-14 5M4 12a8 8 0 0 1 14-5M18 3v4h-4M6 21v-4h4"/></svg>`;

/**
 * `<lily-flip-card>` — a card with a front and a back. Swipe it sideways, click
 * it, or use the button. It also works as a card in `<lily-card-table>` and
 * `<lily-card-fan>`, where a click turns it and a drag moves it.
 *
 * A child with `slot="back"` is the back, and the other children are the front.
 * Only the side that is shown can be focused and read. Both sides are as tall as
 * the taller one. With reduced motion the other side appears at once. Dispatches
 * `flipped-change`, whose `detail` says whether the back is shown.
 *
 * Attributes: `flipped`, `flip-label`. The sides take their colors from
 * `--lily-flip-card-front` and `--lily-flip-card-back`.
 *
 * @example
 * ```html
 * <lily-flip-card>
 *   <p>Yamayuri</p>
 *   <p slot="back">Lilium auratum</p>
 * </lily-flip-card>
 * ```
 */
export class LilyFlipCard extends LilyElement {
  private root: HTMLElement | null = null;
  private card: HTMLElement | null = null;
  private front: HTMLElement | null = null;
  private back: HTMLElement | null = null;
  private button: HTMLButtonElement | null = null;
  private controller: FlipCardController | null = null;

  static get observedAttributes(): string[] {
    return ['flipped', 'flip-label'];
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.controller = attachFlipCard(this.root!, this.card!, () => this.flip());
  }

  disconnectedCallback(): void {
    this.controller?.destroy();
    this.controller = null;
  }

  private flip(): void {
    const flipped = !this.boolAttr('flipped');
    this.toggleAttribute('flipped', flipped);
    this.dispatchEvent(new CustomEvent('flipped-change', { bubbles: true, detail: flipped }));
  }

  /** The tree is built once, so the card can turn. */
  protected override update(): void {
    if (!this.root) {
      const reverse = Array.from(this.children).filter((child) => child.slot === 'back');
      super.update();
      this.back!.append(...reverse);
    }
    const flipped = this.boolAttr('flipped');
    if (flipped) this.root!.setAttribute('data-flipped', 'true');
    else this.root!.removeAttribute('data-flipped');
    this.front!.toggleAttribute('inert', flipped);
    this.back!.toggleAttribute('inert', !flipped);
    this.button!.setAttribute('aria-label', this.attr('flip-label', this.messages.flipCard)!);
    this.button!.setAttribute('aria-pressed', String(flipped));
    this.controller?.show(flipped);
  }

  protected build(): BuildResult {
    this.front = h('div', { class: `${CLASS}__face` });
    this.back = h('div', { class: `${CLASS}__face ${CLASS}__face--back` });
    this.card = h('div', { class: `${CLASS}__card`, children: [this.front, this.back] });
    this.button = h('button', { class: `${CLASS}__button`, attrs: { type: 'button' }, html: ICON });
    this.button.addEventListener('click', () => this.flip());
    this.root = h('div', { class: CLASS, children: [this.card, this.button] });
    return { root: this.root, slot: this.front };
  }
}
