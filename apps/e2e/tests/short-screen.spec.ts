import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

/** A phone held sideways. The pages come from `parity/cases.ts`. */
test.use({ viewport: { width: 750, height: 330 } });

const show = (page: Page, name: string) =>
  page.goto(`/parity-${test.info().project.name}.html?case=${encodeURIComponent(name)}`);

test('Toast: the newest one is in view, and the others can be reached', async ({ page }) => {
  await show(page, 'Toast');
  const toasts = page.locator('.lily-toast');
  await expect(toasts).toHaveCount(5);
  await expect(toasts.last()).toBeInViewport({ ratio: 1 });
  await expect(toasts.first()).not.toBeInViewport({ ratio: 1 });
  await toasts.last().hover();
  await page.mouse.wheel(0, -500);
  await expect(toasts.first()).toBeInViewport({ ratio: 1 });
});

test('Offcanvas: the content of a low panel is in view', async ({ page }) => {
  await show(page, 'Offcanvas/bottom');
  await expect(page.locator('.lily-offcanvas p')).toBeInViewport({ ratio: 1 });
});
