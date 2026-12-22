<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { focusElement, isPlainClick } from '../../utils/focusTarget';

/**
 * SkipLink — lets keyboard users jump past repeated navigation (WCAG 2.4.1).
 *
 * Render it as the first focusable element on the page. It stays off screen
 * until it receives focus, and moves both scroll position and focus to the
 * target, which doesn't need a `tabindex` of its own.
 *
 * @example
 * ```vue
 * <SkipLink href="#main">本文へ移動</SkipLink>
 * ```
 */
const props = withDefaults(
  defineProps<{
    /** Fragment link to the element to jump to. */
    href?: string;
  }>(),
  { href: '#main' },
);
const { messages } = useLocale();

function onClick(event: MouseEvent): void {
  if (event.defaultPrevented || !isPlainClick(event)) return;
  const target = props.href.startsWith('#') ? document.getElementById(props.href.slice(1)) : null;
  if (!target) return;
  // Handled here so hash-based routers don't read the id as a route.
  event.preventDefault();
  focusElement(target);
  target.scrollIntoView?.();
}
</script>

<template>
  <a class="lily-skip-link" :href="href" @click="onClick"><slot>{{ messages.skipToContent }}</slot></a>
</template>
