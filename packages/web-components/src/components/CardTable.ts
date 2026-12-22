import { LilyElement, h, type BuildResult } from '../base/LilyElement';
import { createCardTable, type CardTableController } from '../utils/cardTable';

const CLASS = 'lily-card-table';

/**
 * `<lily-card-table>` — cards spread out on a table, to be picked up, thrown and
 * pushed into each other. Each child element is one card. "Shuffle" cuts and
 * mixes them and leaves one on top, and "Line up" puts them in rows.
 *
 * Where a card lies has no meaning: the reading order never changes, and lining
 * up shows every card without dragging. With reduced motion the cards start in
 * rows and change places at once. Dispatches `shuffle`, whose `detail` is the
 * index of the card on top. Say in text what it picked.
 *
 * Attributes: `label`, `shuffle-label`, `tidy-label`.
 *
 * @example
 * ```html
 * <lily-card-table label="Photos">
 *   <img src="a.jpg" alt="Beach" />
 *   <img src="b.jpg" alt="Forest" />
 * </lily-card-table>
 * ```
 */
export class LilyCardTable extends LilyElement {
  private contents: Element[] | null = null;
  private root: HTMLElement | null = null;
  private list: HTMLElement | null = null;
  private buttons: HTMLButtonElement[] = [];
  private table: CardTableController | null = null;

  static get observedAttributes(): string[] {
    return ['label', 'shuffle-label', 'tidy-label'];
  }

  override connectedCallback(): void {
    this.contents ??= Array.from(this.children);
    super.connectedCallback();
    this.table = createCardTable(this.list!, (index) =>
      this.dispatchEvent(new CustomEvent('shuffle', { bubbles: true, detail: index })),
    );
  }

  disconnectedCallback(): void {
    this.table?.destroy();
    this.table = null;
  }

  /** The tree is built once, so the cards stay where they are. */
  protected override update(): void {
    if (!this.root) this.replaceChildren(this.build().root);
    this.root!.setAttribute('aria-label', this.attr('label', this.messages.cards)!);
    this.applyNaming(this.root!);
    this.buttons[0]!.textContent = this.attr('shuffle-label', this.messages.shuffleCards)!;
    this.buttons[1]!.textContent = this.attr('tidy-label', this.messages.tidyCards)!;
  }

  protected build(): BuildResult {
    this.list = h('ul', {
      class: `${CLASS}__list`,
      children: (this.contents ?? []).map((card) =>
        h('li', { class: `${CLASS}__card`, children: [card] }),
      ),
    });
    const button = (press: () => void) => {
      const el = h('button', { class: `${CLASS}__button`, attrs: { type: 'button' } });
      el.addEventListener('click', press);
      return el;
    };
    this.buttons = [button(() => this.table?.shuffle()), button(() => this.table?.tidy())];
    this.root = h('div', {
      class: CLASS,
      attrs: { role: 'group' },
      children: [this.list, h('div', { class: `${CLASS}__controls`, children: this.buttons })],
    });
    return { root: this.root };
  }
}
