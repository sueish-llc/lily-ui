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
