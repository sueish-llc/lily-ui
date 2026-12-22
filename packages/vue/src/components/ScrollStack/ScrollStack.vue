<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useSlots } from 'vue';
import { flattenSlot } from '../../utils/flattenSlot';
import { attachScrollStack } from '../../utils/scrollStack';

/**
 * ScrollStack — cards that pile up at the top of the window while the page
 * scrolls. For features, steps or a price list on a landing page. Each element
 * in the default slot is one card.
 *
 * It is an ordinary list to assistive technology, and a card that gets keyboard
 * focus comes out of the pile. The cards are laid out below each other when one
 * is too tall for the window or motion is reduced. An ancestor with
 * `overflow: hidden` stops the effect. Below a fixed header, raise
 * `--lily-scroll-stack-top`.
 *
 * @example
 * ```vue
 * <ScrollStack>
 *   <CardBody>Choose</CardBody>
 *   <CardBody>Order</CardBody>
 * </ScrollStack>
 * ```
 */
const CLASS = 'lily-scroll-stack';
const slots = useSlots();
const list = ref<HTMLUListElement | null>(null);
let detach: (() => void) | null = null;

onMounted(() => {
  detach = attachScrollStack(list.value!);
});
onBeforeUnmount(() => detach?.());
</script>

<template>
  <ul ref="list" :class="CLASS">
    <li
      v-for="(card, i) in flattenSlot(slots.default?.() ?? [])"
      :key="i"
      :class="`${CLASS}__card`"
    >
      <component :is="card" />
    </li>
  </ul>
</template>
