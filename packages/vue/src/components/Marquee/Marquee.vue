<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useSlots, watch } from 'vue';
import { useLocale } from '../../composables/locale';
import { flattenSlot } from '../../utils/flattenSlot';
import { createMarquee, type MarqueeController } from '../../utils/marquee';

/**
 * Marquee — an endless band of logos, photos or short reviews. Drag it or throw
 * it, and it finds back to its own pace. Each element in the default slot is one
 * item. Name it with `aria-label`, and stop it with `v-model:paused`.
 *
 * It waits while the mouse or the keyboard focus is on it, and a button stops it
 * (WCAG 2.2.2). Every item is in the page once, so nothing is read twice. With
 * reduced motion the items stand in rows.
 *
 * @example
 * ```vue
 * <Marquee aria-label="Customers">
 *   <img v-for="logo in logos" :key="logo.src" v-bind="logo" />
 * </Marquee>
 * ```
 */
const props = withDefaults(
  defineProps<{
    /** Speed in px per second. A negative speed runs to the right. */
    speed?: number;
    /** Text of the button that stops the band. */
    pauseLabel?: string;
    /** Text of the button that starts the band. */
    playLabel?: string;
  }>(),
  { speed: 40 },
);

const paused = defineModel<boolean>('paused', { default: false });

const { messages } = useLocale();
const CLASS = 'lily-marquee';
const slots = useSlots();
const list = ref<HTMLUListElement | null>(null);
let band: MarqueeController | null = null;

onMounted(() => {
  band = createMarquee(list.value!, { paused: paused.value, speed: props.speed });
});
onBeforeUnmount(() => band?.destroy());
watch(paused, (next) => band?.setPaused(next));
watch(
  () => props.speed,
  (next) => band?.setSpeed(next),
);
</script>

<template>
  <div :class="CLASS" role="group">
    <ul ref="list" :class="`${CLASS}__list`">
      <li
        v-for="(item, i) in flattenSlot(slots.default?.() ?? [])"
        :key="i"
        :class="`${CLASS}__item`"
      >
        <component :is="item" />
      </li>
    </ul>
    <button type="button" :class="`${CLASS}__button`" @click="paused = !paused">
      {{ paused ? (playLabel ?? messages.startMarquee) : (pauseLabel ?? messages.stopMarquee) }}
    </button>
  </div>
</template>
