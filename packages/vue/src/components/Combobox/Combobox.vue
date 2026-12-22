<script lang="ts">
export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}
</script>

<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { computed, ref, useId, watch } from 'vue';
import { cx } from '../../utils/cx';
import { useFieldControl, useNamingAttrs } from '../../composables/field';
import { useDismiss } from '../../composables/interactions';

/**
 * Combobox — a text field with a filtered listbox popup (WAI-ARIA combobox).
 * Type to filter; Down/Up move the active option, Enter selects, Escape closes.
 * On blur, text that names an option selects it, empty text clears the value, and
 * anything else goes back to the selected option. Bind the value with `v-model`.
 *
 * @example
 * ```vue
 * <Combobox v-model="country" :options="countries" aria-label="国" />
 * ```
 */

defineOptions({ inheritAttrs: false });
const { naming, others } = useNamingAttrs();
const props = withDefaults(
  defineProps<{
    options: ComboboxOption[];
    placeholder?: string;
    disabled?: boolean;
    emptyText?: string;
    size?: 'sm' | 'md' | 'lg';
    filter?: (option: ComboboxOption, query: string) => boolean;
    ariaLabel?: string;
    id?: string;
    /** Submits the selected value (not its label) with the form. */
    name?: string;
  }>(),
  {
    emptyText: undefined,
    size: 'md',
    filter: (o: ComboboxOption, q: string) => o.label.toLowerCase().includes(q.toLowerCase()),
  },
);
const { messages } = useLocale();

const model = defineModel<string | null>({ default: null });
const reactId = useId();
const listboxId = `${reactId}-listbox`;
const fieldAttrs = useFieldControl(() => ({
  id: props.id,
  'aria-describedby': naming.value['aria-describedby'],
}));
const inputId = computed(() => fieldAttrs.value.id ?? `${reactId}-input`);
const selected = computed(() => props.options.find((o) => o.value === model.value) ?? null);
const selectedLabel = computed(() => selected.value?.label ?? '');
const query = ref(selectedLabel.value);
// Whether the text was edited since the last selection. Until then the list
// shows every option instead of only the selected one.
const edited = ref(false);
const open = ref(false);
const activeIdx = ref(0);
const rootRef = ref<HTMLElement | null>(null);

useDismiss(rootRef, open, () => (open.value = false));

// Follow selections made from outside, and labels that load later.
watch([model, selectedLabel], () => {
  query.value = selectedLabel.value;
  edited.value = false;
});

const matches = computed(() =>
  edited.value ? props.options.filter((o) => props.filter(o, query.value)) : props.options,
);

function openList(): void {
  if (open.value) return;
  activeIdx.value = edited.value
    ? 0
    : Math.max(0, props.options.findIndex((o) => o.value === model.value));
  open.value = true;
}

function choose(opt: ComboboxOption): void {
  if (opt.disabled) return;
  model.value = opt.value;
  query.value = opt.label;
  edited.value = false;
  open.value = false;
}
function commitText(): void {
  open.value = false;
  if (!edited.value) return;
  const text = query.value.trim().toLowerCase();
  const match = props.options.find((o) => !o.disabled && o.label.toLowerCase() === text);
  if (match) {
    choose(match);
    return;
  }
  if (text === '' && model.value !== null) model.value = null;
  query.value = text === '' ? '' : selectedLabel.value;
  edited.value = false;
}
function onInput(e: Event): void {
  query.value = (e.target as HTMLInputElement).value;
  edited.value = true;
  open.value = true;
  activeIdx.value = 0;
}
function onKeydown(e: KeyboardEvent): void {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (!open.value) openList();
    else activeIdx.value = Math.min(matches.value.length - 1, activeIdx.value + 1);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    activeIdx.value = Math.max(0, activeIdx.value - 1);
  } else if (e.key === 'Enter' && open.value && (matches.value[activeIdx.value] || edited.value)) {
    // Unmatched text is not a value, so it must not submit the form.
    e.preventDefault();
    if (matches.value[activeIdx.value]) choose(matches.value[activeIdx.value]!);
  }
}
</script>

<template>
  <div ref="rootRef" :class="cx('lily-combobox')" v-bind="others">
    <input
      v-bind="fieldAttrs"
      :id="inputId"
      :class="cx('lily-input', size !== 'md' && `lily-input--${size}`)"
      role="combobox"
      :aria-expanded="open"
      :aria-controls="listboxId"
      aria-autocomplete="list"
      :aria-activedescendant="open && matches[activeIdx] ? `${listboxId}-${activeIdx}` : undefined"
      :aria-label="ariaLabel"
      :aria-labelledby="naming['aria-labelledby']"
      autocomplete="off"
      :placeholder="placeholder"
      :disabled="disabled"
      :value="query"
      @input="onInput"
      @focus="openList"
      @blur="commitText"
      @keydown="onKeydown"
    />
    <input v-if="name" type="hidden" :name="name" :value="model ?? ''" :disabled="disabled" />
    <ul :id="listboxId" class="lily-combobox__listbox" role="listbox" :hidden="!open">
      <li v-if="matches.length === 0" class="lily-combobox__empty" role="presentation">{{ emptyText ?? messages.noMatches }}</li>
      <template v-else>
        <li
          v-for="(opt, i) in matches"
          :id="`${listboxId}-${i}`"
          :key="opt.value"
          :class="cx('lily-combobox__option', i === activeIdx && 'lily-combobox__option--active')"
          role="option"
          :aria-selected="opt.value === model"
          :aria-disabled="opt.disabled || undefined"
          @pointerdown.prevent="choose(opt)"
          @pointerenter="activeIdx = i"
        >
          {{ opt.label }}
        </li>
      </template>
    </ul>
  </div>
</template>
