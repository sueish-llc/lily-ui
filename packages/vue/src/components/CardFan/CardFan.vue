<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { Comment, Fragment, computed, onBeforeUnmount, onMounted, ref, useSlots, type VNode } from 'vue';
import {
  attachCardDrag,
  resetCardDrag,
  usesArrowKeys,
  type CardMove,
} from '../../utils/cardDrag';

/**
 * CardFan — cards stacked like a folding fan. Swipe the front card away, or use
 * the buttons or the left and right arrow keys. After the last card the first
 * one returns. Each element in the default slot is one card; bind the front card
 * with `v-model:index`.
 *
 * Only the front card can be focused and read. The count between the buttons
 * announces each change.
 *
 * @example
 * ```vue
 * <CardFan label="Plans">
 *   <CardBody v-for="plan in plans" :key="plan">{{ plan }}</CardBody>
 * </CardFan>
 * ```
 */
withDefaults(
  defineProps<{
    /** Accessible name of the group. */
    label?: string;
    /** Accessible name of the button that goes back. */
    previousLabel?: string;
    /** Accessible name of the button that goes on. */
    nextLabel?: string;
  }>(),
  { label: undefined, previousLabel: undefined, nextLabel: undefined },
);
const { messages } = useLocale();

const index = defineModel<number>('index', { default: 0 });

const CLASS = 'lily-card-fan';
const slots = useSlots();
const stack = ref<HTMLDivElement | null>(null);
const next = ref<HTMLButtonElement | null>(null);
const moves = ref<Record<number, CardMove>>({});
const count = ref(0);

function flatten(nodes: VNode[]): VNode[] {
  return nodes.flatMap((node) => {
    if (node.type === Fragment) return flatten(node.children as VNode[]);
    const blank = typeof node.children === 'string' && !node.children.trim();
    return node.type === Comment || (typeof node.type === 'symbol' && blank) ? [] : [node];
  });
}

/** Read the slot during render, so the cards follow changes in the parent. */
function cards(): VNode[] {
  const list = flatten(slots.default?.() ?? []);
  count.value = list.length;
  return list;
}

const front = computed(() => Math.max(0, Math.min(count.value - 1, index.value)));

function go(move: CardMove): void {
  const total = count.value;
  if (total < 2) return;
  // The front card is about to leave, and focus must not leave with it.
  if (stack.value?.contains(document.activeElement)) next.value?.focus();
  const from = front.value;
  const target = move === 'back' ? (from - 1 + total) % total : (from + 1) % total;
  moves.value = { ...moves.value, [move === 'back' ? target : from]: move };
  index.value = target;
}

function press(move: CardMove): void {
  if (stack.value) resetCardDrag(stack.value);
  go(move);
}

function onKeydown(event: KeyboardEvent): void {
  if (event.defaultPrevented || usesArrowKeys(event.target)) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  press(event.key === 'ArrowRight' ? 'left' : 'back');
}

function onAnimationend(event: AnimationEvent, i: number): void {
  if (event.target !== event.currentTarget) return;
  const card = event.currentTarget as HTMLElement;
  card.style.removeProperty('--lily-card-fan-x');
  card.style.removeProperty('--lily-card-fan-turn');
  const others = { ...moves.value };
  delete others[i];
  moves.value = others;
}

let detach: (() => void) | undefined;
onMounted(() => {
  if (stack.value) detach = attachCardDrag(stack.value, go);
});
onBeforeUnmount(() => detach?.());
</script>

<template>
  <div
    :class="CLASS"
    role="group"
    aria-roledescription="carousel"
    :aria-label="label ?? messages.cards"
    @keydown="onKeydown"
  >
    <div ref="stack" :class="`${CLASS}__stack`">
      <div
        v-for="(card, i) in cards()"
        :key="i"
        :class="`${CLASS}__card`"
        role="group"
        aria-roledescription="slide"
        :aria-label="`${i + 1} / ${count}`"
        :aria-hidden="i !== front || undefined"
        :inert="i !== front || undefined"
        :data-position="Math.min(4, (i - front + count) % count)"
        :data-move="moves[i]"
        @animationend="onAnimationend($event, i)"
      >
        <component :is="card" />
      </div>
    </div>
    <div v-if="count > 1" :class="`${CLASS}__controls`">
      <button
        type="button"
        :class="`${CLASS}__button`"
        :aria-label="previousLabel ?? messages.previousCard"
        @click="press('back')"
      >
        <svg :class="`${CLASS}__icon`" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <p :class="`${CLASS}__status`" aria-live="polite">{{ `${front + 1} / ${count}` }}</p>
      <button
        ref="next"
        type="button"
        :class="`${CLASS}__button`"
        :aria-label="nextLabel ?? messages.nextCard"
        @click="press('left')"
      >
        <svg :class="`${CLASS}__icon`" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  </div>
</template>
