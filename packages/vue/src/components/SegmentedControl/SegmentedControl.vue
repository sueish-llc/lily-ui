<script lang="ts">
export interface SegmentedOption {
  value: string;
  label: string;
  disabled?: boolean;
}
</script>

<script setup lang="ts">
import { computed, useId } from 'vue';
import { cx } from '../../utils/cx';
import { useFieldGroup } from '../../composables/field';

/**
 * SegmentedControl — a single-select toggle group built on native radios.
 * Bind the value with `v-model`; provide `aria-label` for the group's accessible name.
 *
 * @example
 * ```vue
 * <SegmentedControl
 *   aria-label="表示"
 *   v-model="view"
 *   :options="[{ value: 'list', label: 'リスト' }, { value: 'grid', label: 'グリッド' }]"
 * />
 * ```
 */
const props = withDefaults(
  defineProps<{
    options: SegmentedOption[];
    name?: string;
    size?: 'sm' | 'md' | 'lg';
    block?: boolean;
    ariaLabel?: string;
  }>(),
  { size: 'md', block: false },
);

const { groupAttrs, invalid, required } = useFieldGroup(false);
const model = defineModel<string>();
const autoName = useId();
const name = computed(() => props.name ?? autoName);
const active = computed(() => model.value ?? props.options[0]?.value ?? '');
const classes = computed(() =>
  cx('lily-segmented', props.size !== 'md' && `lily-segmented--${props.size}`, props.block && 'lily-segmented--block'),
);
</script>

<template>
  <div
    v-bind="groupAttrs"
    :class="classes"
    role="radiogroup"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabel ? undefined : groupAttrs['aria-labelledby']"
    :aria-invalid="invalid"
    :aria-required="required"
  >
    <label v-for="opt in options" :key="opt.value" class="lily-segmented__option">
      <input
        type="radio"
        class="lily-visually-hidden"
        :name="name"
        :value="opt.value"
        :checked="active === opt.value"
        :disabled="opt.disabled"
        @change="model = opt.value"
      />
      <span>{{ opt.label }}</span>
    </label>
  </div>
</template>
