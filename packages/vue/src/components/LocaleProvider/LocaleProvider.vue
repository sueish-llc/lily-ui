<script setup lang="ts">
import { provideLocale } from '../../composables/locale';
import type { Messages } from '../../utils/messages';

/**
 * LocaleProvider — sets the language of the texts that components bring along,
 * such as "Close" or "Previous month", including those only screen readers get.
 * A text passed to a component, like `close-label`, still comes first.
 *
 * It does not change the page itself, so set `<html lang>` to the same language.
 *
 * @example
 * ```vue
 * <LocaleProvider locale="ja" :messages="{ close: 'とじる' }">
 *   <App />
 * </LocaleProvider>
 * ```
 */
const props = defineProps<{
  /**
   * Language of the texts that components bring along, and the format of dates
   * and numbers, such as `ja` or `en-US`. Texts are there in English and
   * Japanese, other languages get English. @default the provider around it
   */
  locale?: string;
  /** Texts to use instead of the built-in ones. */
  messages?: Partial<Messages>;
}>();

provideLocale(() => ({ locale: props.locale, messages: props.messages }));
</script>

<template>
  <slot />
</template>
