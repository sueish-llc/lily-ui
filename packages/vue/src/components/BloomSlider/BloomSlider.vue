<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useAttrs, watch, type StyleValue } from 'vue';
import { useFieldControl, type FieldControlProps } from '../../composables/field';
import { attachBloomSlider, type BloomSliderHandle } from '../../utils/bloomSlider';

/**
 * BloomSlider — a slider with a lily growing from its thumb. The stem bends as
 * the thumb moves, and the flower opens as the value rises. Bind with `v-model`.
 *
 * It is a native `<input type="range">`, so arrow keys, Home, End and forms
 * work as usual. Name it with a {@link FormField} or `aria-label`, and show the
 * value in text when the exact number matters. Attributes go to the input,
 * except `class` and `style`.
 *
 * @example
 * ```vue
 * <FormField label="Volume"><BloomSlider v-model="volume" min="0" max="100" /></FormField>
 * ```
 */
defineOptions({ inheritAttrs: false });
const model = defineModel<number | string>();

const CLASS = 'lily-bloom-slider';
const PETAL = 'M0 0C-14 -14 -16 -36 0 -56C16 -36 14 -14 0 0Z';

const attrs = useAttrs();
const fieldAttrs = useFieldControl(() => attrs as FieldControlProps);
// The box takes the class and style.
const inputAttrs = computed(() => ({ ...fieldAttrs.value, class: undefined, style: undefined }));
const boxStyle = computed(() => attrs.style as StyleValue);

const root = ref<HTMLDivElement | null>(null);
const input = ref<HTMLInputElement | null>(null);
let slider: BloomSliderHandle | null = null;

onMounted(() => {
  slider = attachBloomSlider(root.value!, input.value!);
});
onBeforeUnmount(() => slider?.destroy());
watch([model, () => attrs.min, () => attrs.max], () => slider?.sync(), { flush: 'post' });

function onInput(event: Event): void {
  model.value = Number((event.target as HTMLInputElement).value);
}
</script>

<template>
  <div ref="root" :class="[CLASS, $attrs.class]" :style="boxStyle">
    <svg :class="`${CLASS}__flower`" viewBox="30 0 60 130" aria-hidden="true">
      <path :class="`${CLASS}__stem`" d="M60 130C58 110 60 92 60 68" />
      <path :class="`${CLASS}__leaf`" d="M59 116C66 98 80 92 92 92C88 106 76 116 59 116Z" />
      <g transform="translate(60 70)">
        <g :class="`${CLASS}__head`">
          <path v-for="i in 3" :key="`stamen-${i}`" :class="`${CLASS}__stamen`" d="M0 -10V-58m-3 0h6" />
          <path v-for="i in 5" :key="`petal-${i}`" :class="`${CLASS}__petal`" :d="PETAL" />
        </g>
      </g>
    </svg>
    <input
      ref="input"
      v-bind="inputAttrs"
      type="range"
      :class="`${CLASS}__input`"
      :value="model"
      @input="onInput"
    />
  </div>
</template>
