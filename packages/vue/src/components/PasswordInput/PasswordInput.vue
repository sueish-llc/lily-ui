<script setup lang="ts">
import { computed, ref, useAttrs, watch } from 'vue';
import { cx } from '../../utils/cx';
import { useFieldControl, type FieldControlProps } from '../../composables/field';

/**
 * PasswordInput — a password field whose text can be shown while typing.
 * Bind with `v-model`.
 *
 * Works with password managers and pasting (WCAG 3.3.8). Set
 * `autocomplete="new-password"` on sign-up forms. The text is hidden again on
 * submit so browsers don't store it as ordinary form history. Attributes go to
 * the `<input>`; `class` goes to the wrapper.
 *
 * @example
 * ```vue
 * <FormField label="パスワード"><PasswordInput v-model="password" /></FormField>
 * ```
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** Control size. */
    size?: 'sm' | 'md' | 'lg';
    /** Accessible label for the show/hide toggle. */
    toggleLabel?: string;
    /** `current-password` or `new-password`. */
    autocomplete?: string;
    disabled?: boolean;
  }>(),
  {
    size: 'md',
    toggleLabel: 'Show password',
    autocomplete: 'current-password',
    disabled: false,
  },
);

const model = defineModel<string>();
const attrs = useAttrs();
const inputAttrs = computed(() => {
  const rest: Record<string, unknown> = { ...attrs };
  delete rest.class;
  return rest;
});
const fieldAttrs = useFieldControl(() => inputAttrs.value as FieldControlProps);

const CLASS = 'lily-password-input';
const input = ref<HTMLInputElement | null>(null);
const visible = ref(false);

watch(visible, (isVisible, _was, onCleanup) => {
  const form = input.value?.form;
  if (!isVisible || !form) return;
  const hide = () => {
    visible.value = false;
  };
  form.addEventListener('submit', hide);
  onCleanup(() => form.removeEventListener('submit', hide));
});

defineExpose({ focus: () => input.value?.focus() });
</script>

<template>
  <div :class="cx(CLASS, props.size !== 'md' && `${CLASS}--${props.size}`, attrs.class as string)">
    <input
      ref="input"
      autocapitalize="none"
      autocorrect="off"
      spellcheck="false"
      v-bind="fieldAttrs"
      :type="visible ? 'text' : 'password'"
      :class="cx('lily-input', size !== 'md' && `lily-input--${size}`)"
      :autocomplete="autocomplete"
      :disabled="disabled"
      :value="model"
      @input="model = ($event.target as HTMLInputElement).value"
    />
    <button
      type="button"
      :class="`${CLASS}__toggle`"
      :aria-label="toggleLabel"
      :aria-pressed="visible"
      :disabled="disabled"
      @click="visible = !visible"
    >
      <svg :class="`${CLASS}__icon`" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
        <path v-if="visible" d="M4 4l16 16" />
      </svg>
    </button>
  </div>
</template>
