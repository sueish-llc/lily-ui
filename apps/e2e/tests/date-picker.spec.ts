import { expect, test } from './fixtures';

test('a calendar works with the keyboard', async ({ page }) => {
  const field = page.locator('form');
  const input = field.getByRole('textbox', { name: '開始日' });
  const toggle = field.getByRole('button', { name: 'Choose date' });
  await input.fill('2026-01-15');
  await page.keyboard.press('Tab');
  await expect(toggle).toBeFocused();

  await page.keyboard.press('Enter');
  const day = (date: string) => page.locator(`[data-date="${date}"]`);
  await expect(day('2026-01-15')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(day('2026-01-22')).toBeFocused();

  const next = page.getByRole('button', { name: 'Next month' });
  await next.focus();
  await page.keyboard.press('Enter');
  await expect(next).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: /2026.*3|March/ })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
});

test('an open calendar stays on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  /** How far the page scrolls sideways, and what sticks out. */
  const overflow = () =>
    page.evaluate(() => {
      const { scrollWidth, clientWidth } = document.documentElement;
      const wide = [...document.querySelectorAll('#root *')]
        .filter((element) => element.getBoundingClientRect().right > clientWidth)
        .map((element) => `${element.localName}.${element.className}`);
      return { by: scrollWidth - clientWidth, wide };
    });
  const none = { by: 0, wide: [] };

  // A field inside padded content, such as a card, starts further in.
  await page.locator('form').evaluate((form) => (form.style.paddingInline = '48px'));
  expect(await overflow()).toEqual(none);

  const field = page.locator('form').getByRole('textbox', { name: '開始日' });
  await field.fill('2026-01-15');
  await page.locator('form').getByRole('button', { name: 'Choose date' }).click();
  await expect(page.locator('[data-date="2026-01-15"]')).toBeFocused();
  const box = (await page.locator('form [role="dialog"]').boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(await overflow()).toEqual(none);

  await page.getByRole('button', { name: 'Next month' }).click();
  expect(await overflow()).toEqual(none);
});
