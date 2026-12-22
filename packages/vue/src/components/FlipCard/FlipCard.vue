<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useLocale } from '../../composables/locale';
import { attachFlipCard, type FlipCardController } from '../../utils/flipCard';

/**
 * FlipCard — a card with a front and a back. Swipe it sideways, click it, or use
 * the button. Bind the side with `v-model:flipped`. It also works as a card in
 * CardTable and CardFan, where a click turns it and a drag moves it.
 *
 * Only the side that is shown can be focused and read. Both sides are as tall as
 * the taller one. With reduced motion the other side appears at once. The sides
 * take their colors from `--lily-flip-card-front` and `--lily-flip-card-back`.
 *
 * @example
 * ```vue
 * <FlipCard>
 *   <CardBody>Yamayuri</CardBody>
 *   <template #back><CardBody>Lilium auratum</CardBody></template>
 * </FlipCard>
 * ```
 */
defineProps<{
  /** Accessible name of the button that turns the card. */
  flipLabel?: string;
}>();

const flipped = defineModel<boolean>('flipped', { default: false });

const { messages } = useLocale();
const CLASS = 'lily-flip-card';
const root = ref<HTMLDivElement | null>(null);
const card = ref<HTMLDivElement | null>(null);
let controller: FlipCardController | null = null;

function flip(): void {
  flipped.value = !flipped.value;
}

onMounted(() => {
  controller = attachFlipCard(root.value!, card.value!, flip);
});
onBeforeUnmount(() => controller?.destroy());
watch(flipped, (next) => controller?.show(next), { flush: 'post' });
</script>

<template>
  <div ref="root" :class="CLASS" :data-flipped="flipped || undefined">
    <div ref="card" :class="`${CLASS}__card`">
      <div :class="`${CLASS}__face`" :inert="flipped || undefined"><slot /></div>
      <div :class="`${CLASS}__face ${CLASS}__face--back`" :inert="!flipped || undefined">
        <slot name="back" />
      </div>
    </div>
    <button
      type="button"
      :class="`${CLASS}__button`"
      :aria-label="flipLabel ?? messages.flipCard"
      :aria-pressed="flipped"
      @click="flip"
    >
      <svg :class="`${CLASS}__icon`" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 12a8 8 0 0 1-14 5M4 12a8 8 0 0 1 14-5M18 3v4h-4M6 21v-4h4" />
      </svg>
    </button>
  </div>
</template>
