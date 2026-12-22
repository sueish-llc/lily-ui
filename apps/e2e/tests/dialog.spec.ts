import { expect, test } from './fixtures';

test('a dialog takes focus, keeps it, and gives it back', async ({ page }) => {
  const trigger = page.getByRole('button', { name: '編集する' });
  await trigger.focus();
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog', { name: '編集', exact: true });
  await expect(dialog).toBeVisible();
  const focusInside = () => dialog.evaluate((el) => el.contains(document.activeElement));
  await expect.poll(focusInside).toBe(true);
  for (const key of [...Array(8).fill('Tab'), ...Array(8).fill('Shift+Tab')]) {
    await page.keyboard.press(key);
    expect(await focusInside()).toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('Escape closes only the topmost layer', async ({ page }) => {
  await page.getByRole('button', { name: '編集する' }).click();
  const dialog = page.getByRole('dialog', { name: '編集', exact: true });
  const openAlert = dialog.getByRole('button', { name: '削除する' });
  await openAlert.click();
  const alert = page.getByRole('alertdialog', { name: '削除の確認' });
  await expect(alert).toBeVisible();
  await alert.getByText('削除しますか？').click();
  await expect(dialog).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(alert).toBeHidden();
  await expect(dialog).toBeVisible();
  await expect(openAlert).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('Escape in a date picker leaves the dialog around it open', async ({ page }) => {
  await page.getByRole('button', { name: '編集する' }).click();
  const dialog = page.getByRole('dialog', { name: '編集', exact: true });
  await dialog.getByRole('button', { name: 'Choose date' }).click();
  const calendar = dialog.getByRole('dialog');
  await expect(calendar).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(calendar).toBeHidden();
  await expect(dialog).toBeVisible();
});
