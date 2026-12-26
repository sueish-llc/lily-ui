import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';

/**
 * Components that move, with their motion on. The parity test compares them at
 * rest and with reduced motion only. The pages come from `parity/cases.ts`.
 */
const show = (page: Page, name: string) =>
  page.goto(`/parity-${test.info().project.name}.html?case=${encodeURIComponent(name)}`);

/** Drag the middle of `target` by (dx, dy), as fast as a person would. */
async function drag(page: Page, target: Locator, dx: number, dy = 0) {
  const { x, y, width, height } = (await target.boundingBox())!;
  const from = { x: x + width / 2, y: y + height / 2 };
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  for (let step = 1; step <= 10; step += 1) {
    await page.mouse.move(from.x + (dx * step) / 10, from.y + (dy * step) / 10);
    await page.waitForTimeout(16);
  }
  await page.mouse.up();
}

/** Wait until `target` has stopped moving, and not only paused before its next move. */
async function settled(target: Locator) {
  let last = '';
  let still = 0;
  await expect
    .poll(
      async () => {
        const box = JSON.stringify(await target.boundingBox());
        still = box === last ? still + 1 : 0;
        last = box;
        return still;
      },
      { intervals: [150], timeout: 10_000 },
    )
    .toBeGreaterThanOrEqual(3);
}

test('CardFan: a card can be thrown, and an arrow key brings it back', async ({ page }) => {
  await show(page, 'CardFan');
  const front = page.locator('.lily-card-fan__card[data-position="0"]');
  await expect(front).toContainText('軽い');
  await drag(page, front, -160);
  await expect(front).toContainText('標準');
  await page.getByRole('button', { name: '次のカード' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(front).toContainText('軽い');
});

test('CardTable: a card can be moved, and lining up puts it back', async ({ page }) => {
  await show(page, 'CardTable');
  const list = page.locator('.lily-card-table__list');
  const cards = page.locator('.lily-card-table__card');
  await expect(list).toHaveAttribute('data-state', 'loose');
  const card = cards.last();
  await settled(card);
  const before = (await card.boundingBox())!;
  await drag(page, card, before.x > 400 ? -200 : 200);
  await settled(card);
  expect(Math.abs((await card.boundingBox())!.x - before.x)).toBeGreaterThan(100);

  await page.getByRole('button', { name: 'カードを切る' }).click();
  await settled(card);
  await page.getByRole('button', { name: 'カードを並べる' }).click();
  await expect(list).toHaveAttribute('data-state', 'tidy');
  await settled(card);
  const boxes = await cards.evaluateAll((all) => all.map((el) => el.getBoundingClientRect().top));
  expect(new Set(boxes.map(Math.round)).size).toBe(1);
});

test('FlipCard: turns on a click, a swipe and the button', async ({ page }) => {
  await show(page, 'FlipCard');
  const card = page.locator('.lily-flip-card');
  const button = page.getByRole('button', { name: 'カードを裏返す' });
  /** The side that can be seen is the one under the pointer. */
  const seen = () =>
    card.evaluate((el) => {
      const { x, y, width, height } = el.getBoundingClientRect();
      const top = document.elementFromPoint(x + width / 2, y + height / 2);
      return top?.closest('.lily-flip-card__face--back') ? 'back' : 'front';
    });
  expect(await seen()).toBe('front');
  await card.click({ position: { x: 20, y: 20 } });
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(seen).toBe('back');
  const { width } = (await card.boundingBox())!;
  await drag(page, card, width * 0.45);
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(seen).toBe('front');
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
});

test('Marquee: moves, follows a drag and stops', async ({ page }) => {
  await show(page, 'Marquee');
  const item = page.locator('.lily-marquee__list > *').first();
  const place = async () => (await item.boundingBox())!.x;
  const start = await place();
  await expect.poll(place).not.toBe(start);
  await drag(page, page.locator('.lily-marquee__list'), 120);
  await page.locator('.lily-marquee').getByRole('button', { name: '止める' }).click();
  await settled(item);
});

test('BeforeAfter: the edge follows the pointer and the arrow keys', async ({ page }) => {
  await show(page, 'BeforeAfter');
  const root = page.locator('.lily-before-after').first();
  const slider = root.getByRole('slider');
  const place = () =>
    root.evaluate((el) => parseFloat(el.style.getPropertyValue('--lily-before-after-place')));
  await expect.poll(place).toBe(30);
  await slider.press('ArrowRight');
  await expect(slider).toHaveValue('31');
  await expect.poll(place).toBe(31);
  const { x, y, width, height } = (await slider.boundingBox())!;
  await page.mouse.click(x + width * 0.75, y + height / 2);
  await expect.poll(async () => Math.abs((await place()) - 75)).toBeLessThan(4);
});

test('BloomReveal: opens and stays readable', async ({ page }) => {
  await show(page, 'BloomReveal');
  const reveal = page.locator('.lily-bloom-reveal');
  await expect(reveal).toHaveAttribute('data-state', 'shown');
  await expect(reveal).toHaveCSS('clip-path', 'none');
});

test('ScrollStack: a card stays while the next one covers it', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 400 });
  await show(page, 'ScrollStack');
  await page.addStyleTag({ content: '.lily-scroll-stack__card { min-height: 240px } main { padding-bottom: 800px }' });
  await expect(page.locator('.lily-scroll-stack')).toHaveAttribute('data-state', 'stacked');
  const [first, second] = [0, 1].map((i) => page.locator('.lily-scroll-stack__card').nth(i));
  const cover = () =>
    first!.evaluate((el) => Number(el.style.getPropertyValue('--lily-scroll-stack-cover')));
  expect(await cover()).toBe(0);
  await page.mouse.move(300, 200);
  await page.mouse.wheel(0, 200);
  await expect.poll(cover).toBeGreaterThan(0.3);
  const gap = (await second!.boundingBox())!.y - (await first!.boundingBox())!.y;
  expect(gap).toBeLessThan(200);
});

