import { LilyElement, h, FORM_CONTROL_ATTRS, type BuildResult } from '../base/LilyElement';

const CLASS = 'lily-password-input';
const EYE =
  '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>';
const SLASH = '<path d="M4 4l16 16"/>';

/**
 * `<lily-password-input>` — a password field whose text can be shown while
 * typing. Works with password managers and pasting (WCAG 3.3.8). The text is
 * hidden again on submit so browsers don't store it as ordinary form history.
 *
 * Attributes: `size`, `toggle-label`, plus the native input attributes
 * (`autocomplete` defaults to `current-password`).
 *
 * @example
 * ```html
 * <lily-form-field label="パスワード">
 *   <lily-password-input name="password"></lily-password-input>
 * </lily-form-field>
 * ```
 */
export class LilyPasswordInput extends LilyElement {
  private input: HTMLInputElement | null = null;
  private visible = false;
  private stopWatchingForm: (() => void) | null = null;

  static get observedAttributes(): string[] {
    return ['size', 'toggle-label', ...FORM_CONTROL_ATTRS];
  }

  disconnectedCallback(): void {
    this.stopWatchingForm?.();
    this.stopWatchingForm = null;
  }

  override attributeChangedCallback(
    name?: string,
    oldValue?: string | null,
    newValue?: string | null,
  ): void {
    // A new `value` attribute replaces what was typed; other changes keep it.
    if (name === 'value' && this.input) this.input.value = newValue ?? '';
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  protected override namingTarget(root: HTMLElement): HTMLElement | null {
    return root.querySelector<HTMLElement>('input');
  }

  protected build(): BuildResult {
    const size = this.attr('size', 'md');
    const disabled = this.boolAttr('disabled');
    const typed = this.input?.value;

    const root = h('div', { class: [CLASS, size !== 'md' && `${CLASS}--${size}`] });
    const input = h('input', {
      class: ['lily-input', size !== 'md' && `lily-input--${size}`],
      attrs: {
        autocapitalize: 'none',
        autocorrect: 'off',
        spellcheck: 'false',
        autocomplete: 'current-password',
      },
    });
    this.forwardAttrs(input, FORM_CONTROL_ATTRS);
    if (typed !== undefined) input.value = typed;
    this.input = input;

    const toggle = h('button', {
      class: `${CLASS}__toggle`,
      attrs: { type: 'button', 'aria-label': this.attr('toggle-label', this.messages.showPassword), disabled },
      html: `<svg class="${CLASS}__icon" viewBox="0 0 24 24" aria-hidden="true">${EYE}</svg>`,
    });
    const icon = toggle.firstElementChild!;

    // Updated in place: a re-render would drop focus and the caret position.
    const setVisible = (visible: boolean) => {
      this.visible = visible;
      input.type = visible ? 'text' : 'password';
      toggle.setAttribute('aria-pressed', String(visible));
      // The rest stays, as Tab goes on from the element that was clicked.
      if (visible) icon.insertAdjacentHTML('beforeend', SLASH);
      else icon.querySelector('[d="M4 4l16 16"]')?.remove();

      this.stopWatchingForm?.();
      this.stopWatchingForm = null;
      const form = this.closest('form');
      if (!visible || !form) return;
      const hide = () => setVisible(false);
      form.addEventListener('submit', hide);
      this.stopWatchingForm = () => form.removeEventListener('submit', hide);
    };
    toggle.addEventListener('click', () => setVisible(!this.visible));
    setVisible(this.visible);

    root.append(input, toggle);
    return { root, slot: null };
  }
}
