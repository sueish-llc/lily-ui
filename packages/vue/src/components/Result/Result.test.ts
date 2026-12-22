import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/vue';
import Result from './Result.vue';

describe('Result', () => {
  it('makes the title a heading that fits the page outline', async () => {
    const { rerender } = render(Result, { props: { status: 'success', title: 'Done' } });
    expect(screen.getByRole('heading', { level: 2, name: 'Done' })).toBeTruthy();
    await rerender({ headingLevel: 1 });
    expect(screen.getByRole('heading', { level: 1, name: 'Done' })).toBeTruthy();
  });
});