test('PetalCover: the button blows the petals away and shows the content', async ({ page }) => {
  await show(page, 'PetalCover');
  const cover = page.locator('.lily-petal-cover');
  await expect(cover).toHaveAttribute('data-state', 'covered');
  await cover.getByRole('button').click();
  await expect(cover).toHaveAttribute('data-state', 'revealed');
  await expect(page.locator('.lily-petal-cover__content')).toBeFocused();
});

test('PetalCover: petals can be swept away', async ({ page }) => {
  await show(page, 'PetalCover');
  const cover = page.locator('.lily-petal-cover');
  await drag(page, page.locator('.lily-petal-cover__stage'), 200);
  await expect(cover).toHaveAttribute('data-state', /touched|revealed/);
});

test('ExpandCard: grows into a dialog and shrinks back', async ({ page }) => {
  await show(page, 'ExpandCard');
  const trigger = page.getByRole('button', { name: 'ササユリ' });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute('data-lily-expand');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('ExpandCard: the border moves with the frame, not inside the picture of the card', async ({ page }) => {
  await show(page, 'ExpandCard');
  test.skip(!(await page.evaluate(() => 'startViewTransition' in document)), 'no View Transitions');
  await page.addStyleTag({ content: '.lily-expand-card { border: 2px solid rgb(1, 2, 3) }' });
  // Look at the page at the moment the browser has taken both pictures.
  await page.evaluate(() => {
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = ((update: () => Promise<void>) => {
      const transition = start(update);
      void transition.ready.then(() => {
        const root = document.documentElement;
        const dialog = document.querySelector('[role="dialog"]')!;
        Object.assign(window, {
          seen: {
            frame: root.style.getPropertyValue('--lily-expand-from-shadow'),
            shadow: getComputedStyle(dialog).boxShadow,
          },
        });
      });
      return transition;
    }) as typeof document.startViewTransition;
  });
  await page.getByRole('button', { name: 'ササユリ' }).click();
  await page.waitForFunction(() => 'seen' in window);
  const seen = await page.evaluate(() => (window as unknown as { seen: Record<string, string> }).seen);
  expect(seen.frame).toContain('2px rgb(1, 2, 3)');
  expect(seen.shadow).toBe('none');
  await expect(page.locator('html')).not.toHaveAttribute('data-lily-expand');
  await expect(page.locator('html')).not.toHaveAttribute('style', /lily-expand/);
});

test('ThemeToggle: the new theme opens and stays', async ({ page }) => {
  await show(page, 'ThemeToggle');
  const toggle = page.getByRole('button', { name: '暗い表示' }).first();
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('html')).not.toHaveAttribute('data-lily-bloom');
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('PetalMenu: the petals open where they can be pressed', async ({ page }) => {
  await show(page, 'PetalMenu');
  await page.getByRole('button', { name: '作成' }).click();
  await page.getByRole('menuitem', { name: '写真' }).or(page.getByRole('button', { name: '写真' })).click();
  await expect(page.getByRole('button', { name: '作成' })).toHaveAttribute('aria-expanded', 'false');
});

test('FloatButtonGroup: a second press in the same place closes it', async ({ page }) => {
  await show(page, 'FloatButton/group');
  const trigger = page.getByRole('button', { name: '操作' });
  const { x, y, width, height } = (await trigger.boundingBox())!;
  for (const open of ['true', 'false']) {
    await page.mouse.click(x + width / 2, y + height / 2);
    await expect(trigger).toHaveAttribute('aria-expanded', open);
  }
});
