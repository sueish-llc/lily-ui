<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { cx } from '../../utils/cx';
import { useField, useFieldControl, useNamingAttrs } from '../../composables/field';
import { useDismiss } from '../../composables/interactions';
import Tree from '../Tree/Tree.vue';

defineOptions({ inheritAttrs: false });
const { naming, others } = useNamingAttrs();

export interface TreeNode {
  id: string;
  label: string;
  children?: TreeNode[];
}

/**
 * TreeSelect — a trigger button that opens a tree panel for node selection.
 * Mirrors the Dropdown key model (Escape closes) combined with the Tree
 * navigation (Arrow keys, Home/End, Enter/Space selects).
 *
 * @example
 * ```vue
 * <TreeSelect :nodes="categories" placeholder="カテゴリを選択" aria-label="カテゴリ" @change="setCategory" />
 * ```
 */
const props = withDefaults(
  defineProps<{
    nodes: TreeNode[];
    modelValue?: string | null;
    placeholder?: string;
    disabled?: boolean;
    size?: 'sm' | 'md' | 'lg';
    multiple?: boolean;
    ariaLabel?: string;
  }>(),
  { disabled: false, size: 'md', multiple: false },
);

const emit = defineEmits<{
  'update:modelValue': [value: string | null];
  change: [value: string | null];
}>();

const reactId = useId();
const popupId = `${reactId}-popup`;

const valueId = `${reactId}-value`;

const field = useField();
const fieldAttrs = useFieldControl(() => ({
  'aria-describedby': naming.value['aria-describedby'],
}));
const labelledBy = computed(
  () => naming.value['aria-labelledby'] ?? (props.ariaLabel ? undefined : field.value?.labelId),
);
const triggerId = computed(() => fieldAttrs.value.id ?? `${reactId}-trigger`);
// The label (its own `aria-label` or the field's), then the selected value.
const triggerLabelledBy = computed(() =>
  props.ariaLabel || labelledBy.value
    ? `${labelledBy.value ?? triggerId.value} ${valueId}`
    : undefined,
);

const isOpen = ref(false);
const internalValue = ref<string | null>(props.modelValue ?? null);

const selected = computed(() => (props.modelValue !== undefined ? props.modelValue : internalValue.value));

function findLabel(nodes: TreeNode[], id: string): string | undefined {
  for (const n of nodes) {
    if (n.id === id) return n.label;
    if (n.children) {
      const found = findLabel(n.children, id);
      if (found !== undefined) return found;
    }
  }
  return undefined;
}

const displayLabel = computed(() => (selected.value ? (findLabel(props.nodes, selected.value) ?? selected.value) : null));

function handleSelect(id: string) {
  internalValue.value = id;
  emit('update:modelValue', id);
  emit('change', id);
  if (!props.multiple) isOpen.value = false;
}

function onTriggerKeyDown(e: KeyboardEvent) {
  if (e.key === 'ArrowDown' || e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (!props.disabled) isOpen.value = true;
  }
}

function handleTriggerClick() {
  if (!props.disabled) isOpen.value = !isOpen.value;
}

const rootEl = ref<HTMLElement | null>(null);
const triggerEl = ref<HTMLButtonElement | null>(null);
useDismiss(rootEl, isOpen, (reason) => {
  isOpen.value = false;
  if (reason === 'escape') triggerEl.value?.focus();
});
</script>

<template>
  <div ref="rootEl" :class="cx('lily-tree-select')" v-bind="others">
    <button
      :id="triggerId"
      ref="triggerEl"
      type="button"
      :class="cx(
        'lily-tree-select__trigger',
        size !== 'md' && `lily-tree-select__trigger--${size}`,
        field?.invalid && 'lily-tree-select__trigger--invalid',
        disabled && 'lily-tree-select__trigger--disabled',
      )"
      aria-haspopup="tree"
      :aria-expanded="isOpen"
      :aria-controls="popupId"
      :aria-label="ariaLabel"
      :aria-labelledby="triggerLabelledBy"
      :aria-describedby="fieldAttrs['aria-describedby']"
      :disabled="disabled"
      @keydown="onTriggerKeyDown"
      @click="handleTriggerClick"
    >
      <span :id="valueId" :class="cx('lily-tree-select__value', !displayLabel && 'lily-tree-select__value--placeholder')">
        {{ displayLabel ?? placeholder ?? '' }}
      </span>
      <svg
        class="lily-tree-select__chevron"
        viewBox="0 0 16 16"
        width="1em"
        height="1em"
        fill="none"
        aria-hidden="true"
      >
        <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>

    <div
      :id="popupId"
      role="dialog"
      :aria-label="ariaLabel"
      :aria-labelledby="labelledBy"
      :class="cx('lily-tree-select__panel', 'lily-animate', 'lily-animate--fade-in', 'lily-animate--snappy')"
      :hidden="!isOpen"
    >
      <Tree
        :nodes="nodes"
        :default-selected="selected"
        :aria-label="ariaLabel"
        class="lily-tree-select__tree"
        @select="handleSelect"
      />
    </div>
  </div>
</template>
