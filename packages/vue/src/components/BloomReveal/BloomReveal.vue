<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { attachBloomReveal } from '../../utils/bloomReveal';

/**
 * BloomReveal — content that appears through an opening flower when it scrolls
 * into view. Several that come into view together open one after the other.
 *
 * Assistive technology can read the content at any time, and it shows at once
 * when something in it gets focus. Use it for photos and cards further down, not
 * for the first heading of a page. With reduced motion nothing is hidden.
 *
 * @example
 * ```vue
 * <BloomReveal><img src="garden.jpg" alt="Lilies in June" /></BloomReveal>
 * ```
 */
const root = ref<HTMLDivElement | null>(null);
let detach: (() => void) | null = null;

onMounted(() => {
  detach = attachBloomReveal(root.value!);
});
onBeforeUnmount(() => detach?.());
</script>

<template>
  <div ref="root" class="lily-bloom-reveal"><slot /></div>
</template>
