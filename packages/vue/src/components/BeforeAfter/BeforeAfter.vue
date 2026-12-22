<script setup lang="ts">
import { useNamingAttrs } from '../../composables/field';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useLocale } from '../../composables/locale';
import { attachBeforeAfter, type BeforeAfterController } from '../../utils/beforeAfter';

/**
 * BeforeAfter — two pictures in the same place, with an edge to drag between
 * them. For renovations, makeup, retouching or old and new screens. The slots
 * `before` and `after` hold the pictures, and `v-model` is how much of the first
 * one is shown, in percent.
 *
 * It holds a native `<input type="range">`, so arrow keys, Page Up, Home and End
 * move the edge. `aria-label` names it. The difference itself should also be told
 * in text or in the `alt` of the images.
 *
 * @example
 * ```vue
 * <BeforeAfter aria-label="Compare the kitchen">
 *   <template #before><img src="old.jpg" alt="Dark kitchen with a wall" /></template>
 *   <template #after><img src="new.jpg" alt="Bright, open kitchen" /></template>
 * </BeforeAfter>
 * ```
 */

defineOptions({ inheritAttrs: false });
const { naming, others } = useNamingAttrs();
defineProps<{
  /** Text on the picture from before. */
  beforeLabel?: string;
  /** Text on the picture from after. */
  afterLabel?: string;
  /** Accessible name of the slider. */
  ariaLabel?: string;
}>();

const model = defineModel<number>({ default: 50 });

const { messages } = useLocale();
const CLASS = 'lily-before-after';
const root = ref<HTMLDivElement | null>(null);
const input = ref<HTMLInputElement | null>(null);
let controller: BeforeAfterController | null = null;

onMounted(() => {
  controller = attachBeforeAfter(root.value!, input.value!);
});
onBeforeUnmount(() => controller?.destroy());
watch(model, () => controller?.sync(), { flush: 'post' });

function onInput(event: Event): void {
  model.value = Number((event.target as HTMLInputElement).value);
}
</script>

<template>
  <div ref="root" :class="CLASS" v-bind="others">
    <div :class="`${CLASS}__before`">
      <slot name="before" />
      <span :class="`${CLASS}__label`">{{ beforeLabel ?? messages.before }}</span>
    </div>
    <div :class="`${CLASS}__after`">
      <slot name="after" />
      <span :class="`${CLASS}__label`">{{ afterLabel ?? messages.after }}</span>
    </div>
    <span :class="`${CLASS}__line`" aria-hidden="true" />
    <input
      ref="input"
      type="range"
      :class="`${CLASS}__input`"
      min="0"
      max="100"
      :value="model"
      v-bind="naming"
      :aria-label="ariaLabel ?? messages.compareBeforeAfter"
      :aria-valuetext="`${beforeLabel ?? messages.before} ${model}%`"
      @input="onInput"
    />
    <span :class="`${CLASS}__handle`" aria-hidden="true">
      <svg :class="`${CLASS}__icon`" viewBox="0 0 24 24">
        <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
      </svg>
    </span>
  </div>
</template>
