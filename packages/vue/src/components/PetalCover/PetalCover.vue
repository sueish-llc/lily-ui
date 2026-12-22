<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { createPetalCover, type PetalCoverController } from '../../utils/petalCover';

/**
 * PetalCover — content under a layer of lily petals. Sweep them away with a
 * finger or the pointer, or press the button to let the wind take them.
 *
 * Covered content can't be focused or read by assistive technology, so say
 * nearby what is hidden. After the button is pressed, focus moves to the
 * content. With reduced motion the petals disappear at once.
 *
 * @example
 * ```vue
 * <PetalCover @reveal="useCoupon"><Heading :level="2">10% off</Heading></PetalCover>
 * ```
 */
withDefaults(
  defineProps<{
    /** Text of the button that blows the petals away. */
    revealLabel?: string;
    /** Text of the button that covers the content again. */
    coverLabel?: string;
  }>(),
  { revealLabel: undefined, coverLabel: undefined },
);
const { messages } = useLocale();
const emit = defineEmits<{ reveal: [] }>();

const CLASS = 'lily-petal-cover';
const stage = ref<HTMLDivElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
const content = ref<HTMLDivElement | null>(null);
const state = ref<'covered' | 'touched' | 'revealed'>('covered');
let cover: PetalCoverController | null = null;

onMounted(() => {
  cover = createPetalCover(canvas.value!, stage.value!, {
    onTouch: () => {
      state.value = 'touched';
    },
    onReveal: () => {
      state.value = 'revealed';
      emit('reveal');
    },
  });
});
onBeforeUnmount(() => cover?.destroy());

async function press(): Promise<void> {
  if (state.value === 'revealed') {
    state.value = 'covered';
    cover?.cover();
    return;
  }
  cover?.blow();
  await nextTick();
  content.value?.focus();
}
</script>

<template>
  <div :class="CLASS" :data-state="state">
    <div ref="stage" :class="`${CLASS}__stage`">
      <div
        ref="content"
        :class="`${CLASS}__content`"
        tabindex="-1"
        :inert="state !== 'revealed' || undefined"
      >
        <slot />
      </div>
      <canvas ref="canvas" :class="`${CLASS}__petals`" aria-hidden="true" />
    </div>
    <button type="button" :class="`${CLASS}__button`" @click="press">
      {{ state === 'revealed' ? (coverLabel ?? messages.coverPetals) : (revealLabel ?? messages.revealPetals) }}
    </button>
  </div>
</template>
