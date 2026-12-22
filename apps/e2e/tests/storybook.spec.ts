import { existsSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

interface Entry {
  id: string;
  title: string;
  type: 'docs' | 'story';
}

const INDEX = new URL('../../storybook/storybook-static/index.json', import.meta.url);
if (!existsSync(INDEX)) throw new Error('Run `pnpm build-storybook` first.');
const entries = Object.values<Entry>(JSON.parse(readFileSync(INDEX, 'utf8')).entries);

/** Only these stories follow the Framework control in the toolbar. */
const frameworksOf = ({ title }: Entry) =>
  title.startsWith('Cross-framework/') ? ['react', 'vue', 'web-components'] : ['react'];

const open = (page: Page, { id, type }: Entry, framework = 'react') =>
  page.goto(
    `/iframe.html?viewMode=${type}&id=${encodeURIComponent(id)}&globals=framework:${framework}`,
  );

/** Wait until Storybook shows the entry. An error screen never gets there. */
async function expectRendered(page: Page, { type }: Entry) {
  await expect(page.locator('body')).toHaveClass(/sb-show-main/);
  const root = type === 'docs' ? '#storybook-docs .sbdocs-content' : '#storybook-root > *';
  await expect(page.locator(root).first()).toBeAttached();
}

for (const title of new Set(entries.map((entry) => entry.title))) {
  test(`${title} opens without errors`, async ({ page }) => {
    // Some stories show pictures from other sites, one of which does not exist on
    // purpose. The result must not depend on how fast they answer.
    await page.route(
      (url) => url.protocol === 'https:',
      (route) => route.fulfill({ contentType: 'image/png', body: '' }),
    );
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    for (const entry of entries.filter((entry) => entry.title === title)) {
      for (const framework of frameworksOf(entry)) {
        await test.step(`${entry.id} (${framework})`, async () => {
          await open(page, entry, framework);
          await expectRendered(page, entry);
          expect(errors).toEqual([]);
        });
      }
    }
  });
}

test.describe('a story file that a deploy has replaced', () => {
  const entry = entries.find(({ id }) => id === 'forms-cascader--docs')!;
  const file = '**/assets/Cascader.stories-*.js';

  test('is loaded again', async ({ page }) => {
    await page.route(file, (route) => route.fulfill({ status: 404 }), { times: 1 });
    await open(page, entry);
    await expectRendered(page, entry);
  });

  test('shows the error if it is still missing', async ({ page }) => {
    let requests = 0;
    await page.route(file, (route) => {
      requests++;
      return route.fulfill({ status: 404 });
    });
    await open(page, entry);
    await expect(page.locator('body')).toHaveClass(/sb-show-errordisplay/);
    await page.waitForTimeout(500);
    await expect(page.locator('body')).toHaveClass(/sb-show-errordisplay/);
    expect(requests).toBeLessThanOrEqual(4);
  });
});
