<script setup lang="ts">
import { computed } from 'vue';
import { cx } from '../../utils/cx';

/**
 * BloomProgress — progress as a lily that opens petal by petal. Each of the six
 * petals stands for a sixth of the way, and the stamens appear at the end.
 *
 * It exposes `role="progressbar"`, so screen readers can read the percentage.
 *
 * @example
 * ```vue
 * <BloomProgress label="Upload" :value="60" />
 * ```
 */
const props = withDefaults(
  defineProps<{
    /** Current value. */
    value?: number;
    min?: number;
    max?: number;
    /** Accessible name, such as "Upload". */
    label: string;
    /** Show the percentage under the flower. */
    showValue?: boolean;
    size?: 'sm' | 'md' | 'lg';
  }>(),
  { value: 0, min: 0, max: 100, showValue: true, size: 'md' },
);

const CLASS = 'lily-bloom-progress';
const PETAL = 'M50 50C40 38 34 24 50 3C66 24 60 38 50 50Z';
const now = computed(() => Math.min(props.max, Math.max(props.min, props.value)));
const ratio = computed(() =>
  props.max > props.min ? (now.value - props.min) / (props.max - props.min) : 0,
);
</script>

<template>
  <div
    role="progressbar"
    :aria-label="label"
    :aria-valuenow="now"
    :aria-valuemin="min"
    :aria-valuemax="max"
    :class="cx(CLASS, size !== 'md' && `${CLASS}--${size}`)"
    :data-complete="ratio === 1 || undefined"
    :style="{ '--lily-bloom-progress-value': ratio.toFixed(4) }"
  >
    <svg :class="`${CLASS}__flower`" viewBox="0 0 100 100" aria-hidden="true">
      <g v-for="i in 6" :key="i" :class="`${CLASS}__slot`">
        <path :class="`${CLASS}__outline`" :d="PETAL" />
        <path :class="`${CLASS}__petal`" :d="PETAL" />
        <path :class="`${CLASS}__stamen`" d="M50 46V32" />
      </g>
    </svg>
    <span v-if="showValue" :class="`${CLASS}__value`">{{ Math.floor(ratio * 100) }}%</span>
  </div>
</template>
