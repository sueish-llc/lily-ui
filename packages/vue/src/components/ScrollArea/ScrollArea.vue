<script setup lang="ts">
import { computed } from 'vue';
import { cx } from '../../utils/cx';

/**
 * ScrollArea — a scroll container with a slim, themed scrollbar consistent
 * across browsers.
 *
 * It takes focus so it can be scrolled with the keyboard. Name it with
 * `aria-label` or `aria-labelledby` to expose it as a region.
 *
 * @example
 * ```vue
 * <ScrollArea :max-height="240" aria-label="利用規約">…</ScrollArea>
 * ```
 */
const props = withDefaults(defineProps<{ axis?: 'both' | 'x' | 'y'; maxHeight?: number | string }>(), { axis: 'y' });
const mh = computed(() => (typeof props.maxHeight === 'number' ? `${props.maxHeight}px` : props.maxHeight));
</script>

<template>
  <div
    :role="$attrs['aria-label'] || $attrs['aria-labelledby'] ? 'region' : undefined"
    tabindex="0"
    :class="cx('lily-scroll-area', axis !== 'both' && `lily-scroll-area--${axis}`)"
    :style="{ maxHeight: mh }"
  >
    <slot />
  </div>
</template>
