import { LilyElement, h, type BuildResult } from '../base/LilyElement';
import { attachBeforeAfter, type BeforeAfterController } from '../utils/beforeAfter';

const CLASS = 'lily-before-after';
const ICON = `<svg class="${CLASS}__icon" viewBox="0 0 24 24"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg>`;

/**
 * `<lily-before-after>` — two pictures in the same place, with an edge to drag
 * between them. For renovations, makeup, retouching or old and new screens. The
 * children with `slot="before"` and `slot="after"` are the pictures.
 *
 * It holds a native `<input type="range">`, whose `input` and `change` events
 * bubble out of the host, so arrow keys, Page Up, Home and End move the edge.
 * `aria-label` names it. The difference itself should also be told in text or in
 * the `alt` of the images.
 *
 * Attributes: `value` (how much of the first picture is shown, in percent),
 * `before-label`, `after-label`, `aria-label`.
 *
 * @example
 * ```html
 * <lily-before-after aria-label="Compare the kitchen">
 *   <img slot="before" src="old.jpg" alt="Dark kitchen with a wall" />
 *   <img slot="after" src="new.jpg" alt="Bright, open kitchen" />
 * </lily-before-after>
 * ```
 */
export class LilyBeforeAfter extends LilyElement {
  private pictures: Record<'before' | 'after', Element[]> | null = null;
  private root: HTMLElement | null = null;
  private input: HTMLInputElement | null = null;
  private labels: HTMLElement[] = [];
  private controller: BeforeAfterController | null = null;

  static get observedAttributes(): string[] {
    return ['value', 'before-label', 'after-label', 'aria-label'];
  }

  /** How much of the first picture is shown, in percent. */
  get value(): number {
    return Number(this.input?.value ?? this.attr('value', '50'));
  }

  set value(next: number) {
    this.setAttribute('value', String(next));
  }

  override connectedCallback(): void {
    const named = (name: string) =>
      Array.from(this.children).filter((child) => child.slot === name);
    this.pictures ??= { before: named('before'), after: named('after') };
    super.connectedCallback();
    this.controller = attachBeforeAfter(this.root!, this.input!);
  }

  disconnectedCallback(): void {
    this.controller?.destroy();
    this.controller = null;
  }

  override attributeChangedCallback(
    name?: string,
    oldValue?: string | null,
    newValue?: string | null,
  ): void {
    if (name === 'value' && this.input) this.input.value = newValue ?? '50';
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  /** The tree is built once, so the edge can move on from where it is. */
  protected override update(): void {
    if (!this.root) this.replaceChildren(this.build().root);
    this.labels[0]!.textContent = this.attr('before-label', this.messages.before)!;
    this.labels[1]!.textContent = this.attr('after-label', this.messages.after)!;
    this.input!.setAttribute('aria-label', this.attr('aria-label', this.messages.compareBeforeAfter)!);
    this.applyNaming(this.root!);
    this.sync();
  }

  private sync(): void {
    const text = `${this.attr('before-label', this.messages.before)} ${this.input!.value}%`;
    this.input!.setAttribute('aria-valuetext', text);
    this.controller?.sync();
  }

  protected override namingTarget(root: HTMLElement): HTMLElement | null {
    return root.querySelector<HTMLElement>('.lily-before-after__input');
  }

  protected build(): BuildResult {
    this.labels = [];
    const side = (name: 'before' | 'after') => {
      const label = h('span', { class: `${CLASS}__label` });
      this.labels.push(label);
      return h('div', {
        class: `${CLASS}__${name}`,
        children: [...(this.pictures?.[name] ?? []), label],
      });
    };
    this.input = h('input', {
      class: `${CLASS}__input`,
      attrs: { type: 'range', min: 0, max: 100, value: this.attr('value', '50') },
    });
    this.input.addEventListener('input', () => this.sync());
    this.root = h('div', {
      class: CLASS,
      children: [
        side('before'),
        side('after'),
        h('span', { class: `${CLASS}__line`, attrs: { 'aria-hidden': 'true' } }),
        this.input,
        h('span', { class: `${CLASS}__handle`, attrs: { 'aria-hidden': 'true' }, html: ICON }),
      ],
    });
    return { root: this.root };
  }
}
