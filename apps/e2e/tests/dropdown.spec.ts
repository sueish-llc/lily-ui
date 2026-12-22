import { expect, test } from './fixtures';

test('a dropdown works with the arrow keys', async ({ page }) => {
  const trigger = page.getByRole('button', { name: '操作' });
  const item = (name: string) => page.getByRole('menuitem', { name });
  await trigger.focus();

  await page.keyboard.press('ArrowDown');
  await expect(item('複製')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(item('移動')).toBeFocused();
  await page.keyboard.press('End');
  await expect(item('共有')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(item('複製')).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(item('複製')).toBeHidden();
  await expect(trigger).toBeFocused();

  await page.keyboard.press('ArrowUp');
  await expect(item('共有')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(item('共有')).toBeHidden();
  await expect(trigger).toBeFocused();
});
