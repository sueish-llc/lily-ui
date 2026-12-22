import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { expect, test, type Browser, type Page } from '@playwright/test';
import 'temporal-polyfill/global';
import { cases, type ParityCase } from '../parity/cases';
import { describePage } from '../parity/describe-page';

/**
 * Shows the same UI with each package and compares it with React, the source of
 * truth: the elements, where Tab goes, and the pictures. A difference in a
 * picture is saved next to the test results.
 */
const LOOKS = [
  { colorScheme: 'light', width: 1024 },
  { colorScheme: 'dark', width: 1024 },
  { colorScheme: 'light', width: 375 },
] as const;
const MAX_TAB_STOPS = 12;

/**
 * Lets the frameworks and the browser finish what they started. WebKit tells
 * components that they are on the screen some frames later, so wait to be told, too.
 */
const settle = (page: Page) =>
  page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    await frame();
    await new Promise<void>((done) => {
      const observer = new IntersectionObserver(() => {
        observer.disconnect();
        done();
      });
      observer.observe(document.body);
    });
    await frame();
    await frame();
  });

async function record(browser: Browser, name: string, { name: id, act }: ParityCase) {
  const page = await browser.newPage({
    locale: 'ja-JP',
    timezoneId: 'Asia/Tokyo',
    deviceScaleFactor: 1, // As in the config, which this page does not read.
    reducedMotion: 'reduce', // Pictures of a movement would never be the same twice.
  });
  page.setDefaultTimeout(10_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.clock.setFixedTime('2026-06-15T10:00:00+09:00');

  const pictures = new Map<string, Buffer>();
  const picture = async (label: string, fullPage: boolean) => {
    pictures.set(label, await page.screenshot({ animations: 'disabled', fullPage }));
  };

  await page.setViewportSize({ width: 1024, height: 720 });
  await page.goto(`/parity-${name}.html?case=${encodeURIComponent(id)}`);
  await page.locator('#root > *').first().waitFor({ state: 'attached' });
  await act?.(page);
  await settle(page);

  const { dom, focus } = await page.evaluate(describePage);
  for (const { colorScheme, width } of LOOKS) {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width, height: 720 });
    await settle(page);
    await picture(`${colorScheme}-${width}`, true);
  }
  // The last look is that of a phone.
  const tooWide = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  await page.emulateMedia({ colorScheme: 'light' });
  await page.setViewportSize({ width: 1024, height: 720 });
  const stops = [focus];
  for (let index = 1; index <= MAX_TAB_STOPS; index += 1) {
    await page.keyboard.press('Tab');
    await settle(page);
    const stop = (await page.evaluate(describePage)).focus;
    stops.push(stop);
    if (stop === null) break;
    // Only what is on the screen: for the full page the browser shrinks the window
    // for a moment, and AppShell then hides its sidebar and the focus in it.
    await picture(`tab-${index}`, false);
  }
  await page.close();
  return { errors, dom: dom.join('\n'), stops, pictures, tooWide };
}

for (const item of cases) {
  test(item.name, async ({ browser }, testInfo) => {
    const [react, vue, webComponents] = await Promise.all(
      ['react', 'vue', 'web-components'].map((name) => record(browser, name, item)),
    );
    expect(react!.errors, 'errors in React').toEqual([]);
    expect.soft(react!.tooWide, 'px wider than a phone in React').toBeLessThanOrEqual(1);

    for (const [name, other] of Object.entries({ Vue: vue!, 'Web Components': webComponents! })) {
      expect.soft(other.errors, `errors in ${name}`).toEqual([]);
      expect.soft(other.dom, `${name}: elements`).toBe(react!.dom);
      expect.soft(other.stops, `${name}: where Tab goes`).toEqual(react!.stops);
      for (const [label, expected] of react!.pictures) {
        const actual = other.pictures.get(label);
        if (!actual || actual.equals(expected)) continue; // The Tab check reports a missing one.
        const file = [item.name.replaceAll('/', '-'), `${label}.png`];
        const path = testInfo.snapshotPath(...file);
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, expected);
        // Only forgives rounding while drawing, which nobody can see.
        expect
          .soft(actual, `${name}: ${label}`)
          .toMatchSnapshot(file, { threshold: 0.02, maxDiffPixels: 4 });
      }
    }
  });
}

/** Components without a case, and why. */
const EXCEPTIONS = [
  'Presence', // Has no look of its own, and there is no web component for it.
  'Scrollspy', // Takes the page's own links in web components, see docs/framework-ports.md.
];

test('every component has a case', () => {
  const covered = new Set(JSON.stringify(cases).match(/[A-Z][A-Za-z]+/g));
  const components = readdirSync('../../packages/react/src/components', { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  expect(components.filter((name) => !covered.has(name))).toEqual(EXCEPTIONS);
});
