import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/vue';
import TreeSelect from './TreeSelect.vue';

describe('TreeSelect', () => {
  it('names the trigger with the label and the visible value (WCAG 2.5.3)', () => {
    render(TreeSelect, { props: { nodes: [], ariaLabel: 'Category', placeholder: 'Pick one' } });
    expect(screen.getByRole('button', { name: 'Category Pick one' })).toBeTruthy();
  });
});
