import { expect, test } from './fixtures';

test('a field names and describes its control', async ({ page }) => {
  const name = page.getByRole('textbox', { name: '名前' });
  await page.locator('label', { hasText: '名前' }).click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(name).toHaveAccessibleDescription(/本名で入力してください.*入力してください/);

  const date = page.getByRole('textbox', { name: '開始日' });
  await expect(date).toHaveAttribute('aria-invalid', 'true');
  await expect(date).toHaveAccessibleDescription(/選んでください/);

  const terms = page.getByRole('checkbox', { name: /同意する/ });
  await expect(terms).toHaveAttribute('aria-invalid', 'true');
  await expect(terms).toHaveAccessibleDescription(/同意してください/);
});

test('a combobox submits the selected value', async ({ page }) => {
  const country = page.getByRole('combobox', { name: '国' });
  const submitted = () =>
    page.locator('form').evaluate((form: HTMLFormElement) => new FormData(form).get('country'));
  await expect(country).toHaveValue('日本');
  expect(await submitted()).toBe('jp');

  await country.fill('フラ');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(country).toHaveValue('フランス');
  expect(await submitted()).toBe('fr');

  await country.fill('どこか');
  await page.keyboard.press('Tab');
  await expect(country).toHaveValue('フランス');
  expect(await submitted()).toBe('fr');
});
