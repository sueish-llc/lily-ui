<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { computed } from 'vue';
import { rollingNumber } from '../../utils/rollingNumber';

/**
 * RollingNumber — a number whose digits roll to the new value when it changes.
 *
 * Screen readers get the formatted number as one piece of text. Changes are not
 * announced by default: put it in a live region (`aria-live="polite"`) when the
 * change is a result of what the user did.
 *
 * @example
 * ```vue
 * <RollingNumber :value="total" locale="ja-JP" :format="{ style: 'currency', currency: 'JPY' }" />
 * ```
 */
const props = defineProps<{
  /** The number to show. */
  value: number;
  /** Locale for `Intl.NumberFormat`. Set it when rendering on a server. */
  locale?: string;
  /** `Intl.NumberFormat` options, e.g. `{ style: 'currency', currency: 'JPY' }`. */
  format?: Intl.NumberFormatOptions;
}>();
const { locale: dateLocale } = useLocale(() => props.locale);

const CLASS = 'lily-rolling-number';
const formatted = computed(() => rollingNumber(props.value, dateLocale.value, props.format));
</script>

<template>
  <span :class="CLASS">
    <span class="lily-visually-hidden">{{ formatted.text }}</span>
    <span :class="`${CLASS}__view`" aria-hidden="true">
      <template v-for="part in formatted.parts" :key="part.key">
        <span v-if="part.type === 'digit'" :class="`${CLASS}__digit`" :data-digit="part.value">
          <span :class="`${CLASS}__reel`">
            <span v-for="digit in 10" :key="digit">{{ digit - 1 }}</span>
          </span>
        </span>
        <span v-else :class="`${CLASS}__symbol`">{{ part.value }}</span>
      </template>
    </span>
  </span>
</template>
