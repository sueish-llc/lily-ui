<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createFlowerField, type FlowerFieldController } from '../../utils/flowerField';

/**
 * FlowerField — a field of lilies that sways, and bends and opens under the
 * pointer. Use it once, behind a page header. Bind the breeze with
 * `v-model:breeze`.
 *
 * The drawing is decoration and hidden from assistive technology. Two buttons
 * are always there: one stops the breeze (WCAG 2.2.2), the other opens the
 * flowers without a pointer. With reduced motion it is a still picture.
 *
 * @example
 * ```vue
 * <FlowerField><Heading :level="1">Welcome</Heading></FlowerField>
 * ```
 */
withDefaults(
  defineProps<{
    /** Text of the button that stops the breeze. */
    stopBreezeLabel?: string;
    /** Text of the button that starts the breeze. */
    startBreezeLabel?: string;
    /** Text of the button that opens every flower. */
    openLabel?: string;
    /** Text of the button that closes every flower. */
    closeLabel?: string;
  }>(),
  {
    stopBreezeLabel: undefined,
    startBreezeLabel: undefined,
    openLabel: undefined,
    closeLabel: undefined,
  },
);
const { messages } = useLocale();

const breeze = defineModel<boolean>('breeze', { default: true });

const CLASS = 'lily-flower-field';
const root = ref<HTMLDivElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
const open = ref(false);
let field: FlowerFieldController | null = null;

onMounted(() => {
  if (canvas.value && root.value) {
    field = createFlowerField(canvas.value, root.value, { breeze: breeze.value });
  }
});
onBeforeUnmount(() => field?.destroy());
watch(breeze, (on) => field?.setBreeze(on));

function toggleOpen(): void {
  open.value = !open.value;
  field?.setOpen(open.value);
}
</script>

<template>
  <div ref="root" :class="CLASS">
    <canvas ref="canvas" :class="`${CLASS}__canvas`" aria-hidden="true" />
    <div :class="`${CLASS}__content`"><slot /></div>
    <div :class="`${CLASS}__controls`">
      <button type="button" :class="`${CLASS}__button`" @click="toggleOpen">
        {{ open ? (closeLabel ?? messages.closeFlowers) : (openLabel ?? messages.openFlowers) }}
      </button>
      <button
        type="button"
        :class="`${CLASS}__button ${CLASS}__button--breeze`"
        @click="breeze = !breeze"
      >
        {{ breeze ? (stopBreezeLabel ?? messages.stopBreeze) : (startBreezeLabel ?? messages.startBreeze) }}
      </button>
    </div>
  </div>
</template>
