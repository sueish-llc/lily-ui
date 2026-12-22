<script lang="ts">
/** A friendly default palette drawn from the 彩 worldview + neutrals. */
export const DEFAULT_SWATCHES = ['#cd2e69', '#f05537', '#ee4d7a', '#e89c0c', '#2f7a43', '#41549f', '#534d45', '#14110e'];
</script>

<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { computed, useId } from 'vue';
import { cx } from '../../utils/cx';
import { useFieldGroup, useNamingAttrs } from '../../composables/field';

/**
 * ColorPicker — a palette of preset swatches plus an optional native custom
 * color input. Bind the hex value with `v-model`.
 *
 * @example
 * ```vue
 * <ColorPicker v-model="color" aria-label="テーマ色" />
 * ```
 */

defineOptions({ inheritAttrs: false });
const { naming, others } = useNamingAttrs();
const props = withDefaults(defineProps<{ swatches?: string[]; custom?: boolean; customLabel?: string; ariaLabel?: string }>(), {
  swatches: () => DEFAULT_SWATCHES,
  custom: true,
  customLabel: undefined,
});
const { messages } = useLocale();

const { groupAttrs } = useFieldGroup(false, () => ({ ...naming.value, 'aria-label': props.ariaLabel }));
const model = defineModel<string>();
const current = computed(() => model.value ?? props.swatches[0] ?? '#000000');
const customId = useId();
</script>

<template>
  <div :class="cx('lily-color-picker')" v-bind="others">
    <div class="lily-color-picker__swatches" role="group" :aria-label="ariaLabel ?? messages.color" v-bind="groupAttrs">
      <button
        v-for="hex in swatches"
        :key="hex"
        type="button"
        class="lily-color-picker__swatch"
        :style="{ backgroundColor: hex }"
        :aria-label="hex"
        :aria-pressed="current.toLowerCase() === hex.toLowerCase()"
        @click="model = hex"
      />
    </div>
    <span v-if="custom" class="lily-color-picker__custom">
      <label :for="customId">{{ customLabel ?? messages.customColor }}</label>
      <input
        :id="customId"
        type="color"
        class="lily-color-picker__input"
        :value="current"
        @input="model = ($event.target as HTMLInputElement).value"
      />
    </span>
  </div>
</template>
