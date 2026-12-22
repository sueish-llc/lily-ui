<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import { cx } from '../../utils/cx';
import { useFieldControl } from '../../composables/field';

/**
 * Select — a native dropdown control (accessible by default). Supports `v-model`.
 *
 * Inside a {@link FormField} it inherits `id`, `aria-describedby`,
 * `aria-invalid`, and `required` automatically.
 *
 * @example
 * ```vue
 * <FormField label="Country">
 *   <Select v-model="country">
 *     <option value="jp">Japan</option>
 *     <option value="us">USA</option>
 *   </Select>
 * </FormField>
 * ```
 */
const props = withDefaults(
  defineProps<{
    /** Bound value (`v-model`). */
    modelValue?: string | number;
    /** Control size. */
    size?: 'sm' | 'md' | 'lg';
  }>(),
  { size: 'md' },
);

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const attrs = useAttrs();
const fieldAttrs = useFieldControl(() => ({ id: attrs.id as string | undefined }));

// Without a value the browser picks the first option; passing `undefined` on
// would leave the control blank.
const selectAttrs = computed(() =>
  props.modelValue === undefined
    ? fieldAttrs.value
    : { ...fieldAttrs.value, value: props.modelValue },
);

const classes = computed(() => cx('lily-select', props.size !== 'md' && `lily-select--${props.size}`));
</script>

<template>
  <select
    :class="classes"
    v-bind="selectAttrs"
    @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
  >
    <slot />
  </select>
</template>
