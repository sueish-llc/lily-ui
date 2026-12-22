import { LilyElement, h, type BuildResult } from '../base/LilyElement';
import { attachCardDrag, resetCardDrag, usesArrowKeys, type CardMove } from '../utils/cardDrag';

const CLASS = 'lily-card-fan';
const icon = (d: string) =>
  `<svg class="${CLASS}__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

/**
 * `<lily-card-fan>` — cards stacked like a folding fan. Each child element is one
 * card. Swipe the front card away, or use the buttons or the left and right arrow
 * keys. After the last card the first one returns.
 *
 * Only the front card can be focused and read. The count between the buttons
 * announces each change. Dispatches a `change` event whose `detail` is the index
 * of the new front card.
 *
 * Attributes: `index`, `label`, `previous-label`, `next-label`.
 *
 * @example
 * ```html
 * <lily-card-fan label="Plans">
 *   <lily-card-body>Light</lily-card-body>
 *   <lily-card-body>Standard</lily-card-body>
 * </lily-card-fan>
 * ```
 */
export class LilyCardFan extends LilyElement {
  private contents: Element[] | null = null;
  private stack: HTMLElement | null = null;
  private status: HTMLElement | null = null;
  private next: HTMLButtonElement | null = null;
  private front = 0;
  private detach: (() => void) | null = null;

  static get observedAttributes(): string[] {
    return ['index', 'label', 'previous-label', 'next-label'];
  }

  override connectedCallback(): void {
    this.contents ??= Array.from(this.children);
    super.connectedCallback();
  }

  disconnectedCallback(): void {
    this.detach?.();
    this.detach = null;
  }

  override attributeChangedCallback(
    name?: string,
    oldValue?: string | null,
    newValue?: string | null,
  ): void {
    // Only the places change, so the cards can move there.
    if (name === 'index' && this.stack) {
      this.front = this.clamp(this.numAttr('index', this.front));
      this.sync();
    } else {
      super.attributeChangedCallback(name, oldValue, newValue);
    }
  }

  private get count(): number {
    return this.contents?.length ?? 0;
  }

  private clamp(index: number): number {
    return Math.max(0, Math.min(this.count - 1, index));
  }

  /** Reflect the front card on the existing elements. */
  private sync(): void {
    const { count, front } = this;
    Array.from(this.stack?.children ?? []).forEach((card, i) => {
      const hidden = i !== front;
      card.setAttribute('data-position', String(Math.min(4, (i - front + count) % count)));
      card.toggleAttribute('inert', hidden);
      if (hidden) card.setAttribute('aria-hidden', 'true');
      else card.removeAttribute('aria-hidden');
    });
    if (this.status) this.status.textContent = `${front + 1} / ${count}`;
  }

  private go(move: CardMove): void {
    const { count, front, stack } = this;
    if (count < 2 || !stack) return;
    // The front card is about to leave, and focus must not leave with it.
    if (stack.contains(document.activeElement)) this.next?.focus();
    const target = move === 'back' ? (front - 1 + count) % count : (front + 1) % count;
    stack.children[move === 'back' ? target : front]?.setAttribute('data-move', move);
    this.front = target;
    this.sync();
    this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: target }));
  }

  private press(move: CardMove): void {
    if (this.stack) resetCardDrag(this.stack);
    this.go(move);
  }

  /** Children are wrapped one by one, which the shared `update` cannot do. */
  protected override update(): void {
    if (!this.contents) return;
    const { root } = this.build();
    this.replaceChildren(root);
    this.applyNaming(root);
  }

  protected build(): BuildResult {
    if (!this.stack) this.front = this.clamp(this.numAttr('index', 0));
    const { count } = this;

    this.detach?.();
    const stack = h('div', {
      class: `${CLASS}__stack`,
      children: (this.contents ?? []).map((content, i) => {
        const card = h('div', {
          class: `${CLASS}__card`,
          attrs: {
            role: 'group',
            'aria-roledescription': 'slide',
            'aria-label': `${i + 1} / ${count}`,
          },
          children: [content],
        });
        card.addEventListener('animationend', (event) => {
          if (event.target !== card) return;
          card.style.removeProperty('--lily-card-fan-x');
          card.style.removeProperty('--lily-card-fan-turn');
          card.removeAttribute('data-move');
        });
        return card;
      }),
    });
    this.stack = stack;
    this.detach = attachCardDrag(stack, (move) => this.go(move));

    const root = h('div', {
      class: CLASS,
      attrs: {
        role: 'group',
        'aria-roledescription': 'carousel',
        'aria-label': this.attr('label', this.messages.cards),
      },
      children: [stack],
    });
    root.addEventListener('keydown', (event) => {
      if (event.defaultPrevented || usesArrowKeys(event.target)) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      this.press(event.key === 'ArrowRight' ? 'left' : 'back');
    });

    if (count > 1) {
      const button = (label: string, path: string, move: CardMove) => {
        const el = h('button', {
          class: `${CLASS}__button`,
          attrs: { type: 'button', 'aria-label': label },
          html: icon(path),
        });
        el.addEventListener('click', () => this.press(move));
        return el;
      };
      this.status = h('p', { class: `${CLASS}__status`, attrs: { 'aria-live': 'polite' } });
      this.next = button(this.attr('next-label', this.messages.nextCard)!, 'M9 5l7 7-7 7', 'left');
      root.append(
        h('div', {
          class: `${CLASS}__controls`,
          children: [
            button(this.attr('previous-label', this.messages.previousCard)!, 'M15 5l-7 7 7 7', 'back'),
            this.status,
            this.next,
          ],
        }),
      );
    }
    this.sync();
    return { root, slot: null };
  }
}
