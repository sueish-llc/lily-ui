<script lang="ts">
/** Switch props type export. */
export interface SwitchProps {
  /** Bound checked state (`v-model`). */
  modelValue?: boolean;
  /** Inline label shown next to the switch. */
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
 * Switch — a toggle styled as a sliding switch. It is a checkbox under the
 * hood with `role="switch"`, so it's fully keyboard accessible.
 *
 * @example
 * ```vue
 * <Switch label="Enable notifications" v-model="on" />
 * ```
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<SwitchProps>(), {});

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
  <span :class="[cx('lily-switch'), $attrs.class]">
    <input
      v-bind="fieldAttrs"
      :id="inputId"
      type="checkbox"
      role="switch"
      class="lily-switch__input"
      :checked="modelValue"
      @change="emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
    />
    <label v-if="label" class="lily-switch__label" :for="inputId">{{ label }}</label>
  </span>
</template>
