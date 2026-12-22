<script setup lang="ts">
import { ref } from 'vue';
import { cx } from '../../utils/cx';

/**
 * BloomToggle — a like or favorite button whose bud opens into a lily. Bind with
 * `v-model`.
 *
 * It is a native button with `aria-pressed`, so give it a name that stays the
 * same in both states ("Favorite", not "Add" / "Remove"). Pass visible text or
 * `label`.
 *
 * @example
 * ```vue
 * <BloomToggle v-model="favorite" label="Favorite" />
 * <BloomToggle v-model="favorite">Favorite</BloomToggle>
 * ```
 */
withDefaults(
  defineProps<{
    /** Accessible name when there is no visible text. */
    label?: string;
    /** Control size. */
    size?: 'sm' | 'md' | 'lg';
  }>(),
  { label: undefined, size: 'md' },
);

const pressed = defineModel<boolean>({ default: false });

const CLASS = 'lily-bloom-toggle';
const PETAL = 'M50 50C40 38 34 24 50 3C66 24 60 38 50 50Z';
// Pollen flies only after a press, not when the page opens with it on.
const burst = ref(false);

function toggle(): void {
  burst.value = !pressed.value;
  pressed.value = !pressed.value;
}
</script>

<template>
  <button
    type="button"
    :aria-label="label"
    :class="cx(CLASS, size !== 'md' && `${CLASS}--${size}`, $slots.default && `${CLASS}--text`)"
    :aria-pressed="pressed"
    :data-burst="(burst && pressed) || undefined"
    @click="toggle"
  >
    <svg :class="`${CLASS}__flower`" viewBox="0 0 100 100" aria-hidden="true">
      <path v-for="i in 6" :key="`petal-${i}`" :class="`${CLASS}__petal`" :d="PETAL" />
      <line
        v-for="i in 6"
        :key="`stamen-${i}`"
        :class="`${CLASS}__stamen`"
        x1="50"
        y1="46"
        x2="50"
        y2="34"
      />
      <circle v-for="i in 6" :key="`pollen-${i}`" :class="`${CLASS}__pollen`" cx="50" cy="50" r="3" />
    </svg>
    <slot />
  </button>
</template>
