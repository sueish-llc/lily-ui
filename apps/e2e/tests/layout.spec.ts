import type { Locator } from '@playwright/test';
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

test.describe('the navbar menu', () => {
  test.use({ viewport: { width: 667, height: 320 } });

  /** Puts the navbar in a sticky header, with more links than fit, above a long page. */
  test.beforeEach(async ({ page }) => {
    await page.locator('.lily-navbar').evaluate((nav) => {
      const host = nav.closest('lily-navbar') ?? nav;
      const header = document.createElement('header');
      header.style.cssText = 'position: sticky; top: 0; z-index: 1';
      host.before(header);
      header.append(host);
      const menu = header.querySelector('.lily-navbar__collapse')!;
      for (let i = 1; i <= 12; i++) {
        const link = document.createElement('a');
        link.href = `#section-${i}`;
        link.textContent = `節${i}`;
        link.style.minHeight = '44px';
        menu.append(link);
      }
      const main = document.createElement('main');
      main.style.height = '2000px';
      const button = document.createElement('button');
      button.textContent = '申し込む';
      button.onclick = () => (button.textContent = '申し込み済み');
      main.append(button);
      header.after(main);
    });
    await page.getByRole('button', { name: 'メニュー' }).click();
    await expect(page.getByRole('link', { name: '料金' })).toBeVisible();
  });

  test('closes on Escape, with focus on the toggle', async ({ page }) => {
    await page.getByRole('link', { name: '料金' }).focus();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('link', { name: '料金' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'メニュー' })).toBeFocused();
  });

  test('closes on a press outside, which still reaches its target', async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 1000 });
    await page.getByRole('button', { name: '申し込む' }).click();
    await expect(page.getByRole('button', { name: '申し込み済み' })).toBeVisible();
    await expect(page.getByRole('link', { name: '料金' })).toBeHidden();
  });

  test('never hides the focused element', async ({ page }) => {
    const last = page.getByRole('link', { name: '節12' });
    await last.focus();
    await expect(last).toBeInViewport({ ratio: 1 });
    await page.keyboard.press('Tab');
    await expect(last).toBeHidden();
    const button = page.getByRole('button', { name: '申し込む' });
    await expect(button).toBeFocused();
    await expect(button).toBeInViewport({ ratio: 1 });
    // Not under the header either.
    await button.click({ trial: true });
  });
});

test('Descriptions: lines cross the whole row, and a term is above its detail', async ({ page }) => {
  await page.goto(`/parity-${test.info().project.name}.html?case=Descriptions`);
  const boxOf = async (locator: Locator) => (await locator.boundingBox())!;

  // Three pairs in two columns: the last one is alone in its row.
  const grid = page.locator('.lily-descriptions--bordered').first();
  const last = grid.locator('.lily-descriptions__detail').last();
  await expect(last).toHaveCSS('border-top-width', '1px');
  const [outer, inner] = [await boxOf(grid), await boxOf(last)];
  expect(inner.x + inner.width).toBeCloseTo(outer.x + outer.width - 1, 0);

  const vertical = page.locator('.lily-descriptions--vertical.lily-descriptions--cols-2');
  const terms = vertical.locator('.lily-descriptions__term');
  const detail = await boxOf(vertical.locator('.lily-descriptions__detail').first());
  const [first, second] = [await boxOf(terms.nth(0)), await boxOf(terms.nth(1))];
  expect(detail.x).toBeCloseTo(first.x, 0);
  expect(detail.y).toBeGreaterThan(first.y);
  expect(second.y).toBeCloseTo(first.y, 0);
});
