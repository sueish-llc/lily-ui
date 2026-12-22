import { expect, test } from './fixtures';

test('utilities win over component styles', async ({ page }) => {
  const stack = page.getByTestId('stack');
  await expect(stack).toHaveCSS('row-gap', '32px');
  await expect(stack.getByText('料金表')).toHaveCSS('margin-top', '16px');
});

test('following a link closes the navbar menu', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  const toggle = page.getByRole('button', { name: 'メニュー' });
  const link = page.getByRole('link', { name: '料金' });
  await expect(link).toBeHidden();

  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(link).toBeVisible();

  // Other controls in the menu keep it open.
  await page.getByRole('button', { name: '検索' }).click();
  await expect(link).toBeVisible();

  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#prices$/);
  await expect(link).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
});
