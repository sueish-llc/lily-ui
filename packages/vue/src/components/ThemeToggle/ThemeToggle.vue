<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { nextTick } from 'vue';
import { cx } from '../../utils/cx';
import { bloomTransition } from '../../utils/bloomTransition';
import { useTheme } from '../../composables/theme';

/**
 * ThemeToggle — a button that switches between the light and the dark theme.
 * The new theme opens from the button in the shape of a flower.
 *
 * Needs a `ThemeProvider`. Browsers without View Transitions, reduced motion and
 * the lighter motion tiers switch at once.
 *
 * @example
 * ```vue
 * <ThemeProvider><ThemeToggle label="Dark theme" /></ThemeProvider>
 * ```
 */
withDefaults(
  defineProps<{
    /** Accessible name. The button is pressed while this is true. */
    label?: string;
    /** Control size. */
    size?: 'sm' | 'md' | 'lg';
  }>(),
  { label: undefined, size: 'md' },
);
const { messages } = useLocale();

const CLASS = 'lily-theme-toggle';
const RAYS = [0, 60, 120, 180, 240, 300];
const { resolvedTheme, toggle } = useTheme();

function onClick(event: MouseEvent): void {
  bloomTransition(async () => {
    toggle();
    await nextTick();
  }, event.currentTarget as Element);
}
</script>

<template>
  <button
    type="button"
    :aria-label="label ?? messages.darkTheme"
    :class="cx(CLASS, size !== 'md' && `${CLASS}--${size}`)"
    :aria-pressed="resolvedTheme === 'dark'"
    @click="onClick"
  >
    <svg :class="`${CLASS}__icon`" viewBox="0 0 24 24" aria-hidden="true">
      <g :class="`${CLASS}__sun`">
        <circle cx="12" cy="12" r="3.4" />
        <path
          v-for="angle in RAYS"
          :key="angle"
          d="M12 7.6C9 5.6 9.4 2.4 12 0.2C14.6 2.4 15 5.6 12 7.6Z"
          :transform="`rotate(${angle} 12 12)`"
        />
      </g>
      <path :class="`${CLASS}__moon`" d="M20.5 14.5A9 9 0 1 1 9.5 3.5A7.2 7.2 0 0 0 20.5 14.5Z" />
    </svg>
  </button>
</template>
