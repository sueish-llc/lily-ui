import { LilyElement, h, uid, type BuildResult } from '../base/LilyElement';
import { listenDismiss } from '../base/interactions';

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/**
 * `<lily-combobox>` — a text field with a filtered listbox popup (WAI-ARIA
 * combobox). Options are a JSON `options` attribute. Dispatches a `change`
 * event whose `detail` is the selected value (`null` when cleared).
 *
 * On blur, text that names an option selects it, empty text clears the value, and
 * anything else goes back to the selected option. `name` submits the value.
 *
 * Attributes: `options`, `value`, `placeholder`, `disabled`, `empty-text`,
 * `size`, `aria-label`, `name`, `id`.
 */
export class LilyCombobox extends LilyElement {
  private baseId = uid('combobox');
  private value: string | null = null;
  private query = '';
  // Whether the text was edited since the last selection. Until then the list
  // shows every option instead of only the selected one.
  private edited = false;
  private open = false;
  private active = 0;
  private initialized = false;
  private dispose: (() => void) | null = null;

  static get observedAttributes(): string[] {
    return ['options', 'value', 'placeholder', 'disabled', 'empty-text', 'size', 'aria-label', 'name', 'id'];
  }

  attributeChangedCallback(name?: string, oldValue?: string | null, newValue?: string | null): void {
    // Take over a new `value` on the next build.
    if (name === 'value') this.initialized = false;
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  disconnectedCallback(): void {
    this.dispose?.();
    this.dispose = null;
  }

  private parse(): ComboboxOption[] {
    const raw = this.attr('options');
    if (!raw) return [];
    try {
      const p = JSON.parse(raw);
      return Array.isArray(p) ? (p as ComboboxOption[]) : [];
    } catch {
      return [];
    }
  }

  protected override namingTarget(root: HTMLElement): HTMLElement | null {
    return root.querySelector<HTMLElement>('[role="combobox"]');
  }

  protected build(): BuildResult {
    const options = this.parse();
    const size = this.attr('size', 'md');
    const emptyText = this.attr('empty-text', this.messages.noMatches)!;
    const listboxId = `${this.baseId}-listbox`;

    if (!this.initialized) {
      this.value = this.attr('value') ?? null;
      this.edited = false;
      this.initialized = true;
    }

    const selectedLabel = () => options.find((o) => o.value === this.value)?.label ?? '';
    if (!this.edited) this.query = selectedLabel();
    const matches = () =>
      this.edited
        ? options.filter((o) => o.label.toLowerCase().includes(this.query.toLowerCase()))
        : options;

    const root = h('div', { class: 'lily-combobox' });
    const input = h('input', {
      class: ['lily-input', size !== 'md' && `lily-input--${size}`],
      attrs: {
        id: this.attr('id') ?? `${this.baseId}-input`,
        role: 'combobox',
        'aria-controls': listboxId,
        'aria-autocomplete': 'list',
        'aria-label': this.attr('aria-label') ?? null,
        autocomplete: 'off',
        placeholder: this.attr('placeholder') ?? null,
        disabled: this.boolAttr('disabled') ? '' : null,
        value: this.query,
      },
    }) as HTMLInputElement;
    // Or Safari selects the text when a script gives it focus.
    input.setSelectionRange(this.query.length, this.query.length);
    const name = this.attr('name');
    const hidden = name
      ? h('input', { attrs: { type: 'hidden', name, disabled: this.boolAttr('disabled') ? '' : null } })
      : null;
    const listbox = h('ul', { class: 'lily-combobox__listbox', attrs: { id: listboxId, role: 'listbox' } });

    const setValue = (value: string | null) => {
      this.value = value;
      this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: value }));
    };
    const showSelected = () => {
      this.edited = false;
      this.query = selectedLabel();
      input.value = this.query;
    };
    const choose = (opt: ComboboxOption) => {
      if (opt.disabled) return;
      this.open = false;
      setValue(opt.value);
      showSelected();
      render();
    };
    const openList = () => {
      if (this.open) return;
      this.active = this.edited ? 0 : Math.max(0, options.findIndex((o) => o.value === this.value));
      this.open = true;
      render();
    };
    const commitText = () => {
      this.open = false;
      if (this.edited) {
        const text = this.query.trim().toLowerCase();
        const match = options.find((o) => !o.disabled && o.label.toLowerCase() === text);
        if (match) {
          choose(match);
          return;
        }
        if (text === '' && this.value !== null) setValue(null);
        showSelected();
        if (text === '') input.value = '';
      }
      render();
    };

    // Listen only while open, so a closed combobox never swallows Escape.
    const syncDismiss = () => {
      if (this.open && !this.dispose) {
        this.dispose = listenDismiss(root, () => {
          this.open = false;
          render();
        });
      } else if (!this.open) {
        this.dispose?.();
        this.dispose = null;
      }
    };

    const render = () => {
      syncDismiss();
      if (hidden) hidden.value = this.value ?? '';
      const list = matches();
      input.setAttribute('aria-expanded', String(this.open));
      if (this.open && list[this.active]) input.setAttribute('aria-activedescendant', `${listboxId}-${this.active}`);
      else input.removeAttribute('aria-activedescendant');
      listbox.hidden = !this.open;
      listbox.replaceChildren();
      if (list.length === 0) {
        listbox.appendChild(h('li', { class: 'lily-combobox__empty', attrs: { role: 'presentation' }, text: emptyText }));
        return;
      }
      list.forEach((opt, i) => {
        const li = h('li', {
          class: ['lily-combobox__option', i === this.active && 'lily-combobox__option--active'],
          attrs: {
            id: `${listboxId}-${i}`,
            role: 'option',
            'aria-selected': String(opt.value === this.value),
            'aria-disabled': opt.disabled ? 'true' : null,
          },
          text: opt.label,
        });
        li.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          choose(opt);
        });
        li.addEventListener('pointerenter', () => {
          this.active = i;
          render();
        });
        listbox.appendChild(li);
      });
    };

    input.addEventListener('input', () => {
      this.query = input.value;
      this.edited = true;
      this.open = true;
      this.active = 0;
      render();
    });
    input.addEventListener('focus', () => {
      if (!this.isRestoringFocus) openList();
    });
    input.addEventListener('blur', () => {
      // Moving the element also blurs it; only the user leaving counts.
      if (input.isConnected) commitText();
    });
    input.addEventListener('keydown', (e) => {
      const list = matches();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!this.open) {
          openList();
          return;
        }
        this.active = Math.min(list.length - 1, this.active + 1);
        render();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.active = Math.max(0, this.active - 1);
        render();
      } else if (e.key === 'Enter' && this.open && (list[this.active] || this.edited)) {
        // Unmatched text is not a value, so it must not submit the form.
        e.preventDefault();
        if (list[this.active]) choose(list[this.active]!);
      }
    });

    root.append(input, ...(hidden ? [hidden] : []), listbox);
    // The previous listener pointed at the element this build replaces.
    this.dispose?.();
    this.dispose = null;
    render();

    return { root, slot: null };
  }
}
