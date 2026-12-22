<script lang="ts">
/** Checkbox props type export. */
export interface CheckboxProps {
  /** Bound checked state (`v-model`). */
  modelValue?: boolean;
  /** Inline label shown next to the checkbox. */
  label?: string;
  /** Explicit id for the input; auto-generated when omitted. */
  id?: string;
}
</script>

<script setup lang="ts">
import { computed, useId } from 'vue';
import { cx } from '../../utils/cx';
import { useControlAttrs, useFieldControl } from '../../composables/field';

/**
 * Checkbox — a single boolean control with an inline label. Supports `v-model`.
 *
 * @example
 * ```vue
 * <Checkbox label="Accept terms" v-model="ok" />
 * ```
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<CheckboxProps>(), {});

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>();

const autoId = useId();
// With its own label the input keeps its own id, and the field label points to it.
const controlAttrs = useControlAttrs();
const fieldAttrs = useFieldControl(() => ({
  ...controlAttrs.value,
  id: props.id ?? (props.label ? autoId : undefined),
}));
const inputId = computed(() => fieldAttrs.value.id ?? autoId);
</script>

<template>
  <span :class="[cx('lily-check'), $attrs.class]">
    <input
      v-bind="fieldAttrs"
      :id="inputId"
      type="checkbox"
      class="lily-check__input"
      :checked="modelValue"
      @change="emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
    />
    <label v-if="label" class="lily-check__label" :for="inputId">{{ label }}</label>
  </span>
</template>
