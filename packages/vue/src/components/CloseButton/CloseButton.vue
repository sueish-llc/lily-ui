<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { cx } from '../../utils/cx';

/**
 * CloseButton — a standard dismiss control (×).
 *
 * Renders a native `<button>` with an accessible label and a decorative glyph.
 * A user-supplied `class` is merged automatically by Vue.
 *
 * @example
 * ```vue
 * <CloseButton @click="dismiss" label="Dismiss notification" />
 * ```
 */
withDefaults(
  defineProps<{
    /** Accessible label for the dismiss action. */
    label?: string;
    /** Native button type. */
    type?: 'button' | 'submit' | 'reset';
  }>(),
  { label: undefined, type: 'button' },
);
const { messages } = useLocale();
</script>

<template>
  <button :type="type" :class="cx('lily-close')" :aria-label="label ?? messages.close">
    <span aria-hidden="true">&times;</span>
  </button>
</template>
